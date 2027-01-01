"""ayrı süreç: stdin'den wav yolu + dil, stdout'a json"""
import sys,json,numpy as np,soundfile as sf,librosa,onnxruntime as ort
from faster_whisper import WhisperModel
W=WhisperModel('/tmp/ses/cb/w',device='cpu',compute_type='int8',cpu_threads=4); c=ort.SessionOptions(); c.intra_op_num_threads=4; c.add_session_config_entry('session.intra_op.allow_spinning','0'); U=ort.InferenceSession('/tmp/ses/cb/mos/u.onnx',c,providers=['CPUExecutionProvider'])
for l in sys.stdin:
    p,L=l.split(); w,sr=sf.read(p,dtype='float32'); y=librosa.resample(w,orig_sr=sr,target_sr=16000); q=float(U.run(None,{'wave':y[None,:160000].astype(np.float32)})[0][0]); g,_=W.transcribe(y,language=L,beam_size=2,condition_on_previous_text=False); print(json.dumps([' '.join(x.text for x in g).strip(),q]),flush=True)
