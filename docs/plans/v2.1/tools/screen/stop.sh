#!/bin/bash
# Stops only the dev server started here from this folder's dev.sh (port 3177).
for d in /proc/[0-9]*; do p=${d#/proc/}; [ "$p" = "$$" ] && continue
  c=$(tr '\0' ' ' < $d/cmdline 2>/dev/null); w=$(readlink $d/cwd 2>/dev/null)
  case "$c" in *"next dev -p 3177"*|*next-server*|*"next/dist/server/lib/start-server"*|*".next/dev/"*) [ "$w" = /home/user/purifyapp ] && kill "$p" 2>/dev/null && echo "stopped $p";; esac
done
