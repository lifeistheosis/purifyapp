# Purify 2.1: the drop

Written out by `node scripts/drop.mjs kit` from `drop.json`. Do not edit this
file: change `drop.json` and write it out again. The rules are in `docs/DROP.md`.

Your Church, and the readings for every day. Covers 2.1, carried by the 2.1 builds (Android 0, iOS 0).

## The day

The drop day is **Fri 1 Jan 2027**. Written out on 2026-12-25: 7 days to go.

- By Mon 28 Dec 2026: 1. Before anything goes out
- By Tue 29 Dec 2026: 2. With the store submissions
- On Fri 1 Jan 2027: 3. The announcement
- From Fri 1 Jan 2027: 4. The day a store has it
- From Mon 4 Jan 2027: 5. A few days later
- From Fri 8 Jan 2027: 6. A week later: the numbers

## What the release is

- ⛪ **Your Church.** Choose your Church in Settings, one of twenty-four, and every day's Epistle and Gospel follow the order it reads, on the New calendar or the Old.
- ✉️ **Come with me on Sunday.** Send a friend an invitation to the Liturgy: a picture with Sunday's date, and a guide to what they will see. It is in Discover, under Find a parish.
- 📿 **The prayer rope.** It is back, and free for every reader. Tap anywhere on the screen and the next knot comes to hand, one for every Jesus Prayer, on a rope of thirty-three, fifty or a hundred knots.
- 🙏 **Prayers in modern English.** Every prayer, the Hours and the Akathist can now be prayed in modern English. Choose it in Settings, under Prayers, or keep the traditional words.
- ☦️ **Thirty new saints.** The Evangelists Mark and Luke, the Prophets Moses and Isaiah, the Archangel Gabriel, the Elders of Optina and more join the Lives. Eleven of them were asked for by readers.
- 📅 **The Calendar, redrawn.** The month, and with it the day you choose: its saints, its fast and its readings. Moving from day to day is quick, and the fast's marks are clearer.

Also:

- Two new stories in Orthodox History: Justinian Builds Hagia Sophia, and St Nino and the Conversion of Georgia.
- New in Theology: The canon of Scripture.
- The Fall of Constantinople, step by step, is now in the app.
- Pages open sooner, and each arrives whole.
- The bell is one list by day, and you choose what reaches your phone.
- Discover has a picture for every section, in the order you choose.
- Search finds a saint by any name they are known by.
- Chants stand in shelves, and the player is one bar.
- Beside the Old Testament stands its Greek, or its Hebrew.
- The store is easier to read.
- With Purify Plus, the prayer rope can be seen up close.

## What may not be said

- "campaign": prayer campaigns made by readers are open to testers alone (lib/campaigns/flags.ts)
- "new chant": 2.1's two chants wait for his recordings (node scripts/herald.mjs): say them only once they are in the build
- "new prayer": 2.1's two prayers, after Communion and for the departed, wait for his yes: say them only once they are in the build
- "keeps your place": the rope begins again each time it is opened: only the number of knots, the prayer and the look are kept (lib/prayers/rope.ts)
- "every jurisdiction": twenty-four Churches can be chosen, and there are more (lib/calendar/churches.ts)
- "approved by": Purify speaks for itself: no text of ours claims a Church's approval
- "reviewed by": who has or has not read a text over is never told to a reader (.claude/rules/content.md)
- "Plus for life": sold on the website only: the apps carry no link to buy it (docs/plans/v2.0/us-buying-rules.md)
- "year of Plus": the gift of Plus is paid for on the website only, which the stores do not allow inside the apps
- "free week": it ends the same night, January 1, and was for accounts made before it began
- "read to you": listening is 2.2 (docs/plans/vision.md): 2.1 adds no recording of its own

## The notes

- 2.1: written

## Before anything goes out

*First, so every link leads to the right note. By Mon 28 Dec 2026.*

### The 2.1 note

`note-2.1` · The note in the app · Admin, Patch notes · Yours · Not filed yet

