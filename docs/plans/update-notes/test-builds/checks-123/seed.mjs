function fraction(seed, word){let h=0x811c9dc5;const s=`${seed}/${word}`;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193);}h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;return (h>>>0)/0x100000000;}
for (const s of ["walk","new","a","b","c","reader","first","church"]) console.log(s, process.argv.slice(2).map(w=>w+"="+fraction(s,w).toFixed(3)).join("  "));
