# Opens a finished iPhone build and says what it is. Prints no name of a person, no team and no key.
#   python3 -I look.py <file.ipa>
import plistlib, re, sys, zipfile
z = zipfile.ZipFile(sys.argv[1]); bad = z.testzip(); names = z.namelist()
print("whole:", "yes" if bad is None else f"NO, {bad}", "|", len(names), "files,", round(sum(i.file_size for i in z.infolist())/1e6, 1), "MB open")
app = next(n for n in names if re.fullmatch(r"Payload/[^/]+\.app/Info\.plist", n)); root = app[:-len("Info.plist")]
def plist(p): return plistlib.loads(z.read(p))
i = plist(app)
print("app:", i["CFBundleIdentifier"], "| version", i["CFBundleShortVersionString"], "| build", i["CFBundleVersion"], "| least iOS", i.get("MinimumOSVersion"), "| SDK", i.get("DTSDKName"))
for n in names:
    if re.fullmatch(re.escape(root) + r"PlugIns/[^/]+\.appex/Info\.plist", n):
        w = plist(n); print("part:", w["CFBundleIdentifier"], "| version", w["CFBundleShortVersionString"], "| build", w["CFBundleVersion"])
print("signed:", root + "_CodeSignature/CodeResources" in names)
prov = z.read(root + "embedded.mobileprovision"); p = plistlib.loads(prov[prov.index(b"<?xml"):prov.index(b"</plist>") + 8]); e = p["Entitlements"]
print("for the App Store:", "ProvisionedDevices" not in p and not p.get("ProvisionsAllDevices") and e.get("get-task-allow") is False, "| profile ends", str(p.get("ExpirationDate"))[:10], "| notifications:", e.get("aps-environment"), "| Apple sign-in:", "com.apple.developer.applesignin" in e, "| links:", bool(e.get("com.apple.developer.associated-domains")))
web = [n for n in names if n.startswith(root + "public/") and not n.endswith("/")]
print("web files:", len(web), "|", round(sum(z.getinfo(n).file_size for n in web)/1e6, 1), "MB |", sum(n.endswith("/index.html") for n in web), "pages,", sum(n.endswith("index.txt") for n in web), "index.txt")
import json
c = json.loads(z.read(root + "capacitor.config.json")); print("carries itself, no address of a website in its place:", not (c.get("server") or {}).get("url"), "| server:", {k: v for k, v in (c.get("server") or {}).items()})
hosts = {}
for n in web:
    if n.endswith(".js"):
        for h in re.findall(rb"https?://[A-Za-z0-9.-]+(?::\d+)?", z.read(n)): hosts[h.decode()] = hosts.get(h.decode(), 0) + 1
own = {h: k for h, k in hosts.items() if re.search(r"purifyapp|supabase\.co|localhost|127\.0\.0\.1|onrender|ngrok|vercel", h)}
print("our own addresses in its scripts:", {re.sub(r"//[a-z]{20}\.supabase", "//<the database>.supabase", h): k for h, k in own.items()})
for want in ["art/plus.webp", "whats-new/2.1/email-banner.jpg", "prayers/thanksgiving/index.html", "prayers/departed/index.html"]:
    print("has", want + ":", any(n == root + "public/" + want or n == root + "public/" + want.replace("/index.html", ".html") for n in web))
js = b"".join(z.read(n) for n in web if n.endswith(".js"))
print("says 2.1 of itself:", bool(re.search(rb"versionName:\s*[\"']2\.1[\"']", js)), "| its update prompt:", re.findall(rb"androidVersionCode:\s*\d+|iosBuildNumber:\s*\d+", js)[:2])
