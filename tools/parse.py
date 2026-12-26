import re,glob,json,math,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORLD=os.path.join(ROOT,'data','world.js')
if not os.path.exists(WORLD): WORLD=os.path.join(os.path.dirname(ROOT),'القصص الأسطورية','data','world.js')
def world():
    s=open(WORLD,encoding='utf-8').read()
    return json.loads(re.search(r'window\.WORLD = (\{.*\})',s,re.S).group(1))
def proj(lat,lon):
    """إسقاط Natural Earth بنفس مقاس خريطة world.js"""
    p,l=math.radians(lat),math.radians(lon);q=p*p;f=q*q;R=365.6
    x=l*(0.8707-0.131979*q+f*(-0.013791+f*(0.003971*q-0.001529*f)))
    y=p*(1.007226+q*(0.015085+f*(-0.044475+0.028874*q-0.005916*f)))
    return round(1000+R*x,1),round(560-R*y,1)
def expand(s): return s.replace('م.ك','ملعقة كبيرة').replace('م.ص','ملعقة صغيرة')
def load():
    dishes,more=[],{}
    for f in sorted(glob.glob(os.path.join(ROOT,'data','*.txt'))):
        L=[x.strip() for x in open(f,encoding='utf-8') if x.strip()];i=0
        while i<len(L):
            if L[i][0]=='@':
                c,t=L[i][1:].strip().split('|');more[c]=[x.strip() for x in t.split('،') if x.strip()];i+=1;continue
            assert L[i][0]=='#',(f,L[i][:60])
            h=[x.strip() for x in L[i][1:].split('|')];assert len(h)==11,(f,L[i])
            b=L[i+1:i+6];assert len(b)==5 and all(x[0] not in '#@' for x in b),(f,L[i])
            la,lo=map(float,h[2].split(','))
            dishes.append(dict(cc=h[0].split(','),area=h[1],lat=la,lon=lo,name=h[3],wiki='' if h[4]=='-' else h[4],type=h[5],serves=int(h[6]),prep=int(h[7]),cook=int(h[8]),level=int(h[9]),top=h[10]=='*',desc=b[0],ing=[expand(x.strip()) for x in b[1].split('؛')],steps=[expand(x.strip()) for x in b[2].split('/')],secret=b[3],tip=b[4],file=os.path.basename(f)));i+=6
    return dishes,more
