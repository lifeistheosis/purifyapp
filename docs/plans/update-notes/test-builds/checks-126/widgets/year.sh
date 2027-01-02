#!/bin/bash
# year.sh <prefix>: three parts of the year side by side
for k in 0 1 2; do /home/user/wg/probe/days.sh $1-$k > /home/user/w/logs/$1-$k.txt 2>&1 & done; wait; tail -n 1 /home/user/w/logs/$1-?.txt
