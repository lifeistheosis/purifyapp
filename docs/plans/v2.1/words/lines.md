# The lines, where each is drawn, and what to mind

One line of the app each: `key`, the English, and below it a note where one helps. The group's note holds for all under it.

## THE CALENDAR AND TODAY. Fasting labels for one new kind of day: the week before Great Lent, when meat is left and the rest is eaten.

- `calendar.fast.meatFree`: No meat
  - A short label under the day, beside 'Fish allowed', 'Wine and oil'. Three words at most.
- `calendar.fast.cheesefareWeek.label`: Cheesefare Week, no meat
  - The last week before Great Lent by the Church's own name in your language (Сырная седмица, Εβδομάδα της Τυρινής, Săptămâna Brânzei, أسبوع مرفع الجبن ...), then that meat is not eaten. As calendar.fast.brightWeek.label is built.
- `calendar.fast.cheesefareWeek.rule`: The week before Great Lent. Dairy, eggs, fish, wine, and oil allowed, Wednesday and Friday too.
  - As calendar.fast.brightWeek.rule and calendar.fast.lentAnnunciation.rule are built.

## THE COMMUNITY'S POST MENU. Seen by the owner alone. Tag is a verb here: he marks a post so that it is read and acted on.

- `community.tag`: Tag
  - A verb, in a menu beside Pin and Edit. One word.
- `community.untag`: Untag
  - Its opposite.
- `community.tagged`: Tagged
  - A quiet word after the time: this post is tagged.
- `community.tagFailed`: The tag did not save. Try again.

## THE SHOP (icons, crosses, prayer ropes, clothing, flags; the store is named EIKON).

- `shop.savePercent`: Save {pct}%
  - A small badge beside the price. {pct} is a bare number and the % sign stands in the line: write the sign where your language puts it, with its space if it takes one (French, German, Russian: a non-breaking space \u00a0 before %; Turkish: %{pct}). Compare plus.plan.save.

## WHAT A PIECE IS, one or two words over its name on its page. Singular, capital first letter as the catalog writes its shop.classification.* lines.

- `shop.kind.bracelet`: Bracelet
- `shop.kind.ring`: Ring
- `shop.kind.necklace`: Necklace
- `shop.kind.pendant`: Pendant
- `shop.kind.earrings`: Earrings
- `shop.kind.hat`: Hat
  - The shop has no hat yet. The English is the wide word (a cap as well as a hat with a brim): the widest word of your language, right for a cap too.
- `shop.kind.beanie`: Beanie
  - A knitted cap without a brim.
- `shop.kind.shirt`: Shirt
  - The shop has no shirt yet. Beside Hoodie and Beanie it is most likely a T-shirt.
- `shop.kind.hoodie`: Hoodie
- `shop.kind.patch`: Patch
  - Sewn or ironed onto clothing.
- `shop.kind.flag`: Flag
- `shop.kind.banner`: Banner
  - A hanging church or feast banner, larger than a flag.
- `shop.kind.wall_cross`: Wall cross
  - A cross that hangs on a wall.
- `shop.kind.hand_cross`: Hand cross
  - A cross held in the hand, for blessing or prayer.
- `shop.kind.standing_cross`: Standing cross
  - A cross on a base that stands on a table.
- `shop.kind.neck_cross`: Neck cross
  - The cross a baptised Christian wears (нательный крест, σταυρός λαιμού ...).
- `shop.kind.prayer_rope`: Prayer rope
  - The Orthodox prayer rope (чётки / komboskini / chotki), by the name the SHOP already gives it (shop.classification.prayer_rope, shop.category.prayer_ropes): the two stand on the same pages. Never the Catholic rosary.
- `shop.kind.prayer_beads`: Prayer beads
  - Orthodox prayer beads, as shop.classification.beaded. Never the Catholic rosary.

## THE SHOP'S FRONT PAGE: one heading (byKind), then one shelf for each kind with its pieces. A shelf's name stands on the left with a small count, 'See all' on the right: short, plural.

- `shop.byKind`: Shop by kind
  - The heading over all the shelves: the shop, sorted by kind.
- `shop.shelf.icons`: Icons
- `shop.shelf.crosses`: Crosses
- `shop.shelf.prayer`: Prayer ropes and the prayer corner
  - Prayer ropes and things for the prayer corner (the icon corner at home).
