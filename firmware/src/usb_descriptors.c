#include "tusb.h"
#include "pico/unique_id.h"
#include <string.h>
// https://pid.codes/1209/0001/: private testing only; not unique or distributable.
// Default build stays disconnected and has no assigned product VID/PID.
static const tusb_desc_device_t device={
 .bLength=sizeof(tusb_desc_device_t),.bDescriptorType=TUSB_DESC_DEVICE,.bcdUSB=0x0200,
 .bDeviceClass=TUSB_CLASS_MISC,.bDeviceSubClass=MISC_SUBCLASS_COMMON,.bDeviceProtocol=MISC_PROTOCOL_IAD,
 .bMaxPacketSize0=CFG_TUD_ENDPOINT0_SIZE,
 .idVendor=PUMP_PRIVATE_USB_TEST?0x1209:0,.idProduct=PUMP_PRIVATE_USB_TEST?0x0001:0,
 .bcdDevice=0x0001,.iManufacturer=1,.iProduct=2,.iSerialNumber=3,.bNumConfigurations=1
};
uint8_t const *tud_descriptor_device_cb(void) { return (uint8_t const *)&device; }
enum { ITF_CDC,ITF_CDC_DATA,ITF_COUNT };
#define CONFIG_LEN (TUD_CONFIG_DESC_LEN+TUD_CDC_DESC_LEN)
static const uint8_t configuration[]={
 TUD_CONFIG_DESCRIPTOR(1,ITF_COUNT,0,CONFIG_LEN,0,100), // 100 mA; bench verify before enumeration claims
 TUD_CDC_DESCRIPTOR(ITF_CDC,4,0x81,8,0x02,0x82,64)
};
uint8_t const *tud_descriptor_configuration_cb(uint8_t index) { (void)index; return configuration; }
uint16_t const *tud_descriptor_string_cb(uint8_t index,uint16_t langid) {
 (void)langid; static uint16_t descriptor[40]; static char serial[2*PICO_UNIQUE_BOARD_ID_SIZE_BYTES+1];
 const char *s=NULL;
 if(index==0) {descriptor[1]=0x0409;descriptor[0]=(TUSB_DESC_STRING<<8)|4;return descriptor;}
 if(index==1)s="Pump development";
 else if(index==2)s="Pump A0 PRIVATE TEST ONLY";
 else if(index==3) {pico_get_unique_board_id_string(serial,sizeof serial);s=serial;}
 else if(index==4)s="Pump JSON CDC";
 if(!s)return NULL;
 size_t n=strlen(s);if(n>39)n=39;
 for(size_t i=0;i<n;i++)descriptor[i+1]=(uint8_t)s[i];
 descriptor[0]=(uint16_t)((TUSB_DESC_STRING<<8)|(2*n+2));return descriptor;
}
