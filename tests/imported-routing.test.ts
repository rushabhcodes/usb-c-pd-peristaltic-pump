import { test, expect } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

// Compare final native copper to the genuine external-session import. The
// renderer may add port IDs, but it must preserve coordinates, layers and drills.
const c:any[]=JSON.parse(readFileSync(process.env.CIRCUIT_JSON??'dist/index/circuit.json','utf8'))
const packet=JSON.parse(readFileSync('routing/route-packet.json','utf8'))
const of=(type:string)=>c.filter(p=>p.type===type)
const ground=of('source_net').find(n=>n.name==='GND').source_net_id
const near=(a:number,b:number)=>expect(Math.abs(a-b)).toBeLessThanOrEqual(1e-6)

test('native copper preserves the real session wires and through-via geometry',()=>{
 const artifacts:Record<string,string>={'circuit.json':'authored.circuit.json','pump.kicad_pcb':'pump.kicad_pcb','pump.ses':'pump.ses','pump.dsn':'pump.dsn'}
 for(const [key,path]of Object.entries(artifacts))expect(createHash('sha256').update(readFileSync('routing/'+path)).digest('hex'),path).toBe(packet.provenance[key])
 expect(packet.traces.length).toBeGreaterThan(0)
 for(const [i,t]of packet.traces.entries()){
  const native=of('pcb_trace').find(p=>p.pcb_trace_id===`freerouting_${i}`)
  expect(native,`session polyline ${i}`).toBeDefined();expect(native.route).toHaveLength(t.route.length)
  for(let j=0;j<t.route.length;j++){
   const p=t.route[j],q=native.route[j]
   if(p.route_type==='wire'){
    expect(q.route_type).toBe('wire');expect(q.layer).toBe(p.layer);near(q.x,p.x);near(q.y,p.y);near(q.width,p.width)
   }else{
    expect(p.route_type).toBe('through_obstacle');expect(q.route_type).toBe('through_pad')
    expect(q.start_layer).toBe(p.from_layer);expect(q.end_layer).toBe(p.to_layer)
    for(const axis of ['x','y']){near(q.start[axis],p.start[axis]);near(q.end[axis],p.end[axis])}
   }
  }
 }
 for(const v of packet.vias){
  const net=of('source_net').find(n=>n.name===v.net).source_net_id
  const matches=of('pcb_via').filter(p=>Math.hypot(p.x-v.x,p.y-v.y)<1e-6&&p.source_net_id===net)
  expect(matches,`real via ${v.net} ${v.x},${v.y}`).toHaveLength(1)
  const p=matches[0];near(p.hole_diameter,v.hole_diameter);near(p.outer_diameter,v.outer_diameter)
  expect([...p.layers].sort()).toEqual(['bottom','inner1','inner2','top'])
 }
})

function inRing(x:number,y:number,vertices:any[]):boolean{
 let inside=false
 for(let i=0,j=vertices.length-1;i<vertices.length;j=i++){
  const a=vertices[i],b=vertices[j]
  if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)inside=!inside
 }
 return inside
}
const covered=(p:any,x:number,y:number)=>inRing(x,y,p.brep_shape.outer_ring.vertices)&&!p.brep_shape.inner_rings.some((r:any)=>inRing(x,y,r.vertices))

test('existing-via traversals contact actual connected L2 ground copper',()=>{
 const planes=of('pcb_copper_pour').filter(p=>p.layer==='inner1'&&p.source_net_id===ground)
 expect(planes).toHaveLength(1) // One connected L2 reference, not disconnected islands.
 expect(packet.ground_plane_contacts.length).toBeGreaterThan(0)
 for(const contact of packet.ground_plane_contacts){
  const via=of('pcb_via').find(v=>Math.hypot(v.x-contact.x,v.y-contact.y)<1e-6&&v.source_net_id===ground)
  expect(via).toBeDefined();expect(via.layers).toContain(contact.wire_layer);expect(via.layers).toContain('inner1')
  // Check an annular contact ring, rather than the drilled-out centre.
  const r=(via.outer_diameter+via.hole_diameter)/4
  const samples=Array.from({length:24},(_,i)=>({x:via.x+r*Math.cos(i*Math.PI/12),y:via.y+r*Math.sin(i*Math.PI/12)}))
  expect(planes.some(p=>samples.every(q=>covered(p,q.x,q.y))),`GND barrel ${via.x},${via.y}`).toBe(true)
 }
})
