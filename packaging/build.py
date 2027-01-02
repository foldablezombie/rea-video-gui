"""Build portable directories from the pinned runtime archives. Run with Python 3.12+."""
import argparse, hashlib, json, os, plistlib, shutil, stat, subprocess, sys, tarfile, zipfile
from pathlib import Path
from fetch import ROOT,download,lock,path
VERSION='0.4.10'
OUT=ROOT/'builds'
PRODUCT='rea-video-gui'

def run(*argv):
    print('>',*argv,flush=True)
    subprocess.run([str(x) for x in argv],check=True)

def make_launcher(target,dest):
    # Cargo builds the native shell on the target host. No Node runtime or
    # framework-specific packaging CLI is needed for the existing UI.
    import platform
    native={'Darwin':'macos-arm64','Windows':'windows-x64','Linux':'linux-x64'}.get(platform.system())
    cpu=platform.machine().lower()
    if target!=native or cpu not in (('arm64','aarch64') if target=='macos-arm64' else ('x86_64','amd64')):
        raise ValueError(f'Build {target} on its target OS and architecture')
    if target=='macos-arm64':
        # Prefer the CLT default SDK when multiple Xcode SDKs coexist.
        sdk=Path(subprocess.check_output(['xcode-select','-p'],text=True).strip())/'SDKs/MacOSX.sdk'
        if sdk.is_dir():os.environ.setdefault('SDKROOT',str(sdk))
        os.environ.setdefault('MACOSX_DEPLOYMENT_TARGET','11.0')
    manifest=ROOT/'src-tauri/Cargo.toml'
    cargo_out=ROOT/'.cache/target'
    run('cargo','build','--release','--locked','--manifest-path',manifest,'--target-dir',cargo_out)
    binary=cargo_out/'release'/(PRODUCT+('.exe' if target=='windows-x64' else ''))
    shutil.copy2(binary,dest)
    dest.chmod(0o755)

def prepare_launcher(target,runtime):
    mac=target=='macos-arm64'
    ext='.exe' if target=='windows-x64' else ''
    if mac:
        (runtime.parent/'MacOS').mkdir(exist_ok=True)
        with (runtime.parent/'Info.plist').open('wb') as f:
            plistlib.dump(dict(CFBundleName=PRODUCT,CFBundleExecutable=PRODUCT,CFBundleDisplayName=PRODUCT,
                CFBundleIdentifier='local.rea-video-gui.tauri',CFBundleVersion='0.4.10',
                CFBundleIconFile='rea.icns',NSHighResolutionCapable=True,
                NSAppTransportSecurity=dict(NSAllowsLocalNetworking=True),
                CFBundleShortVersionString=VERSION,CFBundlePackageType='APPL',LSMinimumSystemVersion='11.0',
                LSUIElement=False),f)
        shutil.copy2(ROOT/'src-tauri/icons/rea.icns',runtime/'rea.icns')
    launcher=(runtime.parent/'MacOS'/PRODUCT if mac else runtime/(PRODUCT+ext))
    make_launcher(target,launcher)

