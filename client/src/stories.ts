// The catalog: four serials, four episodes each. Every episode is an
// original short retelling of a public-domain tale (Greek myth, Bible
// narrative, classic fairy tale) or an original mystery, written to end
// on a cliffhanger the way the short-episode format demands.

import coverOlympus from "./assets/cover-olympus.webp";
import coverKingdoms from "./assets/cover-kingdoms.webp";
import coverHollowStreet from "./assets/cover-hollow-street.webp";
import coverMidnightTales from "./assets/cover-midnight-tales.webp";
import videoOlympus from "./assets/video-olympus.mp4";
import videoKingdoms from "./assets/video-kingdoms.mp4";
import videoHollowStreet from "./assets/video-hollow-street.mp4";
import videoMidnightTales from "./assets/video-midnight-tales.mp4";

export interface Episode {
  id: string;
  number: number;
  title: string;
  /** One-line teaser shown in the episode list. */
  hook: string;
  readMinutes: number;
  paragraphs: string[];
  /** The final beat, rendered set apart at the end of the episode. */
  cliffhanger: string;
}

export interface Series {
  id: string;
  title: string;
  genre: string;
  tagline: string;
  sourceNote: string;
  cover: string;
  coverAlt: string;
  /**
   * Animated painted scene for the series, played in the reader while the
   * story is being told (and behind the series page header).
   */
  video: string;
  episodes: Episode[];
}

