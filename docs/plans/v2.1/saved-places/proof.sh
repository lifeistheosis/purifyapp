#!/usr/bin/env bash
# proof.sh   saved-places.sql, tried on a made-up house (../desktop/made-up-house/house/up.sh), never anywhere else.
# HOUSE_ROOM and HOUSE_PORT as for up.sh, which wipes that room first. It sends what PostgREST makes of the apps' calls, as the reader
# "authenticated"; PostgREST itself does not stand here.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; TREE="$(cd "$HERE/../../../.." && pwd)"; export HOUSE_ROOM="${HOUSE_ROOM:-/var/lib/postgresql/savedplaces}" HOUSE_PORT="${HOUSE_PORT:-54340}"
bash "$HERE/../desktop/made-up-house/house/up.sh" "$TREE" | tail -1
P="psql -h 127.0.0.1 -p $HOUSE_PORT -U postgres -d postgres -X -q -At"; A=00000000-0000-4000-8000-0000000000a1; B=00000000-0000-4000-8000-0000000000b1; bad=0
$P -c "insert into auth.users(id,email) values ('$A','a@example.org'),('$B','b@example.org')"
is() { if [ "$2" = "$3" ]; then echo "  ok    $1"; else echo "  WRONG $1: $2, not $3"; bad=1; fi; }
q() { $P -c "$1" 2>&1; }
# as <reader> <sql>: one request, as PostgREST opens one.
as() { printf '%s\n' "\\set VERBOSITY verbose" "begin; select set_config('request.jwt.claims','{\"sub\":\"$1\",\"role\":\"authenticated\"}',true) \\g /dev/null" "set local role authenticated; set local statement_timeout='8s';" "$2" "commit;" | $P 2>&1 | grep -oE "ERROR:  [0-9A-Z]{5}|^[0-9]+$" | head -1; }
BC='"added_at","kind","label","locator","user_id"'; BT='"added_at" timestamptz,"kind" text,"label" text,"locator" jsonb,"user_id" uuid'
AC='"color","highlighted","highlighted_words","kind","locator","marks","note","updated_at","user_id"'; AT='"color" text,"highlighted" boolean,"highlighted_words" integer[],"kind" text,"locator" jsonb,"marks" jsonb,"note" text,"updated_at" timestamptz,"user_id" uuid'
# send <reader> <table> <json> [after]: upsert(rows, { ignoreDuplicates: true }); "plain" is insert(row).
send() { local c="$BC" t="$BT" k='ON CONFLICT("id") DO NOTHING'; [ "$2" = annotations ] && c="$AC" t="$AT"; [ "${4:-}" = plain ] && k=""
  as "$1" "WITH s AS (INSERT INTO \"public\".\"$2\"($c) SELECT $c FROM json_to_recordset('$3'::json) AS _($t) $k RETURNING 1) SELECT count(*) FROM s;${5:-}"; }
v() { echo "{\"user_id\":\"$1\",\"kind\":\"bible-verse\",\"locator\":{\"book\":\"john\",\"chapter\":1,\"verse\":$2},\"label\":\"${3:-John 1:$2}\",\"added_at\":\"2026-12-0${4:-1}T00:00:00Z\"}"; }
n() { echo "{\"user_id\":\"$1\",\"kind\":\"bible-verse\",\"locator\":{\"book\":\"john\",\"chapter\":2,\"verse\":$2},\"highlighted\":true,\"highlighted_words\":[1,3],\"note\":\"$3\",\"color\":\"blue\",\"marks\":[{\"a\":1}],\"updated_at\":\"2026-12-01T00:00:00Z\"}"; }
many() { q "select jsonb_agg(jsonb_build_object('user_id','$A','kind','bible-verse','locator',jsonb_build_object('book','b'||i/1000,'chapter',i/40,'verse',i),'label','v'||i,'added_at',now())) from generate_series(1,$1) i"; }
marks() { q "select count(*) from public.bookmarks where user_id='$1'"; }

echo "today, without the mend"
is "one bookmark goes in" "$(send $A bookmarks "[$(v $A 1)]")" 1
is "three more with that one: all refused" "$(send $A bookmarks "[$(v $A 1),$(v $A 2),$(v $A 3)]")" "ERROR:  23505"
is "the account still holds one" "$(marks $A)" 1
send $A annotations "[$(n $A 1 first)]" >/dev/null; is "highlights and notes the same" "$(send $A annotations "[$(n $A 1 x),$(n $A 2 y)]")" "ERROR:  23505"

