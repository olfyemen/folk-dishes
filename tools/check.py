import re,sys
from collections import Counter
from parse import *
D,M=load();W=world()
def bb(c):
    P=[];x=y=0
    for cmd,a in re.findall(r'([Mlz])([^Mlz]*)',W[c][4]):
        if cmd=='z':continue
        n=[float(v) for v in re.findall(r'-?[\d.]+',a)]
        x,y=n if cmd=='M' else (x+n[0],y+n[1]);P.append((x,y))
    X=[p[0] for p in P] or [W[c][1]];Y=[p[1] for p in P] or [W[c][2]]
    return min(X),max(X),min(Y),max(Y)
extra={'GP','MQ','RE','GF','YT'}
print(len(D),'وصفة',sum(map(len,M.values())),'اسم إضافي')
cc={c for d in D for c in d['cc']}
print('بلا وصفة:',[(c,W[c][0]) for c in W if c not in cc]);print('رمز مجهول:',(cc|set(M))-set(W)-extra);print('بلا أسماء:',[c for c in cc if c not in M])
for d in D:
    x,y=proj(d['lat'],d['lon'])
    if not any(c in extra or (lambda b:b[0]-4<=x<=b[1]+4 and b[2]-4<=y<=b[3]+4)(bb(c)) for c in d['cc']): print('موقع؟',d['name'],d['cc'],(x,y),bb(d['cc'][0]))
    if d['type'] not in 'ألسشخنبفح': print('نوع؟',d['name'],d['type'])
    if len(d['steps'])<3 or len(d['ing'])<3: print('قصيرة',d['name'])
    if re.search('[a-zа-яA-Z]',d['desc']+d['secret']+' '.join(d['ing']+d['steps'])): print('لاتيني',d['name'])
print('مكرر',[k for k,v in Counter(d['name'] for d in D).items() if v>1]);print(Counter(d['type'] for d in D),Counter(d['level'] for d in D))
for d in D:
    t=d['name']+d['desc']+' '.join(d['ing']);
    for w in ('خنزير','نبيذ','بيرة','روم '):
        if w in ' '.join(d['ing']): print('محظور',w,d['name'])
