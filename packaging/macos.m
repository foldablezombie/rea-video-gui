// Keep a real AppKit process alive so Finder can reopen the local editor.
#import <Cocoa/Cocoa.h>
#import <unistd.h>

@interface EditorDelegate : NSObject <NSApplicationDelegate>
@property(strong) NSTask *worker;
@property(strong) NSURL *editor;
@property(strong) NSPipe *output;
@property(strong) NSMutableData *buffer;
@property BOOL closing;
@end

@implementation EditorDelegate
- (void)fail:(NSString *)message {
    NSAlert *warning = [NSAlert new];
    warning.messageText = @"rea-video-gui";
    warning.informativeText = message;
    [warning runModal];
    [NSApp terminate:nil];
}
- (void)showEditor:(id)sender {
    if (!self.editor) return;
#ifdef REA_LAUNCH_TEST
    NSURL *log=[NSBundle.mainBundle.bundleURL.URLByDeletingLastPathComponent URLByAppendingPathComponent:@"events"];
    FILE *f=fopen(log.fileSystemRepresentation,"a");
    if(f){fprintf(f,"OPEN %s\n",self.editor.absoluteString.UTF8String);fclose(f);}
#else
    if (![[NSWorkspace sharedWorkspace] openURL:self.editor])
        [self fail:self.editor.absoluteString];
#endif
}
- (BOOL)applicationShouldHandleReopen:(NSApplication *)app hasVisibleWindows:(BOOL)visible {
    [self showEditor:nil];
    return YES;
}
- (void)applicationDidFinishLaunching:(NSNotification *)note {
    NSMenu *bar = [NSMenu new];
    NSMenuItem *item = [bar addItemWithTitle:@"rea-video-gui" action:nil keyEquivalent:@""];
    NSMenu *menu = [[NSMenu alloc] initWithTitle:@"rea-video-gui"];
    [menu addItemWithTitle:@"Open rea-video-gui" action:@selector(showEditor:) keyEquivalent:@"o"].target=self;
    [menu addItemWithTitle:@"Quit rea-video-gui" action:@selector(terminate:) keyEquivalent:@"q"];
    item.submenu=menu;
    NSApp.mainMenu=bar;

    NSURL *root = NSBundle.mainBundle.resourceURL;
    NSTask *server = [NSTask new];
    self.worker=server;
    server.executableURL=[root URLByAppendingPathComponent:@"runtime/bin/python3.12"];
    server.currentDirectoryURL=root;
    server.arguments=@[@"-I",@"-B",@"-X",@"utf8",@"app/launch.py",@"--no-browser"];
    self.output=[NSPipe pipe];
    self.buffer=[NSMutableData data];
    server.standardOutput=self.output;
    __weak EditorDelegate *weakSelf=self;
    self.output.fileHandleForReading.readabilityHandler=^(NSFileHandle *reader) {
        NSData *data=reader.availableData;
        if (!data.length) {reader.readabilityHandler=nil;return;}
        dispatch_async(dispatch_get_main_queue(), ^{
            EditorDelegate *me=weakSelf;
            if (!me || me.editor || me.closing) return;
            [me.buffer appendData:data];
            NSString *s=[[NSString alloc] initWithData:me.buffer encoding:NSUTF8StringEncoding];
            if (!s || ![s containsString:@"\n"]) return;
            NSString *line=[s componentsSeparatedByString:@"\n"].firstObject;
            NSURL *url=[NSURL URLWithString:[line componentsSeparatedByString:@" "].lastObject];
            if (![url.scheme isEqualToString:@"http"] || ![url.host isEqualToString:@"127.0.0.1"] || !url.port) {
                [me fail:@"The local editor did not provide a valid address."];
                return;
            }
            me.editor=url;
            [me showEditor:nil];
        });
    };
    server.terminationHandler=^(NSTask *task) {
        dispatch_async(dispatch_get_main_queue(), ^{
            EditorDelegate *me=weakSelf;
            if (!me || me.closing) return;
            if (task.terminationStatus!=0) [me fail:@"The local editor stopped. Run --self-test to check the app."];
            else [NSApp terminate:nil];
        });
    };
    NSError *error=nil;
    if (![server launchAndReturnError:&error]) [self fail:error.localizedDescription];
}
- (void)applicationWillTerminate:(NSNotification *)note {
    self.closing=YES;
    self.output.fileHandleForReading.readabilityHandler=nil;
    if (self.worker.running) [self.worker interrupt];
}
@end

int main(int argc,char **argv) {
    @autoreleasepool {
        // Explicit CLI invocations, including --self-test, stay in the terminal.
        if (argc>1 && !strncmp(argv[1],"--",2)) {
            NSURL *root=NSBundle.mainBundle.resourceURL;
            if (!root || chdir(root.fileSystemRepresentation)!=0) return 1;
            char **args=calloc(argc+7,sizeof(*args));
            if (!args) return 1;
            args[0]="./runtime/bin/python3.12";
            args[1]="-I";args[2]="-B";args[3]="-X";args[4]="utf8";args[5]="app/launch.py";
            for (int i=1;i<argc;i++)args[i+5]=argv[i];
            execv(args[0],args);
            return 1;
        }
        NSApplication *app=[NSApplication sharedApplication];
        __attribute__((objc_precise_lifetime)) EditorDelegate *delegate=[EditorDelegate new];
        app.delegate=delegate;
        [app run];
        app.delegate=nil;
        return 0;
    }
}
