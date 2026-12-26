"""يجمع البيانات والتصميم في ملف واحد: index.html"""
import json,re,unicodedata
from parse import *
rd=lambda *p:open(os.path.join(ROOT,*p),encoding='utf-8').read()
D,M=load();W=world();L=json.loads(rd('data','links.json'));Y=json.loads(rd('data','yt.json')).get('yt',{})
from links import query,Q
import zlib
hash_=lambda s:zlib.crc32(s.encode())
# صور لا تمثل الطبق
SKIP_IMG={'بونيا','دجاج بيري بيري','بولاكا بالكريمة','بيلاو زنجباري','راست (لحم غنم مخمر) بنسخة الحساء','لاب لاب','لا بانديرا','كوتبولار (كرات اللحم السويدية)','سلمون مشوي على خشب الأرز','شوربة إيغوسي','ثمرة خبز مشوية وسمك جاك'}
for c,(n,la,lo) in {'GP':('غوادلوب',16.25,-61.55),'MQ':('مارتينيك',14.65,-61.0),'GF':('غويانا الفرنسية',4.0,-53.0),'RE':('ريونيون',-21.1,55.5),'YT':('مايوت',-12.8,45.2)}.items():
    x,y=proj(la,lo);W[c]=[n,round(x),round(y),1,'']
W['SO'][0]='الصومال'
A=json.loads(rd('data','areas.json'))
clean=lambda s:re.sub('[\u064b-\u0652ـ]','',unicodedata.normalize('NFKD',s.lower()).encode('ascii','ignore').decode() if s.isascii() or re.search('[a-z]',s.lower()) and not re.search('[\u0600-\u06ff]',s) else s.lower()).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ة','ه').replace('ى','ي')
GEN={'food','dish','soup','sauce','recipe','style','fish','chicken','bread','beef','rice','with','stew','cake','المطبوخ','مطبوخ','بالدجاج','الدجاج','دجاج','باللحم','سمك','السمك','لحم','يخنه','شوربه','خبز','نودلز','ارز','مقليه','مشوي','بديل','عماني','يمنيه','عراقيه','مع','دون','بجوز','الهند','كباب','حساء','كعك','صلصه','بصلصه','الفول','السوداني','موز','فطيره'}
def rel(d,t):
    t=clean(t)
    if re.search(r'pork|baboy|guinness|wine|\bbacon\b|خنزير|نبيذ|بيره',t): return False   # الوصفات حلال، فلا تُعرض مقاطع تخالفها في عنوانها
    if d['name'] in Q: return any(clean(w) in t for w in Q[d['name']][1])
    ws=[clean(w) for w in re.split(r'[\s(),،/\'-]+',re.sub(r'\(.*?\)','',d['name'])+' '+re.sub(r'\(.*?\)','',d['wiki'])) if len(w)>2]
    key=[w for w in ws if w not in GEN]
    if key: return any(w in t or (w.startswith('ال') and w[2:] in t) for w in key)
    en=[w for w in ws if w.isascii()];ar=[w for w in ws if not w.isascii()]
    return bool(en) and all(w in t for w in en) or bool(ar) and all(w in t for w in ar)
def sec(s):
    p=[int(x) for x in s.split(':')] if re.fullmatch(r'[\d:]+',s) else [0];return sum(v*60**i for i,v in enumerate(p[::-1]))
# الاسم الإنجليزي: من tools/english.txt، وإلا فعنوان المقال دون ما بين القوسين
EN=dict(l.rstrip('\n').split('|') for l in open(os.path.join(ROOT,'tools','english.txt'),encoding='utf-8') if '|' in l)
assert not set(EN)-{d['name'] for d in D},set(EN)-{d['name'] for d in D}
def eng(d):
    n=EN.get(d['name']) or re.sub(r'\s*\(.*?\)','',d['wiki']);assert n,d['name'];return n[0].upper()+n[1:]
seen={};out=[];noimg={'Earth oven','Lamb and mutton','Conch','Jollof rice'}
for d in D:
    k=d['cc'][0];seen[k]=seen.get(k,0)+1;w=L['wiki'].get(d['wiki']) or {}
    if w.get('dis'): w={}
    im=L['img'].get(w.get('img') or '')
    if im and (re.search(r'\.svg|map|flag|logo',w['img'],re.I) or (w['en'] in noimg and d['wiki'] not in ('Jollof rice',)) or d['name'] in SKIP_IMG): im=None
    v=[x for x in Y.get(query(d),[]) if 60<=sec(x[3])<=3600 and rel(d,x[1])][:2]
    o={q:d[q] for q in('cc','area','name','type','serves','prep','cook','level','desc','ing','steps','secret','tip')}
    o.update(id=f"{k}-{seen[k]}",xy=proj(d['lat'],d['lon']),wiki=d['wiki'],lat=eng(d),en=w.get('en'),ar=w.get('ar'),img=[im['url'],im['by'],im['lic'],w['img']] if im else None,yt=v,top=d['top']);out.append(o)
out.sort(key=lambda o:(not o.pop('top'),not o['img'],hash_(o['id'])))
miss=[c for c in W if c not in A];assert not miss,miss
js='window.WORLD='+json.dumps(W,ensure_ascii=False,separators=(',',':'))+';window.DATA='+json.dumps(dict(D=out,MORE=M,AREA=A),ensure_ascii=False,separators=(',',':'))+';'
h=rd('src','page.html').replace('/*CSS*/',rd('src','style.css')).replace('/*DATA*/',js.replace('</','<\\/')).replace('/*APP*/',rd('src','app.js'))
open(os.path.join(ROOT,'index.html'),'w',encoding='utf-8').write(h)
print(len(out),'وصفة، صور',sum(1 for o in out if o['img']),'، بمقاطع',sum(1 for o in out if o['yt']),'، مقاطع',sum(len(o['yt']) for o in out),'، مقال',sum(1 for o in out if o['en']),'،',len(h.encode())//1024,'KB')