~~~text
It opens by itself on the day. Until you accept it there is no release email.
~~~

### Notes into the apps

`step-pull-notes` · A step · Ours, on your word · To do

~~~text
We copy the accepted notes into the apps, so the next build carries them.
~~~

### The whole note

`notes-all` · Every line of the release, in one note · Wherever the whole list is wanted · Ready

## With the store submissions

*When the builds are handed to Apple and Google. By Tue 29 Dec 2026.*

Each build is walked on a real phone before it goes to its store, from [docs/PHONE-WALK.md](../../PHONE-WALK.md):

- Android not walked yet
- iPhone not walked yet

### App Store text

`appstore-whats-new` · App Store, What's New in This Version · App Store Connect, the version, What's New in This Version · Ready · 1840 of 4000 characters

~~~text
Purify 2.1 knows your Church.

YOUR CHURCH
Choose your Church in Settings, one of twenty-four, and every day's Epistle and Gospel follow the order it reads, on the New calendar or the Old.

COME WITH ME ON SUNDAY
Send a friend an invitation to the Liturgy: a picture with Sunday's date, and a guide to what they will see. It is in Discover, under Find a parish.

THE PRAYER ROPE
It is back, and free for every reader. Tap anywhere on the screen and the next knot comes to hand, one for every Jesus Prayer, on a rope of thirty-three, fifty or a hundred knots.

PRAYERS IN MODERN ENGLISH
Every prayer, the Hours and the Akathist can now be prayed in modern English. Choose it in Settings, under Prayers, or keep the traditional words.

THIRTY NEW SAINTS
The Evangelists Mark and Luke, the Prophets Moses and Isaiah, the Archangel Gabriel, the Elders of Optina and more join the Lives. Eleven of them were asked for by readers.

THE CALENDAR, REDRAWN
The month, and with it the day you choose: its saints, its fast and its readings. Moving from day to day is quick, and the fast's marks are clearer.

ALSO
• Two new stories in Orthodox History: Justinian Builds Hagia Sophia, and St Nino and the Conversion of Georgia.
• New in Theology: The canon of Scripture.
• The Fall of Constantinople, step by step, is now in the app.
• Pages open sooner, and each arrives whole.
• The bell is one list by day, and you choose what reaches your phone.
• Discover has a picture for every section, in the order you choose.
• Search finds a saint by any name they are known by.
• Chants stand in shelves, and the player is one bar.
• Beside the Old Testament stands its Greek, or its Hebrew.
• Purify's own shop is easier to read.
• With Purify Plus, the prayer rope can be seen up close.

The Scriptures, the saints, the prayers and the calendar stay free.
~~~

### App Store promo text

`appstore-promo` · App Store, promotional text · App Store Connect, the version, Promotional Text · Ready · 163 of 170 characters

> It can be changed at any time without a new review.

~~~text
Choose your Church, and each day's Epistle and Gospel follow the order it reads. With the prayer rope, thirty new saints, and an invitation for a friend on Sunday.
~~~

### Submit for review

`step-submit` · A step · Yours · To do

~~~text
The Android build in Play Console, and the iOS build in App Store Connect if the App Store gets 2.1, each after its walk on a real phone.
~~~

### Google Play text

`play-whats-new` · Google Play, What's new · Play Console, the release, Release notes · Ready · 21 languages, the longest 484 of 500 characters

~~~text
<en-US>
Purify 2.1 knows your Church.

• Your Church: choose it in Settings, and each day's readings follow its order.
• Come with me on Sunday: an invitation for a friend, with a guide to a first Liturgy.
• The prayer rope is back: a knot for every Jesus Prayer.
• Every prayer in modern English, if you choose it.
• Thirty new saints, eleven of them asked for by readers.
• The Calendar is redrawn, and pages open sooner.

The Scriptures, the saints, the prayers and the calendar stay free.
</en-US>
<el-GR>
Το Purify 2.1 είναι εδώ. Η Εκκλησία σας και τα αναγνώσματα κάθε ημέρας.

