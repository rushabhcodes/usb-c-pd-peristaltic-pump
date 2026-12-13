import { cloneElement } from 'react'
import Authored from './manual-layout-only.circuit'
import { ImportedRoutingVias, importActualRoutes } from '../src/routing-import'

// Reproduction fixture: native source plus the actual session's vias/wires.
export default ()=>{
 const base=Authored()
 return cloneElement(base,{
  routeRemaining:true,autorouter:{local:true,algorithmFn:importActualRoutes},
  title:'A1 external routing verification candidate',
 },<>{base.props.children}<ImportedRoutingVias /></>)
}
