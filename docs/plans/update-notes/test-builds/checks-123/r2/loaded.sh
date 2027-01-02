# loaded.sh <tree> <out> <tag> : every tab switch with a track loaded, the app's motion on
cd "$1"; T0=$(date +%s); timeout 175 node scripts/motion-walk.mjs "$2" --loaded track > "/home/user/chk/r2/$3.txt" 2>&1; echo "$3: exit $? $(( $(date +%s) - T0 )) s"
