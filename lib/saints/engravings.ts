// The saints the app shows in an old engraving: black lines on bare white paper, nearly all from the Russian Lives of the
// Saints (Moscow, before 1911), as lib/saints/iconRights.ts records each. On a dark page a plate of bare white is the
// loudest thing there, so an engraving is printed on the look's own paper (components/today/engraved.css).
//
// Each by its file's own name, version and all: a saint who is given an icon gets a new file, and is an engraving no more.
// By the saint's name the Prophet Malachi's icon of 1497 would have been laid on grey paper.
const ENGRAVED: ReadonlySet<string> = new Set([
  "acepsimas-joseph-and-aithalas", "acindynus-and-companions", "amphilochius-of-iconium", "anastasius-the-persian",
  "apostle-timothy", "chrysogonus", "clement-of-ancyra", "erastus-olympas-rodion-sosipater-quartus-and-tertius",
  "eugenia-of-rome", "euthymius-the-great", "fathers-of-sinai-and-raithu.v2", "frumentius-of-axum",
  "galaction-and-episteme", "gordius-of-caesarea", "hermylas-and-stratonicus", "isidora-of-tabenna",
  "juliana-of-nicomedia", "lucia-of-syracuse", "ludmila-of-bohemia", "marcellus-of-the-unsleeping-ones",
  "marina-the-great-martyr.v2", "martin-the-confessor.v3", "martyrs-of-melitene", "matrona-of-constantinople",
  "niketas-the-goth.v2", "nino-of-georgia", "niphon-of-cyprus", "olympias-the-deaconess.v2", "or-of-the-thebaid",
  "paramonus-and-the-370", "patrobas-hermas-linus-gaius-and-philologus", "philemon-and-apphia",
  "philemon-apollonius-and-arrianus", "plato-and-romanus", "polyeuctus-of-melitene", "proclus-of-constantinople",
  "pulcheria-the-empress.v2", "quadratus-the-apologist.v3", "romanus-and-barulas", "sava-of-serbia.v2",
  "sebastian-and-companions", "sergius-of-radonezh.v2", "simeon-the-myrrh-streaming",
  "sosthenes-apollos-cephas-and-tychicus", "stephen-of-surozh", "sylvester-of-rome", "tatiana-of-rome",
  "theodosius-the-cenobiarch", "thyrsus-leucius-and-callinicus", "wenceslas-of-bohemia",
]);

/** Whether a saint's picture is one of them. His portrait in a cover never is. */
export function isEngraving(src: string): boolean {
  const file = /\/saints\/icons\/([a-z0-9.-]+)\.jpg/.exec(src);
  return file !== null && ENGRAVED.has(file[1]);
}
