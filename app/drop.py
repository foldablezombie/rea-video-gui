"""Import a browser directory when the browser withholds the original path."""
import hashlib
import json
import re
import shutil
import tempfile
from pathlib import Path

import projects
import analysis_store
import runtime

INVALID='폴더를 읽지 못했습니다. 폴더 선택을 사용해 주세요.'
NOSPACE='복사할 공간이 부족합니다. 폴더 선택으로 원본을 여세요.'
ALLOWED=projects.VIDEO | {'.'+ext for ext in analysis_store.TYPES} | {'.md','.yaml','.json','.png','.jpg','.jpeg','.webp'}


def component(name):
    # Names come from an untrusted browser, including on Windows.
    if (not isinstance(name,str) or not name or name.startswith('.') or
            name.endswith((' ','.')) or re.search(r'[\x00-\x1f/\\:]',name) or
            Path(name).is_reserved()):
        raise ValueError(INVALID)
    return name


def receive(stream, size, header_size):
    if not 0 < header_size <= min(size, 3*1024**2):
        raise ValueError(INVALID)
    header=json.loads(stream.read(header_size))
    name=component(header['name'])
    entries=header['files']
    if not isinstance(entries,list) or not 0 < len(entries) <= 20000:
        raise ValueError(INVALID)
    paths=[]
    for relative,n in entries:
        parts=relative.split('/')
        if len(parts)>12 or type(n)!=int or n<0:
            raise ValueError(INVALID)
        path=Path(*(component(part) for part in parts))
        if path.suffix.lower() not in ALLOWED:
            raise ValueError(INVALID)
        paths.append((path,n))
    total=sum(n for _,n in paths)
    if total!=size-header_size:
        raise ValueError(INVALID)
    cache=runtime.DATA/'imports'
    cache.mkdir(parents=True,exist_ok=True)
    if total>shutil.disk_usage(cache).free:
        raise ValueError(NOSPACE)
    with tempfile.TemporaryDirectory(dir=cache) as staging:
        root=Path(staging)/name
        digest=hashlib.sha256(json.dumps([name,entries],ensure_ascii=False).encode())
        for relative,remaining in paths:
            target=root/relative
            target.parent.mkdir(parents=True,exist_ok=True)
            with target.open('xb') as output:
                while remaining:
                    chunk=stream.read(min(remaining,1024*1024))
                    if not chunk:raise ValueError(INVALID)
                    digest.update(chunk)
                    output.write(chunk)
                    remaining-=len(chunk)
        # Publish only a complete, scannable project. Identical drops share history.
        projects.list_options(str(root))
        destination=cache/digest.hexdigest()/name
        destination.parent.mkdir(exist_ok=True)
        if not destination.exists():
            try:root.rename(destination)
            except OSError:
                if not destination.is_dir():raise
        return str(destination)
