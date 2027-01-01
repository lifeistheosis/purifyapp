# Each part of a mend taken out by itself, in a spare copy of the tree: a test has to fail each time.   without.py <tree> [names]
import subprocess,sys,re
tree=sys.argv[1]; only=sys.argv[2].split(",") if len(sys.argv)>2 else None
C="components/community/CommunityClient.tsx"; K="lib/community/keptFeed.ts"; S="lib/ui/whenStill.ts"; G="components/community/useClergyActive.ts"; A="components/accounts/AccountsGuard.tsx"; O="lib/accounts/ownership.ts"; L="lib/community/client.ts"; N="components/native/NativeBridge.tsx"
F="lib/community/__tests__/feedStands.test.ts"; KT="lib/community/__tests__/keptFeed.test.ts"; W="lib/ui/__tests__/whenStill.test.ts"; GT="lib/community/__tests__/clergyKept.test.ts"; OT="lib/accounts/__tests__/ownership.test.ts"; NT="lib/nav/__tests__/addressOpening.test.ts"
M={
 "opens on it":(C,"    if (kept) setFetched({ scope: null, value: { state: \"ok\", posts: kept.posts } });\n","",[F]),
 "the reader's own with it":(C,"    if (kept?.mine) takeMine(kept.mine);\n","",[F]),
 "only where the address asks for the feed":(C,'  return hash === "" || hash === CONVERSATIONS_HASH || hash.startsWith("#@");','  return true || hash === "";',[F]),
 "waits for the page to be still":(C,"      await whenStill();\n","",[F]),
 "let in with a move or a hold":(C,"      if (alive) letIn(take);","      if (alive) take();",[F]),
 "the post in use is held":(C,"      const used = seen.find((row) => row.contains(document.activeElement));","      const used = undefined as HTMLElement | undefined;",[F]),
 "the first post seen is held":(C,"      const readOn = seen.length > 0 && (seen[0] !== were[0] || seen[0].getBoundingClientRect().top < 0);","      const readOn = false;",[F]),
 "the posts are kept":(C,'      if (next.state === "ok") keep?.({ posts: next.posts });\n',"",[F]),
 "the own part is kept":(C,"      keep({ mine: ids });\n","",[F]),
 "let go when Community is closed":(C,'      if (next.state === "dark" && keep) letGoOfKeptFeed();\n',"",[F,KT]),
 "no group's thread":(C,"    const keep = groupId ? null : keepingFeed(readLocalSessionUser()?.id ?? null);","    const keep = keepingFeed(readLocalSessionUser()?.id ?? null);",[F,KT]),
 "a day at most":(K,"age < KEPT_FEED_MS","age < 9 * KEPT_FEED_MS",[KT]),
 "a clock set back":(K,"age >= 0 && ","",[KT]),
 "for that reader alone":(K,' || kept.who !== (reader ?? "")',"",[KT,F]),
 "its shape":(K,"kept?.shape !== SHAPE || ","!kept || ",[KT]),
 "nothing asked for before":(K,"    if (since !== lettings) return;\n","",[KT]),
 "no deleted post":(K,"now.posts.filter((p) => !deleted.has(p.id))","now.posts",[KT]),
 "nothing older when there is no room":(K,"      letGoOfKeptFeed();\n    }\n  };","    }\n  };",[KT]),
 "signing out":(A,'      if (event === "SIGNED_OUT") letGoOfKeptFeed();\n',"",[KT]),
 "another account":(O,' && theirs[i] !== "purify:community.last"',"",[OT]),
 "deleting":(L,"    if (done.ok) letGoOfKeptFeed(id);\n","",[KT]),
 "blocking and muting":(L,"    if (done.ok) letGoOfKeptFeed();\n","",[KT]),
 "the clergy's counts":(G,"  const before = useMemo(() => (onDevice ? keptCounts() : null), [onDevice]);","  const before = null as ClergyHere | null;",[GT]),
 "the counts when it cannot be asked":(G,"return keptCounts() ?? here;","return here;",[GT]),
 "looks again within a moment":(S,"Math.min(wait, STILL_MS)","wait",[W]),
 "a finger on it":(S,"(fingers.current > 0 ? HELD_MS : STILL_MS)","STILL_MS",[W]),
 "a page that arrives":(S,"Math.max(stir, untilSettled(), ","Math.max(stir, ",[W]),
 "a sheet over it":(S,"document.querySelector(OVER_THE_PAGE) ? STILL_MS : 0","0",[W]),
 "something moving in it":(S,"      await afterMoves();\n","",[W]),
 "a notification's address":(N,"      noteOpening(url);\n","",[NT]),
}
held=0; bad=[]
for name,(f,o,n,tests) in M.items():
    if only and name not in only: continue
    p=f"{tree}/{f}"; s=open(p).read()
    if o not in s: print("NOT FOUND",name); bad.append(name); continue
    open(p,"w").write(s.replace(o,n))
    try:
        r=subprocess.run(["npx","vitest","run","--reporter=dot",*tests],cwd=tree,capture_output=True,text=True)
        out=re.sub(r"\x1b\[[0-9;]*m","",r.stdout+r.stderr); failed=re.findall(r"FAIL\s+(.*)",out); m=re.search(r"Tests\s+(.*)",out)
        ok=bool(failed); held+=ok
        if not ok: bad.append(name)
        print(("falls   " if ok else "STANDS  ")+name+": "+(m.group(1).strip() if m else "?")+(" | "+failed[0].split(" > ",1)[-1][:110] if failed else ""),flush=True)
    finally: open(p,"w").write(s)
print("held",held,"not held:",bad)
