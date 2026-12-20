// Witze, die nicht an einer Stelle der Geschichte hängen: Fehlversuche mit einem bestimmten Gegenstand,
// Gegenstände auf Elfie oder Pip, Klicks auf Elfie und Pip ohne Hinweis, und das Plaudern mit den Figuren.
// Alle Listen laufen über ZUFALL (gemeinsam.js): nie zweimal hintereinander derselbe Satz.

// Ein Gegenstand passt nicht zu dem, worauf er benutzt wird. Elfie sagt etwas zu genau diesem Ding.
export const FALSCH_DING = {
  staubwedel: [
    'I could dust it. It would be the cleanest failure at the North Pole.',
    'Tickling it won\'t help. It has no sense of humor.',
    'The duster and I agree: no.',
    'A feather duster solves exactly one problem. Dust. This is not dust.',
  ],
  zuckerstange: [
    'The candy cane hooks things. That is not a thing that wants to be hooked.',
    'If I keep waving this around, I\'ll eat it out of frustration.',
    'A candy cane is not a magic wand. I checked. Twice.',
    'Hook, hook. Nothing. The candy cane looks disappointed.',
  ],
  kurbel: [
    'There\'s no hole for a crank. Not even a tiny one.',
    'I turned the crank in the air. Nothing played.',
    'A crank needs something to crank. This is not it.',
  ],
  maus: [
    'The tin mouse just sits there. It needs winding up, not an audience.',
    'The mouse looks at it. The mouse is not impressed.',
    'Tin mice are very picky about where they work.',
  ],
  maus_auf: [
    'Not there. The mouse wants to run toward someone who screams.',
    'It\'s whirring, but in the wrong direction. Wrong place.',
    'I\'ll save the wind for the right moment.',
  ],
  kellerschluessel: [
    'There\'s no lock there. The key looks lonely.',
    'Wrong door. Well, not a door at all.',
    'This key only opens one thing. And it\'s not that.',
  ],
  formular: [
    'The form wants a stamp, not that.',
    'Forms don\'t like adventures. They like desks.',
    'If I use the form on that, Stampwell will feel a disturbance in the order.',
  ],
  formular_gestempelt: [
    'This form is precious. I\'m not rubbing it on random things.',
    'Stamped forms belong in front of Stampwell. Not there.',
    'Careful. The star might crumble.',
  ],
  passierschein: [
    'The pass is for doors with grumpy guards. That has neither.',
    'I could wave the pass at it. It doesn\'t care about passes.',
    'My pass works on Stampwell. Only on Stampwell.',
  ],
  zimtstange: [
    'Cinnamon makes everything smell nice. It does not make everything work.',
    'That stick is Sugarplum\'s. Not a tool.',
    'Mmm, cinnamon. Wrong place, though.',
  ],
  teig: [
    'Dough on that? It would only stick and sulk.',
    'Squishing dough onto everything is how toddlers solve problems.',
    'Dough wants to be pressed onto something important. That isn\'t it.',
  ],
  teigstempel_weich: [
    'No time for that. The print is melting.',
    'The dough stamp is getting soft. Oven first, experiments later.',
    'Careful! One wrong poke and the star is gone.',
  ],
  stempel: [
    'A stamp on that? Approved, I guess. Still useless.',
    'My gingerbread stamp only stamps forms. It has standards.',
    'Stamp, stamp. Nothing official happened.',
  ],
  teigreste: [
    'Sticky scraps. They patch holes. That has no holes.',
    'I could glue it. But then it would just be sticky.',
    'Dough scraps are for patching, not for poking.',
  ],
  lebkuchen: [
    'The crooked gingerbread is for somebody hungry. That is not hungry.',
    'I\'m not wasting good gingerbread on that.',
    'It\'s crooked, not useless. Wrong place, though.',
  ],
  laterne: [
    'An empty lantern on that? It needs a flame before it can be a hero.',
    'Without fire, this is just a box with windows.',
    'A dark lantern doesn\'t make anything brighter. Sadly.',
  ],
  laterne_an: [
    'The light shines on it. Now I can see clearly that nothing happens.',
    'Brighter, yes. More useful, no.',
    'I\'m not wasting good fire on that.',
  ],
  waermflasche: [
    'Warm? Yes. Helpful? Lukewarm at best.',
    'The hot water bottle gurgles. I think it means no.',
    'Warm and cozy, but not helpful here.',
  ],
  waermflasche_kalt: [
    'A frozen hot water bottle. It does nothing except clonk.',
    'It\'s an ice brick with a cap. No.',
    'Clonk. Cold. Useless.',
  ],
  lametta: [
    'Sparkly, yes. Useful there, no.',
    'Tinsel makes things pretty. That doesn\'t need pretty. It needs help.',
    'I\'m saving the sparkle for someone who loves sparkle.',
  ],
  wunschbuch_leer: [
    'The Wish Book doesn\'t know what to do with that. Half of it is missing anyway.',
    'I flip through the pages. M to Z are missing. Answers are missing too.',
    'The book is half empty and fully unhelpful here.',
  ],
  wunschbuch: [
    'Nobody wished for that.',
    'The Wish Book has a page for everything. Except this.',
    'I looked under every letter. No.',
  ],
  schlittenzeichnung: [
    'The drawing shows a sleigh. Not that.',
    'Blueprints are for blacksmiths, not for that.',
    'Careful, it says do not lose. Also, do not waste.',
  ],
  salz: [
    'Salt on that? It\'s not a pretzel and not ice.',
    'If salt fixed everything, the sea would be perfect.',
    'Sprinkle, sprinkle. Now it\'s salty and still useless.',
  ],
  gluekshammer: [
    'Bonk. Nothing. Not even lucky.',
    'This hammer is lucky. Not magic.',
    'The compass needle trembles. I think it\'s judging me.',
    'Anvil would cry if he saw me hitting that.',
  ],
  tee_heiss: [
    'The tea is getting cold while I play around.',
    'Hot tea is for a thirsty blacksmith. Hurry, Elfie.',
    'No detours. The tea won\'t wait.',
  ],
  tee_kalt: [
    'Cold tea. Even it doesn\'t want to help.',
    'Cold tea only makes things wet and sad.',
    'Nope. That tea is retired.',
  ],
  drechselteile: [
    'These wooden parts are for Anvil. Not for that.',
    'I turned them myself. I\'m not wasting them here.',
    'Handle, strut and peg. None of them fit there.',
  ],
  kufe: [
    'A sleigh runner belongs on a sleigh.',
    'This runner wants to run on snow, not on that.',
    'Too shiny to waste.',
  ],
  gloeckchen: [
    'Ding. Lovely. Pointless.',
    'The bell rings. That doesn\'t listen.',
    'A bell is for ears. Preferably reindeer ears.',
  ],
  moos: [
    'North moss is for reindeer. That isn\'t a reindeer.',
    'Moss on that? It already looks green enough.',
    'I\'m not wasting good moss.',
  ],
  lockglocke: [
    'Ding, and it smells like the north. That doesn\'t care.',
    'This is reindeer bait. No reindeer here.',
    'Save it for Polka.',
  ],
  geschenk_puppe: [
    'The doll is Nora\'s. Well, it was supposed to be.',
    'A present is not a tool. Even a wrong present.',
    'I\'m not unwrapping it for that.',
  ],
  sternenprojektor: [
    'Stars on that? Not now. It\'s a present.',
    'It\'s for Nora. Not for experiments.',
    'If I switch it on here, the whole house will wake up and see a light show.',
  ],
  geschenk_richtig: [
    'That\'s Nora\'s present. It goes under the tree.',
    'Careful with the paper. It\'s crumpled enough.',
    'Not there. Under the tree.',
  ],
  brot: [
    'Bread for that? It has no mouth.',
    'A whole loaf, and nobody here who wants it. Yet.',
    'Somebody hungry will love this. That isn\'t somebody.',
  ],
  geschenksack: [
    'The sack is Santa\'s. And it\'s heavy.',
    'Presents don\'t solve that.',
    'Lots of presents. None for that.',
  ],
  kakao_heiss: [
    'The cocoa is for Santa. And it\'s cooling.',
    'Hot cocoa doesn\'t solve that. It solves cold Santas.',
    'Hurry, Elfie. Steam doesn\'t last.',
  ],
  kakao_kalt: [
    'Cold cocoa. It\'s just brown ice now.',
    'Even cold cocoa has its pride. No.',
    'That would only get sticky.',
  ],
  zuegel: [
    'The reins belong to the sleigh.',
    'I\'m not tying that up. It\'s not a reindeer.',
    'Reins steer reindeer. That doesn\'t fly.',
  ],
  hufeisen: [
    'A horseshoe on that? It doesn\'t have hooves.',
    'Lucky horseshoe. Unlucky idea.',
    'Clink. Nothing.',
  ],
  eiszapfen: [
    'Poking with an icicle. Very grown up.',
    'The icicle drips on my boots. That\'s all that happens.',
    'Too pointy for that. Too cold for me.',
  ],
  eislinse: [
    'Careful, the lens is melting.',
    'Through the lens, it looks big. Still useless.',
    'I need the lens for something important. The stars.',
  ],
  t_hilferuf: ['Santa\'s call for help won\'t impress that.', 'Telling it Santa needs help? It doesn\'t care.'],
  t_maus: ['The mouse story is better told to someone who laughs.', 'That won\'t laugh about Stampwell and the mouse.'],
  t_zimt: ['Cinnamon talk? Wrong audience.', 'That doesn\'t bake.'],
  t_bart: ['Beard compliments only work on beards.', 'That has no beard to compliment.'],
};

