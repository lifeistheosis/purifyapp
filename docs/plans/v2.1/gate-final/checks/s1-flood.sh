#!/usr/bin/env bash
# A flood from one address is refused, another address is not, and the address itself is kept nowhere. The made-up house's website and database alone.
W=http://localhost:3100; A=203.0.113.77; B=203.0.113.78; Q="psql -h /var/lib/postgresql/house -p 54332 -U postgres -d postgres -X -q -A -t"
$Q -c "delete from public.rate_limits" 
hit() { curl -s -o /dev/null -w "%{http_code} " -H "X-Forwarded-For: $1, 10.0.0.1" -H "content-type: application/json" "$W$2"; }
echo -n "quotes find, 26 asks from one address: "; for i in $(seq 1 26); do hit $A "/api/quotes/find?q=the%20light%20shineth%20in%20darkness%20and%20the%20darkness$i"; done; echo
echo -n "the same, once, from another address: "; hit $B "/api/quotes/find?q=the%20light%20shineth%20in%20darkness%20and%20the%20darkness"; echo
echo "what the guard keeps:"; $Q -c "select key, window_start, count from public.rate_limits order by count desc limit 6"
echo -n "rows that hold an address in the guard's table: "; $Q -c "select count(*) from public.rate_limits where key ~ '[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}'"
echo -n "the address anywhere in the whole database: "; pg_dump -h /var/lib/postgresql/house -p 54332 -U postgres -d postgres --data-only 2>/dev/null | grep -c "203\.0\.113\."
echo -n "the address in the website's own log: "; grep -c "203\.0\.113\." /home/user/my/web-3100.log
