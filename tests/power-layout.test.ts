import { test, expect } from 'bun:test'
import { readFileSync } from 'node:fs'

// Inspect real tsci output. This guards supply ownership and the critical local
// loops; it does not substitute for full DRC or prototype power qualification.
const c:any[]=JSON.parse(readFileSync(process.env.CIRCUIT_JSON??'dist/index/circuit.json','utf8'))
const of=(type:string)=>c.filter(x=>x.type===type)
const components=new Map(of('source_component').map(x=>[x.name,x]))
const parent=new Map<string,string>()
function root(id:string):string { const p=parent.get(id);if(!p){parent.set(id,id);return id}if(p===id)return id;const r=root(p);parent.set(id,r);return r }
for(const t of of('source_trace')){
 const ids=[...(t.connected_source_port_ids??[]),...(t.connected_source_net_ids??[])]
 for(const id of ids.slice(1))parent.set(root(id),root(ids[0]))
}
const net=(name:string)=>root(of('source_net').find(x=>x.name===name).source_net_id)
const port=(name:string,pin:number)=>of('source_port').find(x=>x.source_component_id===components.get(name).source_component_id&&Number(x.pin_number)===pin)
const members=(name:string)=>of('source_port').filter(p=>root(p.source_port_id)===net(name)).map(p=>[of('source_component').find(s=>s.source_component_id===p.source_component_id)?.name,Number(p.pin_number)]).sort()
const on=(name:string,pin:number,n:string)=>expect(root(port(name,pin).source_port_id)).toBe(net(n))

test('buck internal VCC supplies only its rated local capacitor',()=>{
 expect(members('BUCK_VCC')).toEqual([['C_BUCK_VCC',1],['U_BUCK',6]])
 const cap=components.get('C_BUCK_VCC');expect(cap.capacitance).toBe(1e-6);expect(cap.max_voltage_rating).toBeGreaterThanOrEqual(16)
 on('C_BUCK_VCC',2,'GND')
 on('R_POWER_LED',1,'MOTOR_12V');on('R_POWER_LED',2,'BUCK_PG')
 on('U_POWER_GOOD',1,'BUCK_PG');on('U_POWER_GOOD',2,'GND')
 expect(components.get('R_PD_SAFE').resistance).toBeGreaterThanOrEqual(15000)
 for(const name of ['U_CONTRACT','U_ATTACH','U_POWER_GOOD'])expect(components.get(name).manufacturer_part_number).toBe('VOM618A-3T')
})

test('buck bypass, bootstrap and driver charge-pump loops stay on top copper',()=>{
 const ports=new Map(of('pcb_port').map(p=>[p.pcb_port_id,p.source_port_id]))
 const limits:[string,number,number][]=[['BUCK_INPUT_HF',2,.6],['BUCK_INPUT_RETURN',2,.6],['BUCK_VCC_BYPASS',2,.4],['BUCK_BOOT_FEED',2.2,.5],['BUCK_BOOT_SWITCH',2.2,.5],['BUCK_SWITCH_INDUCTOR',4.5,1.5],['MOTOR_A_NECK',1.5,.4],['MOTOR_B_NECK',5.5,.4],['DRIVER_CPH_FLYING',2.5,.2],['DRIVER_CPL_FLYING',3,.2],['DRIVER_VCP_STORAGE',5,.2],['DRIVER_VM_LOCAL',2.5,.4],['DRIVER_VM_BYPASS',2,.6]]
 for(const [name,max,minWidth]of limits){
  const s=of('source_trace').find(t=>t.name===name);expect(s,name).toBeDefined()
  const endpoints=new Set(s.connected_source_port_ids)
  const traces=of('pcb_trace').filter(t=>t.source_trace_id===s.source_trace_id&&endpoints.has(ports.get(t.route[0]?.start_pcb_port_id))&&endpoints.has(ports.get(t.route.at(-1)?.end_pcb_port_id)))
  expect(traces,name).toHaveLength(1)
  let length=0;const r=traces[0].route
  for(let i=0;i<r.length;i++){expect(r[i].route_type,name).toBe('wire');expect(r[i].layer,name).toBe('top');expect(r[i].width,name).toBeGreaterThanOrEqual(minWidth);if(i)length+=Math.hypot(r[i].x-r[i-1].x,r[i].y-r[i-1].y)}
  expect(length,name).toBeLessThanOrEqual(max)
 }
})