• Η Εκκλησία σας: Τα αναγνώσματα της ημέρας, όπως τα διαβάζει η Εκκλησία σας.
• Έλα μαζί μου την Κυριακή: Στείλτε σε έναν φίλο μια πρόσκληση, μαζί με όσα τον περιμένουν στην πρώτη του Θεία Λειτουργία.
• Κομποσχοίνι: Ένας κόμπος για κάθε ευχή του Ιησού.
• Σύγχρονα αγγλικά: Σε κάθε προσευχή, στις Ώρες και στον Ακάθιστο, αν το επιλέξετε.
• Άγιοι: 30 νέα
• Ανάγνωση: 11 νέα
</el-GR>
<ro>
A sosit Purify 2.1. Biserica ta și citirile pentru fiecare zi.

• Biserica ta: Citirile zilei, așa cum le citește Biserica ta.
• Vino cu mine duminică: Trimite unui prieten o invitație, cu ce îl așteaptă la prima lui Liturghie.
• Metanier: Un nod pentru fiecare Rugăciune a lui Iisus.
• Engleză modernă: În fiecare rugăciune, în Ceasuri și în Acatist, dacă o alegi.
• Sfinți: 30 de noutăți
• Lectură: 11 noutăți
</ro>
<fil>
Narito na ang Purify 2.1. Ang iyong Simbahan, at ang mga pagbasa sa bawat araw.

• Ang iyong Simbahan: Ang mga pagbasa sa araw, ayon sa pagbasa ng iyong Simbahan.
• Samahan mo ako sa Linggo: Magpadala ng paanyaya sa isang kaibigan, kasama ang aasahan niya sa unang Liturhiya.
• Tali ng panalangin: Isang buhol sa bawat Panalangin ni Hesus.
• Makabagong Ingles: Sa bawat panalangin, sa mga Oras at sa Akatista, kung pipiliin mo.
• Mga Santo: 30 bago
• Pagbabasa: 11 bago
</fil>
<ru-RU>
Purify 2.1 уже здесь. Ваша Церковь и чтения на каждый день.

• Ваша Церковь: Чтения дня, как их читает ваша Церковь.
• Пойдём со мной в воскресенье: Отправьте другу приглашение, а с ним и то, что ждёт его на первой Литургии.
• Чётки: Узелок на каждую Иисусову молитву.
• Современный английский: В каждой молитве, в Часах и в Акафисте, если вы его выберете.
• Святые: 30 новинок
• Чтение: 11 новинок
</ru-RU>
<es-ES>
Purify 2.1 ya está aquí. Tu Iglesia y las lecturas de cada día.

• Tu Iglesia: Las lecturas del día, como las lee tu Iglesia.
• Ven conmigo el domingo: Envía a un amigo una invitación, con lo que le espera en su primera Liturgia.
• Cordón de oración: Un nudo por cada Oración de Jesús.
• Inglés moderno: En cada oración, las Horas y el Acatisto, si lo eliges.
• Santos: 30 nuevos
• Lectura: 11 nuevos
</es-ES>
<fr-FR>
Purify 2.1 est là. Votre Église, et les lectures de chaque jour.

• Votre Église: Les lectures du jour, comme les lit votre Église.
• Viens avec moi dimanche: Envoyez une invitation à un ami, avec ce qui l'attend à sa première Liturgie.
• Corde à prière: Un nœud pour chaque prière de Jésus.
• Anglais moderne: Dans chaque prière, les Heures et l'Acathiste, si vous le choisissez.
• Saints: 30 nouveautés
• Lecture: 11 nouveautés
</fr-FR>
<de-DE>
Purify 2.1 ist da. Deine Kirche und die Lesungen für jeden Tag.

