import torch,time,soundfile as sf,os,sys
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); t=time.time()
m=Qwen3TTSModel.from_pretrained('m',device_map='cpu',dtype=torch.bfloat16,attn_implementation='sdpa'); print('yuk',time.time()-t,flush=True)
N="Speaks like a real person in an indie film, natural and intimate, uneven rhythm, small hesitations and audible breaths, not like an announcer. "
R={
'me':("A twenty year old woman with a soft, slightly husky low voice. Tired and uneasy, talking to herself late at night, trying to stay calm but quietly afraid.","Okay... it's just the wind. It's just... the wind. I locked that door, I know I locked it. So why is it open? Come on, Marget. Breathe."),
'nora':("A warm forty five year old nurse with a gentle, weary voice after a long double shift. Kind, a little sad.","Oh, honey, you look exhausted. I just got off a double. You know... some nights I drive past this place and I could swear somebody waves at me."),
'milo':("A nervous, talkative eighteen year old boy with a light, slightly cracking voice. Fast, excited, a bit scared.","Dude, no, listen, listen. I saw it! It was right there, by the trees, and it was, like... tall. Way too tall. I'm not making this up, okay?"),
'earl':("A seventy year old truck driver with a deep gravelly smoker's voice and a slow rural American drawl. Dry and ominous.","Been driving this road for thirty years, miss. Ain't never liked this stretch. There's something in them trees... and it don't sleep."),
'hank':("A kind sixty eight year old widower with a deep, soft, trembling voice. Slow, full of regret.","I come here every night, you know. Same coffee. She asked me to wait, and I... I just drove home. I never forgave myself for that."),
'dale':("A charming but creepy thirty five year old man with a smooth low voice. Smiling while he talks, too friendly, slightly threatening.","Hey there. You must be the new girl, huh? Relax, I don't bite. You're all alone out here tonight... aren't you?"),
'ruth':("A strict fifty five year old female manager with a dry, cold, raspy voice. Impatient, hiding something.","Listen to me. You do the job, you close at six, and you do not go in the back room. Is that clear? Good. Don't call me again."),
'ellen':("A forty eight year old mother with a tender, fragile voice, ill in bed. Worried, close to tears, loving.","Sweetheart? Is that you? I had that dream again. Please... please come home. I can't lose you too."),
'june':("A young female ghost, whispering very close, breathy and broken, slow, sad and frightening.","You came back. You always come back. It's so cold in here... Why didn't anyone wait for me?"),
'you':("A twenty year old woman with a soft husky low voice, unnervingly calm, slow and emotionless, almost smiling.","Look at me. I have your hands. I have your voice. You always come back to this counter... and I am always here."),
'caller':("A very deep, hoarse, inhuman male voice that growls slowly, as if it is learning to speak.","Marget... I can hear you. I can hear you... breathing. Come outside. Come... outside."),
'radio':("A middle aged male small town radio newsreader in the nineteen seventies, serious and tired, reading bad news late at night.","Police are still searching for a young woman last seen on the county road. If you are driving tonight, keep your doors locked."),
}
os.makedirs('o',exist_ok=True)
for k in sys.argv[1:] or R:
    d,x=R[k]
    for s in (1,2):
        torch.manual_seed(s*11); t=time.time(); w,sr=m.generate_voice_design(text=x,language='English',instruct=d+' '+N,max_new_tokens=300); sf.write(f'o/{k}{s}.wav',w[0],sr); print(k,s,sr,round(len(w[0])/sr,1),'sn',round(time.time()-t),flush=True)
