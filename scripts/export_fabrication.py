#!/usr/bin/env python3
"""Package unchanged native tsci Gerbers after drill/outline reconciliation."""
import hashlib,json,re,zipfile
from pathlib import Path

root=Path(__file__).resolve().parents[1]
out=root/'output'; target=out/'fabrication';target.mkdir(exist_ok=True)
circuit=json.loads((out/'pump-controller.circuit.json').read_text())
files=['F_Cu.gbr','In1_Cu.gbr','In2_Cu.gbr','B_Cu.gbr','F_Mask.gbr','B_Mask.gbr','F_SilkScreen.gbr','B_SilkScreen.gbr','Edge_Cuts.gbr','drill-L1-L4.drl','drill_npth.drl']
def drills(data):
 tools={};current=None;result=[]
 for line in data.decode().splitlines():
  tool=re.fullmatch(r'T(\d+)C([\d.]+)',line)
  if tool:tools[tool[1]]=float(tool[2]);continue
  tool=re.fullmatch(r'T(\d+)',line)
  if tool:current=tool[1];continue
  match=re.fullmatch(r'(G85)?X([-\d.]+)Y([-\d.]+)',line)
  if not match:continue
  x,y=float(match[2]),float(match[3])
  if match[1]:
   last=result[-1];last['x']=(last['x']+x)/2;last['y']=(last['y']+y)/2;last['slot']=True
  else:result.append(dict(x=x,y=y,diameter=tools[current],slot=False))
 return result
counts={}
with zipfile.ZipFile(out/'pump-controller-gerbers.zip') as z:
 data={n:z.read(n) for n in files}
 assert b'X-30000000Y-30000000D02*' in data['Edge_Cuts.gbr']
 assert b'X030000000Y030000000D01*' in data['Edge_Cuts.gbr']
 for plated,name in [(True,'drill-L1-L4.drl'),(False,'drill_npth.drl')]:
  actual=drills(data[name]);expected=[]
  for p in circuit:
   if p['type']==('pcb_hole' if not plated else 'pcb_via'):
    expected.append(dict(x=p['x'],y=p['y'],diameter=p.get('hole_diameter'),slot=False))
   elif plated and p['type']=='pcb_plated_hole':
    expected.append(dict(x=p['x'],y=p['y'],diameter=p.get('hole_diameter',min(p.get('hole_width',999),p.get('hole_height',999))),slot=p['shape']=='pill' and abs(p.get('hole_width',0)-p.get('hole_height',0))>1e-6))
  assert len(actual)==len(expected),(name,len(actual),len(expected))
  counts[name]=dict(holes=len(actual),slots=sum(a['slot'] for a in actual))
  for e in expected:
   matches=[a for a in actual if abs(a['x']-e['x'])<=0.00055 and abs(a['y']-e['y'])<=0.00055 and abs(a['diameter']-e['diameter'])<=0.000001 and a['slot']==e['slot']]
   assert len(matches)==1,(name,e,matches)
  print(name,':',len(actual),'matched native holes; slots',sum(a['slot'] for a in actual))
 for name,value in data.items():(target/name).write_bytes(value)
manifest=dict(scope='bare PCB fabrication review; no ordering authorization',circuit_sha256=hashlib.sha256((out/'pump-controller.circuit.json').read_bytes()).hexdigest(),outline_mm=[60,60],layers=4,through_plated_holes=counts['drill-L1-L4.drl']['holes'],nonplated_holes=counts['drill_npth.drl']['holes'],plated_slots=counts['drill-L1-L4.drl']['slots'],files={n:hashlib.sha256(v).hexdigest() for n,v in data.items()})
(target/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
with zipfile.ZipFile(out/'pump-controller-bare-pcb.zip','w',zipfile.ZIP_DEFLATED) as z:
 for n in files+['manifest.json','README.md']:z.write(target/n,n)
print('Packaged 11 unchanged native copper/mask/silkscreen/outline/drill files plus notes/hashes; assembly BOM/CPL excluded')
