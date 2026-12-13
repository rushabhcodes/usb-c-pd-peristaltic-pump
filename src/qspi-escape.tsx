import { Fragment } from 'react'

// Authored QFN breakout: 0.2 mm tracks fan out at 45 degrees with at least
// 0.15 mm nominal copper clearance. Vias sit outside the package and pads.
const escapes = [
  [51,'D3',7.4,2.35,6.7,3.05,6.7,3.3],
  [52,'CLK',7,2.25,5.8,3.45,5.8,4],
  [53,'D0',6.6,2.15,4.9,3.85,4.9,4.7],
  [54,'D2',6.2,2.05,4,4.25,4,4.7],
  [55,'D1',5.8,1.95,3.1,4.65,3.1,5.1],
  [56,'CS',5.4,1.85,2.55,4.7,2.2,4.7],
] as const

export function QspiEscape() {
  return <>
    {escapes.map(([pin,net,x,y,bx,by,vx,vy])=><Fragment key={pin}>
      <via name={`V_QSPI_${net}`} pcbX={vx} pcbY={vy} holeDiameter={0.2} outerDiameter={0.5}
        fromLayer="top" toLayer="bottom" connectsTo={`net.QSPI_${net}`} tented />
      <trace name={`QSPI_${net}_ESCAPE`} from={`U_MCU.pin${pin}`} to={`V_QSPI_${net}.top`} thickness="0.2mm"
        pcbPath={[{x:x-8,y:y+2},{x:bx-8,y:by+2}]} />
    </Fragment>)}
    <via name="V_QSPI_RETURN" pcbX={6.7} pcbY={4.1} holeDiameter={0.2} outerDiameter={0.5}
      fromLayer="top" toLayer="bottom" connectsTo="net.GND" tented />
  </>
}
