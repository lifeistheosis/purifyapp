#!/bin/bash
# queue9.sh : the looks' sheets, one walk at a time
cd /home/user/122
LOOKS=damask,linen node lookstrip.mjs bell
LOOKS=parchment,christmas2026,jordan,linen,damask,stone node lookstrip.mjs commentary
LOOKS=parchment,christmas2026,rose,mosaic,cappadocian node lookstrip.mjs settings
LOOKS=parchment,christmas2026,olive,forest node lookstrip.mjs write
LOOKS=parchment,christmas2026,councils READER=catherine node lookstrip.mjs plus
LOOKS=parchment,christmas2026,lavender,dawn node lookstrip.mjs note
echo done
