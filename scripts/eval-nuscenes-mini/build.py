import json,sys,base64,csv,math
import numpy as np
from pathlib import Path
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/'datasets/nuscenes-mini'
data=json.loads(Path('results.json').read_text())
rows=[]
for scene in sorted(set(f['scene'] for f in data))+['Total']:
 frames=[f for f in data if scene in (f['scene'],'Total')]
 tp=n=m=0
 for f in frames:
  left=list(f['gt']);m+=len(left)
  for b in f['pred']:
   n+=1
   dist,i=min([(math.dist(b['centre'][:2],a['centre'][:2]),i) for i,a in enumerate(left) if b['label']==a['label']],default=(99,0))
   if dist<=2:tp+=1;left.pop(i)
 rows.append([scene,len(frames),m,n,tp,n-tp,m-tp,*[round(100*x,2) for x in (tp/n,tp/m,2*tp/(m+n))],round(np.median([f['ms'] for f in frames]),1)])
head='Scene Frames GT Output TP FP FN Precision(%) Recall(%) F1(%) Median(ms)'.split()
with open('metrics.csv','w',newline='') as file:csv.writer(file).writerows([head]+rows)
table='| '+' | '.join(head)+' |\n|'+'---|'*len(head)+'\n'
for row in rows:table+='| '+' | '.join(map(str,row))+' |\n'
Path('S3.md').write_text(Path('report.md').read_text(encoding='utf8').replace('TABLE_HERE',table),encoding='utf8')
print(rows)
demo=[f for f in data if f['scene']=='scene-0061']
for f in demo:
 p=np.fromfile(root/f['file'],'<f4').reshape(-1,5)[:,:3]
 f['points']=base64.b64encode(np.round(p*100).astype('<i2')).decode()
Path('demo.html').write_text(Path('viewer.html').read_text(encoding='utf8').replace('DATA_HERE',json.dumps(demo)),encoding='utf8')
