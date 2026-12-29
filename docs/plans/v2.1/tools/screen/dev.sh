#!/bin/bash
cd /home/user/purifyapp || exit 1
export NEXT_PUBLIC_PRAYER_SCREEN=1 NEXT_PUBLIC_SUPABASE_URL=https://example.invalid NEXT_PUBLIC_SUPABASE_ANON_KEY=walk
exec npx next dev -p 3177
