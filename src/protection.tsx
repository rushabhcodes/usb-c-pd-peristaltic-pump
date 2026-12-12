import { TPS26600PWPR } from '../imports/TPS26600PWPR'
import { LTV_817S_TA1_C } from '../imports/LTV_817S_TA1_C'
import { SMBJ24A_13_F } from '../imports/SMBJ24A_13_F'
import { SMBJ13A } from '../imports/SMBJ13A'
import { A_0466002_NRHF } from '../imports/A_0466002_NRHF'
import { BZT52C22 } from '../imports/BZT52C22'
import { SN74LVC1G74DCUR } from '../imports/SN74LVC1G74DCUR'
import { SN74LVC1G11DBVR } from '../imports/SN74LVC1G11DBVR'
import { SN74LVC2G08DCTR } from '../imports/SN74LVC2G08DCTR'
import { TPS3839G33DBZR } from '../imports/TPS3839G33DBZR'
import { TMUX1511PWR } from '../imports/TMUX1511PWR'
import { SS34 } from '../imports/SS34'
import { C, R, pins } from './passives'

// A1 candidate: active power/protection circuitry. Qualification is not inferred
// from this capture; manufacturing release depends on the recorded checks.
export function Protection() {
  return <>
    <A_0466002_NRHF name="F_INPUT" pcbX={-15.7} pcbY={-25.1} schX={-10} schY={8} schRotation={90} pcbRotation={90}
      schSheetName="PROTECT" schSectionName="PROTECTSection" connections={pins({pin1:'PD_CONNECTOR',pin2:'PD_RAW'})} />
    <SMBJ24A_13_F name="D_INPUT" pcbX={-20.7} pcbY={-26} schX={-7} schY={5}
      schSheetName="PROTECT" schSectionName="PROTECTSection" connections={pins({pin1:'PD_RAW',pin2:'GND'})} />
    <R name="R_PD_VDD" value="1k" footprint="1206" a="PD_RAW" b="PD_VDD" pcbX={-16} pcbY={-14} schX={-12} schY={-8} sheet="PD" pcbRotation={180} />
    <BZT52C22 name="D_PD_VDD" pcbX={-12.5} pcbY={-15} schX={-8} schY={-8}
      schSheetName="PD" schSectionName="PDSection" connections={pins({pin1:'PD_VDD',pin2:'GND'})} />
    <BZT52C22 name="D_PD_SENSE" pcbX={-2.5} pcbY={-15.5} schX={-4} schY={-8}
      schSheetName="PD" schSectionName="PDSection" connections={pins({pin1:'PD_SENSE',pin2:'GND'})} />

    {/* Both HV open-drain outputs must sink: POWER_OK2 alone stays asserted
        after detach (ST DS12499 Table 4), so VBUS_EN_SNK is also required. */}
    <R name="R_CONTRACT_LED" value="10k" a="PD_VDD" b="CONTRACT_LED" pcbX={-24} pcbY={-8} schX={-10} schY={-7} sheet="PROTECT" />
    <LTV_817S_TA1_C name="U_CONTRACT" pcbX={-22} pcbY={-14} schX={-5} schY={-7} pcbRotation={90}
      schSheetName="PROTECT" schSectionName="PROTECTSection" connections={pins({pin1:'CONTRACT_LED',pin2:'PD_OK2_N',pin4:'PERMIT_TOP',pin3:'PERMIT_MID'})} />
    <R name="R_ATTACH_LED" value="10k" a="PD_VDD" b="ATTACH_LED" pcbX={-24} pcbY={-16.5} schX={2} schY={-7} sheet="PROTECT" />
    <LTV_817S_TA1_C name="U_ATTACH" pcbX={-22} pcbY={-20} schX={7} schY={-7} pcbRotation={90}
      schSheetName="PROTECT" schSectionName="PROTECTSection" connections={pins({pin1:'ATTACH_LED',pin2:'PD_EN_N',pin4:'PERMIT_MID',pin3:'PD_PERMIT'})} />
    <R name="R_PERMIT_TOP" value="100k" a="PD_RAW" b="PERMIT_TOP" pcbX={-20} pcbY={-2} schX={2} schY={1} sheet="PROTECT" />
    <R name="R_PERMIT_OFF" value="22k" a="PD_PERMIT" pcbX={-24} pcbY={-3.5} schX={9} schY={-9.5} sheet="PROTECT" />

    <TPS26600PWPR name="U_EFUSE" pcbX={-24} pcbY={6} schX={1} schY={7}
      noConnect={['NC1','NC2','IMON']} schSheetName="PROTECT" schSectionName="PROTECTSection"
      connections={pins({pin1:'PD_RAW',pin2:'PD_RAW',pin3:'FUSE_UVLO',pin5:'FUSE_OVP',pin6:'FUSE_MODE',pin7:'PD_PERMIT',
        pin8:'GND',pin9:'GND',pin11:'FUSE_ILIM',pin12:'FUSE_SLEW',pin14:'BUCK_EN',pin15:'PD_PROTECTED',pin16:'PD_PROTECTED',pin17:'GND'})} />
    <R name="R_FUSE_UV_TOP" value="100k" a="PD_RAW" b="FUSE_UVLO" pcbX={-27} pcbY={0} schX={-3} schY={3} sheet="PROTECT" />
    <R name="R_FUSE_UV_BOTTOM" value="10k" a="FUSE_UVLO" pcbX={-27} pcbY={-2} schX={-3} schY={0} sheet="PROTECT" pcbRotation={180} />
    <R name="R_FUSE_OV_TOP" value="130k" a="PD_RAW" b="FUSE_OVP" pcbX={-27} pcbY={12} schX={6} schY={3} sheet="PROTECT" />
    <R name="R_FUSE_OV_BOTTOM" value="10k" a="FUSE_OVP" pcbX={-27} pcbY={14} schX={6} schY={0} sheet="PROTECT" pcbRotation={180} />
    <R name="R_FUSE_ILIM" value="6.8k" a="FUSE_ILIM" pcbX={-21} pcbY={12} schX={10} schY={8} sheet="PROTECT" />
    <R name="R_FUSE_MODE" value="402k" a="FUSE_MODE" pcbX={-21} pcbY={0} schX={-2} schY={5} sheet="PROTECT" />
    <C name="C_FUSE_SLEW" value="100nF" a="FUSE_SLEW" pcbX={-24} pcbY={12} schX={10} schY={0} sheet="PROTECT" />
    <C name="C_FUSE_IN" value="100nF" rating="50V" a="PD_RAW" pcbX={-28.3} pcbY={5} schX={-10} schY={4} sheet="PROTECT" />
    <R name="R_BUCK_START" value="100k" a="PD_PROTECTED" b="BUCK_EN" pcbX={-19} pcbY={5} schX={10} schY={-3} sheet="PROTECT" />

    {/* The buck PG pin shunts the LED while power is bad. It lights only with
        VCC alive AND output in its UV/OV window. No PD voltage reaches the MCU. */}
    <R name="R_POWER_LED" value="1.5k" a="BUCK_VCC" b="BUCK_PG" pcbX={-20} pcbY={19} schX={12} schY={-2} sheet="PROTECT" />
    <LTV_817S_TA1_C name="U_POWER_GOOD" pcbX={-21.7} pcbY={20} schX={12} schY={-6}
      schSheetName="PROTECT" schSectionName="PROTECTSection" connections={pins({pin1:'BUCK_PG',pin2:'GND',pin4:'HOST_3V3',pin3:'PD_QUALIFIED'})} />
    <SMBJ13A name="D_REGEN" pcbX={-14.2} pcbY={27.3} schX={10} schY={6}
      schSheetName="SAFETY" schSectionName="SAFETYSection" connections={pins({pin1:'MOTOR_12V',pin2:'GND'})} />
    <SS34 name="D_BUCK_REVERSE" pcbX={-4.5} pcbY={16} schX={6} schY={7} schRotation={180} pcbRotation={90}
      schSheetName="PROTECT" schSectionName="PROTECTSection" connections={pins({pin1:'PD_PROTECTED',pin2:'MOTOR_12V'})} />
  </>
}

