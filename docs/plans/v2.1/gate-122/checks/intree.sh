#!/usr/bin/env bash
# intree.sh <command>... : the command run from inside the tree the exports were cut from (some of the repository's walks read its files from where they stand)
cd /home/user/app-new && exec "$@"
