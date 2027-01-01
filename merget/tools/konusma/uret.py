import sys,re,json,hashlib,os,subprocess; sys.path.insert(0,'/tmp/claude-0/s/162188586955/scratchpad/tts')
from tts import *
part,tot=int(sys.argv[1]),int(sys.argv[2]); R=json.load(open('satir.json')); os.makedirs('ses',exist_ok=True)
CAST={'me':(3,1.0),'nora':(4,.95),'milo':(8,1.08),'earl':(6,.93),'hank':(9,.92),'dale':(7,.98),'radio':(5,1.1),'ruth':(2,1.05),'you':(3,.86),'june':(1,.8),'ellen':(0,1.05),'mq4':(4,.8),'caller':(9,.75)}
O='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); D='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
o='sıfır bir iki üç dört beş altı yedi sekiz dokuz'.split(); d=' on yirmi otuz kırk elli altmış yetmiş seksen doksan'.split(' ')
def en(n): return O[n] if n<20 else D[n//10]+('-'+O[n%10] if n%10 else '') if n<100 else en(n//100)+' hundred'+(' '+en(n%100) if n%100 else '')
def tr(n):
    if n<10: return o[n]
    if n<100: return (d[n//10]+(' '+o[n%10] if n%10 else ''))
    if n<1000: return ((o[n//100]+' ') if n>=200 else '')+'yüz'+(' '+tr(n%100) if n%100 else '')
    return ((tr(n//1000)+' ') if n>=2000 else '')+'bin'+(' '+tr(n%1000) if n%1000 else '')
TR={'June':'Cun','JUNE':'Cun','Hank':'Henk','HANK':'Henk','Dale':'Deyl','DALE':'Deyl','Ruth':'Rut','Earl':'Örl','Milo':'Maylo','MILO':'Maylo','Holloway':'Holovey','Ellen':'Elin','HI MARGET':'Hay Marget','PUNCH ME OUT':'Panç mi aut','R. ALVAREZ':'R Alvarez','T. BECK':'T Bek','S. MOON':'S Mun','Polaroid':'Polaroid','podcast':'podkest','Podcast':'Podkest'}
def norm(t,L):
    t=t.replace('...','… ').replace('\n',' ').strip()
    if L=='tr':
        t=re.sub(r'\b9\. yol',r'dokuzuncu yol',t); t=re.sub(r'\b2\. hat|\b2\. HAT','ikinci hat',t)
        for a,b in TR.items(): t=re.sub(r'\b'+re.escape(a)+r'\b',b,t)
        t=re.sub(r'(\d+):(\d\d)',lambda m:tr(int(m[1]))+' '+tr(int(m[2])),t); t=re.sub(r'\d+',lambda m:tr(int(m[0])),t); t=re.sub(r"(?<=\w)'(?=\w)",'',t); up=lambda m:m[0].replace('I','ı').replace('İ','i').lower()
    else:
        t=t.replace('6 AM','six in the morning').replace('R. ALVAREZ','R Alvarez').replace('T. BECK','T Beck').replace('S. MOON','S Moon'); t=re.sub(r'\b(1[789]|20)(\d\d)\b',lambda m:(en(int(m[1]))+' '+en(int(m[2]))) if m[1]!='20' else 'two thousand '+(en(int(m[2])) if int(m[2]) else ''),t)
        t=re.sub(r'(\d+):(\d\d)',lambda m:en(int(m[1]))+' '+en(int(m[2])),t); t=re.sub(r'\b312\b','three twelve',t); t=re.sub(r'\d+',lambda m:en(int(m[0])),t); up=lambda m:m[0].capitalize()
    t=re.sub(r'\b[A-ZÇĞİÖŞÜ]{2,}\b',up,t); t=t.replace('"','')
    return t[:1].upper()+t[1:] if t[:1]!='…' else t
def key(r): return hashlib.md5((r['who']+'|'+r['en']).encode()).hexdigest()[:10]
PH='highpass=f=380,highpass=f=380,lowpass=f=2900,acrusher=bits=9:mix=0.25,volume=2.2'
def fx(r):
    w,g=r['who'],r['g']
    if w in('ellen','ruth','radio') or w=='nora' and g==4 and 'Room' not in 'x': return PH
    if w=='june': return 'asetrate=41000,aresample=44100,highpass=f=300,lowpass=f=4200,aecho=0.8:0.7:60|130|260:0.35|0.25|0.15'
    if w=='you': return 'asetrate=41500,aresample=44100,aecho=0.85:0.6:22|47:0.3|0.18'
    if w=='mq4': return 'asetrate=36000,aresample=44100,lowpass=f=2600,aecho=0.8:0.7:90|190:0.4|0.25'
    if w=='caller': return 'asetrate=33000,aresample=44100,vibrato=f=5:d=0.25,aecho=0.8:0.7:35|80:0.45|0.3'
    if w=='hank' and g==4: return 'highpass=f=250,lowpass=f=2200,aecho=0.8:0.8:180|340:0.35|0.2'
    return 'highpass=f=80'
if __name__=='__main__':
    e=engine(1); J=[(r,L) for r in R for L in('en','tr')][part::tot]
    for r,L in J:
        f=f'ses/{L}_{key(r)}.mp3'
        if os.path.exists(f): continue
        i,sp=CAST[r['who']]; w=say(e,norm(r[L],L),i,L,sp,10,7); w=w/max(.05,np.sqrt((w**2).mean()))*.1
        a=np.abs(w)>.012; k=np.where(a)[0]; w=w[max(0,k[0]-1300):k[-1]+3500]; w=np.concatenate([w,np.zeros(20000 if 'aecho' in fx(r) else 1500,np.float32)])
        p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','44100','-ac','1','-i','-','-af',fx(r)+',alimiter=limit=0.85:level=0,aresample=24000','-map_metadata','-1','-id3v2_version','0','-write_xing','0','-b:a','32k',f+'.t.mp3'],input=w.astype(np.float32).tobytes()); os.rename(f+'.t.mp3',f)
