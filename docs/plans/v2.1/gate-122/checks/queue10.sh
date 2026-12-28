#!/bin/bash
# queue10.sh : the rows that go sideways not met yet
cd /home/user/122
MAX=5 node rails.mjs /saints/john-chrysostom/ /saints/basil-the-great/web/ /shop/ /shop/icons/ /account/@plus /saints/today/ /history/ /chants/ | cut -c1-260
echo done
