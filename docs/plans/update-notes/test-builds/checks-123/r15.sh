cd $1 && npx vitest run $(cut -d' ' -f2 /home/user/chk/r15.list) --reporter=json --outputFile=$2 > $2.log 2>&1