// Pip wird auf etwas angesetzt, das er nicht kann.
export const FIPS_FALSCH_MEHR = [
  'I\'m small, not a magician.',
  'Me? On that? I\'m flattered. And useless.',
  'I could climb it. But I\'d only fall off it.',
  'My expertise is limited to holes and heights.',
  'I tried looking very serious at it. Nothing happened.',
  'I squeaked at it. It didn\'t squeak back.',
];

// Gegenstand auf Elfie selbst.
export const AUF_ELFIE = [
  'I don\'t need that. I need a plan.',
  'Using it on myself won\'t make me taller.',
  'I tried. Now I\'m just an elf holding something.',
  'That\'s not how I want to spend my day.',
  'I\'m not the right target for that.',
];

// Gegenstand auf Pip.
export const AUF_FIPS = [
  'I don\'t need that. You keep it.',
  'For me? Can I eat it? No? Then no.',
  'I\'m full of courage. And empty of pockets.',
  'Keep it. I\'m carrying my own fear.',
  'You\'re very generous. But no.',
];

// Plaudern: Jede Figur hat ein paar Fragen, und auf jede Frage mehrere Antworten. Elfie fragt jedes
// Mal etwas anders. Pip kommentiert manchmal.
export const FRAGEN = {
  witz: ['Tell me a joke.', 'Do you know any jokes?', 'Make me laugh. Please.'],
  weihnachten: ['What do you like most about Christmas?', 'What\'s your favorite part of Christmas?', 'Why do you love Christmas?'],
  geheimnis: ['Tell me a secret.', 'Do you have a secret?', 'Something nobody knows about you?'],
  rat: ['Any advice for a small elf?', 'What would you do in my place?', 'Do you have a tip for me?'],
};

