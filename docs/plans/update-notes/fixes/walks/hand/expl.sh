#!/usr/bin/env bash
# exp.sh <name>: an Android export of the repository's tree as it stands, saved or not, into /home/user/exports/<name>
set -e; N=$1; R=${TREE:-/home/user/purifyapp}; A=/home/user/app-old; cd $A; git checkout -q -f --detach "$(git -C $R rev-parse HEAD)"; git clean -fdq -e node_modules -e .next -e out; git -C $R diff HEAD --binary > /home/user/fx/now.patch; [ -s /home/user/fx/now.patch ] && git apply /home/user/fx/now.patch; git -C $R ls-files -o --exclude-standard | grep -v '\.test\.ts$' | (cd $R; xargs -r -I{} cp --parents {} $A/) 
node scripts/gate/export.mjs --platform "${PLAT:-android}" --allow-dirty ${EXTRA:-} > /home/user/logs/exp-$N.txt 2>&1; T=/home/user/exports/$N; [ -d "$T" ] && mv "$T" "$T.was"; mv out "$T"; rm -rf "$T.was"; tail -2 /home/user/logs/exp-$N.txt
