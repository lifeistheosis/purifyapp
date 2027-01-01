#!/bin/bash
# The website's build of the tree of the mends.
L=/home/user/house/logs; cd /home/user/mends; T=$(date +%s)
. /home/user/house/env.sh; export SUPABASE_SERVICE_ROLE_KEY=service-drawing ADMIN_EMAILS=owner@example.com CRON_SECRET=made-up
npm run build > $L/final-web-7.txt 2>&1; echo "website: exit $?, $(( $(date +%s) - T )) s"
