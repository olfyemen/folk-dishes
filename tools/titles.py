"""يطبع عناوين المقاطع المختارة للأطباق ذات البحث الخاص، للمراجعة."""
import json,sys
from parse import *
s=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read();i=s.index('window.DATA=')+12
D=json.JSONDecoder().raw_decode(s[i:])[0]['D'];n={l.split('|')[0] for l in open(os.path.join(ROOT,'tools','queries.txt'),encoding='utf-8')}
print('غير موجود:',n-{d['name'] for d in D})
for d in D:
    if 'all' in sys.argv or d['name'] in n: print('*',d['name'][:20],'|',' ## '.join(v[1][:48] for v in d['yt']))
