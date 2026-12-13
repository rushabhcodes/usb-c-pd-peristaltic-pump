// Fixed, authored USB full-speed layout. Long traces stay on L1 above GND L2.
// The 0.27 mm width / 0.15 mm gap needs the final fabricator stackup review.
// This helper only expresses board coordinates in a trace's component frame.
const path = (x: number,y: number,rotation: number,points: number[][]) => {
  const a=-rotation*Math.PI/180
  return points.map(([px,py])=>({x:(px-x)*Math.cos(a)-(py-y)*Math.sin(a),y:(px-x)*Math.sin(a)+(py-y)*Math.cos(a)}))
}
export function UsbRouting() {
  return <>
    <via name="V_USB_DP1" pcbX={8.74} pcbY={-20.96} holeDiameter={0.2} outerDiameter={0.5}
      fromLayer="top" toLayer="bottom" connectsTo="net.USB_DP" tented />
    <via name="V_USB_DP2" pcbX={9.78} pcbY={-20.96} holeDiameter={0.2} outerDiameter={0.5}
      fromLayer="top" toLayer="bottom" connectsTo="net.USB_DP" tented />
    <via name="V_USB_ESD_GND" pcbX={9} pcbY={-18} holeDiameter={0.2} outerDiameter={0.5}
      fromLayer="top" toLayer="bottom" connectsTo="net.GND" tented />
    <trace name="USB_ESD_RETURN" from="U_ESD.pin2" to="V_USB_ESD_GND.top" thickness="0.2mm" pcbPath={['V_USB_ESD_GND.top']} />
    <trace name="USB_MCU_DP" from="U_MCU.pin47" to="R_DP.pin2" thickness="0.2mm"
      pcbPath={path(8,-2,0,[[8.999998,2.11],[8.3,2.11]])} />
    <trace name="USB_MCU_DM" from="U_MCU.pin46" to="R_DM.pin2" thickness="0.2mm"
      pcbPath={path(8,-2,0,[[9.400048,2.375048]])} />
    <trace name="USB_MAIN_DP" from="R_DP.pin1" to="U_ESD.pin4" thickness="0.27mm"
      pcbPath={path(8.3,3.7,270,[[8.3,5.4],[17.42,5.4],[17.42,-7.826030304],[18.62,-9.026030304],[18.62,-15.42],[9.94996,-15.42]])} />
    <trace name="USB_MAIN_DM" from="R_DM.pin1" to="U_ESD.pin6" thickness="0.27mm"
      pcbPath={path(9.9,3.7,270,[[9.9,4.98],[17,4.98],[17,-8],[18.2,-9.2],[18.2,-15],[8.05004,-15]])} />
    <trace name="USB_CONNECTOR_DP1" from="J_DATA.pin13" to="V_USB_DP1.top" thickness="0.2mm"
      pcbPath={path(9,-24,0,[[8.750064,-21.55],[8.74,-21.539936]])} />
    <trace name="USB_CONNECTOR_DP2" from="J_DATA.pin11" to="V_USB_DP2.top" thickness="0.2mm"
      pcbPath={path(9,-24,0,[[9.750062,-21.55],[9.78,-21.520062]])} />
    <trace name="USB_DP_BRIDGE" from="V_USB_DP1.bottom" to="V_USB_DP2.bottom" thickness="0.2mm" pcbPath={['V_USB_DP2.bottom']} />
    <trace name="USB_DP_ESD" from="U_ESD.pin3" to="V_USB_DP2.top" thickness="0.2mm"
      pcbPath={path(9,-18,0,[[9.94996,-20.79004]])} />
    <trace name="USB_CONNECTOR_DM1" from="J_DATA.pin12" to="U_ESD.pin1" thickness="0.2mm"
      pcbPath={path(9,-24,0,[[9.249936,-20.35],[8.05004,-20.35]])} />
    <trace name="USB_CONNECTOR_DM2" from="J_DATA.pin14" to="U_ESD.pin1" thickness="0.2mm"
      pcbPath={path(9,-24,0,[[8.249938,-21.11],[8.05004,-20.910102]])} />
  </>
}