- `shop.shelf.accessories`: Accessories
- `shop.shelf.flags`: Flags
- `shop.shelf.home`: For the home
- `shop.shelf.books`: Books
- `shop.shelf.sets`: Sets and gifts
  - Sets of pieces sold together, and gifts.
- `shop.howToPrayWithIt`: How to pray with it
  - A link on a prayer rope's page. 'It' is the prayer rope.
- `shop.wholePolicy`: The full shipping and returns policy
  - A link to the page with every word of the shipping and returns policy. 'Full' is the whole text, not 'full return'. Compare shop.shippingRefundPolicy.

## THE SHOP'S CHRISTMAS DELIVERY NOTE: the title, then one sentence for each day still ahead. {day} is December 25 or January 7, written by the device (see values.md). {a} and {b} are names of pieces, ALWAYS IN ENGLISH and with no article (Greek Christ Flag, Orthodox Cross Beanie): build the sentence so that a foreign name of unknown gender and case can stand in it, for example after a colon. {count} is always 3 or more and the app does NOT choose a plural form for it here: the words must read rightly with 3, 5, 11, 21 and 40, for example with the number after a colon.

- `shop.deliveryTitle`: Christmas delivery
- `shop.deliveryNone`: Nothing ordered now arrives by {day}
  - Whatever is ordered now, none of it arrives by that day.
- `shop.deliveryUnlikely`: Nothing ordered now is likely to arrive by {day}
  - Softer than the line above: it is not likely, but not ruled out.
- `shop.deliverySureOne`: In time for {day}: the {a}
  - One piece is sure to come in time.
- `shop.deliverySureTwo`: In time for {day}: the {a} and the {b}
- `shop.deliverySureCount`: {count} pieces arrive in time for {day}, each marked on its page
- `shop.deliveryMayOne`: The {a} may arrive by {day}; the rest most likely after
  - One piece MAY come in time, and the others most likely after. Keep both 'may' and 'most likely'.
- `shop.deliveryMayTwo`: The {a} and the {b} may arrive by {day}; the rest most likely after
- `shop.deliveryMayCount`: {count} pieces may arrive by {day}, each marked on its page

## WHEN A PIECE ARRIVES, on its card and its page: two days in short form, then after a middle dot one of the shop.christmas* notes. No full stop at the end.

- `shop.arrivesAbout`: Arrives about {from} to {to}
  - On a piece's page. 'About' stays: the days are an estimate. {from} and {to} are short dates such as 6 янв., 6 Oca, Jan 6.
- `shop.arrivesShort`: Arrives {from} to {to}
  - On a card, very little room: the shortest right way.

## The six notes after the dates. Dec25 means December 25, Jan7 means January 7. TRAP: where the Orthodox of your language keep the Nativity on January 7 (Russian, Serbian, Georgian, many Ukrainians, Polish Orthodox and others), the word for Christmas alone is read as January 7. So the three Dec25 lines must say December 25 in those languages (in words, as the language writes a date). Short: they stand on a card. No full stop.

- `shop.christmasInTimeDec25`: In time for Christmas
- `shop.christmasMayMissDec25`: It may come after Christmas Day
- `shop.christmasAfterDec25`: After Christmas Day
- `shop.christmasInTimeJan7`: In time for the Nativity on January 7
- `shop.christmasMayMissJan7`: It may come after January 7
- `shop.christmasAfterJan7`: After the Nativity on January 7

## SETTINGS, PRAYERS. This is about the ENGLISH OF THE PRAYERS, not the app's language: the prayers themselves are printed in English, in a traditional English (thee, thou) or a modern one. Label, a quiet line under it, and a switch with two sides. Your label must make plain that it is the English of the prayers. The two sides stand in half a phone's width: one word each, or two very short ones (about 14 letters), agreeing with 'English'. The catalog already has whatsnew.v21.english (Modern English) and whatsnew.v21.englishLine: the same words.

- `settings.prayerEnglish`: English
- `settings.prayerEnglishHint`: Modern English is in every prayer, the Hours and the Akathist.
- `settings.prayerEnglishTraditional`: Traditional
- `settings.prayerEnglishModern`: Modern

## THE PLUS SCREEN: the third choice beside Yearly and Monthly in one row, cut off if too long: 14 letters at most. Buying Plus once and keeping it. The catalog says 'Plus for life' already (plus.life.*): the same idea, shorter.