export function HardwareStop() {
  return <>
    <TPS3839G33DBZR name="U_POR" pcbX={24} pcbY={-3} schX={-10} schY={1}
      schSheetName="SAFETY" schSectionName="SAFETYSection" connections={pins({pin1:'GND',pin2:'HOST_POR_OK',pin3:'HOST_3V3'})} />
    <SN74LVC1G11DBVR name="U_INTERLOCK" pcbX={24} pcbY={20} schX={-4} schY={1}
      schSheetName="SAFETY" schSectionName="SAFETYSection" connections={pins({pin1:'PD_QUALIFIED',pin2:'GND',pin3:'STOP_N',pin4:'INTERLOCK_OK',pin5:'HOST_3V3',pin6:'DRV_FAULT_N'})} />
    <SN74LVC2G08DCTR name="U_ENABLE_GATE" pcbX={24} pcbY={13} schX={3} schY={1}
      schSheetName="SAFETY" schSectionName="SAFETYSection" connections={pins({pin1:'INTERLOCK_OK',pin2:'HOST_POR_OK',pin7:'LATCH_CLEAR_N',
        pin5:'ENABLE_REQUEST',pin6:'ARM_LATCH',pin3:'DRV_SLEEP',pin4:'GND',pin8:'HOST_3V3'})} />
    <SN74LVC1G74DCUR name="U_ARM_LATCH" pcbX={24} pcbY={6} schX={10} schY={0} noConnect={['N_Q']}
      schSheetName="SAFETY" schSectionName="SAFETYSection" connections={pins({pin1:'ENABLE_REQUEST',pin2:'HOST_3V3',pin4:'GND',pin5:'ARM_LATCH',
        pin6:'LATCH_CLEAR_N',pin7:'HOST_3V3',pin8:'HOST_3V3'})} />
    <R name="R_ENABLE_OFF" value="10k" a="ENABLE_REQUEST" pcbX={21} pcbY={2} schX={3} schY={-3} sheet="SAFETY" />
    <R name="R_LATCH_CLEAR" value="10k" a="LATCH_CLEAR_N" pcbX={21} pcbY={10} schX={10} schY={-3} sheet="SAFETY" />
    {[["C_POR",24,0.3],["C_INTERLOCK",24,22.5],["C_ENABLE_GATE",24,17],["C_ARM_LATCH",24,8.3]].map(([name,x,y],i) =>
      <C key={String(name)} name={String(name)} value="100nF" a="HOST_3V3" pcbX={Number(x)} pcbY={Number(y)} schX={-2+i*4} schY={-5} sheet="SAFETY" />)}
  </>
}

