"""lookfails.py <a look's .json>... : each look through the mock's rules: screens measured, how many with nothing failed, and every finding with the screens it stands on (what guardrail-walk writes with --json)."""
import json,sys,os
for f in sys.argv[1:]:
    d=json.load(open(f)); print(f"{os.path.basename(f)[6:-5]}: {d['measured']} of {d['screens']} measured, {d['clean']} with nothing failed, {len(d['errors'])} errors")
    for x in d['findings']: print(f"    {x['check']} | {x['what'][:90]} | {x['detail'][:150]} | {', '.join(x.get('palettes') or [])[:60]} | {', '.join(x['screens'])[:160]}")
    for e in d['errors'][:5]: print('    ERROR', json.dumps(e)[:200])