- `plus.plan.life`: For life

## THE BIBLE, OLD TESTAMENT, beside a switch between Greek and Hebrew: a question one taps, and its answer. Doctrine is near: every clause exactly as strong as the English, nothing added. 'Study aid' is a help for study. The names of the Septuagint, the Apostles, the Fathers, as the catalog has them.

- `bible.ot.why`: Why the Greek?
- `bible.ot.whyAnswer`: The Septuagint is the Old Testament in Greek, translated from the Hebrew before Christ. Most of the Apostles' quotations of the Old Testament follow it, the Fathers read it, and the Orthodox Church reads it in her services to this day. The Hebrew is the older text, the one the Greek was translated from, and it is here too as a study aid.
  - Read it whole before you write. It was translated from the Hebrew before Christ. MOST of the Apostles' quotations follow it (not all). The Church reads it in her services TO THIS DAY. The Hebrew is the OLDER text, the one the Greek was translated from, and is here TOO as a study aid.

## A NEW READER'S FIRST WEEK: names of pages, shown alone as a title, or after 'Tomorrow: ' (onboard.week.tomorrow). Name them as the ORTHODOX of your language name them. The style of 'St.' as the catalog writes it (walk.person.basil.name, walk.person.ephraim.name). schism: the mutual excommunications of 1054 (the page tells of the act, not of the whole schism): plural, as in study.history.era.estrangement.blurb. afterChalcedon: the drifting apart of the Churches that did not receive Chalcedon (Copts, Armenians, Syrians): a sober word, never heresy or split, as the catalog's 'estrangement'.

- `onboard.week.nicaea`: First Council of Nicaea
  - In your Church's way: the First Ecumenical Council, at Nicaea, or the First Council of Nicaea. It must say Nicaea.
- `onboard.week.ephesus`: The Council of Ephesus
  - The Third Ecumenical Council, 431. It must say Ephesus.
- `onboard.week.chalcedon`: The Council of Chalcedon
  - The Fourth Ecumenical Council, 451. It must say Chalcedon.
- `onboard.week.carthage`: Council of Carthage (419)
  - A local council, of the year 419.
- `onboard.week.leo`: St. Leo the Great
  - Pope of Rome, kept on February 18.
- `onboard.week.ignatius`: St. Ignatius of Antioch
  - The God-bearer, hieromartyr. Only 'of Antioch' is in the English.
- `onboard.week.maryOfEgypt`: St. Mary of Egypt
- `onboard.week.schism`: The Excommunications of 1054
- `onboard.week.afterChalcedon`: The Estrangement of the Non-Chalcedonian Churches

## CHANTS, the page of recorded hymns. byLanguage names a row of choices for a screen reader. playAll is a small button at the right of a shelf's heading: two short words. The shelves: Mother of God (hymns to her, as the catalog's saints.motherOfGod), Psalms, Pascha, Great Lent and the Last Judgement (hymns of repentance: the Judgement is the Last Judgement), Prayer.

- `chants.byLanguage`: By language
- `chants.playAll`: Play all
- `chants.shelf.theotokos`: Mother of God
- `chants.shelf.psalms`: Psalms
- `chants.shelf.pascha`: Pascha
- `chants.shelf.lent`: Lent and the Judgement
- `chants.shelf.prayer`: Prayer

## PRAYER CAMPAIGNS: readers gather prayers for someone. In Romanian and Hungarian the campaign pages (all of campaigns.*) speak politely (dumneavoastră, Ön), though most of the app says tu and te: the new campaigns.* lines do as their page does. The community.compose.* lines stand on the page where a post is written, which is familiar in both. Use the catalog's own word for a campaign, everywhere the same. titleLocked stands under the field where its name is written. The rest is the sheet where its owner changes it.

- `campaigns.new.titleLocked`: Choose it with care: the name can't be changed after your campaign starts.
  - Under the field where the name is typed.
- `campaigns.edit`: Edit your campaign
  - A button, and the title of the sheet it opens.
- `campaigns.edit.note`: Change its icon and what you ask prayers for, at any time.
  - Its holy icon, and the words of what one asks prayers for.
- `campaigns.edit.titleStays`: Its name stays as it was when it started.
  - Under the campaign's name, which cannot be changed.
