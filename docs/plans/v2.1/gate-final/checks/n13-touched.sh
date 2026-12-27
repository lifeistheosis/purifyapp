#!/bin/bash
# The screens the last two moves touched, measured again on b52827f4b's own export: as a new reader and as a member, phone and tablets.
export NODE_USE_ENV_PROXY=1 PW_CHROMIUM=/opt/pw-browsers/chromium
L=/,/prayers/,/bible/,/plans/psalter/,/pricing/,/plan/,/premium/,/account/,/account/data/,/account/profile/,/shop/checkout/success/,/shop/checkout/cancelled/,/shop/support/,/gift/,/gift/card/,/florilegium/begin/beatitudes/
cd /home/user/new; date -u
for s in 390x844 800x1280; do node scripts/guardrail-walk.mjs out --workers 4 --size $s --only $L > /home/user/my/n13/touched-member-$s.log 2>&1; echo "member $s: exit $?"; date -u; done
export SELLS_PLUS=1
for s in 800x1280 1032x1376; do node scripts/guardrail-walk.mjs out --workers 4 --size $s --only $L > /home/user/my/n13/touched-new-$s.log 2>&1; echo "new reader $s: exit $?"; date -u; done
echo done
