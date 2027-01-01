import sys,time,logging,warnings; warnings.filterwarnings('ignore'); sys.path.insert(0,'../qw')
from ortak import *; import ortak; import torch,numpy as np,soundfile as sf,librosa; from yonet import T as TON,M; from voxcpm import VoxCPM
torch.set_num_threads(4); sel=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else None
m=VoxCPM('m',enable_denoiser=False,optimize=False,device='cpu'); sr=48000; import subprocess; D=subprocess.Popen([sys.executable,'denet.py'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True)
RS=json.load(open('../qw/sec.json')); KIM={'mq4':'june','you':'me'}; X=[(i,r) for i,r in enumerate(S)]
X=[x for x in X if x[0] in sel] if sel else sorted(X,key=lambda x:(x[1]['g'],x[0]))
for i,r in X:
    f=H+'tr_'+key(r)+'.flac'
    if os.path.exists(f): continue
    t=norm(r['tr'],'tr'); c=M[i]; u=re.sub(r'(?<=\w)[.] (?=\w)','... ',t) if c in 'koajqhxz' and len(t)<140 else t; k=KIM.get(r['who'],r['who']); best=None
    for s in range(1,5):
        torch.manual_seed(s*13+i); a=time.time(); w=np.asarray(m.generate(text=f'({TON[c]}){u}',reference_wav_path=f'../qw/o/{k}{RS[k]}.wav',cfg_value=2.0 if s<3 else 2.4,retry_badcase_max_times=1)); sf.write('/dev/shm/d.wav',w,sr); D.stdin.write('/dev/shm/d.wav tr\n'); D.stdin.flush(); h,q=json.loads(D.stdout.readline()); iyi=2.6 if k in('june','caller') else 3.3; d=fark(norm(h or 'x','tr'),t)+max(0,len(w)/sr/(1+len(t)*.095)-2)*.5; hata=d; d=d*5-q
        if best is None or d<best[0]: best=(d,w,h,hata,q)
        if hata<.14 and q>iyi: break
    sf.write(f+'.t.flac',librosa.resample(best[1],orig_sr=sr,target_sr=24000),24000); os.rename(f+'.t.flac',f); print(i,r['who'],c,s,round(best[3],2),round(best[4],1),round(len(best[1])/sr,1),round(time.time()-a),'|',t[:50],'|',best[2][:60] if best[3]>.14 else '',flush=True)
