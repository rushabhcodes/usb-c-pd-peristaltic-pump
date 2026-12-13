#!/usr/bin/python3
import pcbnew as k,sys,collections,math
r=k.LoadBoard(sys.argv[1]);o=k.LoadBoard(sys.argv[2]);con=r.GetConnectivity();old=[t for t in o.GetTracks()if t.GetClass()=='PCB_TRACK']
items=[*r.GetTracks(),*(p for f in r.GetFootprints()for p in f.Pads())];key=lambda t:t.m_Uuid.AsString();lookup={key(t):t for t in items}
def authored(t):
 a=t.GetStart();z=t.GetEnd();dx=z.x-a.x;dy=z.y-a.y;L=math.hypot(dx,dy)
 if not L:return False
 for p in old:
  if p.GetNetname()!=t.GetNetname()or p.GetLayer()!=t.GetLayer()or p.GetWidth()<t.GetWidth():continue
  v=p.GetStart();w=p.GetEnd()
  if max(abs((v.x-a.x)*dy-(v.y-a.y)*dx),abs((w.x-a.x)*dy-(w.y-a.y)*dx))>10*L:continue
  x=((v.x-a.x)*dx+(v.y-a.y)*dy)/(L*L);y=((w.x-a.x)*dx+(w.y-a.y)*dy)/(L*L)
  if min(x,y)<=10/L and max(x,y)>=1-10/L:return True
 return False
allowed={key(t)for t in items if t.GetClass()=='PAD'or(t.GetClass()=='PCB_VIA'and t.GetDrillValue()>=k.FromMM(.3))or(t.GetClass()=='PCB_TRACK'and(t.GetWidth()>=k.FromMM(1.5)or(t.GetWidth()>=k.FromMM(.4)and authored(t))))}
def pad(ref,pin):return next(p for f in r.GetFootprints()if f.GetReference()==ref for p in f.Pads()if p.GetNumber()==str(pin))
def check(a,b):
 s=pad(*a);dest=key(pad(*b));seen={key(s)};q=collections.deque([s])
 while q:
  t=q.popleft()
  if key(t)==dest:return True
  for n in [*con.GetConnectedTracks(t),*con.GetConnectedPads(t)]:
   uid=key(n)
   if uid in lookup and uid in allowed and uid not in seen and n.GetNetname()==s.GetNetname():seen.add(uid);q.append(lookup[uid])
 return False
pairs=[(('J_PD',p),('F_INPUT',1))for p in[7,18]]+[(('F_INPUT',2),('U_EFUSE',p))for p in[1,2]]+[(('U_EFUSE',p),('U_BUCK',2))for p in[15,16]]+[(('L1',2),a)for a in [('C_BUCK_OUT1',1),('C_BUCK_OUT2',1),('C_DRV_BULK',1),('U_DRV',11),('D_REGEN',1)]]+[(('F_INPUT',2),('D_INPUT',1)),(('U_DRV',8),('J_MOTOR',1)),(('U_DRV',10),('J_MOTOR',2))]
results=[(a,b,check(a,b))for a,b in pairs]
for a,b,ok in results:print('PASS'if ok else'FAIL',a,'->',b)
raise SystemExit(0 if all(ok for a,b,ok in results)else 1)
