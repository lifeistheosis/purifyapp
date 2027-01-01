// Edgar's private page "Send 2.1 to the stores": one HTML file with every step, and every text he pastes behind a Copy
// button. The texts come from the drop's own file, so they are never typed twice. Run it again when the pair changes.
//   node docs/plans/v2.1/store-forms/steps.mjs <folder> [android] [ios]        writes <folder>/index.html
import fs from "node:fs";
import path from "node:path";

const [out, android = "122", ios = "43"] = process.argv.slice(2);
if (!out) {
  console.error("node steps.mjs <folder> [android build] [iphone build]");
  process.exit(2);
}
const drop = JSON.parse(fs.readFileSync("docs/plans/v2.1/drop.json", "utf8"));
const piece = (id) => drop.pieces.find((p) => p.id === id).text.trim();
const notesFile = "docs/plans/v2.1/review-notes.md";
const reviewNotes = fs.existsSync(notesFile) ? (/\n---\n([\s\S]*?)\n---\n/.exec(fs.readFileSync(notesFile, "utf8"))?.[1] ?? "").trim() : "";
const aboutFile = "docs/plans/v2.1/store/description.md";
const about = fs.existsSync(aboutFile) ? [...fs.readFileSync(aboutFile, "utf8").matchAll(/\n```text\n([\s\S]*?)\n```/g)].map((m) => m[1].trim()) : [];
const font = fs.readFileSync("public/invest/fonts/dm-sans-latin.woff2").toString("base64");

const TEXTS = {
  play: piece("play-whats-new"),
  apple: piece("appstore-whats-new"),
  promo: piece("appstore-promo"),
  subtitle: "Bible, prayer, saints calendar",
  keywords: "fasting,scripture,pascha,liturgy,book,daily,readings,christian,church,icon,akathist,psalter,creed",
  ...(reviewNotes ? { review: reviewNotes } : {}),
  ...(about[0] ? { about: about[0] } : {}),
  ...(about[1] ? { playabout: about[1] } : {}),
};
const later = (what) => `<p class="wait">${what} is still being written. It will stand here.</p>`;
const copy = (id, what) => `<button class="copy" data-copy="${id}">Copy ${what}</button>`;

// Apple's form: what is missing today, in Apple's own order and names. The why stands in ../store-forms.md.
const F = "App Functionality";
const A = "Analytics";
const P = "Product Personalization";
const APPLE = [
  ["Phone Number", [F], true],
  ["Physical Address", [F], true],
  ["Coarse Location", [A], false],
  ["Sensitive Info", [A, P, F], true],
  ["Emails or Text Messages", [F], true],
  ["Customer Support", [F], true],
  ["Search History", [A], false],
  ["Product Interaction", [A, P, F], true],
  ["Crash Data", [A, F], false],
  ["Other Diagnostic Data", [A, F], false],
];

