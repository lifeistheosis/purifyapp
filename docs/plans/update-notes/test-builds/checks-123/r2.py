import sys, pickle, runpy, re, collections
sys.argv=["x","53203937572","52390628183"]
import io, contextlib
b=io.StringIO()
with contextlib.redirect_stdout(b): g=runpy.run_path("docs/handoffs/gate-2.1-5-walks/actions/read_run.py")
run, now = g["run"], g["now"]; then=g["then"]
pickle.dump((run,now,then),open("/home/user/chk/r2.pkl","wb"))
print(len(run), "walks"); print("same:")
for k in now:
    if k in then: print("  ", now[k][:230])