• Deine Kirche: Die Lesungen des Tages, wie deine Kirche sie liest.
• Komm am Sonntag mit mir: Schicke Freunden eine Einladung, mit dem, was sie bei der ersten Liturgie erwartet.
• Gebetsschnur: Ein Knoten für jedes Jesusgebet.
• Modernes Englisch: In jedem Gebet, den Horen und dem Akathist, wenn du es wählst.
• Heilige: 30 neu
• Lesen: 11 neu
</de-DE>
<sr>
Purify 2.1 је стигао. Ваша Црква и читања за сваки дан.

• Ваша Црква: Читања дана, како их чита ваша Црква.
• Пођи са мном у недељу: Пошаљите пријатељу позивницу, а уз њу и шта га чека на првој Литургији.
• Бројаница: Чвор за сваку Исусову молитву.
• Савремени енглески: У свакој молитви, у Часовима и у Акатисту, ако га изаберете.
• Светитељи: 30 новости
• Читање: 11 новости
</sr>
<uk>
Purify 2.1 уже тут. Ваша Церква і читання на кожен день.

• Ваша Церква: Читання дня, як їх читає ваша Церква.
• Ходімо зі мною в неділю: Надішліть другові запрошення, а з ним і те, що чекає на нього на першій Літургії.
• Вервиця: Вузлик на кожну Ісусову молитву.
• Сучасна англійська: У кожній молитві, у Часах і в Акафісті, якщо ви її оберете.
• Святі: 30 новинок
• Читання: 11 новинок
</uk>
<it-IT>
È arrivato Purify 2.1. La tua Chiesa e le letture di ogni giorno.

• La tua Chiesa: Le letture del giorno, come le legge la tua Chiesa.
• Vieni con me domenica: Manda un invito a un amico, con quello che lo aspetta alla sua prima Liturgia.
• Corda di preghiera: Un nodo per ogni Preghiera di Gesù.
• Inglese moderno: In ogni preghiera, nelle Ore e nell'Acatisto, se lo scegli.
• Santi: 30 novità
• Lettura: 11 novità
</it-IT>
<pt-BR>
Purify 2.1 chegou. Sua Igreja, e as leituras de cada dia.

• Sua Igreja: As leituras do dia, como sua Igreja as lê.
• Venha comigo no domingo: Envie um convite a um amigo, com o que o espera na primeira Liturgia dele.
• Cordão de oração: Um nó para cada Oração de Jesus.
• Inglês moderno: Em cada oração, nas Horas e no Acatisto, se você escolher.
• Santos: 30 novidades
• Leitura: 11 novidades
</pt-BR>
<bg>
Purify 2.1 е тук. Вашата Църква и четивата за всеки ден.

• Вашата Църква: Четивата на деня, както ги чете вашата Църква.
• Ела с мен в неделя: Изпратете покана на приятел, заедно с това какво го очаква на първата му Литургия.
• Броеница: Възел за всяка Иисусова молитва.
• Съвременен английски: Във всяка молитва, Часовете и Акатиста, ако го изберете.
• Светци: 30 нови
• Четене: 11 нови
</bg>
<ar>
وصل Purify 2.1. كنيستك، وقراءات كل يوم.

• كنيستك: قراءات اليوم كما تقرؤها كنيستك.
• تعال معي يوم الأحد: أرسل إلى صديق دعوةً، ومعها ما ينتظره في قداسه الإلهي الأول.
• المسبحة: عقدة لكل صلاة يسوع.
• الإنجليزية الحديثة: في كل صلاة والسواعي والأكاثست، إن اخترتها.
• القديسون: 30 قديسًا جديدًا
• القراءة: 11 قراءةً جديدة
</ar>
<tr-TR>
Purify 2.1 yayında. Kiliseniz ve her günün okumaları.

