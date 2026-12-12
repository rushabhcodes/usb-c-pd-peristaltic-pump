// Fixed local power loops and short escapes from fine-pitch power pins.
// 0.4 mm outer-copper necks lead to the 1.5 mm long motor routes.
const local = (x:number,y:number,points:number[][]) => points.map(([px,py])=>({x:px-x,y:py-y}))
export function PowerLayout() {
  return <>
    {/* Wide motor copper is fixed explicitly; the router must not turn a motor
        connection into a long 0.2 mm escape. The short driver necks remain 0.4 mm. */}
    <trace name="MOTOR_A_POWER" from="V_MOTOR_A.bottom" to="J_MOTOR.pin1" thickness="1.5mm"
      pcbPath={local(5.275078,11.8,[[4,13.075078],[4,22.5],[5.3,23.8],[14.5,23.8],[15,24.3]])} />
    <trace name="MOTOR_B_POWER" from="V_MOTOR_B.top" to="J_MOTOR.pin2" thickness="1.5mm"
      pcbPath={local(8.2,19.2,[[8.2,21.2]])} />
    <via name="V_PD_A" pcbX={-6.6} pcbY={-20.85} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.PD_CONNECTOR" tented />
    <via name="V_PD_B" pcbX={-11.4} pcbY={-20.85} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.PD_CONNECTOR" tented />
    <via name="V_PD_FEED" pcbX={-14.4} pcbY={-26.545} holeDiameter={0.3} outerDiameter={0.6}
      fromLayer="top" toLayer="bottom" connectsTo="net.PD_CONNECTOR" tented />
    <via name="V_PD_MAIN" pcbX={-16.5} pcbY={-28.5} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.PD_CONNECTOR" tented />
    <trace name="PD_CONTACT_A" from="J_PD.pin7" to="V_PD_A.top" thickness="0.6mm" pcbPath={['V_PD_A.top']} />
    <trace name="PD_CONTACT_B" from="J_PD.pin18" to="V_PD_B.top" thickness="0.6mm" pcbPath={['V_PD_B.top']} />
    <trace name="PD_CONTACT_JOIN" from="V_PD_A.bottom" to="V_PD_B.bottom" thickness="1.5mm" pcbPath={['V_PD_B.bottom']} />
    <trace name="PD_FUSE_FEED" from="F_INPUT.pin1" to="V_PD_FEED.top" thickness="0.6mm" pcbPath={['V_PD_FEED.top']} />
    <trace name="PD_FUSE_NECK" from="V_PD_FEED.bottom" to="V_PD_MAIN.bottom" thickness="0.6mm"
      pcbPath={local(-14.4,-26.545,[[-16,-26.545],[-16.5,-27.045]])} />
    <trace name="PD_CONNECTOR_POWER" from="V_PD_MAIN.bottom" to="V_PD_B.bottom" thickness="1.5mm"
      pcbPath={local(-16.5,-28.5,[[-16.5,-22.5],[-14.2,-20.2],[-12.05,-20.2]])} />
    <via name="V_RAW_FUSE" pcbX={-17} pcbY={-20.8} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.PD_RAW" tented />
    <via name="V_RAW_TVS" pcbX={-23.060676} pcbY={-23.8} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.PD_RAW" tented />
    <trace name="FUSED_INPUT_NECK" from="F_INPUT.pin2" to="V_RAW_FUSE.top" thickness="0.8mm"
      pcbPath={[{x:2.745,y:1.3}]} />
    <trace name="FUSED_INPUT_POWER" from="V_RAW_FUSE.inner2" to="V_EFUSE_INPUT.inner2" thickness="1.5mm"
      pcbPath={local(-17,-20.8,[[-26.4,-11.4]])} />
    <trace name="RAW_TVS_FEED" from="D_INPUT.pin1" to="V_RAW_TVS.top" thickness="1.5mm" pcbPath={['V_RAW_TVS.top']} />
    <trace name="RAW_TVS_POWER" from="V_RAW_TVS.inner2" to="V_RAW_FUSE.inner2" thickness="1.5mm"
      pcbPath={local(-23.060676,-23.8,[[-20,-23.8]])} />
    <via name="V_INPUT_TVS_GND" pcbX={-19.5} pcbY={-28.1} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.GND" tented />
    <trace name="INPUT_TVS_RETURN" from="D_INPUT.pin2" to="V_INPUT_TVS_GND.top" thickness="1.5mm"
      pcbPath={local(-20.7,-26,[[-18.339324,-26.939324]])} />
    <via name="V_REGEN_TVS_GND" pcbX={-11.7} pcbY={28.5} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.GND" tented />
    <trace name="REGEN_TVS_RETURN" from="D_REGEN.pin2" to="V_REGEN_TVS_GND.top" thickness="1.5mm" pcbPath={['V_REGEN_TVS_GND.top']} />
    <via name="V_EFUSE_RTN" pcbX={-21.7} pcbY={1.4} holeDiameter={0.3} outerDiameter={0.6}
      fromLayer="top" toLayer="bottom" connectsTo="net.GND" tented />
    <trace name="EFUSE_RTN_RETURN" from="U_EFUSE.pin8" to="V_EFUSE_RTN.top" thickness="0.4mm"
      pcbPath={local(-24,6,[[-21.724922,1.8],[-21.7,1.775078]])} />
    <via name="V_BUCK_INPUT_POWER" pcbX={-15.4} pcbY={5} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.PD_PROTECTED" tented />
    <trace name="PROTECTED_POWER" from="V_EFUSE_OUTPUT.inner2" to="V_BUCK_INPUT_POWER.inner2" thickness="1.5mm"
      pcbPath={local(-26.4,10.4,[[-20.8,10.4]])} />
    <trace name="BUCK_INPUT_POWER_NECK" from="V_BUCK_INPUT_POWER.top" to="C_BUCK_HF.pin1" thickness="0.6mm"
      pcbPath={['C_BUCK_HF.pin1']} />
    <via name="V_VM_BUCK" pcbX={-10} pcbY={20.2} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.MOTOR_12V" tented />
    <via name="V_VM_DRIVER" pcbX={6.8} pcbY={21.2} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.MOTOR_12V" tented />
    <trace name="BUCK_OUTPUT_POWER_NECK" from="L1.pin2" to="V_VM_BUCK.top" thickness="0.8mm" pcbPath={['V_VM_BUCK.top']} />
    <trace name="MOTOR_RAIL_POWER" from="V_VM_BUCK.inner2" to="V_VM_DRIVER.inner2" thickness="1.5mm"
      pcbPath={local(-10,20.2,[[-8.9,21.3],[6.7,21.3]])} />
    <trace name="DRIVER_INPUT_POWER_NECK" from="V_VM_DRIVER.top" to="C_DRV_HF.pin1" thickness="0.6mm"
      pcbPath={local(6.8,21.2,[[6.525,20.925]])} />
    <via name="V_EFUSE_INPUT" pcbX={-26.4} pcbY={1.6} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.PD_RAW" tented />
    <via name="V_EFUSE_OUTPUT" pcbX={-26.4} pcbY={10.4} holeDiameter={0.4} outerDiameter={0.8}
      fromLayer="top" toLayer="bottom" connectsTo="net.PD_PROTECTED" tented />
    <trace name="EFUSE_INPUT1_NECK" from="U_EFUSE.pin1" to="V_EFUSE_INPUT.top" thickness="0.4mm"
      pcbPath={local(-24,6,[[-26.275078,1.725078]])} />
    <trace name="EFUSE_INPUT2_NECK" from="U_EFUSE.pin2" to="V_EFUSE_INPUT.top" thickness="0.4mm"
      pcbPath={local(-24,6,[[-25.625092,2],[-26.025092,1.6]])} />
    <trace name="EFUSE_OUTPUT1_NECK" from="U_EFUSE.pin16" to="V_EFUSE_OUTPUT.top" thickness="0.4mm"
      pcbPath={local(-24,6,[[-26.275078,10.275078]])} />
    <trace name="EFUSE_OUTPUT2_NECK" from="U_EFUSE.pin15" to="V_EFUSE_OUTPUT.top" thickness="0.4mm"
      pcbPath={local(-24,6,[[-25.625092,10],[-26.025092,10.4]])} />
    <via name="V_PWM_FORWARD" pcbX={5} pcbY={-7.2} holeDiameter={0.2} outerDiameter={0.5}
      fromLayer="top" toLayer="bottom" connectsTo="net.PWM_FORWARD" tented />
    <via name="V_PWM_REVERSE" pcbX={5.8} pcbY={-7.2} holeDiameter={0.2} outerDiameter={0.5}
      fromLayer="top" toLayer="bottom" connectsTo="net.PWM_REVERSE" tented />
    <via name="V_RUN" pcbX={10.8} pcbY={-7.2} holeDiameter={0.2} outerDiameter={0.5}
      fromLayer="top" toLayer="bottom" connectsTo="net.RUN" tented />
    <trace name="PWM_FORWARD_ESCAPE" from="U_MCU.pin17" to="V_PWM_FORWARD.top" thickness="0.2mm"
      pcbPath={[{x:-1.8,y:-3.95},{x:-3,y:-5.15}]} />
    <trace name="PWM_REVERSE_ESCAPE" from="U_MCU.pin18" to="V_PWM_REVERSE.top" thickness="0.2mm"
      pcbPath={[{x:-1.4,y:-4.05},{x:-2.2,y:-4.85}]} />
    <trace name="RUN_ESCAPE" from="U_MCU.pin26" to="V_RUN.top" thickness="0.2mm" pcbPath={[{x:1.799844,y:-4.2}]} />

    <via name="V_BUCK_HF_GND" pcbX={-15.4} pcbY={9.2} holeDiameter={0.3} outerDiameter={0.6}
      fromLayer="top" toLayer="bottom" connectsTo="net.GND" tented />
    <via name="V_BUCK_VCC_GND" pcbX={-5.8} pcbY={4.14} holeDiameter={0.2} outerDiameter={0.5}
      fromLayer="top" toLayer="bottom" connectsTo="net.GND" tented />
    <trace name="BUCK_INPUT_HF" from="U_BUCK.pin2" to="C_BUCK_HF.pin1" thickness="0.6mm"
      pcbPath={[{x:-3.2,y:0.635},{x:-3.39,y:0.445}]} />
    <trace name="BUCK_INPUT_RETURN" from="U_BUCK.pin1" to="C_BUCK_HF.pin2" thickness="0.6mm"
      pcbPath={[{x:-3.2,y:1.905},{x:-3.39,y:2.095}]} />
    <trace name="BUCK_HF_PLANE" from="C_BUCK_HF.pin2" to="V_BUCK_HF_GND.top" thickness="0.6mm"
      pcbPath={['V_BUCK_HF_GND.top']} />
    <trace name="BUCK_VCC_BYPASS" from="U_BUCK.pin6" to="C_BUCK_VCC.pin1" thickness="0.4mm"
      pcbPath={[{x:4.16,y:-0.635}]} />
    <trace name="BUCK_VCC_RETURN" from="C_BUCK_VCC.pin2" to="V_BUCK_VCC_GND.top" thickness="0.4mm"
      pcbPath={[{x:0.825,y:0.135}]} />
    <trace name="BUCK_BOOT_FEED" from="U_BUCK.pin7" to="C_BOOT.pin1" thickness="0.5mm"
      pcbPath={[{x:3.5,y:0.635},{x:3.69,y:0.445}]} />
    <trace name="BUCK_BOOT_SWITCH" from="U_BUCK.pin8" to="C_BOOT.pin2" thickness="0.5mm"
      pcbPath={[{x:3.5,y:1.905},{x:3.69,y:2.095}]} />
    <trace name="BUCK_SWITCH_INDUCTOR" from="U_BUCK.pin8" to="L1.pin1" thickness="1.5mm"
      pcbPath={[{x:2.699892,y:3.021772}]} />

    <via name="V_MOTOR_A" pcbX={5.275078} pcbY={11.8} holeDiameter={0.3} outerDiameter={0.6}
      fromLayer="top" toLayer="bottom" connectsTo="net.MOTOR_A" tented />
    <via name="V_MOTOR_B" pcbX={8.2} pcbY={19.2} holeDiameter={0.3} outerDiameter={0.6}
      fromLayer="top" toLayer="bottom" connectsTo="net.MOTOR_B" tented />
    <via name="V_DRV_PGND" pcbX={6.5} pcbY={18.6} holeDiameter={0.3} outerDiameter={0.6}
      fromLayer="top" toLayer="bottom" connectsTo="net.GND" tented />
    <via name="V_DRV_AGND" pcbX={-0.1} pcbY={20} holeDiameter={0.3} outerDiameter={0.6}
      fromLayer="top" toLayer="bottom" connectsTo="net.GND" tented />
    <trace name="DRIVER_AGND_RETURN" from="U_DRV.pin15" to="V_DRV_AGND.top" thickness="0.2mm"
      pcbPath={[{x:-1.625092,y:3.95},{x:-1.675092,y:4}]} />
    <via name="V_DRV_HF_GND" pcbX={6.65} pcbY={22.575} holeDiameter={0.3} outerDiameter={0.6}
      fromLayer="top" toLayer="bottom" connectsTo="net.GND" tented />
    <trace name="MOTOR_A_NECK" from="U_DRV.pin8" to="V_MOTOR_A.top" thickness="0.4mm" pcbPath={['V_MOTOR_A.top']} />
    <trace name="MOTOR_B_NECK" from="U_DRV.pin10" to="V_MOTOR_B.top" thickness="0.4mm"
      pcbPath={[{x:1.625092,y:4.15},{x:4.25,y:4.15}]} />
    <trace name="DRIVER_PGND_RETURN" from="U_DRV.pin9" to="V_DRV_PGND.top" thickness="0.4mm"
      pcbPath={[{x:2.548328,y:2.6}]} />
    <trace name="DRIVER_VM_LOCAL" from="U_DRV.pin11" to="C_DRV_VCP.pin2" thickness="0.4mm"
      pcbPath={[{x:0.975106,y:4.750106}]} />
    <trace name="DRIVER_VM_BYPASS" from="C_DRV_VCP.pin2" to="C_DRV_HF.pin1" thickness="0.6mm" pcbPath={['C_DRV_HF.pin1']} />
    <trace name="DRIVER_HF_RETURN" from="C_DRV_HF.pin2" to="V_DRV_HF_GND.top" thickness="0.6mm" pcbPath={['V_DRV_HF_GND.top']} />
    <trace name="DRIVER_CPH_FLYING" from="U_DRV.pin13" to="C_DRV_CP.pin1" thickness="0.2mm"
      pcbPath={[{x:-0.324866,y:4},{x:-0.575,y:4.250134}]} />
    <trace name="DRIVER_CPL_FLYING" from="U_DRV.pin14" to="C_DRV_CP.pin2" thickness="0.2mm"
      pcbPath={[{x:-0.975106,y:3.95},{x:-1.825,y:4.8}]} />
    <trace name="DRIVER_VCP_STORAGE" from="U_DRV.pin12" to="C_DRV_VCP.pin1" thickness="0.2mm"
      pcbPath={[{x:0.32512,y:3.5},{x:0.2,y:3.62512},{x:0.2,y:5.625}]} />
  </>
}
