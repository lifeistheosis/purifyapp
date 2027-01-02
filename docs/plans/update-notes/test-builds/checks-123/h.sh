#!/usr/bin/env bash
# h.sh  : code on stdin to the hand
curl -s --data-binary @- "localhost:${HAND:-4100}"
