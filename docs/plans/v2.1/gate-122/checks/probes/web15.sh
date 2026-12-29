#!/usr/bin/env bash
# web15.sh : after the exports are cut, the website of the pair's commit with the screen on (web-a-on), then served on 3101
until grep -q " ios: exit" /home/user/logs/cut-m15.txt; do sleep 3; done; sleep 5
bash /home/user/122/webtwo.sh eb58143924672440c16511671733e7192adc62ed a on; cd /home/user/122
TREE=/home/user/app-new nohup bash /home/user/house/walk/serve.sh /home/user/web-a-on 3101 > /home/user/logs/web3101.txt 2>&1 &
sleep 8; curl --noproxy '*' -s -m 8 -o /dev/null -w '3101 answers %{http_code}\n' http://127.0.0.1:3101/prayers/evening/