export const SERIES: Series[] = [
  {
    id: "echoes-of-olympus",
    title: "Echoes of Olympus",
    genre: "Greek Myth",
    tagline:
      "A king tries to outrun a prophecy. The gods let him run — straight into it. The story of Perseus, told in four turns.",
    sourceNote: "An original retelling of the Perseus myth from Greek tradition.",
    cover: coverOlympus,
    coverAlt:
      "Painted illustration of Mount Olympus above storm clouds, split by golden lightning between marble temple columns",
    video: videoOlympus,
    episodes: [
      {
        id: "olympus-1",
        number: 1,
        title: "The Oracle's Price",
        hook: "A king hears his grandson will kill him — so he locks his daughter in a tower of bronze.",
        readMinutes: 3,
        paragraphs: [
          "King Acrisius of Argos had everything a king could want except the one thing he asked the oracle for: a son. What the oracle gave him instead was a sentence. Your daughter, the priestess said, will bear a boy — and that boy will kill you.",
          "Acrisius was not a man who argued with fate. He simply tried to bury it. Beneath his palace he built a chamber of bronze, open only to the sky, and there he shut his daughter Danaë with a nurse, a lamp, and no door that any man could pass. No suitor would reach her. No child would ever be born. The prophecy, he told himself, had been answered.",
          "But you cannot lock a door against a god. Zeus had seen Danaë, and Zeus did not climb stairs or knock. One night Danaë woke to a sound like soft rain inside a room where no rain could fall — a shower of gold, pouring through the open roof, pooling in her lap, warm as sunlight and heavy as coin.",
          "She did not scream. Some part of her understood that what was happening was older and larger than fear. The gold ran over her hands and was gone, and the chamber was dark again, and everything was exactly as it had been — except that it wasn't.",
          "Months passed in the bronze room. The nurse noticed first, then said nothing, then could not keep silent. Acrisius came down the stair with soldiers behind him and stood in the lamplight looking at his daughter, and at what she held against her chest, wrapped in her own cloak.",
        ],
        cliffhanger:
          "The baby opened his eyes, looked up at the king who had buried his mother alive to prevent his birth — and laughed.",
      },
      {
        id: "olympus-2",
        number: 2,
        title: "The Chest on the Sea",
        hook: "Mother and child are sealed in a wooden chest and thrown to the waves. The sea has other plans.",
        readMinutes: 3,
        paragraphs: [
          "Acrisius could not kill them outright. The blood of his own daughter on his hands would bring the Furies down on Argos, and even a frightened king fears heaven more than prophecy. So he did what cowards have always done: he let the sea do it.",
          "Carpenters built a chest of cedar, tight as a coffin and just large enough for two. Danaë was put inside with her son, a little food, and no water, and the chest was nailed shut in the dark and carried down to the shore before the city woke. She heard the splash. Then there was only the rocking, and the creak of wood, and her own heart.",
          "She sang to the baby so he would not hear her fear. Zeus, she prayed, if the gold was truly you, then the sea is yours too. Change my darkness into something I can bear. And the waves, which had drowned ten thousand sailors, carried the chest like a cradle.",
          "It washed ashore on the island of Seriphos, where a fisherman named Dictys hauled it from his nets and pried it open expecting cargo. He found instead a woman blinking at the light and a child who had slept through the whole of death. Dictys was a poor man and a kind one, which on Seriphos made him rarer than gold. He took them home.",
          "Years went by like good weather. The boy Perseus grew tall in the fisherman's house, strong from hauling nets, fearless in the way of boys who have already survived the sea. Danaë might have been happy, if happiness had not been noticed. Dictys had a brother — Polydectes, king of the island — and the king had seen Danaë at the harbor, and wanted her, and she had refused him, year after year.",
          "A king refused is a king plotting. Polydectes announced a wedding that was not a wedding, and demanded a gift from every man on Seriphos — a horse, the traditional tribute. Perseus, who owned nothing but a fisherman's boat, stood up in the hall, young and proud and stung by laughter, and boasted that he would bring the king a finer gift than any horse.",
        ],
        cliffhanger:
          "\"Bring me,\" said Polydectes, smiling for the first time, \"the head of the Gorgon Medusa.\"",
      },
      {
        id: "olympus-3",
        number: 3,
        title: "The Gorgon's Head",
        hook: "One look at Medusa turns a man to stone. Perseus goes to her cave with a mirror, a sickle — and two gods at his back.",
        readMinutes: 4,
        paragraphs: [
          "Everyone in the hall understood the sentence. Medusa was the mortal Gorgon, her hair a nest of living snakes, and any creature that met her eyes became a statue in her garden of the dead. Kings sent heroes to her the way other men fed scraps to dogs. Perseus walked out of the hall with his head high, and when he was alone on the dark road, he stopped and was sick with fear.",
          "That is where the gods found him. Hermes, the traveler, appeared first, and with him Athena, grey-eyed and calm, who had her own old grudge against Medusa. They did not offer comfort. They offered tools, and instructions, and the one rule that mattered: never look at her directly. Look at her reflection, or do not look at all.",
          "First he had to find the way, and only the Graeae knew it — three ancient sisters who shared a single eye and a single tooth between them. Perseus waited in the shadows of their cave until the eye passed from hand to hand, mid-air, blind — and snatched it. The sisters shrieked and bargained, and the price of their eye was the road: to the nymphs, who would arm him for the kill.",
          "From the nymphs he received winged sandals, a cap of darkness that made the wearer invisible, and a bag woven to hold what nothing else could safely hold. From Hermes, a sickle of adamant, curved like a crescent moon. From Athena, her own shield, polished bright as a mirror. He flew west over the edge of the world, and the statues began below him long before the cave — kings, heroes, lovers, whole armies mid-stride, all stone, all facing the same way.",
          "He found her asleep, and even asleep she was terrible. In the mirror of the shield she seemed almost small: a woman's face, weary and young, the snakes of her hair settling and rising with her breath. Perseus thought, absurdly, that she had not chosen any of this. Then a snake lifted its head, and he stopped thinking. He walked backward, eyes on the shining shield, and swung the sickle where Athena guided his hand.",
          "The head came away in one stroke, and from the wound sprang a winged white horse, Pegasus, born full-grown and screaming at the sky. Perseus swept the head into the bag without looking at it — even severed, even dead, those eyes could still kill — and ran for the open air as the Gorgon's sisters woke screaming behind him.",
        ],
        cliffhanger:
          "He was flying home a hero when, far below, on a rock at the edge of the sea, he saw a girl chained by her wrists — and something enormous moving toward her through the water.",
      },
      {
        id: "olympus-4",
        number: 4,
        title: "The Discus Comes Home",
        hook: "A monster, a wedding, a hall full of stone statues — and then a prophecy that has waited twenty years.",
        readMinutes: 4,
        paragraphs: [
          "Her name was Andromeda, and her mother's boasting had chained her there: Queen Cassiopeia had bragged her daughter fairer than the sea-nymphs, and the sea had sent a monster to collect the debt. Perseus struck the oldest bargain in the world with her father — her hand for her life — and turned to face the thing rising out of the waves.",
          "The fight was short and hideous and mostly above the water. The cap of darkness hid him; the sickle did the rest. When the monster rolled dead in the surf, Perseus washed the Gorgon's blood from his hands before he touched the chains, because some things should not be carried into a marriage.",
          "But there was still Seriphos. He came home to find his mother hiding in a temple — Polydectes, certain Perseus was dead, had turned from suitor to tyrant, and Danaë had fled to the altar rather than submit. The king was feasting in his hall when the door opened and the fisherman's boy walked in, travel-stained, holding a covered bag, asking politely to present his gift.",
          "\"You asked for the head of the Gorgon,\" Perseus said. \"Here it is.\" He looked away. Everyone else in the hall — the king, the courtiers, the soldiers with their hands on their swords — did not. The hall of Polydectes is a quarry of statues to this day, all of them mid-laugh.",
          "Perseus made Dictys king, gave the sandals and the sickle back to Hermes and the head to Athena, and set sail with Andromeda and his mother for Argos. He meant no harm to Acrisius. He wanted, if anything, to meet the old man — to stand in front of the grandfather who had feared him and show him a grandson, not a murderer.",
          "But Acrisius, hearing that Perseus was coming, fled to Larissa, and fate, which does not chase, simply waited. There were games at Larissa, and Perseus entered the discus throw for the honor of it. The crowd pressed close. The discus left his hand true — and then a wind came off the hills, a small wind, a nothing of a wind, and turned it.",
        ],
        cliffhanger:
          "It struck an old man in the crowd, a stranger, a nobody — and Perseus knelt in the dust beside his grandfather, and understood that the oracle had never once needed his permission.",
      },
    ],
  },
  {
    id: "kingdoms-and-prophets",
    title: "Kingdoms & Prophets",
    genre: "Bible Story",
    tagline:
      "A shepherd boy is anointed in secret while another king still wears the crown. The story of David — the sling, the cave, and the throne that cost him everything.",
    sourceNote:
      "An original retelling of the story of David from the books of Samuel in the Bible.",
    cover: coverKingdoms,
    coverAlt:
      "Painted illustration of a lone shepherd with a staff on a desert dune overlooking an ancient walled city at dawn",
    video: videoKingdoms,
    episodes: [
      {
        id: "kingdoms-1",
        number: 1,
        title: "The Horn of Oil",
        hook: "The prophet Samuel comes to a nobody's farm with a horn of oil — and passes over seven sons before asking for the eighth.",
        readMinutes: 3,
        paragraphs: [
          "Israel had a king, and heaven had already left him. Saul still wore the crown, still sat the throne, still commanded the armies — but the prophet Samuel, who had anointed him, now carried a word he could barely say aloud: the kingdom would be torn from Saul and given to another. To a better man. Samuel wept for Saul, and then he filled his horn with oil and went to Bethlehem, afraid the whole way.",
          "He came to the house of Jesse, a farmer with eight sons, and asked to see them. Jesse, flattered and bewildered, lined up the boys like spears at an inspection. Eliab came first — tall, broad, a soldier's build, a king's face if ever Samuel had seen one. Surely, the prophet thought, this is the one.",
          "Do not look at his height, said the voice he had obeyed all his life. I have refused him. God does not see as men see. Men look at the face. I look at the heart.",
          "So the sons passed, one by one. Abinadab — no. Shammah — no. Four more, each strong, each refused, until seven young men stood in the yard and the horn of oil hung heavy and unused in Samuel's hand, and the old prophet looked at Jesse and asked the question that changed the history of a nation: Are these all your children?",
          "There is still the youngest, Jesse said, almost apologizing. But he is out with the sheep. Nobody fetched the youngest for important visitors. The youngest was the one you sent where the wolves were. Samuel said what prophets say when heaven is done waiting: We will not sit down until he comes.",
          "The boy who came in from the fields was sunburnt and slight, with his sling still in his belt and sheep-smell on his clothes, and he had no idea why the most feared man in Israel was looking at him like that.",
        ],
        cliffhanger:
          "Samuel rose, and poured the oil over the shepherd boy's head, in front of all seven brothers — while Saul, anointed and abandoned, still sat on the throne of Israel.",
      },
      {
        id: "kingdoms-2",
        number: 2,
        title: "Five Smooth Stones",
        hook: "For forty days a giant has cursed Israel's army. The new errand boy from Bethlehem asks why nobody has fought him.",
        readMinutes: 3,
        paragraphs: [
          "David first came to the war as a delivery boy — bread and cheese from his father for his three oldest brothers in Saul's army, and news to carry home. What he found in the valley of Elah was an army that had been listening to the same voice for forty mornings and forty evenings, and had learned to be afraid on schedule.",
          "The voice belonged to Goliath of Gath: nine feet of bronze and boasting, armored like a siege engine, with a spear like a weaver's beam. His terms were simple and poisonous. Send out one man. If he kills me, we serve you. If I kill him, you serve us. It was not a challenge. It was a trap with a countdown, and every man in Israel's line knew the arithmetic.",
          "David heard something else in it. He heard a Philistine cursing the armies of the living God — and he asked, out loud, in front of the soldiers, the most dangerous question in any camp: What will be done for the man who kills this Philistine and takes away the disgrace from Israel?",
          "His brother Eliab turned on him with a brother's precision — I know your pride, little shepherd, you came to watch the battle. But the words had already traveled, the way words do in armies, and they reached the king. Saul sent for the boy, looked at him, and said the obvious: You are not able to go against this Philistine. You are only a boy, and he has been a warrior from his youth.",
          "Then David told the king about the lion, and about the bear, and about what a shepherd does in the dark when something takes a lamb — he goes after it, and he strikes it, and he delivers the lamb out of its mouth, and when it rises against him he catches it by its beard. The Lord who delivered me from the paw of the lion, David said, will deliver me from the hand of this Philistine. Saul offered his armor. It didn't fit. David took it off, walked down to the brook, and chose five smooth stones.",
          "Goliath saw him coming and was insulted — Am I a dog, that you come at me with sticks? He cursed David by his gods and promised his flesh to the birds. And David, running — not walking, running — toward the battle line, answered him.",
        ],
        cliffhanger:
          "\"You come to me with a sword and a spear. I come to you in the name of the Lord of hosts — and this day, all the earth will know there is a God in Israel.\" The first stone was already in the sling.",
      },
      {
        id: "kingdoms-3",
        number: 3,
        title: "The Cave at En Gedi",
        hook: "The king who wants David dead walks alone into a cave to relieve himself. David is hiding in the back of it, with a knife.",
        readMinutes: 4,
        paragraphs: [
          "Victory made David famous, and fame made him hunted. The women sang it in the streets — Saul has slain his thousands, and David his ten thousands — and Saul counted the difference like a debt. Twice he hurled a spear at David as the boy played the harp to soothe him. Then came the manhunt: three thousand chosen men, combing the wilderness of Judah for one shepherd with a sling.",
          "David was no longer a boy, and no longer alone. The cave of Adullam filled with everyone Israel had broken — men in debt, men in trouble, men with nothing left to lose — and the shepherd became their captain. He hid his parents with a foreign king. He took a wife. He won battles against the Philistines even while his own king hunted him, and still Saul came, and came, and came.",
          "At En Gedi, where the springs fall green out of the rock above the Dead Sea, David and his men were hidden in the far back of a great cave when the shadow fell across the entrance. It was Saul. Alone. The king had come into the cave to relieve himself — the one moment in a king's life when he has no guard, no armor, and no weapon in his hand.",
          "David's men whispered what anyone would whisper: This is the day the Lord spoke of. I will give your enemy into your hand. Do to him as seems good to you. It was not even murder, by the logic of war. It was deliverance, gift-wrapped, delivered to the back of a cave.",
          "David crept forward through the dark with his heart slamming so hard he was sure the king would hear it. The knife came out. Saul never turned. And the shepherd who had killed a lion with his hands did the hardest thing in the whole of his story: he cut off only the corner of the king's robe, and crept back into the dark, shaking — and even that, the text says, struck his conscience. He had lifted his hand, almost, against the Lord's anointed.",
          "He let Saul leave the cave. He let him get down the path, safe among his spears. And then David walked out into the sunlight, into range of three thousand bows, and shouted after the king.",
        ],
        cliffhanger:
          "\"My lord the king!\" And David bowed to the ground, holding up a small square of purple cloth — the corner of a robe, cut close enough to a king's body to prove how close the knife had been.",
      },
      {
        id: "kingdoms-4",
        number: 4,
        title: "You Are the Man",
        hook: "David finally has the throne, the city, the crown. Then the prophet Nathan asks if he can tell the king a story.",
        readMinutes: 4,
        paragraphs: [
          "Saul died on Mount Gilboa, falling on his own sword as the Philistines closed in, and David — who had twice spared him — tore his clothes and wept and wrote a song for the man who had hunted him. How the mighty are fallen. Then the elders came to Hebron, and the shepherd of Bethlehem was crowned king of all Israel, and he took Jerusalem, and the ark came up the hill with dancing, and for one shining moment the story seemed finished.",
          "Stories like David's are never finished. They only change their weapons. The lion and the giant and the spear had all failed to kill him; what nearly did it was a spring evening, a rooftop, and a king who stayed home from the war. Her name was Bathsheba. Her husband, Uriah, was one of David's own loyal soldiers — and David arranged, with a sealed letter carried by Uriah's own hand, for that soldier to die in the worst of the fighting. Then he took the widow into his house, and the matter, as far as the palace was concerned, was closed.",
          "But the thing David had done displeased the Lord, and heaven's answer to a king who could not be reached by armies was to send him one old man with a story.",
          "Nathan the prophet came into the throne room without accusation, without evidence, without even raising his voice. He asked, in effect, for a ruling. Two men lived in one city, he said. One was rich — flocks beyond counting. The other had nothing but one little ewe lamb, which he had bought and raised, which grew up with his children, ate from his plate, drank from his cup, and lay in his arms. It was like a daughter to him.",
          "A traveler came to the rich man, Nathan said, and the rich man could not bring himself to take from his own thousands to feed his guest. So he took the poor man's lamb, and slaughtered it, and served it for dinner.",
          "David came off his throne in a fury. The shepherd in him, the boy from the fields, knew exactly what that lamb was worth. As the Lord lives, he swore, the man who has done this deserves to die — he shall restore the lamb fourfold, because he did this thing and had no pity.",
        ],
        cliffhanger:
          "Nathan looked at the king of Israel, and said two words that no army had ever managed: \"You are the man.\"",
      },
    ],
  },
  {
    id: "the-hollow-street-files",
    title: "The Hollow Street Files",
    genre: "Mystery",
    tagline:
      "Victorian London. Inspector Mara Vane solves the cases Scotland Yard files under impossible — starting with a dead man, a stopped clock, and a bell that should not exist.",
    sourceNote: "An original mystery serial written for this collection.",
    cover: coverHollowStreet,
    coverAlt:
      "Painted illustration of a detective in a long coat standing under a gas lamp on a fog-drenched Victorian street",
    video: videoHollowStreet,
    episodes: [
      {
        id: "hollow-1",
        number: 1,
        title: "The Clockmaker's Last Hour",
        hook: "Elias Thorne is found dead in his locked shop. Every clock he owned stopped at the same minute — except one.",
        readMinutes: 4,
        paragraphs: [
          "The fog came into Hollow Street the way it always did in November — as if the street were being slowly erased. Inspector Mara Vane arrived at Thorne & Daughter, Clockmakers, at half past seven in the morning, and the first thing she noticed was the silence. A clockmaker's shop should tick like a heart. This one didn't.",
          "Elias Thorne lay behind his workbench with a jeweler's loupe still in his eye and a wound no tool in the shop could explain. The door had been bolted from inside. The windows were latched. And every clock in the shop — forty-one of them, wall clocks, mantel clocks, regulators, carriage clocks — had stopped.",
          "\"Same time on all of them, Inspector,\" said the constable, pleased with himself. \"Quarter to nine. That's your hour of death, I'd say.\"",
          "Vane did not answer. She was counting. Forty-one clocks stopped at 8:45 — and a forty-second, the great regulator by the door, still swinging, still ticking, showing twenty past seven, which was correct. She opened its case. Inside, on a slip of paper in a dead man's hand, were four words: THE BELLS ARE WRONG.",
          "Thorne had kept the tower clock of St. Swithin's, across the square — the clock the whole parish set its life by. Vane stood in the square at noon and listened to it strike. She counted the strokes the way other people count money.",
          "\"Inspector?\" said the constable.",
          "She was still counting. The tower of St. Swithin's had eight bells. Every soul in Hollow Street knew it had eight bells. It was carved on the foundation stone: EIGHT BELLS, in letters a foot high.",
        ],
        cliffhanger:
          "The clock struck twelve — and Vane, counting in the fog, heard nine bells where eight should be. Someone had added a bell to the tower. Someone had been changing what time it was.",
      },
      {
        id: "hollow-2",
        number: 2,
        title: "The Widow's Two Letters",
        hook: "Thorne's daughter stands to inherit everything. His widow received two letters the night he died — one of them in her own handwriting.",
        readMinutes: 4,
        paragraphs: [
          "Mrs. Thorne received the Inspector in black, with dry eyes and excellent tea. Her husband's death, she said, was a judgment. He had become obsessed, these last months, with the tower — climbing it at night, listening, writing figures in a little book he kept on his person. The book, of course, was gone.",
          "\"He said the parish was being robbed,\" the widow said, \"and when I asked of what, he said: of minutes. I married a man who mended time, Inspector. In the end it unmade him.\"",
          "The daughter, Clara, was twenty and had her father's hands — long-fingered, ink-stained, steady. She had run the shop's accounts and knew what the constable did not: Thorne & Daughter was failing. The tower contract was the only thing between the family and the workhouse, and the parish vestry had been threatening, for months, to give it to a cheaper firm.",
          "That evening Vane received two letters. The first was from the vestry clerk, confirming that Elias Thorne had requested — urgently, repeatedly, in writing — an inspection of the belfry, and had been refused. The second letter had no stamp and no signature, and it contained a single line in handwriting Vane had seen before: STOP COUNTING THE BELLS.",
          "She compared it, by lamplight, with the household accounts Clara had given her. The hand was the widow's. Or it was a hand trained to be the widow's. Vane sat a long time with the two papers side by side, the way a doctor sits with two X-rays of the same chest, one of them lying.",
          "The next morning she climbed the tower of St. Swithin's herself, all one hundred and twelve steps, with a lantern and a warrant, past the eight great bells in their frame — and kept climbing, into the dark above them, where the plans said nothing existed.",
        ],
        cliffhanger:
          "Her lantern found it at the top of the dark: a ninth bell, small and bright and new, hung in a frame of fresh-cut timber — and a rope, still warm from a human hand, running down into the black.",
      },
      {
        id: "hollow-3",
        number: 3,
        title: "The Man in the Belfry",
        hook: "The rope leads down. The vestry clerk swears the tower is sealed every night. The night watchman swears he saw Elias Thorne climb it — two days after Thorne died.",
        readMinutes: 4,
        paragraphs: [
          "The ninth bell solved one problem and created a worse one. Ring it together with the hour bell, Vane explained to the constable, and the parish hears the wrong time. Ring it in the small hours — a single soft stroke, masked by fog — and you can mark any moment you like as the moment. Elias Thorne's clocks had not stopped at the time of his death. They had been wound down and set to a lie, by a man who understood that in Hollow Street, the tower's word was law, and the law could be rung like a bell.",
          "But why steal minutes? Vane followed the money the way she followed everything: slowly, and on paper. The parish paid the market tolls by the tower clock. The railway took its goods-yard times from it. And the vestry clerk, Mr. Pounce, had a brother-in-law with a new clock firm, a warehouse by the goods yard — and a ledger of toll receipts that did not match the parish book by a matter, always, of minutes.",
          "Then the night watchman came forward, trembling, with the story that undid her beautiful theory. He had seen Elias Thorne climb the tower on Tuesday night. He would swear it on his mother's soul. The coat, the stoop, the lantern, the key. Tuesday night, Inspector. Clear as day.",
          "Elias Thorne had died on Sunday.",
          "Vane did not call the old man a liar. She asked him instead what the figure had carried. A little book, the watchman said. In his left hand. And there it was — the crack in the performance. Elias Thorne, she knew from his shop, his tools, his loupe, his handwriting slanted hard to the right, had been right-handed in all things. Whoever climbed that tower on Tuesday was a man wearing a dead man's coat, carrying a dead man's book, in his wrong hand.",
          "Which meant the book had not been stolen from a corpse. It had been taken from the shop, before or after the murder, by someone who needed to be Elias Thorne for exactly one night — to be seen climbing, to fix the death in the parish's memory on the wrong day entirely.",
        ],
        cliffhanger:
          "Vane turned to the constable. \"The clocks did not lie about the hour, because the hour was never the question. Fetch me the burial register. Elias Thorne did not die on Sunday night. I intend to find out which night he actually died — and who needed it moved.\"",
      },
      {
        id: "hollow-4",
        number: 4,
        title: "Nine Bells at Midnight",
        hook: "Vane sets a trap with the only bait the killer cannot resist: the tower clock, striking midnight, and every suspect in the square listening.",
        readMinutes: 5,
        paragraphs: [
          "The burial register gave her the seam, and Clara Thorne gave her the thread. Elias had quarreled with Mr. Pounce on the Friday — the real Friday — over the toll receipts, and had told his daughter, in the shop, with the door open: If anything happens to me, count the bells. He had known. He had known for weeks, and like a clockmaker he had left the message inside the mechanism, where only someone who listened would find it.",
          "The murder itself, once the days were put back in their true order, was almost ordinary. Thorne dead on Friday, in his shop, by the hand of a man who knew clocks. The body kept cold in the workshop's back room through the weekend — it was November, and the fog did the rest. On Sunday night the shop was staged: the clocks wound down and set to 8:45, the door bolted by a wire through the transom, and on Tuesday a figure in Thorne's coat climbed the tower to be remembered. The parish buried a man three days dead believing him fresh, and the vestry's inspection — which would have found the ninth bell — was canceled out of respect for the widow.",
          "All of it built by Mr. Pounce, who kept the tolls, and whose brother-in-law's firm stood to take the tower contract from a disgraced and failing shop. The widow's warning letter had been Pounce's too — her hand copied from the parish correspondence he kept in his own office. He had rung the ninth bell for two years, shaving minutes off the market days of Hollow Street, and the minutes had added up to a fortune in tolls and railway fees.",
          "Proving it was another matter. Vane had a theory, a register, and a bell — and no confession. So she used the only instrument the killer himself trusted. She had the tower clock repaired, openly, by Clara, and let it be known the length and breadth of the parish that at midnight on Thursday, the restored clock would strike for the first time — and that Inspector Vane would be in the belfry, alone, to hear it.",
          "He came, of course. He had to. The ninth bell's rope was his fortune and his noose, and no man leaves either hanging in the dark with an inspector climbing toward it. She heard him on the stairs at a quarter to twelve, lantern shuttered, something heavy in his coat. She let him reach the little bright bell. She let him raise the cutters.",
          "\"Mr. Pounce,\" she said, from the dark above the eight great bells, as the constables' lanterns bloomed on the stairs below, \"you are standing in the only honest room in Hollow Street. Mind you don't ring anything.\"",
        ],
        cliffhanger:
          "At midnight the clock of St. Swithin's struck twelve over the fog, eight bells, true as scripture — and below in the square, Clara Thorne stood listening with her father's little book in her hand, open at last, to a page no one had yet read. But that is the next case.",
      },
    ],
  },
  {
    id: "tales-after-midnight",
    title: "Tales After Midnight",
    genre: "Fairy Tales",
    tagline:
      "The old tales, told straight and dark, the way they were before anyone softened them: a miller's daughter, a little man who spins straw into gold, and twelve princesses with ruined shoes.",
    sourceNote:
      "Original retellings of tales from the Brothers Grimm tradition: Rumpelstiltskin and The Twelve Dancing Princesses.",
    cover: coverMidnightTales,
    coverAlt:
      "Painted illustration of a moonlit forest path leading to a crooked storybook cottage with one glowing window",
    video: videoMidnightTales,
    episodes: [
      {
        id: "midnight-1",
        number: 1,
        title: "Straw Into Gold",
        hook: "A miller brags his daughter can spin straw into gold. The king locks her in a room of straw and gives her until morning to prove it — or die.",
        readMinutes: 3,
        paragraphs: [
          "There was once a miller who was poor, and proud, and foolish in the way that ruins other people. Standing before the king, desperate to seem important, he said the words that no father should ever say: I have a daughter who can spin straw into gold.",
          "The king, who loved gold the way drought loves a well, did not ask whether it was true. Kings seldom do. He had the girl brought to the palace that same evening and locked her in a chamber piled to the ceiling with straw, with a spinning wheel, and a single instruction: by morning, all of it gold — or you die.",
          "The miller's daughter sat among the straw and wept, because she could no more spin straw into gold than she could spin it into bread. The wheel turned. The straw stayed straw. The night deepened toward the part where the palace is silent and the guards change, and the door — the locked, bolted, guarded door — opened by itself.",
          "In came a little man. Not a monster, not a devil with horns — just a little man, queer and quick-eyed, no taller than a child, who looked at the straw, and at her tears, and asked the most practical question in the world: What will you give me if I spin it for you?",
          "\"My necklace,\" she said. He shrugged, took it, sat down at the wheel, and the night filled with a sound like wind through a keyhole. Whirr, whirr, whirr — three pulls and the spool was full of gold that sang when it struck the floor. By dawn the chamber glittered wall to wall, and the little man was gone, and the king, wading in gold up to his ankles, did what kings do.",
          "He locked her in a bigger room.",
          "The second night the little man took her ring. The third night, in a room so vast with straw that the torches could not find the far wall, the girl sat with empty hands and nothing left in the world to give, and the door opened on its hinge of shadow, and the little man smiled the smile of a creditor who has read the whole contract.",
        ],
        cliffhanger:
          "\"Then promise me,\" he said, \"if you become queen — the first child you bear.\" And the miller's daughter, who was not a queen and never expected to be one, and who needed to live until morning, promised.",
      },
      {
        id: "midnight-2",
        number: 2,
        title: "The Name in the Dark",
        hook: "The queen has her child, and the little man has come to collect. She has three days to guess his name — a name no one on earth has ever heard.",
        readMinutes: 3,
        paragraphs: [
          "The king married her, of course. Gold is gold, and she was beautiful besides, and in due time the queen bore a child — a son, red and furious and perfect — and in the joy of it she forgot the locked rooms, the straw, and the price, the way the living forget anything that happened before happiness.",
          "The little man did not forget. He came on a day when the nursery was full of sunlight, stood by the cradle, and held out his hand: Now give me what you promised.",
          "The queen did what the powerful do. She offered wealth — gold, lands, jewels, anything in the kingdom that could be weighed. The little man shook his head with something almost like pity. Something that lives is dearer to me than all the treasures of the world. And she wept so bitterly — a queen, on her knees, before a creature half her height — that even he relented, a little, in the manner of his kind: a bargain with edges.",
          "Three days. Guess my name, and you may keep the child. Fail, and he is mine.",
          "She did not sleep. She sent riders to the ends of the kingdom with orders to collect every name ever given — shepherds' names, saints' names, names from gravestones and tax rolls and the old tongues. The first day she offered him the roll of the ordinary: Caspar, Melchior, Balthazar, and a hundred more. To each he said, pleasantly, That is not my name. The second day she tried the strange and the ugly: Bandy-Legs, Crook-Ribs, Sheepshanks. That is not my name.",
          "On the third day, a rider came back from the far edge of the forest, from a place where the trees grow so thick the paths give up. He had seen a fire in the dark, he said, and a little house, and around the fire a little man dancing — dancing, and singing to himself, because he believed no living soul could hear.",
        ],
        cliffhanger:
          "\"Today I bake, tomorrow I brew — the next, I'll fetch the queen's child too. And oh, how good it is that nobody knows—\" The rider leaned closer through the trees, and the little man sang his name.",
      },
      {
        id: "midnight-3",
        number: 3,
        title: "The Shoes Worn to Holes",
        hook: "Twelve princesses sleep behind a locked door. Every morning their dancing shoes are worn to shreds. The king offers a kingdom — and a headsman's axe — to whoever can find out where they go.",
        readMinutes: 3,
        paragraphs: [
          "There was a king who had twelve daughters, each more beautiful than the last, and they slept in one great chamber with twelve beds in a row, and every night the king himself locked the door. And every morning, without fail, the princesses' dancing shoes were found worn through to holes, as if the girls had danced the whole night long — though the door was locked, the windows barred, and no one had heard a note of music.",
          "The king proclaimed throughout the land: whoever discovers where the princesses dance shall choose one of them for his wife and be king after me. But whoever tries and fails, after three days and three nights, shall die.",
          "They came — princes first, then soldiers of fortune, then clever men with mirrors and listening tubes. Each was given the chamber adjoining the princesses', each was treated royally, and each, on the third morning, was led out to die with the same bewildered story: I watched. I swear I watched. And then — nothing. Sleep like a stone dropped in a well. The eldest princess, who served the evening wine with her own hands, was very beautiful, and very kind, and asked every one of them if he would like a cup before bed.",
          "Then an old soldier came down the road — discharged, lame, with his wars behind him and nothing ahead of him but begging. In the forest an old woman stopped him, the way old women do in stories that are about to turn. She had heard where he was bound, and she gave him the whole of her wisdom in two sentences.",
          "Do not drink the wine the eldest princess brings you. And take this cloak: it will make you invisible, and then you may follow where the twelve go.",
          "That night the old soldier lay in the adjoining chamber with the cup at his lips and murder in the wine, and he let it run instead into the sponge he had tied beneath his chin, and lay down, and after a while began to snore like a sawmill. He was, in his time, a very good actor. The door of the princesses' chamber opened, and twelve pairs of feet went past his bed in silk shoes, laughing softly at the snoring fool.",
        ],
        cliffhanger:
          "The eldest princess clapped her hands — and the floor of the chamber opened. A stair went down into the earth, lit by nothing, and the twelve went down it one by one, into the dark beneath the palace, and the invisible soldier followed.",
      },
      {
        id: "midnight-4",
        number: 4,
        title: "The Garden Under the World",
        hook: "Beneath the palace: a grove of silver trees, a black lake, twelve boats, twelve princes. The soldier has two nights left to bring back proof — or die.",
        readMinutes: 4,
        paragraphs: [
          "The stair went down longer than the palace was tall, and came out in a place no map of the kingdom admitted to. First there was a grove where every tree bore leaves of silver, and the leaves chimed faintly when the princesses passed, as if the whole wood were holding its breath in music. The soldier, following invisible, snapped off a branch for proof — crack — and the youngest princess stopped dead.",
          "\"Did you hear that?\" she whispered. Her eldest sister laughed. \"It is only the princes, firing their welcome. Hurry.\" But the youngest looked back into the dark a moment longer than the others, and the soldier, who had faced cavalry without blinking, stood very still until she turned away.",
          "Beyond the silver grove lay a grove of gold, and beyond the gold, a grove of diamond, each more silent and more shining than the last. And beyond the trees: a great black lake, smooth as a held mirror, where twelve boats waited, and in each boat a prince — patient, splendid, and somehow sad, the way figures in a dream are sad. All night the soldier watched from the shore of the underworld as the twelve princesses danced with the twelve princes in a castle whose windows burned with light that had no source, and the music came from no instruments he could see.",
          "He followed them home before dawn, slept like an honest fool, and said nothing. He had two nights left, and one branch of silver is easily explained away — a theft, a trick, a lie. On the second night he took a branch of gold. On the third night, from the far shore of the black lake, he filled a goblet with the wine of that castle, a wine no living vintner had ever pressed, and carried it up the long stair with both hands, like a sacrament.",
          "On the third morning the king sent for him, with the headsman already waiting in the courtyard — for the three days were spent, and the law was the law. The old soldier knelt, and laid before the throne a branch of silver, a branch of gold, and a goblet of dark wine, and told the whole of it: the wine in the cup, the stair in the floor, the groves, the lake, the princes who wait below the world for partners who must always leave before dawn.",
          "The princesses, summoned, looked at the branches and the goblet for a long moment — and the eldest, who was the proudest, confessed for them all, because there are proofs that cannot be argued with, and twelve pairs of ruined shoes had been arguing it for years.",
        ],
        cliffhanger:
          "The soldier chose the eldest — \"I am no longer young,\" he said, \"so give me the one who kept the secret longest\" — and was king after the old king died. And the twelve princes below the lake wait still, in their boats, on the black water, for dancers who never come. Some say the stair is still there, under the palace floor. Some say that on certain nights, if you press your ear to the boards, you can hear the silver leaves. The End.",
      },
    ],
  },
];

