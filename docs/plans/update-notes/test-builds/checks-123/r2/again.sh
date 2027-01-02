# again.sh <tree> <out> <tag> <page> <control> [more flags] : the gate's own motion walk for one page and one control, its last lines
cd "$1"; T0=$(date +%s); timeout 110 node scripts/motion-walk.mjs "$2" --only "$4" --controls "$5" ${6:-} ${7:-} > "/home/user/chk/r2/$3.txt" 2>&1; echo "$3: exit $? $(( $(date +%s) - T0 )) s"
