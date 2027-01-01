#!/bin/bash
# The whole unit suite, then the website's build, on the tree of the mends.
L=/home/user/house/logs; cd /home/user/mends; T=$(date +%s)
npx vitest run > $L/final-suite.txt 2>&1; echo "suite: exit $?, $(( $(date +%s) - T )) s" > $L/final-proof.txt; T=$(date +%s)
. /home/user/house/env.sh; export SUPABASE_SERVICE_ROLE_KEY=service-drawing ADMIN_EMAILS=owner@example.com CRON_SECRET=made-up
npm run build > $L/final-web.txt 2>&1; echo "website: exit $?, $(( $(date +%s) - T )) s" >> $L/final-proof.txt; echo done >> $L/final-proof.txt