export const PLAUSCH = {
  knorz: {
    witz: [
      'A joke. Very well. Why did the form cross the road? It didn\'t. It stayed in its drawer. Where it belongs.',
      'Two elves walk into a workshop. One is late. That is not a joke. That is a report.',
      'What do you call a sock without a partner? Disorder. Ha.',
      'Knock, knock. Who is there? Nobody, because the door is closed and you need a pass.',
    ],
    weihnachten: [
      'The lists. Long, straight, alphabetical lists.',
      'The silence after midnight, when every present has a number and every number has a present.',
      'Twenty-four days, counted precisely. Not twenty-three. Not twenty-five.',
    ],
    geheimnis: [
      'I own a stamp that says "Wonderful". I have never used it. Not yet.',
      'Sometimes, when nobody is looking, I sort my socks by mood.',
      'I once smiled in nineteen seventy-eight. It was an accident.',
    ],
    rat: [
      'Fill out the form before you have the problem. Then the problem has to wait.',
      'Be on time. Earlier is also acceptable.',
      'Never trust anything that squeaks. Doors, mice, Pips.',
    ],
  },
  marzipa: {
    witz: [
      'What does a gingerbread man put on his bed? A cookie sheet! Hee hee.',
      'Why did the cookie go to the doctor? It felt crummy.',
      'What do snowmen eat for breakfast? Frosted flakes. Mister Frost told me that one. He didn\'t laugh.',
      'How does Stampwell eat a cookie? One crumb at a time. With a form for each crumb.',
    ],
    weihnachten: [
      'The smell! Cinnamon, honey, a tiny bit of burned sugar. That\'s the smell of a good day.',
      'Everybody comes to the bakery. And everybody tells me something. Christmas is gossip season, sweetie.',
      'Watching Santa sneak the crooked cookies when he thinks I\'m not looking.',
    ],
    geheimnis: [
      'The secret ingredient is love. And butter. Mostly butter.',
      'Stampwell gets the first cookie every morning. Don\'t tell him I know he eats it.',
      'I once baked a cookie so big that we used it as a door for a week.',
    ],
    rat: [
      'When in doubt, add cinnamon. When in more doubt, add more cinnamon.',
      'Ask around, sweetie. Somebody always knows something. Usually me.',
      'Never argue with an oven. It always wins.',
    ],
  },
  weihnachtsmann: {
    witz: [
      'What do you call Santa\'s little helpers? Subordinate clauses. Ho ho! Stampwell doesn\'t get it either.',
      'Why does Santa go down the chimney? Because it soots him. Ho ho ho.',
      'What do reindeer hang on their trees? Horn-aments.',
      'What\'s red, white and goes up and down? Me, in a chimney that\'s too small.',
    ],
    weihnachten: [
      'The moment a child wakes up and runs to the tree. I never see it. But I always feel it.',
      'The flight. The cold wind, the stars, Polka in front. Four hundred years and it still makes me giggle.',
      'The cookies and milk. Every house, a little different. Some leave carrots. Those are for Polka.',
    ],
    geheimnis: [
      'I can\'t remember names. Only wishes. Don\'t tell anyone.',
      'I\'m afraid of very small dogs. The big ones are fine.',
      'My beard is three hundred years old. The curls are from Sugarplum\'s curling iron.',
    ],
    rat: [
      'Small hands can do big things, Elfie. Especially the things big hands drop.',
      'When the way is dark, follow something you love. That works for reindeer too.',
      'Always keep a cookie in your pocket. For emergencies. Or for me.',
    ],
  },
  frost: {
    witz: [
      'What do snowmen call their children? Chill-dren. I made that up in nineteen twelve. Nobody laughed then either.',
      'What is a snowman\'s favorite food? Ice burgers. I don\'t eat. But I would.',
      'Where do snowmen keep their money? In a snow bank.',
      'What do you call a snowman in July? A puddle. That\'s not a joke, little one. That\'s a horror story.',
    ],
    weihnachten: [
      'The snow, of course. And that everybody comes outside to look at me.',
      'Nothing melts at Christmas. That\'s my kind of holiday.',
      'The quiet. Snow makes everything quiet. I like quiet. I\'m a very quiet person.',
    ],
    geheimnis: [
      'My carrot is not my original nose. The first one was a parsnip.',
      'I can\'t remember last summer. I think that\'s for the best.',
      'At night, I sometimes lean a little toward the bakery. For the smell.',
    ],
    rat: [
      'Stay cool, little one. Literally, if possible.',
      'Never stand in the sun when you have something important to remember.',
      'Shade is a friend. So is patience.',
    ],
  },
  amboss: {
    witz: [
      'What? A joke? Why did the blacksmith get arrested? He was caught forging! Ha! Forging!',
      'I told a joke to my anvil once. It didn\'t crack a smile. Ha!',
      'Knock, knock! Who\'s there? What? Who\'s there? Speak up! Ha! I never get past that part.',
      'Reindeer don\'t wear horseshoes. I made eight anyway. Now Polka has very fancy earrings. Ha!',
    ],
    weihnachten: [
      'The day off. One day! No sparks! I don\'t know what to do with my hands.',
      'The sleigh flying with my runners. Every year I stand outside and listen to it whoosh.',
      'Sugarplum\'s honey cake. One whole cake. Just for me. Don\'t tell anyone.',
    ],
    geheimnis: [
      'I can\'t hear very well. What? Ha! That\'s the secret.',
      'I knit. Slowly. With very thick needles. Don\'t tell the reindeer, they\'ll want scarves.',
      'My first horseshoe was a triangle. The reindeer limped for a week.',
    ],
    rat: [
      'Strike while the iron is hot. And drink while the tea is hot.',
      'Measure twice, hammer once. Or hammer twice. That works too.',
      'If it doesn\'t fit, it needs a bigger hammer. Or a better plan.',
    ],
  },
  brummbart: {
    witz: [
      'A joke? Why do stars never get lost? They always know where they stand.',
      'What did the North Star say to the sailor? Look up, you\'re going the wrong way.',
      'I knew a joke once. It was so old that it froze to my chair too.',
    ],
    weihnachten: [
      'I haven\'t celebrated it in thirty years. Maybe this year. Maybe.',
      'The sky over the pole on Christmas night. Clear as glass, if the fog lets it.',
      'Hot cocoa. I always forget how good it is until somebody brings it.',
    ],
    geheimnis: [
      'I named a star after myself once. It\'s very grumpy too.',
      'Anvil was my apprentice. He hammered his thumb more than iron.',
      'I can see the workshop lights from my dome on clear nights. I watch them sometimes.',
    ],
    rat: [
      'When the compass fails, look up. The sky doesn\'t lie, it only turns.',
      'Old greetings open old doors.',
      'Never fly over the Hat. Never. Ask your reindeer.',
    ],
  },
};

// Pip nach einer Plauderantwort (nicht jedes Mal).
export const FIPS_PLAUSCH = [
  'Hee hee. I liked that one.',
  'I didn\'t get it. But I laughed anyway.',
  'I\'m going to tell that to everyone.',
  'Can we go now? I\'m bored. No, wait, that was funny.',
  'I knew that already. No, I didn\'t.',
  'Write that down, Elfie.',
];

// Wie Elfie das Plaudern beendet.
export const PLAUSCH_ENDE = ['Never mind.', 'That\'s enough chatting.', 'Back to the important stuff.'];
