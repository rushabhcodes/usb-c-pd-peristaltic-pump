import { Fragment } from 'react'
import { A_19_217_G7C_AN1P2_6T } from './imports/A_19_217_G7C_AN1P2_6T/A_19_217_G7C_AN1P2_6T'
import { A_19_217_R6C_AL1M2VY_6T } from './imports/A_19_217_R6C_AL1M2VY_6T/A_19_217_R6C_AL1M2VY_6T'
import { TS_1088_AR02016 } from './imports/TS_1088_AR02016/TS_1088_AR02016'
import { SRP7028A_100M } from './imports/SRP7028A_100M/SRP7028A_100M'
import { RP2040 } from './imports/RP2040/RP2040'
import { STUSB4500QTR } from './imports/STUSB4500QTR/STUSB4500QTR'
import { LMR33630ADDAR } from './imports/LMR33630ADDAR/LMR33630ADDAR'
import { DRV8876PWPR } from './imports/DRV8876PWPR/DRV8876PWPR'
import { USB4105_GF_A } from './imports/USB4105_GF_A/USB4105_GF_A'
import { W25Q16JVSSIQ } from './imports/W25Q16JVSSIQ/W25Q16JVSSIQ'
import { AP2112K_3_3TRG1 } from './imports/AP2112K_3_3TRG1/AP2112K_3_3TRG1'
import { USBLC6_2SC6 } from './imports/USBLC6_2SC6/USBLC6_2SC6'
import { R, C, pins } from './src/passives'

// Revision A0: schematic/placement review only. The missing protected PD path
// is deliberately an OPEN CIRCUIT. nSLEEP has no high-driving source.
const usbPins = (vbus: string, data: boolean) => pins({
  pin1:'GND', pin2:'GND', pin3:'GND', pin4:'GND', pin5:'GND', pin6:'GND',
  pin7:vbus, pin8:vbus, pin17:vbus, pin18:vbus, pin19:'GND', pin20:'GND',
  pin9:data?'DATA_CC2':'PD_CC2', pin15:data?'DATA_CC1':'PD_CC1',
  ...(data ? {pin11:'USB_DP', pin13:'USB_DP', pin12:'USB_DM', pin14:'USB_DM'} : {}),
})
const signals = ['PD_CC1','PD_CC2','DATA_CC1','DATA_CC2','USB_DP','USB_DM',
  'LED_READY_A','LED_STATUS_A','STATUS_LED_GPIO','MCU_DP','MCU_DM','PD_SENSE','PD_DISCH','PD_SCL','PD_SDA','PD_ATTACH_N',
  'PD_OK2_N','PD_OK3_N','PD_EN_N','PD_GPIO_N','PD_ALERT_N','PD_SIDE_N',
  'PD_1V2','PD_2V7','PD_PROG_VIO','BUCK_EN','BUCK_PG','BUCK_FB','BUCK_VCC','BUCK_BOOT','BUCK_SW',
  'MOTOR_A','MOTOR_B','DRV_CPH','DRV_CPL','DRV_VCP','DRV_SLEEP','DRV_FAULT_N',
  'DRV_VREF','IPROPI_LOCAL','PWM_FORWARD','PWM_REVERSE','ENABLE_REQUEST',
  'STOP_N','PD_QUALIFIED','CURRENT_ADC','RUN','QSPI_CS','BOOT_CS','QSPI_CLK',
  'QSPI_D0','QSPI_D1','QSPI_D2','QSPI_D3','XIN','XOUT','XTAL_OUT','SWCLK','SWDIO']
// Route short clock/flash/USB nets before power/control, then remaining ground.
// Phases bound solver work and retain completed copper when a later pass fails.
const phase = (name: string) =>
  ['XIN','XOUT','XTAL_OUT'].includes(name) ? 0 :
  name.startsWith('QSPI_') || name==='BOOT_CS' ? 1 :
  ['USB_DP','USB_DM','MCU_DP','MCU_DM','DATA_CC1','DATA_CC2','PD_CC1','PD_CC2'].includes(name) ? 2 :
  name.startsWith('BUCK_') || name.startsWith('DRV_CP') || ['DRV_VCP','MOTOR_A','MOTOR_B'].includes(name) ? 3 : 4
