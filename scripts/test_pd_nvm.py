import random
import unittest
from pd_nvm import PATCHES,prepare,validate,verify,decode

# ST's published example is an independent reference, not a production image.
ST_EXAMPLE=bytes.fromhex('00 00 b0 aa 00 45 00 02 00 40 9d 1c f0 01 00 df 32 40 0f 01 32 0a fc f1 00 19 54 aa 57 35 5f 00 00 64 90 21 43 00 50 fb')
class NvmTests(unittest.TestCase):
    def test_reference_and_required_negotiation(self):
        self.assertEqual(decode(ST_EXAMPLE)['pdo2_volts'],20)
        desired=prepare(ST_EXAMPLE)
        self.assertEqual(desired.hex(' '),'00 00 b0 aa 00 45 00 02 00 40 9d 1c f0 01 00 df 32 40 0f 01 32 0a fc f1 00 19 14 aa 57 35 5f 00 00 4b 90 21 43 00 48 fb')
        expected=dict(active_pdos=2,pdo1_volts=5,pdo1_amps=0.5,pdo2_volts=15,pdo2_amps=2,pdo2_uv_percent=10,pdo2_ov_percent=10,power_ok_config=2,power_only_above_5v=True,request_source_current=False,usb_comm_capable=False,externally_powered=False)
        self.assertEqual(validate(desired),expected)
    def test_all_unrelated_factory_bits_are_preserved(self):
        rng=random.Random(4500)
        for _ in range(200):
            original=rng.randbytes(40);desired=prepare(original)
            for offset,(before,after) in enumerate(zip(original,desired)):
                mask=PATCHES.get(offset,(0,0))[0]
                self.assertEqual((before^after)&(~mask&0xff),0)
            validate(desired)
    def test_reject_truncated_wrong_policy_and_readback_corruption(self):
        with self.assertRaises(ValueError):prepare(ST_EXAMPLE[:-1])
        with self.assertRaises(ValueError):validate(ST_EXAMPLE)
        desired=prepare(ST_EXAMPLE)
        for index in range(40):
            bad=bytearray(desired);bad[index]^=1
            with self.assertRaises(ValueError):verify(desired,bad)
        self.assertEqual(verify(desired,desired),validate(desired))

if __name__=='__main__': unittest.main()
