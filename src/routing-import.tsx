import { Fragment } from 'react'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

// Format adapter for the real FreeRouting session archived under routing/.
// Component/netlist/placement and critical copper remain editable in TSX.
// This performs no path search and never edits generated Circuit JSON.
export async function importActualRoutes(input:any) {
 const digest=createHash('sha256').update(JSON.stringify(input)).digest('hex')
 if(process.env.PUMP_CAPTURE_INPUT){
  writeFileSync(process.env.PUMP_CAPTURE_INPUT,JSON.stringify({sha256:digest,input},null,2)+'\n')
  console.log('Native routing input captured: '+process.env.PUMP_CAPTURE_INPUT)
  process.exit(78) // Dedicated capture, deliberately not a successful build/DRC
 }
 const packet=JSON.parse(readFileSync(process.env.PUMP_ROUTE_PACKET??'routing/route-packet.json','utf8'))
 if(packet.native_input_sha256!==digest)throw new Error('Route packet is stale: regenerate from this exact native routing input')
 const names=new Set(input.connections.map((c:any)=>c.name))
 const traces=packet.traces.map((t:any,i:number)=>{
  if(!names.has(t.source_net_id))throw new Error(`Imported route net is absent from native input: ${t.net}`)
  return {type:'pcb_trace',pcb_trace_id:`freerouting_${i}`,source_trace_id:t.source_net_id,connection_name:t.source_net_id,connectsTo:[t.source_net_id],route:t.route}
 })
 const handlers=new Map<string,Function>()
 return {on:(name:string,fn:Function)=>{handlers.set(name,fn)},start:()=>handlers.get('complete')!({traces}),stop:()=>{}} as any
}

export function ImportedRoutingVias() {
 const packet=JSON.parse(readFileSync(process.env.PUMP_ROUTE_PACKET??'routing/route-packet.json','utf8'))
 return <>{packet.vias.map((v:any,i:number)=><Fragment key={i}><via name={`V_IMPORTED_${i}`} pcbX={v.x} pcbY={v.y}
  outerDiameter={v.outer_diameter} holeDiameter={v.hole_diameter} fromLayer="top" toLayer="bottom" connectsTo={`net.${v.net}`} tented /></Fragment>)}</>
}