const sheets = [
  ['USB','Host USB and 3.3 V logic supply'],
  ['MCU','RP2040, QSPI and clock'],
  ['PD','PD negotiation — protected power path NOT IMPLEMENTED'],
  ['BUCK','15 V to 12 V buck — isolated input'],
  ['MOTOR','DRV8876 — drive inhibited in A0'],
]
export default () => (
  <board routeRemaining={true} width="40mm" height="50mm" thickness="1.6mm" layers={2}
    title="USB-C PD Pump A0 — DO NOT FABRICATE" minTraceWidth="0.2mm"
    schTraceAutoLabelEnabled minBoardEdgeClearance="0.3mm" minTraceToPadEdgeClearance="0.15mm" minPadEdgeToPadEdgeClearance="0.15mm" defaultTraceWidth="0.2mm" pcbStyle={{viaHoleDiameter:'0.3mm',viaPadDiameter:'0.6mm'}}>
    <net name="GND" isGroundNet routingPhaseIndex={5} nominalTraceWidth={0.4} />
    {['PD_RAW','PD_PROTECTED','MOTOR_12V'].map(name => <Fragment key={name}><net name={name} isPowerNet routingPhaseIndex={3} nominalTraceWidth={0.8} /></Fragment>)}
    {['HOST_5V','HOST_3V3','CORE_1V1'].map(name => <Fragment key={name}><net name={name} isPowerNet routingPhaseIndex={3} nominalTraceWidth={0.3} /></Fragment>)}
    {signals.map(name => <Fragment key={name}><net name={name} nominalTraceWidth={['MOTOR_A','MOTOR_B'].includes(name)?0.8:undefined} routingPhaseIndex={phase(name)} /></Fragment>)}
    {sheets.map(([name,displayName],i) => <Fragment key={name}><schematicsheet name={name} displayName={displayName} sheetIndex={i} sheetSize={name==='MCU'?'ANSI_B':'A4'}>
      {name==='MCU' && <><netlabel net="GND" connection="U_MCU.TESTEN" schX={-10} schY={1.7} anchorSide="top" /><netlabel net="GND" connection="SW_RESET.pin2" schX={10} schY={-5.5} anchorSide="top" /></>}
      {name==='BUCK' && <netlabel net="MOTOR_12V" connection="R_FB_TOP.pin1" schX={1} schY={2.2} anchorSide="bottom" />}
    </schematicsheet></Fragment>)}
    {sheets.map(([name,displayName]) => <Fragment key={name}><schematicsection name={`${name}Section`} displayName={displayName} /></Fragment>)}
    {[-17,17].flatMap((x,i) => [-22,22].map((y,j) => <Fragment key={`${i}${j}`}><hole name={`H${i*2+j+1}`} pcbX={x} pcbY={y} diameter="2.2mm" /></Fragment>))}

    <USB4105_GF_A name="J_DATA" pcbX={9} pcbY={-19} schX={-9} schY={3} schWidth={2.15} schHeight={2.2}
      schSheetName="USB" schSectionName="USBSection" connections={usbPins('HOST_5V',true)} />
    <R name="R_CC1" value="5.1k" a="DATA_CC1" pcbX={0} pcbY={-17} schX={-5} schY={1} sheet="USB" />
    <R name="R_CC2" value="5.1k" a="DATA_CC2" pcbX={0} pcbY={-20} schX={-12} schY={2} sheet="USB" />
    <USBLC6_2SC6 name="U_ESD" pcbX={9} pcbY={-13} schX={-2} schY={4} schSheetName="USB" schSectionName="USBSection"
      connections={pins({pin1:'USB_DP',pin6:'USB_DP',pin3:'USB_DM',pin4:'USB_DM',pin2:'GND',pin5:'HOST_5V'})} />
    <C name="C_ESD" value="100nF" a="HOST_5V" pcbX={12.5} pcbY={-13} schX={-2} schY={0} sheet="USB" />
    <R name="R_DP" schRotation={90} value="27" a="USB_DP" b="MCU_DP" pcbX={9} pcbY={-10} schX={3} schY={5} sheet="USB" />
    <R name="R_DM" value="27" a="USB_DM" b="MCU_DM" pcbX={12} pcbY={-10} schX={6} schY={5} sheet="USB" />
    <AP2112K_3_3TRG1 name="U_LDO" pcbX={16} pcbY={-12} schX={5} schY={-3} schSheetName="USB" schSectionName="USBSection"
      connections={pins({pin1:'HOST_5V',pin2:'GND',pin3:'HOST_5V',pin5:'HOST_3V3'})} />
    <C name="C_LDO_IN" value="1uF" a="HOST_5V" layer="bottom" pcbX={17} pcbY={-16} schX={1} schY={-4} sheet="USB" />
    <C name="C_LDO_OUT" value="1uF" a="HOST_3V3" pcbX={17} pcbY={-9} schX={10} schY={-4} sheet="USB" />

    <RP2040 name="U_MCU" pcbX={8} pcbY={-2} schX={-7} schY={3} schWidth={2.815} schHeight={6}
      schSheetName="MCU" schSectionName="MCUSection" connections={pins({
        pin1:'HOST_3V3',pin10:'HOST_3V3',pin22:'HOST_3V3',pin33:'HOST_3V3',pin42:'HOST_3V3',
        pin43:'HOST_3V3',pin44:'HOST_3V3',pin48:'HOST_3V3',pin49:'HOST_3V3',
        pin23:'CORE_1V1',pin45:'CORE_1V1',pin50:'CORE_1V1',pin57:'GND',pin19:'GND',
        pin20:'XIN',pin21:'XOUT',pin24:'SWCLK',pin25:'SWDIO',pin26:'RUN',pin46:'MCU_DM',pin47:'MCU_DP',
        pin51:'QSPI_D3',pin52:'QSPI_CLK',pin53:'QSPI_D0',pin54:'QSPI_D2',pin55:'QSPI_D1',pin56:'QSPI_CS',
        pin17:'PWM_FORWARD',pin18:'PWM_REVERSE',pin27:'ENABLE_REQUEST',pin28:'STOP_N',
        pin29:'DRV_FAULT_N',pin30:'PD_QUALIFIED',pin37:'STATUS_LED_GPIO',pin38:'CURRENT_ADC',
      })} />
    <W25Q16JVSSIQ name="U_FLASH" pcbX={13} pcbY={8} schX={5} schY={5} schSheetName="MCU" schSectionName="MCUSection"
      connections={pins({pin1:'QSPI_CS',pin2:'QSPI_D1',pin3:'QSPI_D2',pin4:'GND',pin5:'QSPI_D0',pin6:'QSPI_CLK',pin7:'QSPI_D3',pin8:'HOST_3V3'})} />
    <C name="C_FLASH" value="100nF" a="HOST_3V3" pcbX={18} pcbY={8} schX={10} schY={5} sheet="MCU" />
    <R name="R_CS" value="10k" a="HOST_3V3" b="QSPI_CS" pcbX={17} pcbY={3} schX={5} schY={0} sheet="MCU" />
    <R name="R_BOOT" value="1k" a="QSPI_CS" b="BOOT_CS" pcbX={15} pcbY={11} schX={10} schY={0} sheet="MCU" />
    <TS_1088_AR02016 name="SW_BOOT" pcbX={16.5} pcbY={15} schX={14} schY={0} schRotation={270}
      schSheetName="MCU" schSectionName="MCUSection" connections={pins({pin1:'BOOT_CS',pin2:'GND'})} />
    <R name="R_RUN" value="10k" a="HOST_3V3" b="RUN" pcbX={2} pcbY={7} schX={5} schY={-4} sheet="MCU" />
    <TS_1088_AR02016 name="SW_RESET" pcbX={-1} pcbY={-10} schX={10} schY={-4} schRotation={270}
      schSheetName="MCU" schSectionName="MCUSection" connections={pins({pin1:'RUN',pin2:'GND'})} />
    <crystal name="Y1" frequency="12MHz" loadCapacitance="10pF" manufacturerPartNumber="ABM8-272-T3"
      footprint="crystal4_px2.5mm_py2mm" pcbX={8} pcbY={-8.5} schX={5} schY={-8} pinVariant="four_pin"
      schSheetName="MCU" schSectionName="MCUSection" connections={pins({pin1:'XIN',pin2:'GND',pin3:'XTAL_OUT',pin4:'GND'})} />
    <R name="R_XOUT" layer="top" value="1k" a="XOUT" b="XTAL_OUT" pcbX={12} pcbY={-7} schX={10} schY={-8} sheet="MCU" />
    <C name="C_XIN" value="15pF" a="XIN" pcbX={4.2} pcbY={-8.5} schX={1} schY={-8} sheet="MCU" />
    <C name="C_XOUT" value="15pF" a="XTAL_OUT" pcbX={12} pcbY={-9} schX={14} schY={-8} sheet="MCU" />
    {[
      ['C_IO1',3,-7],['C_IO10',3,-5],['C_IO22',3,-1],['C_IO33',6,3],
      ['C_IO42',11,3],['C_ADC',14,-3],['C_USB',13,-6],['C_IO49',10,-7],
    ].map(([name,x,y],i) => <C key={String(name)} name={String(name)} pcbRotation={name==='C_IO42'?180:0} value="100nF" a="HOST_3V3"
      pcbX={Number(x)} pcbY={Number(y)} schX={-17+i*3} schY={-7} layer="bottom" sheet="MCU" />)}
    <C name="C_VREG_IN" layer="bottom" value="1uF" a="HOST_3V3" pcbX={16} pcbY={-5} schX={-16} schY={-11} sheet="MCU" />
    <C name="C_VREG_OUT" pcbRotation={180} layer="bottom" value="1uF" a="CORE_1V1" pcbX={16} pcbY={-1} schX={-12} schY={-11} sheet="MCU" />
    <C name="C_DVDD23" layer="bottom" value="100nF" a="CORE_1V1" pcbX={6} pcbY={-8} schX={-8} schY={-11} sheet="MCU" />
    <C name="C_DVDD50" layer="bottom" value="100nF" a="CORE_1V1" pcbX={13} pcbY={0} schX={-4} schY={-11} sheet="MCU" />
    <pinheader name="J_SWD" pinCount={3} pitch="2.54mm" pcbX={-1} pcbY={7} pcbRotation={90}
      schX={14} schY={5} schWidth={0.9} schSheetName="MCU" schSectionName="MCUSection"
      pinLabels={['SWCLK','SWDIO','GND']} connections={pins({pin1:'SWCLK',pin2:'SWDIO',pin3:'GND'})} />

    <USB4105_GF_A name="J_PD" pcbX={-9} pcbY={-19} schX={-9} schY={3} schWidth={2.15} schHeight={2.2}
      schSheetName="PD" schSectionName="PDSection" connections={usbPins('PD_RAW',false)} />
    <STUSB4500QTR name="U_PD" noConnect={["ATTACH","POWER_OK3","GPIO","VBUS_EN_SNK","A_B_SIDE","ALERT","POWER_OK2"]} pcbX={-10} pcbY={-9} schX={1} schY={3} schWidth={3.005} schHeight={2.8}
      schSheetName="PD" schSectionName="PDSection" connections={pins({
        pin1:'PD_CC1',pin2:'PD_CC1',pin4:'PD_CC2',pin5:'PD_CC2',pin6:'GND',
        pin7:'PD_SCL',pin8:'PD_SDA',pin9:'PD_DISCH',pin10:'GND',
        pin12:'GND',pin13:'GND',
        pin18:'PD_SENSE',
        pin21:'PD_1V2',pin22:'GND',pin23:'PD_2V7',pin24:'PD_RAW',pin25:'GND',
      })} />
    <C name="C_PD_IN" layer="bottom" value="1uF" a="PD_RAW" rating="50V" pcbX={-14} pcbY={-12} schX={-5} schY={-4} sheet="PD" />
    <C name="C_PD_1V2" layer="bottom" value="1uF" a="PD_1V2" pcbX={-14} pcbY={-8} schX={-1} schY={-4} sheet="PD" />
    <C name="C_PD_2V7" layer="bottom" value="1uF" a="PD_2V7" pcbX={-14} pcbY={-5} schX={3} schY={-4} sheet="PD" />
    <R name="R_PD_SENSE" value="1k" a="PD_RAW" b="PD_SENSE" footprint="1206" pcbX={-5} pcbY={-12} schX={7} schY={-4} sheet="PD" />
    <R name="R_PD_DISCH" value="2.2k" a="PD_PROTECTED" b="PD_DISCH" footprint="1206" pcbX={-10} pcbY={-3} schX={11} schY={-4} sheet="PD" />
    {/* Local NVM/programming header ONLY. No cross-domain connection to host MCU. */}
    <pinheader name="J_PD_PROG" pinCount={4} pitch="2.54mm" pcbX={-17} pcbY={-2} pcbRotation={90}
      schX={9} schY={4} schWidth={0.865} schSheetName="PD" schSectionName="PDSection" pinLabels={['GND','SCL','SDA','VIO_EXT']}
      connections={pins({pin1:'GND',pin2:'PD_SCL',pin3:'PD_SDA',pin4:'PD_PROG_VIO'})} />

    <R name="R_PD_SCL" value="4.7k" a="PD_PROG_VIO" b="PD_SCL" pcbX={-18} pcbY={-17} schX={9} schY={8} sheet="PD" />
    <R name="R_PD_SDA" value="4.7k" a="PD_PROG_VIO" b="PD_SDA" pcbX={-18} pcbY={-19} schX={12} schY={8} sheet="PD" />
    <LMR33630ADDAR name="U_BUCK" pcbX={-11} pcbY={6} schX={-3} schY={3} schWidth={1.96} schHeight={1.2}
      schSheetName="BUCK" schSectionName="BUCKSection" connections={pins({pin1:'GND',pin2:'PD_PROTECTED',pin3:'BUCK_EN',
        pin4:'BUCK_PG',pin5:'BUCK_FB',pin6:'BUCK_VCC',pin7:'BUCK_BOOT',pin8:'BUCK_SW',pin9:'GND'})} />
    <R name="R_BUCK_EN" value="100k" a="BUCK_EN" pcbX={-16} pcbY={5} schX={-9} schY={-4} sheet="BUCK" />
    <R name="R_BUCK_PG" value="100k" a="BUCK_VCC" b="BUCK_PG" pcbX={-17} pcbY={8} schX={-5} schY={-4} sheet="BUCK" />
    <C name="C_BUCK_IN" value="10uF" a="PD_PROTECTED" rating="50V" footprint="1210" pcbX={-10} pcbY={0} schX={-12} schY={3} sheet="BUCK" />
    <C name="C_BUCK_HF" value="220nF" a="PD_PROTECTED" rating="50V" pcbX={-13} pcbY={2.4} schX={-9} schY={3} sheet="BUCK" />
    <C name="C_BUCK_VCC" value="1uF" a="BUCK_VCC" layer="bottom" pcbX={-6} pcbY={6} schX={-1} schY={-4} sheet="BUCK" />
    <C name="C_BOOT" value="100nF" a="BUCK_BOOT" b="BUCK_SW" pcbX={-5.5} pcbY={7} schX={3} schY={3} sheet="BUCK" />
    <SRP7028A_100M name="L1" pcbRotation={270} pcbX={-10} pcbY={14.5} schX={7} schY={3}
      schSheetName="BUCK" schSectionName="BUCKSection" connections={pins({pin1:'BUCK_SW',pin2:'MOTOR_12V'})} />
    {/* SRP7028A-100M: 3.5 A Irms, 6 A Isat (20% drop); thermal qualification pending. */}
    <R name="R_FB_TOP" value="100k" a="MOTOR_12V" b="BUCK_FB" pcbX={-6} pcbY={3} schX={1} schY={1} sheet="BUCK" />
    <R name="R_FB_BOTTOM" value="9.09k" a="BUCK_FB" pcbX={-6} pcbY={0} schX={1} schY={-3} sheet="BUCK" />
    <C name="C_BUCK_OUT1" value="22uF" a="MOTOR_12V" rating="25V" footprint="1210" pcbX={-16} pcbY={13} schX={11} schY={2} sheet="BUCK" />
    <C name="C_BUCK_OUT2" value="22uF" a="MOTOR_12V" rating="25V" footprint="1210" pcbX={-16} pcbY={19} schX={11} schY={-3} sheet="BUCK" />

    <DRV8876PWPR name="U_DRV" pcbX={3} pcbY={17} schX={0} schY={3} schWidth={2.245} schHeight={2}
      schSheetName="MOTOR" schSectionName="MOTORSection" connections={pins({
        pin1:'PWM_FORWARD',pin2:'PWM_REVERSE',pin3:'DRV_SLEEP',pin4:'DRV_FAULT_N',pin5:'DRV_VREF',
        pin6:'IPROPI_LOCAL',pin8:'MOTOR_A',pin9:'GND',pin10:'MOTOR_B',pin11:'MOTOR_12V',
        pin12:'DRV_VCP',pin13:'DRV_CPH',pin14:'DRV_CPL',pin15:'GND',pin16:'HOST_3V3',pin17:'GND',
      })} />
    {/* IMODE Hi-Z = fixed off-time chopping + latched overcurrent (Table 6).
        PWM mode: IN1=IN2=0 coasts. nSLEEP can NEVER rise in this revision. */}
    <R name="R_SLEEP" value="10k" a="DRV_SLEEP" pcbX={-2} pcbY={16} schX={-10} schY={2} sheet="MOTOR" />
    <R name="R_IN1" value="100k" a="PWM_FORWARD" pcbX={-2} pcbY={19} schX={-10} schY={-2} sheet="MOTOR" />
    <R name="R_IN2" value="100k" a="PWM_REVERSE" pcbX={-2} pcbY={22} schX={-10} schY={-6} sheet="MOTOR" />
    <R name="R_FAULT" value="10k" a="HOST_3V3" b="DRV_FAULT_N" pcbX={8} pcbY={12} schX={-6} schY={-2} sheet="MOTOR" />
    <R name="R_VREF_TOP" value="12k" a="HOST_3V3" b="DRV_VREF" pcbX={7} pcbY={21} schX={-6} schY={-6} sheet="MOTOR" />
    <R name="R_VREF_BOTTOM" value="10k" a="DRV_VREF" pcbX={10} pcbY={19} schX={-2} schY={-6} sheet="MOTOR" />
    <R name="R_IPROPI" value="1k" a="IPROPI_LOCAL" pcbX={10} pcbY={16} schX={2} schY={-6} sheet="MOTOR" />
    <C name="C_IPROPI" value="10nF" a="IPROPI_LOCAL" layer="bottom" pcbX={13} pcbY={17} schX={6} schY={-6} sheet="MOTOR" />
    <C name="C_DRV_CP" value="22nF" a="DRV_CPH" b="DRV_CPL" rating="50V" pcbX={8} pcbY={15} schX={5} schY={5} sheet="MOTOR" />
    <C name="C_DRV_VCP" value="100nF" a="DRV_VCP" b="MOTOR_12V" rating="16V" pcbX={-2} pcbY={14} schX={9} schY={5} sheet="MOTOR" />
    <C name="C_DRV_HF" value="100nF" a="MOTOR_12V" rating="50V" pcbX={6} pcbY={11.5} schX={5} schY={1} sheet="MOTOR" />
    <C name="C_DRV_BULK" value="47uF" a="MOTOR_12V" rating="25V" footprint="1210" pcbX={-4.5} pcbY={21} schX={9} schY={1} sheet="MOTOR" />
    <connector name="J_MOTOR" footprint="jst2_p2mm_ph" pinLabels={{pin1:'A',pin2:'B'}}
      pcbX={11} pcbY={21} pcbRotation={180} schX={12} schY={5} schWidth={0.7}
      schSheetName="MOTOR" schSectionName="MOTORSection" manufacturerPartNumber="B2B-PH-K-S(LF)(SN)" supplierPartNumbers={{jlcpcb:['C131337']}}
      connections={pins({pin1:'MOTOR_A',pin2:'MOTOR_B'})}><footprint insertionDirection="from_above" /></connector>
    <TS_1088_AR02016 name="SW_STOP" pcbX={-10} pcbY={23} schX={-6} schY={5} schRotation={270}
      schSheetName="MOTOR" schSectionName="MOTORSection" connections={pins({pin1:'STOP_N',pin2:'GND'})} />
    <R name="R_STOP" value="10k" a="HOST_3V3" b="STOP_N" pcbX={-10} pcbY={19} schX={-6} schY={9} sheet="MOTOR" />
    <R name="R_PD_SAFE" value="10k" a="PD_QUALIFIED" pcbX={0} pcbY={-10} schX={-14} schY={2} sheet="MOTOR" />
    <R name="R_ADC_SAFE" value="10k" a="CURRENT_ADC" pcbX={17} pcbY={1} schX={-14} schY={-3} sheet="MOTOR" />
    {[
      ['TP_PD','PD_RAW',-17,-14,'PD'],['TP_PROT','PD_PROTECTED',-17,-9,'PD'],
      ['TP_12V','MOTOR_12V',-18,16,'BUCK'],['TP_3V3','HOST_3V3',17,-7,'USB'],
      ['TP_GND','GND',17,11,'USB'],['TP_CURRENT','IPROPI_LOCAL',17,18,'MOTOR'],
      ['TP_ENABLE','ENABLE_REQUEST',0,-14,'MOTOR'],['TP_PGOOD','BUCK_PG',-17,11,'BUCK'],
    ].map(([name,net,x,y,sheet],i) => <Fragment key={String(name)}><testpoint name={String(name)} doNotPlace footprintVariant="pad" padDiameter="1mm"
      pcbX={Number(x)} pcbY={Number(y)} schX={-12+(i%4)*6} schY={-10} schSheetName={String(sheet)}
      connections={{pin1:`net.${net}`}} /></Fragment>)}
    <R name="R_LED_READY" value="1k" a="HOST_3V3" b="LED_READY_A" pcbX={-18} pcbY={-11} schX={10} schY={1} sheet="USB" />
    <A_19_217_G7C_AN1P2_6T name="LED_READY" schRotation={270} pcbX={-18} pcbY={-12} schX={10} schY={-1}
      schSheetName="USB" schSectionName="USBSection" connections={pins({pin1:'LED_READY_A',pin2:'GND'})} />
    <R name="R_LED_STATUS" value="1k" a="STATUS_LED_GPIO" b="LED_STATUS_A" pcbX={-18} pcbY={-13} schX={14} schY={1} sheet="USB" />
    <A_19_217_R6C_AL1M2VY_6T name="LED_STATUS" schRotation={270} pcbX={-18} pcbY={-15.5} schX={14} schY={-1}
      schSheetName="USB" schSectionName="USBSection" connections={pins({pin1:'LED_STATUS_A',pin2:'GND'})} />
    <silkscreentext text="PD IN" pcbX={-9} pcbY={-15} fontSize={1} />
    <silkscreentext text="USB DATA" pcbX={9} pcbY={-15} fontSize={1} />
    <silkscreentext text="MOTOR A B" pcbX={10} pcbY={20.5} fontSize={0.8} />
    <silkscreentext text="A0 REVIEW ONLY" pcbX={-9} pcbY={-0.5} fontSize={0.8} />
  </board>
)
