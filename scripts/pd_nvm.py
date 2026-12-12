#!/usr/bin/env python3
"""Prepare and verify STUSB4500 images offline. Never contacts or erases hardware.

Bit locations: SparkFun STUSB4500 library write()/setConfigOkGpio(); policy:
ST DS12499 Rev 8 sections 3.3, 5 and 6.1.2. Preserve all unspecified bytes/bits
from that individual controller's 40-byte backup. Do not use a generic dump as
an unreviewed replacement for factory trim values.
"""
import argparse
import hashlib
import json
from pathlib import Path

SIZE=40
# offset: (mask, desired masked bits). PDO3 is disabled by active PDO count=2.
PATCHES={
    26:(0xff,0x14), # PDO1 0.5 A, two PDOs, no external-power/USB-data claim
    28:(0xff,0x57), # PDO2 UV 10%, current code 7 = 2.0 A
    29:(0x0f,0x05), # PDO2 OV 10%, preserve disabled PDO3 current
    32:(0xc0,0x00), # PDO2 voltage 300 * 50 mV, low two bits
    33:(0xff,0x4b), # PDO2 voltage 300 >> 2
    36:(0x60,0x40), # POWER_OK_CFG=2, independent PDO2 indication
    38:(0x18,0x08), # path only above 5 V; request configured sink current
}

def checked(image):
    image=bytes(image)
    if len(image)!=SIZE: raise ValueError('Expected exactly 40 raw NVM bytes (five 8-byte sectors)')
    return image

def prepare(backup):
    image=bytearray(checked(backup))
    for offset,(mask,value) in PATCHES.items(): image[offset]=(image[offset]&~mask)|value
    return bytes(image)

def decode(image):
    b=checked(image)
    def current(code):
        if code==0: return None # flexible current field, not zero amperes
        return (code+1)/4 if code<11 else (code-5)/2
    return dict(active_pdos=(b[26]>>1)&3,pdo1_volts=5,pdo1_amps=current(b[26]>>4),
        pdo2_volts=((b[33]<<2)|(b[32]>>6))/20,pdo2_amps=current(b[28]&15),
        pdo2_uv_percent=5+(b[28]>>4),pdo2_ov_percent=5+(b[29]&15),
        power_ok_config=(b[36]>>5)&3,power_only_above_5v=bool(b[38]&8),
        request_source_current=bool(b[38]&16),usb_comm_capable=bool(b[26]&1),
        externally_powered=bool(b[26]&8))

def validate(image):
    image=checked(image)
    for offset,(mask,value) in PATCHES.items():
        if image[offset]&mask != value:
            raise ValueError(f'NVM policy mismatch at sector {offset//8}, byte {offset%8}')
    return decode(image)

def verify(expected,readback):
    validate(expected)
    if checked(expected)!=checked(readback): raise ValueError('NVM readback differs from prepared image')
    return validate(readback)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest='command',required=True)
    p=sub.add_parser('prepare');p.add_argument('backup',type=Path);p.add_argument('output',type=Path)
    p=sub.add_parser('verify');p.add_argument('expected',type=Path);p.add_argument('readback',type=Path)
    p=sub.add_parser('inspect');p.add_argument('image',type=Path)
    args=parser.parse_args()
    try:
        if args.command=='prepare':
            if args.backup.resolve()==args.output.resolve(): raise ValueError('Keep the original backup unchanged')
            data=prepare(args.backup.read_bytes());args.output.write_bytes(data);policy=validate(data)
        elif args.command=='verify':
            data=args.readback.read_bytes();policy=verify(args.expected.read_bytes(),data)
        else: data=args.image.read_bytes();policy=decode(data)
        print(json.dumps(dict(sha256=hashlib.sha256(data).hexdigest(),policy=policy,hardware_verified=False),indent=2))
    except (ValueError,OSError) as error: parser.exit(1,str(error)+'\n')

if __name__=='__main__':main()