- `campaigns.edit.icon`: Its icon
  - A heading over a choice of eight holy icons (Christ Pantocrator, the Anastasis, the Vladimir Mother of God, the Three Hierarchs ...): a real icon, by the catalog's own word for a holy icon (saints.iconAlt, shop.theIcon). (An earlier note here said 'picture'.)
- `campaigns.edit.saved`: Saved. It shows now.
  - Said after saving: everyone sees the new version already.

## THE GIFT WITH AN ORDER, page 1 of 3 (purifyapp.net/gift). Every order in the EIKON shop comes with a month of Purify Plus. The buyer scans the card in the parcel and lands here. A ticket: eyebrow (Our gift to you), title (Purify Plus), a line ({duration} ...), then a sentence, then a button. Warm, plain, short. {duration} is written by the device and stands in the nominative ('1 month', see values.md): build the line so it fits as it is. {number} is an order's number such as EIK-72D8D24B.

- `orderGift.eyebrow`: Our gift to you
  - Small words over the title.
- `orderGift.title`: Purify Plus
  - The product's name: never translated, the same in every language.
- `orderGift.signedOutBody`: Sign in and it goes straight onto your account. Making one is free.
  - 'It' is the gift. 'Making one' is making an account.
- `orderGift.signIn`: Sign in to receive it
  - A button. 'It' is the gift.
- `orderGift.successTitle`: Purify Plus is yours
  - Read out by a screen reader when the gift is given.
- `orderGift.successBodyNoDate`: Thank you for your order.
- `orderGift.open`: Open Purify
  - A button that opens the app's first page.
- `orderGift.getApp`: Get Purify on Google Play
  - A button to the store. The names of the stores are as those stores write them.
- `orderGift.loadError`: We could not load your gift just now.
  - Beside a small button, 'Try again'.
- `orderGift.retry`: Try again
  - A small button. The catalog has it (error.tryAgain): the same words.
- `orderGift.hasPlusBody`: Your plan runs until {date}, so nothing changes today. The gift waits here for when it ends.
  - The reader pays for Plus already. {date} is a whole date with the year; in Russian, Ukrainian, Bulgarian, Serbian and Hungarian it may end with a full stop of its own, so never let the sentence end with it. The gift is not lost: it waits on this page for when the plan ends.
- `orderGift.hasPlusBodyNoDate`: Nothing changes today. The gift waits here for when your plan ends.
  - The same without a date.
- `orderGift.proBody`: Plus is already part of your EIKON Box membership, so there is nothing to add. Thank you for being with us.
  - The EIKON Box is a monthly box, and Plus is part of it. Name: as ui.claimYourEikonBox and plus.pro.eikonBox.name.
- `orderGift.orderLine`: Order {number}
  - A row's title: order such and such.
- `orderGift.planLine`: {duration} of Purify Plus
  - Under it: '1 month of Purify Plus'.
- `orderGift.claim`: Claim
  - The button that takes the gift. One word if it can be: take, receive, accept. The same verb in every line about claiming.
- `orderGift.claiming`: One moment
  - The same button while it works.
- `orderGift.opening`: Opening your gift
  - A line while it works.
- `orderGift.toToday`: Go to Today
  - A button inside the app: to the page named Today (nav.today: the same name).
- `orderGift.getAppApple`: Get Purify on the App Store
- `orderGift.appHint`: Sign in to the app with this account and Plus is there too.
  - Under the store's button.
- `orderGift.claimedYours`: Claimed
  - A status at the end of a row, in little room: you have taken it.
- `orderGift.claimedOther`: Already claimed
  - The same: this order's gift was taken already (by another account).
- `orderGift.waiting`: Waiting for you
  - The same: it is ready, and waits for you.
- `orderGift.onItsWay`: On its way
  - The same: the PARCEL is on its way.
- `orderGift.onItsWayBody`: If the card is already in your hand, the tracking is a little behind. Your gift opens as soon as the order shows as delivered: scan the card again then.
  - The parcel is not marked as delivered yet. If the reader holds the card already, only the tracking is late. The gift opens by itself once the order shows as delivered; then scan the card once more.
- `orderGift.errNotDelivered`: Your gift opens once this order shows as delivered.
  - The same in short.
- `orderGift.noneBody`: We could not find an EIKON order on this account. If the parcel was sent to you, use its label below.
  - The form for a parcel someone else sent stands below.