export function ProtectedAdc() {
  return <>
    <TMUX1511PWR name="U_ADC_ISOLATION" pcbX={24} pcbY={-13} schX={0} schY={5}
      schSheetName="ADC" schSectionName="ADCSection" connections={pins({pin1:'HOST_POR_OK',pin2:'IPROPI_DIV',pin3:'CURRENT_ADC',
        pin4:'HOST_POR_OK',pin5:'VM_DIV',pin6:'VOLTAGE_ADC',pin7:'GND',pin8:'GND',pin9:'GND',pin10:'GND',pin11:'GND',pin12:'GND',pin13:'GND',pin14:'HOST_3V3'})} />
    <C name="C_ADC_ISOLATION" value="100nF" a="HOST_3V3" pcbX={28.4} pcbY={-12} schX={7} schY={5} sheet="ADC" />
    <R name="R_CURRENT_TOP" value="100k" a="IPROPI_LOCAL" b="IPROPI_DIV" pcbX={22} pcbY={-20} schX={-10} schY={1} sheet="ADC" pcbRotation={180} />
    <R name="R_CURRENT_BOTTOM" value="100k" a="IPROPI_DIV" pcbX={22} pcbY={-22} schX={-6} schY={1} sheet="ADC" pcbRotation={180} />
    <C name="C_CURRENT_FILTER" value="10nF" a="IPROPI_DIV" pcbX={22} pcbY={-24} schX={-2} schY={1} sheet="ADC" />
    <R name="R_VOLTAGE_TOP" value="150k" a="MOTOR_12V" b="VM_DIV" pcbX={26} pcbY={-20} schX={-5} schY={3} sheet="ADC" pcbRotation={180} />
    <R name="R_VOLTAGE_BOTTOM" value="10k" a="VM_DIV" pcbX={26} pcbY={-22} schX={-5} schY={0} sheet="ADC" />
    <C name="C_VOLTAGE_FILTER" value="10nF" a="VM_DIV" pcbX={26} pcbY={-23.4} schX={-8} schY={0} sheet="ADC" />
    <R name="R_VM_ADC_OFF" value="100k" a="VOLTAGE_ADC" pcbX={20} pcbY={-15} schX={5} schY={-4} sheet="ADC" />
  </>
}