test('USB physical lands preserve contact mapping and clear locating holes',()=>{
 for(const name of ['J_DATA','J_PD']){
  const source=components.get(name)
  const pcb=of('pcb_component').find(p=>p.source_component_id===source.source_component_id)
  const pads=of('pcb_smtpad').filter(p=>p.pcb_component_id===pcb.pcb_component_id)
  const holes=of('pcb_hole').filter(p=>p.pcb_component_id===pcb.pcb_component_id)
  expect(pads,name).toHaveLength(12);expect(holes,name).toHaveLength(2)
  expect(holes.every(h=>Math.abs(h.hole_diameter-.65)<.0001),name).toBe(true)
  for(const p of pads){
   for(const h of holes){
    // Signed point-to-pad distance for the actual capsule/rectangle, then
    // subtract the circular drill radius. All connector pads are axis aligned.
    let distance:number
    if(p.shape==='pill'){
     const r=Math.min(p.width,p.height)/2
     const dx=Math.max(0,Math.abs(h.x-p.x)-(p.width/2-r))
     const dy=Math.max(0,Math.abs(h.y-p.y)-(p.height/2-r))
     distance=Math.hypot(dx,dy)-r
    }else{
     expect(p.shape).toBe('rect')
     distance=Math.hypot(Math.max(0,Math.abs(h.x-p.x)-p.width/2),Math.max(0,Math.abs(h.y-p.y)-p.height/2))
    }
    expect(distance-h.hole_diameter/2,`${name} ${p.port_hints} to locating hole`).toBeGreaterThanOrEqual(.2)
   }
  }
  for(const [pin,aliases]of [[5,['A12','B1']],[7,['A9','B4']],[18,['B9','A4']],[19,['B12','A1']]]as const){
   for(const alias of aliases)expect(port(name,pin).port_hints).toContain(alias)
  }
 }
})

test('motor and protected supply feeds retain deliberate power widths',()=>{
 const ports=new Map(of('pcb_port').map(p=>[p.pcb_port_id,p.source_port_id]))
 const limits:[string,string,number,number][]=[
  ['MOTOR_A_POWER','bottom',1.5,30],['MOTOR_B_POWER','top',1.5,12],
  ['PD_CONTACT_JOIN','bottom',1.5,6],['PD_CONNECTOR_POWER','bottom',1.5,15],
  ['PD_CONTACT_A','top',.6,2],['PD_CONTACT_B','top',.6,2],['PD_FUSE_FEED','top',.6,2],['PD_FUSE_NECK','bottom',.6,5],
  ['FUSED_INPUT_NECK','top',.8,4],['FUSED_INPUT_POWER','inner2',1.5,28],
  ['RAW_TVS_FEED','top',1.5,3],['RAW_TVS_POWER','inner2',1.5,8],
  ['INPUT_TVS_RETURN','top',1.5,3],['REGEN_TVS_RETURN','top',1.5,3],
  ['PROTECTED_POWER','inner2',1.5,15],['MOTOR_RAIL_POWER','inner2',1.5,22],
  ['BUCK_INPUT_POWER_NECK','top',.6,2],['BUCK_OUTPUT_POWER_NECK','top',.8,3.5],['DRIVER_INPUT_POWER_NECK','top',.6,2],
 ]
 for(const [name,layer,width,max]of limits){
  const s=of('source_trace').find(t=>t.name===name);expect(s,name).toBeDefined()
  const endpoints=new Set(s.connected_source_port_ids)
  const traces=of('pcb_trace').filter(t=>t.source_trace_id===s.source_trace_id&&endpoints.has(ports.get(t.route[0]?.start_pcb_port_id))&&endpoints.has(ports.get(t.route.at(-1)?.end_pcb_port_id)))
  expect(traces,name).toHaveLength(1)
  let length=0;const r=traces[0].route
  for(let i=0;i<r.length;i++){expect(r[i].route_type,name).toBe('wire');expect(r[i].layer,name).toBe(layer);expect(r[i].width,name).toBeGreaterThanOrEqual(width);if(i)length+=Math.hypot(r[i].x-r[i-1].x,r[i].y-r[i-1].y)}
  expect(length,name).toBeLessThanOrEqual(max)
 }
})
