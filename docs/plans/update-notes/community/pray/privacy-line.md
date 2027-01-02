# The privacy page's line on counting (N46)

Legal text: it waits for Ven's typed yes, together with `counting.sql`. Nothing is counted, and no number is shown, before both
are live. Where it goes: `components/legal/PrivacyText.tsx`, in the part on Community, as a paragraph of its own; held word for
word by `lib/admin/__tests__/privacyLines.test.ts`, as its neighbours are.

**English**

> When somebody presses Amen on Pray together, we add one to a number: how many prayed that evening, or how many have prayed for
> that person. We keep the number and the time of the last Amen. We do not keep who prayed, on which device or from where. Your
> device remembers that it has been counted, so that it counts once.

**German**

> Drückt jemand unter „Gemeinsam beten“ auf Amen, zählen wir um eins weiter: wie viele an diesem Abend gebetet haben, oder wie
> viele für diesen Menschen. Wir behalten die Zahl und die Zeit des letzten Amen. Wir behalten nicht, wer gebetet hat, auf
> welchem Gerät oder von wo. Dein Gerät merkt sich, dass es gezählt wurde, damit es nur einmal zählt.

**What he says Yes to:** a number beside tonight's prayer and on a person's page, without anyone's name. **The risk:** a number
can look small in the first weeks. Under ten it is better left unsaid, and that is one line of code.
