"""يجلب لكل طبق: مقال ويكيبيديا وصورته ورخصتها، ومقاطع يوتيوب. النتيجة في data/links.json، ولا يعيد جلب الموجود."""
import re,sys,time,json,requests,html,threading
from concurrent.futures import ThreadPoolExecutor
from parse import *
OUT=os.path.join(ROOT,'data','links.json')
if 'yt' in sys.argv: OUT=OUT.replace('links.json','yt.json')
L=json.load(open(OUT,encoding='utf-8')) if os.path.exists(OUT) else {}
D,_=load();S=requests.Session();S.headers['User-Agent']='food-atlas-build/1.0'
def api(u,P):
    # تلتزم بمهلة ويكيميديا عند تجاوز الحد
    for _ in range(5):
        r=S.get(u,params=P,timeout=30)
        if r.status_code!=429: r.raise_for_status();time.sleep(2);return r.json()['query']
        time.sleep(int(r.headers.get('retry-after') or 20)+2)
    raise SystemExit('ويكيميديا ترفض الطلبات الآن، أعد التشغيل لاحقا')
strip=lambda s:re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',s or ''))).strip()
def wiki():
    T=sorted({d['wiki'] for d in D if d['wiki'] and d['wiki'] not in L.get('wiki',{})});W=L.setdefault('wiki',{})
    for i in range(0,len(T),40):
        P=dict(action='query',format='json',redirects=1,titles='|'.join(T[i:i+40]),prop='pageimages|langlinks|pageprops',piprop='name',pilimit=50,lllang='ar',lllimit='max',ppprop='disambiguation')
        q=api('https://en.wikipedia.org/w/api.php',P);mp={}
        for k in ('normalized','redirects'):
            for r in q.get(k,[]): mp[r['from']]=r['to']
        pg={p['title']:p for p in q['pages'].values()}
        for t in T[i:i+40]:
            x=t
            while x in mp and mp[x]!=x: x=mp[x]
            p=pg.get(x)
            if not p or 'missing' in p: W[t]=None;continue
            W[t]=dict(en=x,ar=(p.get('langlinks') or [{}])[0].get('*'),img=p.get('pageimage'),dis='disambiguation' in p.get('pageprops',{}))
    I=L.setdefault('img',{});F=sorted({w['img'] for w in W.values() if w and w['img'] and w['img'] not in I})
    for i in range(0,len(F),40):
        q=api('https://commons.wikimedia.org/w/api.php',dict(action='query',format='json',titles='|'.join('File:'+f for f in F[i:i+40]),prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=500,iiextmetadatafilter='Artist|LicenseShortName'))
        nm={r['to']:r['from'] for r in q.get('normalized',[])}
        for p in q['pages'].values():
            f=nm.get(p['title'],p['title'])[5:];ii=p.get('imageinfo')
            I[f]=dict(url=ii[0]['thumburl'].split('?')[0],by=strip(ii[0]['extmetadata'].get('Artist',{}).get('value'))[:60],lic=strip(ii[0]['extmetadata'].get('LicenseShortName',{}).get('value'))) if ii else None
# عبارات بحث أدق لأطباق اسمها عام: الاسم|البحث|كلمات يجب أن يحويها العنوان
Q={x[0]:(x[1],x[2].split(',')) for x in (l.strip().split('|') for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'queries.txt'),encoding='utf-8')) if len(x)==3}
def query(d):
    if d['name'] in Q: return Q[d['name']][0]
    if d['file'][:2] in('01','02') or not d['wiki']: return 'طريقة عمل '+re.sub(r'\(.*?\)','',d['name']).strip()+(' ' + W0[d['cc'][0]][0] if d['cc'][0] in W0 else '')
    return re.sub(r'\(.*?\)','',d['wiki']).strip()+' recipe'
W0=world();stop=threading.Event()
def yt(d):
    k=query(d);Y=L.setdefault('yt',{})
    if k in Y or stop.is_set(): return
    try:
        r=requests.get('https://www.youtube.com/results',params=dict(search_query=k,hl='ar'),headers={'User-Agent':'Mozilla/5.0'},timeout=30)
        i=r.text.find('ytInitialData = ')
        if r.status_code!=200 or 'sorry/index' in r.url: stop.set();print('رفض يوتيوب',r.status_code);return
        if i<0: print('صفحة ناقصة',k);return
        J=json.JSONDecoder().raw_decode(r.text[i+16:])[0]
        res=[]
        def walk(o):
            if isinstance(o,dict):
                if 'videoRenderer' in o:
                    v=o['videoRenderer'];res.append([v['videoId'],''.join(x['text'] for x in v['title']['runs']),''.join(x['text'] for x in v.get('ownerText',{}).get('runs',[])),v.get('lengthText',{}).get('simpleText','')])
                else: [walk(x) for x in o.values()]
            elif isinstance(o,list): [walk(x) for x in o]
        walk(J);time.sleep(.5);Y[k]=res[:8]
    except Exception as e: print('خطأ',k,type(e).__name__)
if __name__=='__main__':
    if 'yt' not in sys.argv: wiki()
    if 'yt' in sys.argv:
        a=int(sys.argv[2]);b=int(sys.argv[3])
        with ThreadPoolExecutor(3) as ex: list(ex.map(yt,D[a:b]))
    json.dump(L,open(OUT,'w',encoding='utf-8'),ensure_ascii=False,indent=0)
    if 'yt' in sys.argv: print('يوتيوب',len(L['yt']));raise SystemExit
    W=L['wiki'];print('مفقود:',[t for t,w in W.items() if not w]);print('توضيح:',[t for t,w in W.items() if w and w['dis']])
    print('تحويلات:',[(t,w['en']) for t,w in W.items() if w and w['en'].lower()!=t.lower()]);print('صور',sum(1 for v in L['img'].values() if v),'بلا صورة',sum(1 for w in W.values() if w and not w['img']));print('يوتيوب',len(L.get('yt',{})))
