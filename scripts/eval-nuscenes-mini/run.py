from pathlib import Path
import sys,json,time,urllib.request
import numpy as np
from scipy.spatial.transform import Rotation
import torch
sys.path.insert(0,'temptool')
import lidar3d as l
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/'datasets/nuscenes-mini'
if not Path('cp.pth').exists():urllib.request.urlretrieve(l.WEIGHTS_URL,'cp.pth')
device='cuda' if torch.cuda.is_available() else 'cpu'
model=l.load_model('cp.pth',device)
def table(name):
 return {x['token']:x for x in json.loads((root/'v1.0-mini'/(name+'.json')).read_text())}
scene,sample,cal,pose,cat,inst=map(table,'scene sample calibrated_sensor ego_pose category instance'.split())
def rot(x):return Rotation.from_quat(np.roll(x['rotation'],-1)).as_matrix()
labels=dict(zip('vehicle.car vehicle.truck vehicle.construction vehicle.bus.bendy vehicle.bus.rigid vehicle.trailer movable_object.barrier vehicle.motorcycle vehicle.bicycle movable_object.trafficcone'.split(),'car truck construction_vehicle bus bus trailer barrier motorcycle bicycle traffic_cone'.split()))
gt={}
for a in table('sample_annotation').values():
 name=cat[inst[a['instance_token']]['category_token']]['name']
 label='pedestrian' if name.split('.')[-1] in ['adult','child','construction_worker','police_officer'] else labels.get(name)
 if label and a['num_lidar_pts']>0:gt.setdefault(a['sample_token'],[]).append((label,a))
out=[]
for d in table('sample_data').values():
 if not d['is_key_frame'] or not d['filename'].startswith('samples/LIDAR_TOP/'):continue
 k=d['sample_token'];s=sample[k];c=cal[d['calibrated_sensor_token']];p=pose[d['ego_pose_token']]
 R=(rot(p)@rot(c)).T;t=rot(p)@c['translation']+p['translation']
 g=[]
 for label,a in gt.get(k,[]):
  v=R@rot(a)[:,0];w,L,h=a['size']
  g.append(dict(label=label,centre=(R@(a['translation']-t)).tolist(),size=[L,w,h],yaw=np.arctan2(v[1],v[0])))
 pts=np.fromfile(root/d['filename'],'<f4').reshape(-1,5)
 start=time.perf_counter()
 boxes=l.detect(model,pts[:,:4],device,0.3)
 out.append(dict(scene=scene[s['scene_token']]['name'],token=k,time=s['timestamp'],file=d['filename'],ms=1000*(time.perf_counter()-start),gt=g,pred=boxes))
 if len(out)%50==0:print(len(out),flush=True)
assert len(out)==404
out.sort(key=lambda x:(x['scene'],x['time']))
Path('results.json').write_text(json.dumps(out))
