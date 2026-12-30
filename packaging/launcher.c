/* Locate the bundled interpreter relative to this launcher, including paths with spaces. */
#ifdef _WIN32
#define UNICODE
#define _UNICODE
#include <stdlib.h>
#include <windows.h>
#include <stdio.h>
#include <wchar.h>
#include <process.h>

int wmain(int argc, wchar_t **argv) {
    static wchar_t path[32768];
    DWORD n=GetModuleFileNameW(NULL,path,32768);
    if (!n || n>=32768) return 1;
    wchar_t *sep=wcsrchr(path,L'\\');
    if (!sep) return 1;
    *sep=0;
    if (!SetCurrentDirectoryW(path)) return 1;
    const wchar_t **args=calloc(argc+8,sizeof(*args));
    if (!args) return 1;
    args[0]=L"runtime\\python.exe";
    args[1]=L"-I";args[2]=L"-B";args[3]=L"-X";args[4]=L"utf8";args[5]=L"app\\launch.py";
    for (int i=1;i<argc;i++) {
        size_t len=wcslen(argv[i]);
        wchar_t *arg=calloc(len+5,sizeof(wchar_t));
        if(!arg || wcschr(argv[i],L'"')) return 1;
        swprintf(arg,len+5,L"\"%ls%ls\"",argv[i],(len&&argv[i][len-1]==L'\\')?L"\\":L"");
        args[i+5]=arg;
    }
    intptr_t result=_wspawnv(_P_WAIT,args[0],args);
    if(result<0){perror("rea-video-gui");return 1;}
    return (int)result;
}
#else
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <limits.h>
#ifdef __APPLE__
#include <mach-o/dyld.h>
#endif

int main(int argc,char **argv){
    char path[PATH_MAX+1];
#ifdef __APPLE__
    uint32_t length=sizeof(path);
    if(_NSGetExecutablePath(path,&length)) return 1;
#else
    ssize_t length=readlink("/proc/self/exe",path,PATH_MAX);
    if(length<1 || length>=PATH_MAX) return 1;
    path[length]=0;
#endif
    char *sep=strrchr(path,'/');
    if(!sep) return 1;
    *sep=0;
    if(chdir(path)) return 1;
#ifdef __APPLE__
    if(chdir("../Resources"))return 1;
#endif
    char **args=calloc(argc+8,sizeof(char*));
    if(!args)return 1;
    args[0]="./runtime/bin/python3.12";
    args[1]="-I";args[2]="-B";args[3]="-X";args[4]="utf8";args[5]="app/launch.py";
    for(int i=1;i<argc;i++)args[i+5]=argv[i];
    execv(args[0],args);
    perror("rea-video-gui");
    return 1;
}
#endif
