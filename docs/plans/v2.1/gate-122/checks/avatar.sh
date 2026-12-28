#!/usr/bin/env bash
# avatar.sh new|old : the made-up readers' pictures in the made-up house, under the names this build carries (.v2) or the one before had. The house alone, never a real database.
P="psql -h ${HOUSE_ROOM:-/var/lib/postgresql/house} -p ${HOUSE_PORT:-54332} -U postgres -d postgres -X -q -A -t"
if [ "$1" = new ]; then $P -c "update public.profiles set avatar_url = regexp_replace(avatar_url, '^/art/([a-z]+)\.webp$', '/art/\1.v2.webp') where avatar_url like '/art/%'"; else $P -c "update public.profiles set avatar_url = regexp_replace(avatar_url, '^/art/([a-z]+)\.v2\.webp$', '/art/\1.webp') where avatar_url like '/art/%'"; fi
$P -c "select handle, avatar_url from public.profiles where avatar_url is not null order by 1"