export function findSeries(seriesId: string): Series | undefined {
  return SERIES.find((s) => s.id === seriesId);
}

export function findEpisode(
  episodeId: string,
): { series: Series; episode: Episode } | undefined {
  for (const series of SERIES) {
    const episode = series.episodes.find((e) => e.id === episodeId);
    if (episode) return { series, episode };
  }
  return undefined;
}

/** Total read time across a series, in minutes. */
export function seriesMinutes(series: Series): number {
  return series.episodes.reduce((sum, e) => sum + e.readMinutes, 0);
}

/* ------------------------- Added episodes & Pro -------------------------- */

/** An episode stored server-side by the addEpisode action. */
export interface AddedEpisode {
  id: string;
  seriesId: string;
  number: number;
  title: string;
  hook: string;
  readMinutes: number;
  paragraphs: string[];
  cliffhanger: string;
  createdAt: string;
}

/**
 * The full catalog: the launch series with any server-added episodes
 * merged into their series, in episode-number order. Added episodes have
 * no recorded narration — the reader shows them as read-only.
 */
export function allSeries(added: AddedEpisode[] | undefined): Series[] {
  if (!added || added.length === 0) return SERIES;
  return SERIES.map((series) => {
    const extra = added
      .filter((e) => e.seriesId === series.id)
      .map(
        (e): Episode => ({
          id: e.id,
          number: e.number,
          title: e.title,
          hook: e.hook,
          readMinutes: e.readMinutes,
          paragraphs: e.paragraphs,
          cliffhanger: e.cliffhanger,
        }),
      );
    if (extra.length === 0) return series;
    return {
      ...series,
      episodes: [...series.episodes, ...extra].sort(
        (a, b) => a.number - b.number,
      ),
    };
  });
}

export function findSeriesIn(
  catalog: Series[],
  seriesId: string,
): Series | undefined {
  return catalog.find((s) => s.id === seriesId);
}

export function findEpisodeIn(
  catalog: Series[],
  episodeId: string,
): { series: Series; episode: Episode } | undefined {
  for (const series of catalog) {
    const episode = series.episodes.find((e) => e.id === episodeId);
    if (episode) return { series, episode };
  }
  return undefined;
}

/**
 * Pro gate: the first episode of every series is free. Every later
 * episode — launch or newly added — needs Pro.
 */
export function episodeLocked(episode: Episode, proAccess: boolean): boolean {
  return episode.number > 1 && !proAccess;
}
