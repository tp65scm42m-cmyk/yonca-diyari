import sys,json,glob,importlib.util,numpy as np,onnxruntime as ort
sys.path.insert(0,glob.glob('/tmp/claude-0/s/162188586955/scratchpad/tts/v/lib/python3*/site-packages')[0])
from supertonic.core import Supertonic,UnicodeProcessor,Style
M='/tmp/claude-0/s/162188586955/scratchpad/tts/m/'
def engine(th=1):
    o=ort.SessionOptions(); o.intra_op_num_threads=th; o.inter_op_num_threads=1
    S=lambda f:ort.InferenceSession(M+f,o,providers=['CPUExecutionProvider'])
    return Supertonic(json.load(open(M+'tts.json')),UnicodeProcessor(M+'ui.json'),S('duration_predictor.onnx'),S('text_encoder.onnx'),S('vector_estimator.onnx'),S('vocoder.onnx'))
b=open(M+'voice.bin','rb').read(); n=10
TT=np.frombuffer(b,np.float32,n*50*256,48).reshape(n,50,256); DP=np.frombuffer(b,np.float32,n*8*16,48+n*51200).reshape(n,8,16)
def style(i): return Style(TT[i:i+1].copy(),DP[i:i+1].copy())
def say(e,text,i,lang,speed=1.0,steps=10,seed=0):
    np.random.seed(seed); w,d=e([text],i if isinstance(i,Style) else style(i),steps,speed,lang); return w[0][:int(d[0]*e.sample_rate)]