- `orderGift.otherTitle`: A parcel someone sent you?
  - The heading of that form: a question.
- `orderGift.otherBody`: Enter the order number and ZIP code from the parcel's label.
  - The label is the address label on the parcel.
- `orderGift.numberLabel`: Order number
- `orderGift.numberPlaceholder`: EIK-72D8D24B
  - A sample number: exactly as it is.
- `orderGift.zipLabel`: ZIP code
  - The postal code of the address it was sent to, in your language's usual words.
- `orderGift.claimWithNumber`: Claim the gift
  - The form's button.
- `orderGift.errAlready`: This order's gift has already been claimed.
- `orderGift.errNotPaid`: This order is not paid, or was refunded.
  - TERMS. Exactly the English: either it is not paid, or it was refunded. Nothing softer, nothing stronger.
- `orderGift.errNotEligible`: This order does not come with a gift.
  - This order brings no gift with it.
- `orderGift.errNoOrder`: We could not find that order. Check the number and ZIP on the parcel's label.
- `orderGift.errTooMany`: Too many tries. Please wait a little and try again.
- `orderGift.errGeneric`: Something went wrong. Please try again.
- `orderGift.barTitle`: Your gift
  - The page's name in the top bar: 20 letters at most.
- `orderGift.caption`: The card from your parcel
  - Under a picture of the thank-you card.
- `orderGift.metaOrder`: {duration}, from order {number}
  - Under 'Purify Plus': '1 month, from order EIK-72D8D24B'.
- `orderGift.metaEvery`: {duration} with every EIKON order
  - Under 'Purify Plus': '1 month with every EIKON order'.
- `orderGift.metaYours`: From your EIKON order
  - Under 'Purify Plus', when the order's number is not known.
- `orderGift.yoursUntil`: Yours until
  - A label at the left of a line; the day stands at the right end, by itself (January 26, 2027). In a language that puts 'until' after the date, find a label that reads well before it.
- `orderGift.readyBody`: Delivered. Your gift is ready: claim it and Plus goes onto your account.
  - The first word is about the parcel. 'It' is the gift.
- `orderGift.claimedEarlier`: You claimed this gift. Thank you for your order.
  - The reader took this gift before.
- `orderGift.otherOrders`: Your other orders
  - A heading over the reader's other orders.
- `orderGift.featuresTitle`: What Plus opens
  - A heading: what one gets with Plus. Five rows follow, each a name and one line.
- `orderGift.feat.crossrefs`: Cross-references
  - As bible.crossRefs.
- `orderGift.feat.crossrefsDesc`: A verse and the passages it echoes, beside it
  - The English: a verse, and beside it the passages which THAT VERSE echoes. The verse is the echo, not the passages. (An earlier note here had it the wrong way round.)
- `orderGift.feat.wordstudy`: Greek word study
  - As plus.active.wordstudy.
- `orderGift.feat.wordstudyDesc`: Every place a Greek word stands, with the verse
  - All the places in Scripture where one Greek word stands, each with its verse.
- `orderGift.feat.ambience`: Ambience while you read
  - As premium.plus.ambience.title.
- `orderGift.feat.ambienceDesc`: Rain, morning birds or a distant bell
  - As plus.ambience.body.
- `orderGift.feat.offline`: Listen offline
  - To the chapters read aloud, with no internet.
- `orderGift.feat.offlineDesc`: A book read aloud, on your phone, no signal needed
  - A book of the Bible read aloud, kept on the phone.
- `orderGift.feat.sync`: Your notes on every device
  - Notes, on all of the reader's devices.
- `orderGift.feat.syncDesc`: Notes, highlights and bookmarks, carried to every phone
  - The words of plus.sync.body for notes, highlights and bookmarks.

## GIVING PLUS TO SOMEONE, page 2 of 3 (purifyapp.net/give): a reader buys a year of Plus for another person, who gets it by email. 'They', 'them', 'their' is ONE person whose sex we do not know: use a neutral way (the recipient, or a sentence that needs no pronoun), never 'he' alone and never 'he/she'. A form: From, To, Their email, a line, when it arrives, a button with the price, the terms.

- `giveGift.barTitle`: Give Plus
  - The page's name in the top bar: 20 letters at most.