const console_ = "https://play.google.com/console";
const connect = "https://appstoreconnect.apple.com/apps";
const PARTS = [
  {
    id: "now",
    title: "Now",
    say: "Nothing here needs a build. Start with these.",
    steps: [
      {
        id: "g-form",
        title: "Google: what data the app keeps",
        body: `<p>I fill this form in for you. <a href="${console_}">Play Console</a>, Purify, <b>Policy and programs</b>, <b>App content</b>, <b>Data safety</b>. Open it, press <b>Export to CSV</b> near the top right, and drop that file into our chat.</p>
<p>I send it back filled in. On the same page: <b>Import from CSV</b> (it writes over the old answers), look through each page once, then <b>Submit</b>. The answers are yours, so read them.</p>`,
      },
      {
        id: "g-hold",
        title: "Google: hold everything until January 1",
        body: `<p><b>Publishing overview</b>, <b>Managed publishing</b>, <b>Turn on managed publishing</b>, <b>Save</b>. Then nothing goes out until you press it yourself.</p>`,
      },
      {
        id: "a-form",
        title: "Apple: ten kinds of data more",
        body: `<p><a href="${connect}">App Store Connect</a>, Purify, <b>App Privacy</b>. Next to <b>Data Types</b> press <b>Edit</b>, tick these ten, <b>Continue</b>. Then open each one and answer as it stands here. "Used to track you" is <b>No</b> every time.</p>
<ul class="kinds">${APPLE.map(([name, uses, linked], i) => `<li><label><input type="checkbox" id="kind-${i}"><span><b>${name}</b><small>${uses.join(", ")}</small></span><em>${linked ? "Linked: yes" : "Linked: no"}</em></label></li>`).join("")}<li><label><input type="checkbox" id="kind-10"><span><b>Email Address</b><small>It is there already. Add: Developer's Advertising or Marketing</small></span><em>Linked: yes</em></label></li></ul>
<p>Then <b>Publish</b>, top right. It shows on our App Store page at once.</p>`,
      },
    ],
  },
  {
    id: "google",
    title: "Google Play",
    say: "Once both phones are good. Google can take up to seven days, so this one goes first.",
    steps: [
      {
        id: "g-build",
        title: `Put build ${android} in`,
        body: `<p>First save <a href="https://github.com/lifeistheosis/purifyapp/releases/download/android-release/app-release.aab">the store's file, build ${android}</a>. Then <b>Test and release</b>, <b>Production</b>, <b>Create new release</b>, and upload it. It must say <b>${android} (2.1)</b>.</p>`,
      },
      {
        id: "g-words",
        title: "Paste what is new, all 21 languages at once",
        body: `<p>Into <b>Release notes</b>, over what stands there. Then <b>Next</b>, <b>Save</b>. If it asks for a share of readers, choose <b>100%</b>.</p>${copy("play", "the 21 languages")}`,
      },
      ...(TEXTS.playabout
        ? [
            {
              id: "g-about",
              title: "Change the long text",
              body: `<p>Once you said yes to its new lines on your page. <b>Grow users</b>, <b>Store presence</b>, <b>Store listings</b>, the main one. Into <b>Full description</b>, over what stands there, then <b>Save</b>.</p>${copy("playabout", "the long text")}
<p class="note">It waits for January 1 with the rest, because Managed publishing is on.</p>`,
            },
          ]
        : []),
      {
        id: "g-send",
        title: "Send it",
        body: `<p><b>Publishing overview</b>, <b>Send for review</b>. When Google is done it says "Ready to publish". Leave it there until January 1.</p>`,
      },
    ],
  },
  {
    id: "apple",
    title: "App Store",
    say: "The same evening, if you can.",
    steps: [
      {
        id: "a-new",
        title: "Make version 2.1",
        body: `<p><a href="${connect}">App Store Connect</a>, Purify. Press <b>+</b> beside <b>iOS App</b>, type <b>2.1</b>, <b>Create</b>.</p>`,
      },
      {
        id: "a-shots",
        title: "Change the pictures",
        body: `<p>I send you the sixteen as one file once you said yes to them. Take the old ones out and put the new ones in, 01 to 08: eight under <b>iPhone</b>, eight under <b>iPad</b>.</p>
<p class="note">Then look at the order there. The first three are what people see in search. If you would keep the old pictures, skip this step: 2.1 can go without the new ones.</p>`,
      },
      {
        id: "a-words",
        title: "Paste the words",
        body: `<p>Each into the field of the same name.</p><div class="row">${copy("promo", "Promotional Text")}${copy("apple", "What's New")}${TEXTS.about ? copy("about", "Description") : ""}${copy("keywords", "Keywords")}</div>${TEXTS.about ? "" : later("The description, with five old lines put right,")}<p class="note">Keywords go in together with the line below. If a word stands there today that ours has not, tell me first.</p>${TEXTS.about ? `
<p class="note">Description: once you said yes to its new lines on your page. If Apple says it is too long, take out the line on the prayer rope.</p>` : ""}`,
      },
      {
        id: "a-sub",
        title: "The line under our name",
        body: `<p><b>App Information</b>, <b>Subtitle</b>.</p>${copy("subtitle", "Subtitle")}`,
      },
      {
        id: "a-build",
        title: `Choose build ${ios}`,
        body: `<p>Back in version 2.1, <b>Build</b>, <b>Add Build</b>, <b>${ios}</b>.</p>`,
      },
      {
        id: "a-review",
        title: "Tell Apple's reviewers what is in it",
        body: `<p><b>App Review Information</b>, <b>Notes</b>. The sign-in for them stays as it was for 2.0. Fill in the last line: your iPhone and its system.</p>${TEXTS.review ? copy("review", "the notes") : later("The text")}
<p class="note">One sentence in it names the EIKON Box. Leave it in. Apple's own rule wants things we post to be paid outside the App Store, so it may bring a question. Hiding it would be worse.</p>`,
      },
      {
        id: "a-day",
        title: "Set the day",
        body: `<p><b>App Store Version Release</b>: <b>Automatically release this version after App Review, no earlier than</b>. January 1, 2027, 12:00 AM.</p>
<p><b>Phased Release for Automatic Updates</b>: <b>Release update over a 7-day period</b>. Whoever presses Update has it at once. The rest get it over a week, and you can stop it if something is wrong.</p>`,
      },
      {
        id: "a-send",
        title: "Send it",
        body: `<p><b>Save</b>, <b>Add for Review</b>, <b>Submit for Review</b>.</p>`,
      },
    ],
  },
  {
    id: "day",
    title: "January 1",
    say: "2.1 opens itself inside the app that day.",
    steps: [
      {
        id: "d-google",
        title: "Google: let it out",
        body: `<p><b>Publishing overview</b>, <b>Publish changes</b>. It shows in Google Play within minutes. Apple's goes by itself, and can take up to a day to show everywhere.</p>`,
      },
      {
        id: "d-letter",
        title: "Tell me when you see it in both stores",
        body: `<p>I check both, then ask you for your word on the letter to readers.</p>`,
      },
    ],
  },
];

