import json,subprocess,hashlib,concurrent.futures,sys
from pathlib import Path
from urllib.parse import unquote
ROOT=Path(__file__).resolve().parent.parent
lock=json.loads((ROOT/'packaging/dependencies.json').read_text())
def path(url):
    return ROOT/'.cache'/unquote(url.split('/')[-1])
def fetch(item):
    url,h=item
    dest=path(url)
    dest.parent.mkdir(exist_ok=True)
    if not dest.exists():subprocess.run(['curl','-fsSL','--retry','3',url,'-o',str(dest)+'.part'],check=True);Path(str(dest)+'.part').replace(dest)
    with dest.open('rb') as stream:
        if hashlib.file_digest(stream,'sha512' if len(h)==128 else 'sha256').hexdigest()!=h: raise ValueError('Digest mismatch '+dest.name)
    print('verified',dest.name,flush=True)
    return dest
def download(targets):
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        jobs=[pool.submit(fetch,p) for p in set(tuple(x) for t in targets for x in lock[t].values())]
        for job in jobs: job.result()
if __name__=='__main__':download(sys.argv[1:] or lock)
