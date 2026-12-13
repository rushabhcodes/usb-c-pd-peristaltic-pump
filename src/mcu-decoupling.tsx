import { Fragment } from 'react'
import { C } from './passives'

// Authored RP2040 power escapes, in the board frame. MCU centre is (8,-2).
// These are fixed layout coordinates, not a routing algorithm. Logic vias use
// 0.2 mm drills / 0.5 mm pads; thermal vias elsewhere remain 0.3 / 0.6 mm.
const powerVias = [
  ['IO1',5.4,0.6,'HOST_3V3'], ['IO10',5.4,-3,'HOST_3V3'],
  ['IO22',8.2,-4.6,'HOST_3V3'], ['IO33',10.6,-3,'HOST_3V3'],
  ['IO42',10.7,0.6,'HOST_3V3'], ['IO49',8.4,0.6,'HOST_3V3'],
  ['DVDD23',9.47,-4.05,'CORE_1V1'], ['DVDD50',7.4,0.4,'CORE_1V1'],
  ['VREG_OUT',10.1,0.27,'CORE_1V1'],
] as const
const groundVias = [
  ['W_N',4,1.7], ['W_S',4.2,-6.3], ['S',6,-4.5],
  ['E',10.5,-0.8], ['NE',10.9,3.2], ['REGIN',11.8,2.8],
  ['CORE_W',5.4,-0.6], ['ADC',13,-2.9],
] as const
// Pin, power-via name, intermediate points in U_MCU's local frame.
const escapes = [
  [1,'IO1',[[-2.9,2.6]]], [10,'IO10',[[-2.9,-1]]],
  [22,'IO22',[[0.199898,-2.8]]], [33,'IO33',[[2.9,-1]]],
  [42,'IO42',[[2.9,2.6]]], [43,'IO42',[[2.6,3.1],[2.7,3]]],
  [44,'IO42',[[2.2,3.1]]], [45,'VREG_OUT',[[1.8,2.75],[2.1,2.45]]],
  [48,'IO49',[[0.6,2.8]]], [49,'IO49',[[0.2,2.8]]],
  [50,'DVDD50',[[-0.2,2.8]]], [23,'DVDD23',[[0.599948,-2.92]]],
] as const
// Name, value, net, x, y, rotation, schX, schY, power via, ground via,
// Optional capacitor-local power/ground bend points. Power-path limits are
// independently checked against generated copper in tests/mcu-layout.test.ts.
const caps = [
  ['C_IO1','100nF','HOST_3V3',5.4,1.7,270,-17,-7,'IO1','W_N',[],[[-0.51,-0.89]]],
  ['C_IO10','100nF','HOST_3V3',5.4,-4.1,90,-14,-7,'IO10','W_S',[],[[-0.66,-0.15]]],
  ['C_IO22','100nF','HOST_3V3',7.1,-4.6,0,-11,-7,'IO22','S',[],[]],
  ['C_IO33','100nF','HOST_3V3',10.6,-1.9,270,-8,-7,'IO33','E',[],[]],
  ['C_IO42','100nF','HOST_3V3',10.6,1.7,270,-5,-7,'IO42','NE',[[0.61,0.1]],[[-0.81,0.3]]],
  ['C_IO49','100nF','HOST_3V3',8.2,-0.5,90,4,-7,'IO49','E',[[0.71,-0.2]],[]],
  ['C_USB','100nF','HOST_3V3',9.4,1.7,270,1,-7,'IO49','NE',[[0.51,-0.61],[0.9,-1]],[[-0.51,0.51]]],
  ['C_ADC','100nF','HOST_3V3',11.8,-1.9,90,-2,-7,'IO42','ADC',[[1.4,0]],[[-0.51,-0.71]]],
  ['C_VREG_IN','1uF','HOST_3V3',11.8,1.7,270,-16,-11,'IO42','REGIN',[[0.51,-0.51]],[]],
  ['C_VREG_OUT','1uF','CORE_1V1',9.5,-0.5,90,-12,-11,'VREG_OUT','E',[[0.51,-0.34]],[]],
  ['C_DVDD23','100nF','CORE_1V1',9.47,-2.95,270,-8,-11,'DVDD23','E',[],[[-0.91,0]]],
  ['C_DVDD50','100nF','CORE_1V1',6.5,-0.6,0,-4,-11,'DVDD50','CORE_W',[[0.9,0.39]],[]],
] as const

export function McuDecoupling() {
  return <>
    {powerVias.map(([name,x,y,net])=><Fragment key={name}><via name={`V_MCU_${name}`} pcbX={x} pcbY={y}
      fromLayer="top" toLayer="bottom" holeDiameter={0.2} outerDiameter={0.5} connectsTo={`net.${net}`} tented /></Fragment>)}
    {groundVias.map(([name,x,y])=><Fragment key={name}><via name={`V_MCU_GND_${name}`} pcbX={x} pcbY={y}
      fromLayer="top" toLayer="bottom" holeDiameter={0.2} outerDiameter={0.5} connectsTo="net.GND" tented /></Fragment>)}
    {escapes.map(([pin,via,points])=><Fragment key={pin}><trace name={`MCU_PIN${pin}_ESCAPE`}
      from={`U_MCU.pin${pin}`} to={`V_MCU_${via}.top`} thickness="0.2mm"
      pcbPath={points.map(([x,y])=>({x,y}))} /></Fragment>)}
    {/* Core distribution uses L3; L2 remains the continuous GND reference. */}
    <trace name="CORE_TO_DVDD23" from="V_MCU_DVDD23.inner2" to="V_MCU_VREG_OUT.inner2" thickness="0.3mm"
      pcbPath={[{x:0.43,y:0.43},{x:0.43,y:4.12}]} />
    <trace name="CORE_TO_DVDD50" from="V_MCU_VREG_OUT.inner2" to="V_MCU_DVDD50.inner2" thickness="0.3mm"
      pcbPath={[{x:-0.67,y:-0.67},{x:-2.7,y:-0.67}]} />
    {caps.map(([name,value,net,x,y,rotation,schX,schY,power,ground,powerBends,groundBends])=><Fragment key={name}>
      <C name={name} value={value} rating={value==='1uF'?'10V':'16V'} footprint="0402" a={net}
        pcbX={x} pcbY={y} pcbRotation={rotation} layer="bottom" schX={schX} schY={schY} sheet="MCU" />
      <trace name={`${name}_POWER`} from={`${name}.pin1`} to={`V_MCU_${power}.bottom`} thickness="0.2mm"
        pcbPath={powerBends.length?powerBends.map(([x,y])=>({x,y})):[`V_MCU_${power}.bottom`]} />
      <trace name={`${name}_RETURN`} from={`${name}.pin2`} to={`V_MCU_GND_${ground}.bottom`} thickness="0.2mm"
        pcbPath={groundBends.length?groundBends.map(([x,y])=>({x,y})):[`V_MCU_GND_${ground}.bottom`]} />
    </Fragment>)}
  </>
}
