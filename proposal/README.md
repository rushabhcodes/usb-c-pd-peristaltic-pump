# Proposal artifacts

`engineering-status.json` and `batch-estimates.json` describe the routed A1
bare-PCB review candidate and remaining assembly/prototype gates. The raw `a1-cost-estimate-*.json` files are genuine offline tsci model
outputs, not supplier quotations. Shipping/tax defaults in those raw files are
not the user's destination; the appendix excludes them.

Refresh the batch model with `python3 scripts/estimate_batches.py`. Install
`requirements.txt`, then run `python3 scripts/build_proposal.py` to fill the
owner-supplied handbook form with current native tsci renders. The generator
checks the template SHA256 and reads the finished PDF back to assert all twelve
unit-cost, target-price and dependent calculation fields are blank. It downloads
the public template only if the local file is missing. The completed product proposal PDF is published in this directory for download.
The upstream template PDF and review PNGs stay local. No submission, purchase or publication is performed.

The proposal narrative is maintained in `copy.json`: a specific buyer and
workaround, one sellable unit, separate demand evidence, distinct alternative
trade-offs, and an explicit prototype decision. The current revision uses the
supplied RP2350 Duo proposal as a reference for specificity, without copying its
product claims, quotations or financial assumptions. The reference PDF is not
redistributed. Price-source dates remain 12 Dec 2026; copy revision is 13 Dec 2026.