- `giveGift.eyebrowChristmas`: A gift for Christmas
  - Small words over the title. Also a line in the reader's notices: it must stand by itself.
- `giveGift.eyebrow`: A gift
  - The same outside Christmas.
- `giveGift.meta`: A year, from you
  - Under 'Purify Plus': a year of it, given by you.
- `giveGift.whenLineChristmas`: They open it on the day you choose: Christmas Day, or the Nativity on {jan7}.
  - 'Christmas Day' is December 25; {jan7} is the device's own words for January 7. TRAP: as above, in a language where Christmas alone is read as January 7, say December 25.
- `giveGift.whenLine`: It reaches them as soon as it is paid for.
  - The gift reaches the one it is for as soon as it is paid for.
- `giveGift.from`: From
  - The label of a field: the giver's name.
- `giveGift.to`: To
  - The label of the field beside it: the name of the one it is for.
- `giveGift.email`: Their email
  - The label of a field: the email address of the one it is for.
- `giveGift.line`: A line from you, if you like
  - The label of a field: a few words of one's own to go with it. Not required.
- `giveGift.when`: When it arrives
  - The label over a choice of three: Now, December 25, January 7.
- `giveGift.now`: Now
  - One of the three, side by side on a phone: one short word.
- `giveGift.give`: Give a year · {price}
  - The button. {price} is written by the device. Keep the middle dot ' · '. Also a row with a gift's picture elsewhere.
- `giveGift.terms`: One year, then it simply ends: no renewal, nothing for them to cancel. Paid by card. They open it on any phone or on the web.
  - TERMS, under the button. Say exactly what the English says, clause by clause, nothing softer and nothing stronger: (1) it is one year; (2) then it simply ends; (3) there is no renewal; (4) the one who gets it has nothing to cancel; (5) it is paid by card (a bank card); (6) they open it on any phone or on the web. Use the catalog's own words for renewing and cancelling (plus.fine.renews, plus.billedOnWeb).
- `giveGift.errInvalid`: Please check the names and the email.
- `giveGift.errWhen`: That day has passed. Please choose another.
  - The day one chose has gone by.
- `giveGift.errBusy`: Too many tries just now. Please wait a little.
- `giveGift.errGeneric`: We could not open the checkout. Please try again.
  - The checkout is the page where one pays: the catalog's word (profile.giftFailed).
- `giveGift.thanksTitle`: Thank you
  - Over the title, after paying.
- `giveGift.thanksOn`: It will reach them on {day}.
  - {day} is '25 December' as the device writes it (values.md: in Serbian and Georgian it comes in the nominative, in Hungarian with a full stop of its own). Build the sentence so that it fits as it is.
- `giveGift.thanksNow`: It is on its way to them now.
- `giveGift.thanksReceipt`: Your receipt comes by email from our payment provider.
  - The firm that takes the payment sends the receipt.
- `giveGift.thanksBack`: Back to Purify
  - A button.

## THE ONE WHO WAS GIVEN IT, page 3 of 3 (from the link in the email). {name} is the giver's name as typed: it cannot be put into another case, so let it stand in the nominative.

- `cardGift.eyebrow`: A gift from {name}
- `cardGift.meta`: A year, given to you
  - Under 'Purify Plus': a year of it, given to you.
- `cardGift.signedInBody`: Open it, and the year is yours on every device.
  - 'It' is the gift.
- `cardGift.open`: Open your gift
  - A button.
- `cardGift.opened`: This gift has been opened.
  - Someone has opened it already.
- `cardGift.yours`: It is already yours: open Purify and it is there.
  - The reader opened it before, and has it.
- `cardGift.notFound`: This gift could not be found. Check the link in the email.
  - The link in the email may have been cut.
- `cardGift.errGeneric`: We could not open it just now. Please try again.

## WRITING A POST IN THE COMMUNITY: joining one's own prayer campaign to the post.

- `community.compose.addCampaign`: Add your prayer campaign
  - A row one taps, with a plus sign.
- `community.compose.campaignsHint`: A campaign you started goes with your post as its card.
  - Under it. The campaign is joined to the post and is shown under it as a card.
- `community.compose.noCampaigns`: You have not started a campaign that everyone can see yet.
  - None of the reader's campaigns is open to everyone.
- `community.err.campaign`: That campaign can't go with your post.
  - Said when a campaign may not be joined to this post.
