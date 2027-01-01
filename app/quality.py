"""Offline signal checks. Report review markers, not a visual approval."""
import re
import subprocess
import runtime


def inspect(path,timeout=180,expected=()):
    try:
        p=runtime.process([runtime.tool('ffmpeg'),'-nostdin','-hide_banner','-nostats','-threads','2','-i',str(path),
            '-vf','blackdetect=d=0.25:pix_th=0.10,freezedetect=n=-60dB:d=1.2,scale=160:-2,select=gt(scene\\,0.30),showinfo',
            '-af','silencedetect=noise=-50dB:d=1.0,volumedetect,ebur128=peak=true','-f','null','-'],
            capture_output=True,timeout=timeout)
    except (subprocess.TimeoutExpired,OSError):
        return dict(status='unavailable',events=[])
    log=p.stderr.decode(errors='replace')
    if p.returncode:return dict(status='unavailable',events=[])
    events=[]
    for key in ('black_start','freeze_start','silence_start'):
        for v in re.findall(key+r':\s*([\d.e+-]+)',log):
            events.append({'kind':key.split('_')[0],'at':round(float(v),3)})
    detected=[float(t) for t in re.findall(r'pts_time:\s*([\d.e+-]+)',log)]
    if expected:
        for t in expected:
            if not any(abs(x-t)<=0.2 for x in detected):
                events.append(dict(kind='transition',at=t))
    events.sort(key=lambda item:item['at'])
    def last(pattern):
        values=re.findall(pattern,log)
        return float(values[-1]) if values else None
    peak=last(r'Peak:\s*([-\d.]+) dBFS')
    loudness=last(r'I:\s*([-\d.]+) LUFS')
    if peak is not None and peak>=0:events.append(dict(kind='peak',at=None))
    return dict(status='review' if events else 'pass',events=events,detected_cuts=detected,expected_cuts=expected,true_peak_db=peak,lufs=loudness)