• Kiliseniz: Günün okumaları, Kilisenizin okuduğu gibi.
• Pazar günü benimle gel: Bir arkadaşınıza davet gönderin; ilk Liturjisinde onu neyin beklediği de yanında gitsin.
• Dua ipi: Her İsa Duası için bir düğüm.
• Modern İngilizce: Seçerseniz her duada, Saat Dualarında ve Akatist'te.
• Azizler: 30 yeni
• Okuma: 11 yeni
</tr-TR>
<ka-GE>
Purify 2.1 უკვე აქაა. თქვენი ეკლესია და ყოველი დღის საკითხავები.

• თქვენი ეკლესია: დღის საკითხავები, როგორც მათ თქვენი ეკლესია კითხულობს.
• წამოდი ჩემთან ერთად კვირას: გაუგზავნეთ მეგობარს მოსაწვევი და მასთან ერთად ისიც, რა ელის მას პირველ ლიტურგიაზე.
• კრიალოსანი: თითო კვანძი ყოველ იესოს ლოცვაზე.
• თანამედროვე ინგლისური: ყოველ ლოცვაში, ჟამნსა და აკათისტოში, თუ აირჩევთ.
• წმინდანები: 30 ახალი
• კითხვა: 11 ახალი
</ka-GE>
<hu-HU>
Megérkezett a Purify 2.1. Egyházad és minden nap olvasmányai.

• Egyházad: A nap olvasmányai, ahogy egyházad olvassa őket.
• Gyere velem vasárnap: Küldj meghívót egy barátodnak, és vele azt is, mi vár rá az első Liturgiáján.
• Imakötél: Minden Jézus-imához egy csomó.
• Modern angol: Minden imában, az imaórákban és az Akathisztoszban, ha ezt választod.
• Szentek: 30 új
• Olvasás: 11 új
</hu-HU>
<id>
Purify 2.1 telah hadir. Gereja Anda, dan bacaan untuk setiap hari.

• Gereja Anda: Bacaan hari ini, sebagaimana dibacakan Gereja Anda.
• Ikutlah denganku hari Minggu: Kirimkan undangan kepada seorang teman, beserta apa yang menantinya di Liturgi pertamanya.
• Tali doa: Satu simpul untuk setiap Doa Yesus.
• Inggris modern: Dalam setiap doa, Ibadat Jam, dan Akathistos, jika Anda memilihnya.
• Para Santo: 30 baru
• Bacaan: 11 baru
</id>
<ne-NP>
Purify 2.1 आइपुग्यो। तपाईंको चर्च, र हरेक दिनका पाठहरू।

• तपाईंको चर्च: दिनका पाठहरू, जसरी तपाईंको चर्चले पढ्छ।
• आइतबार मसँग आउनुहोस्: साथीलाई निम्तो पठाउनुहोस्, पहिलो लिटर्जीमा के हुन्छ भन्ने कुरासहित।
• प्रार्थनाको डोरी: प्रत्येक येशू प्रार्थनाका लागि एक गाँठो।
• आधुनिक अङ्ग्रेजी: तपाईंले छान्नुभयो भने, हरेक प्रार्थना, प्रहरहरू र अकाथिस्टमा।
• सन्तहरू: 30 नयाँ
• पठन: 11 नयाँ
</ne-NP>
<pl-PL>
Purify 2.1 już jest. Twój Kościół i czytania na każdy dzień.

• Twój Kościół: Czytania dnia, tak jak czyta je twój Kościół.
• Chodź ze mną w niedzielę: Wyślij przyjacielowi zaproszenie, a z nim to, co go czeka na pierwszej Liturgii.
• Czotki: Supeł na każdą Modlitwę Jezusową.
• Współczesny angielski: W każdej modlitwie, w Godzinach i w Akatyście, jeśli go wybierzesz.
• Święci: 30 nowości
• Lektura: 11 nowości
</pl-PL>
<ur>
Purify 2.1 آ گیا ہے۔ آپ کی کلیسیا، اور ہر دن کی قراءتیں۔

