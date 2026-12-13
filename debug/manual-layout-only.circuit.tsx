import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'
import Pump from '../index.circuit'
import { ImportedRoutingVias } from '../src/routing-import'

// Diagnostic only: render exactly the authored component/copper geometry while
// disabling native autorouting. Open nets and QSPI via stubs are expected.
// This fixture cannot establish manufacturing readiness.
function withoutPhases(node: ReactNode): ReactNode {
  if (Array.isArray(node)) return node.map(withoutPhases)
  if (!isValidElement(node)) return node
  const element=node as ReactElement<{children?: ReactNode}>
  if (element.type === 'autoroutingphase' || element.type === ImportedRoutingVias) return null
  if (element.props.children === undefined) return element
  return cloneElement(element,{},withoutPhases(element.props.children))
}

export default () => cloneElement(withoutPhases(Pump()) as ReactElement<any>, {
  routeRemaining:false,
  title:'Authored copper diagnostic - not a routed board',
})
