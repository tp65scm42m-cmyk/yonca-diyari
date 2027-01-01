import torch,time,soundfile as sf,sys,os,numpy as np,logging,warnings; warnings.filterwarnings('ignore'); logging.disable(50)
from ortak import *; from qwen_tts import Qwen3TTSModel; from faster_whisper import WhisperModel; import librosa
part,tot,th=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); lim=int(sys.argv[4]) if len(sys.argv)>4 else 9999; torch.set_num_threads(th)
m=Qwen3TTSModel.from_pretrained(Q+'b',device_map='cpu',dtype=torch.bfloat16,attn_implementation='sdpa'); W=WhisperModel('/tmp/ses/cb/w',device='cpu',compute_type='int8',cpu_threads=th)
sec=json.load(open(Q+'sec.json')); P={}
def say(who,t,s):
    k=KIM.get(who,who)
    if k not in P: P[k]=m.create_voice_clone_prompt(ref_audio=f"{Q}o/{k}{sec.get(k,1)}.wav",ref_text=REF[k])
    torch.manual_seed(s); w,sr=m.generate_voice_clone(text=t,language='English',voice_clone_prompt=P[k],max_new_tokens=int(40+len(t)*1.6)); return w[0],sr
n=0
for r in (sira('en')[part::tot] if not os.environ.get('DENE') else [r for r in S if any(r['en'].startswith(x) for x in os.environ['DENE'].split('|'))]):
    f=H+'en_'+key(r)+'.flac'
    if os.path.exists(f): continue
    if n>=lim: break
    n+=1; t=norm(r['en'],'en'); best=None
    for s in range(1,5):
        t0=time.time(); w,sr=say(r['who'],t,s*7); g,_=W.transcribe(librosa.resample(w,orig_sr=sr,target_sr=16000),language='en',beam_size=2); h=' '.join(x.text for x in g); d=fark(norm(h.strip() or 'x','en'),t); q=len(w)/sr/(0.7+len(t)*.075); d+=max(0,q-1.9)*.5
        if best is None or d<best[0]: best=(d,w,h)
        if d<.1: break
    sf.write(f+'.t.flac',best[1],sr); os.rename(f+'.t.flac',f); print(r['who'],s,round(best[0],2),round(len(best[1])/sr,1),round(time.time()-t0),'|',t[:60],'|',best[2][:60] if best[0]>.1 else '',flush=True)
