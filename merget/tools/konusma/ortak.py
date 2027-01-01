"""Cümleler, okunuş ve ham ses klasörü"""
import json,hashlib,re,sys,os,ast
T='/tmp/ses/tts/'; src=open(T+'uret.py').read(); exec(src[src.index('O='):src.index("PH=")])
S=json.load(open(T+'satir.json')); H='/tmp/ses/qw/ham/'; Q='/tmp/ses/qw/'
t=open(Q+'ref.py').read(); i=t.index('R={'); REF={k:v[1] for k,v in eval(t[i+2:t.index('\nos.makedirs')]).items()}
KIM={'mq4':'june','you':'me'}
def duz(t): return re.sub(r'[^\w]','',t.replace('İ','i').replace('I','ı' if re.search('[şğıİ]',t) else 'i').lower())
import difflib
def fark(a,b): return 1-difflib.SequenceMatcher(None,duz(a),duz(b),autojunk=False).ratio()
def sira(L):
    # aynı cümle farklı kişide ayrı; önce 0-1. gece
    return sorted([r for r in S if re.search(r'\w',r[L])],key=lambda r:(r['g'],r['who'],r['en']))