const step = (s) => `<li class="step" id="${s.id}"><input type="checkbox" id="t-${s.id}" aria-label="Done: ${s.title}"><details><summary>${s.title}</summary><div class="body">${s.body}</div></details></li>`;
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Send 2.1 to the stores</title>
<meta name="claude:search" content="A checklist for sending an app's new version to Google Play and the App Store. Each step opens to the exact buttons to press, with Copy buttons for the texts to paste, and can be ticked off. Dark, plain, made for a phone or a computer. Also called a release or submission checklist.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
@font-face{font-family:"DM Sans";src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 1000}
*{box-sizing:border-box;min-width:0}
body{margin:0;color-scheme:dark;background:#0c0c0f;color:#f3efe6;font:16px/1.5 "DM Sans",system-ui,sans-serif;overflow-x:clip}
main{max-width:720px;margin:0 auto;padding:36px 16px 80px}
h1{font-size:clamp(30px,7vw,42px);line-height:1.08;letter-spacing:-.02em;font-weight:600;margin:0 0 10px;text-wrap:balance}
h2{font-size:22px;line-height:1.2;font-weight:600;margin:44px 0 4px}
p{margin:0 0 12px;max-width:62ch}p:last-child{margin-bottom:0}
.lead,.say{color:#b3ada1}.say{margin-bottom:12px}
.bar{height:6px;border-radius:3px;background:#24242b;margin:20px 0 8px;overflow:hidden}.bar i{display:block;height:100%;width:0;background:#d8b36a;border-radius:3px}
#count{color:#b3ada1;font-size:15px}
ul{list-style:none;margin:0;padding:0}
.step{display:grid;grid-template-columns:28px 1fr;column-gap:14px;border-top:1px solid #24242b;align-items:start}
.step:last-child{border-bottom:1px solid #24242b}
input[type=checkbox]{appearance:none;width:26px;height:26px;margin:15px 0 0;border:2px solid #6d6860;border-radius:8px;background:none;cursor:pointer;flex:none}
input[type=checkbox]:checked{background:#d8b36a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 22 22'%3E%3Cpath d='M5 11.5l4 4 8-9' fill='none' stroke='%230c0c0f' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/22px no-repeat;border-color:#d8b36a}
summary{list-style:none;cursor:pointer;min-height:56px;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:17px;font-weight:500;padding:12px 0}
summary::-webkit-details-marker{display:none}
summary::after{content:"";width:9px;height:9px;flex:none;border-right:2px solid #8b857a;border-bottom:2px solid #8b857a;transform:rotate(45deg) translate(-3px,-1px);margin-right:4px}
details[open] summary::after{transform:rotate(225deg) translate(-3px,-1px)}
.step:has(>input:checked) summary{color:#8b857a}
.body{padding:0 0 20px;color:#d9d4c9}.body b{color:#fff;font-weight:600}
a{color:#e6c787;text-underline-offset:3px}
.row{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px}
button{font:600 16px/1.2 "DM Sans",system-ui,sans-serif;color:#0c0c0f;background:#f3efe6;border:0;border-radius:12px;min-height:46px;padding:0 18px;cursor:pointer}
button.done{background:#d8b36a}
.note,.wait{color:#b3ada1;font-size:15px}
.kinds{margin:0 0 14px;border-radius:14px;background:#15151a;padding:2px 14px}
.kinds li+li{border-top:1px solid #26262d}
.kinds label{display:grid;grid-template-columns:26px 1fr auto;gap:14px;align-items:center;min-height:60px;padding:9px 0;cursor:pointer}
.kinds input{margin:0}.kinds span b{display:block;line-height:1.3}.kinds small{display:block;font-size:14px;color:#b3ada1;line-height:1.35}
.kinds em{font-style:normal;font-size:14px;color:#d9d4c9;white-space:nowrap}
.kinds label:has(:checked) span b{color:#8b857a}
#said{position:fixed;left:16px;right:16px;bottom:16px;max-width:560px;margin:0 auto;background:#1d1d23;border-radius:14px;padding:12px;display:none}
#said p{font-size:15px}#said textarea{width:100%;height:150px;font:15px/1.4 "DM Sans",system-ui,sans-serif;background:#0c0c0f;color:#f3efe6;border:1px solid #3a3a43;border-radius:10px;padding:10px;margin:8px 0}
:focus-visible{outline:3px solid #e6c787;outline-offset:3px;border-radius:8px}
@media(max-width:430px){.kinds label{grid-template-columns:26px 1fr}.kinds em{grid-column:2;margin-top:-10px}}
</style>
</head>
<body>
<main>
<h1>Send 2.1 to the stores</h1>
<p class="lead">Android ${android} and iPhone ${ios}. Tap a line and it says which buttons to press. Tick it when it is done.</p>
<div class="bar"><i id="fill"></i></div><div id="count"></div>
${PARTS.map((p) => `<section id="${p.id}"><h2>${p.title}</h2><p class="say">${p.say}</p><ul>${p.steps.map(step).join("")}</ul></section>`).join("\n")}
</main>
<div id="said" role="dialog" aria-label="Copy by hand"><p>Your browser did not let me copy. Hold the text, select all, copy.</p><textarea id="by-hand" readonly></textarea><button id="shut">Close</button></div>
<script>
{
const TEXTS=${JSON.stringify(TEXTS).replaceAll("<", "\\u003c")};
const $=(q)=>[...document.querySelectorAll(q)];
const KEY="send-2.1";
const boxes=$("input[type=checkbox]");
const steps=$(".step > input");
let kept={};
try{kept=JSON.parse(localStorage.getItem(KEY)||"{}")}catch{}
const state=()=>Object.fromEntries(boxes.map((b)=>[b.id,b.checked]));
const show=()=>{const n=steps.filter((b)=>b.checked).length;document.getElementById("fill").style.width=100*n/steps.length+"%";document.getElementById("count").textContent=n===steps.length?"All done.":n+" of "+steps.length+" done"};
const openNext=()=>{const next=steps.find((b)=>!b.checked);$(".step details").forEach((d)=>{d.open=!!next&&d.previousElementSibling===next})};
const put=(s)=>{for(const b of boxes)if(b.id in s)b.checked=!!s[b.id];show();openNext()};
for(const b of boxes)b.addEventListener("change",()=>{try{localStorage.setItem(KEY,JSON.stringify(state()))}catch{}show();if(b.parentElement.classList.contains("step"))openNext()});
window.claude?.hot?.snapshot(()=>state());
put(kept);
window.claude?.hot?.ready?.((d)=>{if(d&&Object.keys(d).length)put({...kept,...d})});
const said=document.getElementById("said"),hand=document.getElementById("by-hand");
document.getElementById("shut").addEventListener("click",()=>{said.style.display="none"});
for(const b of $("[data-copy]"))b.addEventListener("click",async()=>{const was=b.dataset.was??=b.textContent;const t=TEXTS[b.dataset.copy];try{await navigator.clipboard.writeText(t);b.textContent="Copied";b.classList.add("done");setTimeout(()=>{b.textContent=was;b.classList.remove("done")},1800)}catch{hand.value=t;said.style.display="block";hand.focus();hand.select()}});
}
</script>
</body>
</html>
`;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "index.html"), html);
console.log(`${path.join(out, "index.html")}: ${Math.round(html.length / 1024)} KB, ${PARTS.reduce((n, p) => n + p.steps.length, 0)} steps, texts: ${Object.keys(TEXTS).join(", ")}`);