def stage(target):
    windows=target.startswith('windows')
    mac=target=='macos-arm64'
    ext='.exe' if windows else ''
    base=OUT/f'{PRODUCT}-{VERSION}-{target}'
    runtime=base/(PRODUCT+'.app/Contents/Resources') if mac else base
    runtime.mkdir(parents=True,exist_ok=True)
    files={k:path(v[0]) for k,v in lock[target].items()}
    deps=runtime/'runtime'
    if not (deps/'REA_READY').is_file():
        if deps.exists():shutil.rmtree(deps)
        # Linux terminfo aliases collide on case-insensitive hosts. No TUI is used.
        stage_dir=runtime/'python'
        if stage_dir.exists():shutil.rmtree(stage_dir)
        with tarfile.open(files['python']) as tar:
            members=(m for m in tar if not m.name.startswith('python/share/terminfo'))
            tar.extractall(runtime,members=members,filter='data')
        (runtime/'python').rename(deps)
        site=deps/('Lib/site-packages' if windows else 'lib/python3.12/site-packages')
        site.mkdir(parents=True,exist_ok=True)
        for k in ('PyYAML','pillow'):
            with zipfile.ZipFile(files[k]) as z:z.extractall(site)
        for item in site.glob('pip*'):
            if item.is_dir():shutil.rmtree(item)
        for item in (deps/'include',deps/'lib/python3.12/test',deps/'Lib/test'):
            if item.is_dir():shutil.rmtree(item)
        (deps/'REA_READY').write_text(VERSION)
    tools=runtime/'bin'
    tools.mkdir(exist_ok=True)
    for name in ('ffmpeg','ffprobe'):
        binary=tools/(name+ext)
        if 'ffprobe' in files:
            with tarfile.open(files[name]) as t:
                member=next(m for m in t if Path(m.name).name==name and m.isfile())
                with t.extractfile(member) as source,binary.open('wb') as out:shutil.copyfileobj(source,out)
        else:
            with zipfile.ZipFile(files['ffmpeg']) as z:
                key=next(k for k in z.namelist() if Path(k).name==binary.name)
                with z.open(key) as source,binary.open('wb') as out:shutil.copyfileobj(source,out)
        binary.chmod(0o755)
        if mac:run('codesign','--force','--sign','-',binary)
    sync(target)
    return base

def sync(target):
    base=OUT/f'{PRODUCT}-{VERSION}-{target}'
    payload=base/(PRODUCT+'.app/Contents/Resources') if target=='macos-arm64' else base
    if not (payload/'runtime/REA_READY').exists():raise ValueError('Stage the runtime first')
    prepare_launcher(target,payload)
    (payload/'runtime/REA_READY').write_text(VERSION)
    shutil.copytree(ROOT/'app',payload/'app',dirs_exist_ok=True,ignore=shutil.ignore_patterns('__pycache__','*.pyc','.DS_Store'))
    shutil.copy2(ROOT/'i18n/assets/sample/Sail-edit.mp4',payload/'app/Sail-edit.mp4')
    shutil.copytree(ROOT/'i18n',base/'i18n',dirs_exist_ok=True)
    for name in ('README.md','ROADMAP.md','DESIGN.md','AGENTS.md','THIRD_PARTY.md'):
        if (ROOT/name).is_file():shutil.copy2(ROOT/name,base/name)
    shutil.copytree(ROOT/'packaging/licenses',base/'licenses',dirs_exist_ok=True)
    shutil.copy2(ROOT/'packaging/dependencies.json',base/'dependencies.json')
    if target=='macos-arm64':
        for binary in (payload.parent/'MacOS'/PRODUCT, payload/'runtime/bin/python3.12',
                       payload/'bin/ffmpeg', payload/'bin/ffprobe'):
            if subprocess.check_output(['lipo','-archs',binary],text=True).strip()!='arm64':
                raise ValueError(f'Expected an ARM64-only executable: {binary}')
        run('codesign','--force','--sign','-',base/(PRODUCT+'.app'))
    return base

def archive(base,target,output=OUT):
    output.mkdir(parents=True,exist_ok=True)
    if target.startswith('linux'):
        out=output/(base.name+'.tar.gz')
        with tarfile.open(out,'w:gz',compresslevel=4) as tar:tar.add(base,arcname=base.name)
    else:
        out=output/(base.name+'.zip')
        if target=='macos-arm64':
            if out.exists():out.unlink()
            run('ditto','-c','-k','--norsrc','--keepParent',base,out)
        else:
            with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
                for item in base.rglob('*'):
                    if item.is_file():z.write(item,item.relative_to(base.parent))
    with out.open('rb') as f:digest=hashlib.file_digest(f,'sha256').hexdigest()
    (output/(out.name+'.sha256')).write_text(f'{digest}  {out.name}\n',encoding='utf8')
    print(out,digest,flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('target',choices=lock)
    parser.add_argument('--refresh',action='store_true',help='Reuse the staged runtime')
    parser.add_argument('--no-archive',action='store_true')
    args=parser.parse_args()
    if args.refresh:
        base=sync(args.target)
    else:
        download([args.target])
        base=stage(args.target)
    if not args.no_archive:archive(base,args.target)