• آپ کی کلیسیا: دن کی تلاوتیں، جیسے آپ کی کلیسیا انہیں پڑھتی ہے۔
• اتوار کو میرے ساتھ چلیں: کسی دوست کو دعوت بھیجیں، اور ساتھ یہ بھی کہ اُس کے پہلے قداس میں کیا ہوگا۔
• تسبیح: ہر دعائے یسوع کے لیے ایک گرہ۔
• جدید انگریزی: اگر آپ چنیں تو ہر دعا، ساعات اور اکاتھِست میں۔
• مقدسین: 30 نئے
• مطالعہ: 11 نئے
</ur>
~~~

## The announcement

*The day you tell people, once the note is showing on the website. On Fri 1 Jan 2027.*

### Board message in the bell

`board` · The weekly board · Admin, Patch notes, the board message · Ready · 372 of 900 characters

> The first line is the headline and the rest is the body. Only the apps before 2.0 still show it, so it says to update.

~~~text
2.1 is here

Choose your Church in Settings, and every day's Epistle and Gospel follow the order it reads, on the New calendar or the Old.
The prayer rope is back, thirty saints join the Lives, and the Calendar is redrawn.
The prayers can be prayed in modern English, and you can invite a friend to the Liturgy on Sunday.
Update the app once your store has 2.1. The full note is below.
~~~

### Discord announcement

`discord-announcement` · Discord · Discord, #announcements · Ready · 1329 of 2000 characters

~~~text
Purify 2.1 is here 🕯️

Purify 2.1 knows your Church.

⛪ Your Church. Choose your Church in Settings, one of twenty-four, and every day's Epistle and Gospel follow the order it reads, on the New calendar or the Old.
✉️ Come with me on Sunday. Send a friend an invitation to the Liturgy: a picture with Sunday's date, and a guide to what they will see. It is in Discover, under Find a parish.
📿 The prayer rope. It is back, and free for every reader. Tap anywhere on the screen and the next knot comes to hand, one for every Jesus Prayer, on a rope of thirty-three, fifty or a hundred knots.
🙏 Prayers in modern English. Every prayer, the Hours and the Akathist can now be prayed in modern English. Choose it in Settings, under Prayers, or keep the traditional words.
☦️ Thirty new saints. The Evangelists Mark and Luke, the Prophets Moses and Isaiah, the Archangel Gabriel, the Elders of Optina and more join the Lives. Eleven of them were asked for by readers.
📅 The Calendar, redrawn. The month, and with it the day you choose: its saints, its fast and its readings. Moving from day to day is quick, and the fast's marks are clearer.

The Scriptures, the saints, the prayers and the calendar stay free.

Read the whole note: https://purifyapp.net/whats-new

The app updates through its store. We will say here when yours has it.
~~~

### Discord short post

`discord-short` · Discord · Discord, #general or a ping · Ready · 223 of 2000 characters

~~~text
Purify 2.1 is here: choose your Church, and every day's readings follow its order. The prayer rope is back, thirty saints join the Lives, and you can invite a friend to the Liturgy on Sunday. https://purifyapp.net/whats-new
~~~

### Community post

`community-post` · Purify's own post in Community · Community, signed in as Purify · Ready · 526 of 4000 characters

~~~text
Purify 2.1 is here

⛪ Choose your Church, and the day's readings follow its order
✉️ Come with me on Sunday, an invitation for a friend
📿 The prayer rope is back, a knot for every Jesus Prayer
🙏 Every prayer in modern English, if you choose it
☦️ Thirty new saints, eleven of them you asked for
📅 The Calendar, redrawn

The Scriptures, the saints, the prayers and the calendar stay free.

The whole note: https://purifyapp.net/whats-new

Thank you for asking for the rope, and for the saints. Tell us what you would like next. We read everything.
~~~

### Answer under a post

`step-answer-rope` · A step · Yours · To do

~~~text
Community post edc8d322: tell its writer the prayer rope is back, in Prayers, under Prayer rope.
~~~

## The day a store has it

*Each store on its own day, when it shows the version. From Fri 1 Jan 2027.*

### Update prompt

`step-update-prompt` · A step · Ours, on your word · To do