old="$(q "select md5(string_agg(b::text,'' order by id)) from public.bookmarks b")"; for i in 1 2; do $P -v ON_ERROR_STOP=1 -f "$HERE/saved-places.sql" 2>/dev/null || bad=1; done
is "with it (run twice), no row there has changed" "$(q "select md5(string_agg(b::text,'' order by id)) from public.bookmarks b")" "$old"

echo "bookmarks"
is "no error" "$(send $A bookmarks "[$(v $A 1 Other 9),$(v $A 2),$(v $A 3),$(v $A 3),$(v $A '"2"' two)]")" 0
is "the new two are in, a place twice in one list once, 2 and \"2\" one place" "$(marks $A)" 3
is "the one there keeps its label and its day" "$(q "select label||' '||added_at::date from public.bookmarks where user_id='$A' and locator->>'verse'='1'")" "John 1:1 2026-12-01"
pr() { echo "{\"user_id\":\"$A\",\"kind\":\"prayer\",\"locator\":{\"ruleId\":\"morning\",\"prayerId\":\"$1\"},\"label\":\"$1\",\"added_at\":\"2026-12-01T00:00:00Z\"}"; }
send $A bookmarks "[$(pr one),$(pr two)]" >/dev/null; send $A bookmarks "[$(pr one),$(pr three)]" >/dev/null; is "prayers' bookmarks: three" "$(q "select count(*) from public.bookmarks where kind='prayer'")" 3
is "a row the table refuses is still said, and its list with it" "$(send $A bookmarks "[$(v $A 7),{\"user_id\":\"$A\",\"kind\":\"saint\",\"locator\":{},\"label\":\"x\",\"added_at\":\"2026-12-01T00:00:00Z\"}]")" "ERROR:  23514"

echo "highlights and notes"
send $A annotations "[$(n $A 1 other),$(n $A 2 second)]" >/dev/null
is "the new one is in with all its fields, the note there is not written over" "$(q "select string_agg(note||color||highlighted||array_to_string(highlighted_words,'.')||marks::text,' ' order by note) from public.annotations")" "firstbluetrue1.3[{\"a\": 1}] secondbluetrue1.3[{\"a\": 1}]"
is "one alone (writeOne's insert)" "$(send $A annotations "[$(n $A 3 third)]" plain; q "select count(*) from public.annotations")" "0
3"
is "one alone that is there: passed over, no error" "$(send $A annotations "[$(n $A 3 late)]" plain; q "select note from public.annotations where locator->>'verse'='3'")" "0
third"
is "an edit reaches it as before" "$(as $A "with u as (update public.annotations set note='edited' where user_id='$A' and kind='bible-verse' and locator @> '{\"book\":\"john\",\"chapter\":2,\"verse\":3}' returning 1) select count(*) from u;")" 1
as $A "delete from public.annotations where user_id='$A' and locator @> '{\"verse\":3}';"; send $A annotations "[$(n $A 3 again)]" >/dev/null; is "taken away and made again" "$(q "select note from public.annotations where locator->>'verse'='3'")" again

echo "another reader"
is "the same places are theirs too" "$(send $B bookmarks "[$(v $B 1),$(v $B 2)]"; marks $B)" "0
2"
was="$(q "select md5(string_agg(b::text,'' order by id)) from public.bookmarks b where user_id='$B'")"
is "a row in another's name, new: refused" "$(send $A bookmarks "[$(v $B 9)]")" "ERROR:  42501"
is "a row in another's name, one they have: refused in the same words, so nothing is learned" "$(send $A bookmarks "[$(v $B 1)]")" "ERROR:  42501"
is "and nothing of theirs has moved" "$(q "select md5(string_agg(b::text,'' order by id)) from public.bookmarks b where user_id='$B'")" "$was"
is "nobody gained a right to the function" "$(q "select has_function_privilege('anon','public.saved_place_once()','execute') or has_function_privilege('authenticated','public.saved_place_once()','execute')")" f

echo "a long list, and two devices"
q "delete from public.bookmarks where user_id='$A'"; L="$(many 5000)"
for w in first again; do t=$(date +%s%N); r="$(printf '%s\n' "begin; select set_config('request.jwt.claims','{\"sub\":\"$A\"}',true) \\g /dev/null" "set local role authenticated; set local statement_timeout='8s';" "insert into public.bookmarks($BC) select $BC from json_to_recordset('$L'::json) as _($BT) on conflict(id) do nothing;" "commit;" | $P 2>&1)"; is "5,000 bookmarks, $w: $((($(date +%s%N)-t)/1000000)) ms with the sending" "$r$(marks $A)" 5000; done
q "delete from public.bookmarks where user_id='$A'"
send $A bookmarks "[$(v $A 1),$(v $A 2)]" "" "select pg_sleep(1.5);" >/dev/null & sleep 0.5; is "the same places from two devices in the same second: no error" "$(send $A bookmarks "[$(v $A 2),$(v $A 3)]")" 0; wait; is "all three are in, once" "$(marks $A)" 3
q "delete from public.bookmarks where user_id='$A'"
one() { as $A "insert into public.bookmarks($BC) select $BC from json_to_recordset('[$(v $A $1)]'::json) as _($BT); select pg_sleep(1); insert into public.bookmarks($BC) select $BC from json_to_recordset('[$(v $A $2)]'::json) as _($BT);"; }
one 1 2 > $HOUSE_ROOM/one & one 2 1 > $HOUSE_ROOM/two; wait
is "in opposite order at the same instant: the database stops one of the two" "$(cat $HOUSE_ROOM/one $HOUSE_ROOM/two | grep -c 40P01)" 1; send $A bookmarks "[$(v $A 1),$(v $A 2)]" >/dev/null; is "and its next sending is whole" "$(marks $A)" 2

echo "what else touches the tables"
is "the server's own role" "$(q "set role service_role; insert into public.bookmarks(user_id,kind,locator,label) values ('$A','bible-verse','{\"book\":\"mark\",\"chapter\":1,\"verse\":1}','Mark 1:1'); reset role; select label from public.bookmarks where locator->>'book'='mark'")" "Mark 1:1"
is "a column added later is carried, in the same session" "$(q "insert into public.bookmarks(user_id,kind,locator,label) values ('$A','bible-chapter','{\"book\":\"mark\",\"chapter\":2}','a'); alter table public.bookmarks add column later text default 'd'; insert into public.bookmarks(user_id,kind,locator,label,later) values ('$A','bible-chapter','{\"book\":\"mark\",\"chapter\":3}','b','kept'); select string_agg(later,' ' order by label) from public.bookmarks where kind='bible-chapter'; alter table public.bookmarks drop column later")" "d kept"
is "and one taken away" "$(q "insert into public.bookmarks(user_id,kind,locator,label) values ('$A','bible-chapter','{\"book\":\"mark\",\"chapter\":4}','c'); select count(*) from public.bookmarks where kind='bible-chapter'")" 3
is "an account closed takes its rows along" "$(q "delete from auth.users where id='$B'"; marks $B)" 0

echo "a removal, and another device that still has it"
q "delete from public.bookmarks where user_id='$A'"; send $A bookmarks "[$(v $A 1),$(v $A 2)]" >/dev/null
as $A "delete from public.bookmarks where user_id='$A' and locator @> '{\"verse\":2}';"; send $A bookmarks "[$(v $A 1),$(v $A 2)]" >/dev/null
is "the other device's sending puts it back, with its old day" "$(q "select added_at::date from public.bookmarks where locator->>'verse'='2'")" 2026-12-01

echo "the way back"
rows="$(marks $A)"; sed -n 's/^--   \(drop .*\)/\1/p' "$HERE/saved-places.sql" | $P -v ON_ERROR_STOP=1 || bad=1
is "no row is lost" "$(marks $A)" "$rows"; is "and it is as today again" "$(send $A bookmarks "[$(v $A 1),$(v $A 8)]")" "ERROR:  23505"
is "nothing of it is left" "$(q "select count(*) from pg_proc where proname='saved_place_once'")" 0
runuser -u postgres -- /usr/lib/postgresql/16/bin/pg_ctl -D "$HOUSE_ROOM/data" -m fast stop >/dev/null
[ $bad = 0 ] && echo "ALL OK" || { echo "SOMETHING IS WRONG"; exit 1; }