~~~text
On each store's day, once it serves 2.1, we tell older apps to update, on your word.
~~~

### Discord, Google Play has it

`discord-stores` · Discord · Discord, #announcements · Ready · 250 of 2000 characters

~~~text
Purify 2.1 is on Google Play 📱

Update Purify to have it in the app:
• Your Church, and the day's readings in its order
• The prayer rope
• Thirty new saints
• Come with me on Sunday

https://play.google.com/store/apps/details?id=net.purifyapp.purify
~~~

### Discord, the App Store has it

`discord-appstore` · Discord · Discord, #announcements · Ready · 225 of 2000 characters

> Only if the App Store gets 2.1. If not, skip it.

~~~text
Purify 2.1 is on the App Store 📱

Update Purify to have it in the app:
• Your Church, and the day's readings in its order
• The prayer rope
• Thirty new saints
• Come with me on Sunday

https://apps.apple.com/app/id6798897857
~~~

### Release email

`email-release` · The release email · Admin, Email, the release email · To do

> Send it in place of that week's Sunday email.

### Personal letter

`letter` · A letter from your own mail · Your own mail, one address at a time or in BCC · Ready

~~~text
Purify 2.1 is out

[Name],

Purify 2.1 is out. You can now choose your Church in Settings, and each day's Epistle and Gospel follow the order it reads.

Also new:
- The prayer rope is back, free for every reader.
- Thirty saints join the Lives, eleven of them asked for by readers.
- Come with me on Sunday, an invitation to the Liturgy for a friend.
- Every prayer in modern English, if you choose it.

The Scriptures, the saints, the prayers and the calendar stay free.

If your own Church reads differently on any day, tell us, and we will put it right.

Edgar, the Purify Team
purifyapp.net
~~~

### Release cards

`cards` · The cards · Instagram and TikTok, from the files · Waits

Waits on: his yes on the look

> Stills, one for the release and one for each point: docs/brand/kit/cards/2.1/README.md.

The files are in `docs/brand/kit/cards` in this repository.

### Instagram caption

`instagram-caption` · Instagram caption · Instagram, the caption · Ready · 221 of 2200 characters

~~~text
Purify 2.1 is here. Choose your Church, and each day's readings follow its order. The prayer rope is back, and thirty saints join the Lives. Search Purify: Orthodox Hub. #orthodox #orthodoxchristian #bible #saints #prayer
~~~

### TikTok caption

`tiktok-caption` · TikTok caption · TikTok, the caption · Ready · 153 of 2200 characters

~~~text
Purify 2.1 is here. Choose your Church, and read what it reads each day. Search Purify: Orthodox Hub. #orthodox #orthodoxchristian #bible #saints #prayer
~~~

## A few days later

*Once most phones have updated. From Mon 4 Jan 2027.*

### Notification

`push` · A notification · Admin, Push · Ready · 92 of 300 characters

> Send yourself one first: it opens What's new.

~~~text
The readings of your Church

Choose your Church in Settings, and each day's Epistle and Gospel follow the order it reads.
~~~

### Discord tips

`discord-try` · Discord · Discord, a thread under the announcement · Ready · 469 of 2000 characters

~~~text
Three things to try in 2.1:

1. Choose your Church. Settings, then The calendar, then Your Church. Today's readings change with it.
2. Pray the rope. Prayers, then Prayer rope. Under Your rope, choose 33, 50 or 100 knots, and the prayer.
3. Before Sunday, invite a friend. Discover, then Find a parish, then Come with me on Sunday. The picture carries the date, and the link opens a guide to a first Liturgy.

Tell us what you find, and what breaks. We read everything.
~~~

## A week later: the numbers

*Once the release has had its first week. From Fri 8 Jan 2027.*

- Not read out yet.

### First week's numbers

`numbers` · Read-only SQL · Supabase, the SQL editor · Yours · To do

> Run it in Supabase and read us the rows: it only reads.
