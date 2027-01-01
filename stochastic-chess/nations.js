// Armies for Mutiny (stochastic chess). Each is one historical army in one period, not a modern nationality.
//
// mult:   how much more (or less) likely each piece is to disobey than normal (1 = normal).
//         Pieces with no evidence either way stay at 1 or close to it.
// orders: extra multipliers for certain orders. on: "attack" (a capture), "retreat" (moving back towards
//         your own side), "open" (an unprotected square) or "danger" (a threatened one). p: which pieces.
// why:    the history behind each number that stands out, shown in the app.
window.NATIONS = [
  {
    id: "japan", name: "Japan", era: "Sengoku samurai, 1467–1615", adj: "Japanese", icon: "⛩️",
    line: "Brave and loyal, except the monks.",
    mult: { P: 0.5, N: 0.4, B: 1.8, R: 0.8, Q: 1.3, K: 0.5 },
    orders: [{ on: "danger", p: "PNRK", x: 0.8 }],
    why: [
      ["PN", "Samurai were raised on the ideal of dying for their lord, so they rarely refuse, even when threatened."],
      ["B", "Buddhist leagues, the Ikkō-ikki, overthrew the governor of Kaga in 1488 and fought Oda Nobunaga for ten years. These bishops have their own agenda."],
      ["Q", "The greatest lords were the risk. Kobayakawa Hideaki's switch of sides helped decide Sekigahara in 1600."]
    ],
    src: [["Ikkō-ikki", "https://en.wikipedia.org/wiki/Ikk%C5%8D-ikki"], ["Kobayakawa Hideaki", "https://en.wikipedia.org/wiki/Kobayakawa_Hideaki"]]
  },
  {
    id: "spain", name: "Spain", era: "Philip II's tercios, 1556–1598", adj: "Spanish", icon: "⛪",
    line: "Bishops who never waver. Infantry who want paying.",
    mult: { P: 1.7, N: 0.9, B: 0.15, R: 1, Q: 0.9, K: 0.7 },
    orders: [{ on: "danger", p: "P", x: 0.45 }],
    why: [
      ["B", "The king chose the bishops himself, and the Crown ran the Inquisition. The Church did what it was told."],
      ["P", "The Army of Flanders mutinied at least 45 times between 1572 and 1607, mostly over missing pay. That was a strike, not cowardice, so they're steadier in real danger."]
    ],
    src: [["Patronato real", "https://en.wikipedia.org/wiki/Patronato_real"], ["Army of Flanders", "https://en.wikipedia.org/wiki/Army_of_Flanders"]]
  },
  {
    id: "mongol", name: "Mongols", era: "Genghis Khan and his heirs, 1206–1260", adj: "Mongol", icon: "🏹",
    line: "The best cavalry on the board, and happy to retreat.",
    mult: { P: 0.5, N: 0.25, B: 1, R: 1.4, Q: 0.7, K: 0.6 },
    orders: [{ on: "retreat", p: "PNBRQ", x: 0.3 }],
    why: [
      ["PN", "Men fought in tens. The friar Carpini wrote that if a few of the ten fled, all ten were put to death."],
      ["↓", "Falling back was a weapon. At the Kalka River in 1223 they pretended to run for days, then turned on their pursuers."],
      ["R", "Castles weren't their thing. A steppe army leaned on foreign engineers and conscripts for sieges."]
    ],
    src: [["Mongol military", "https://en.wikipedia.org/wiki/Military_of_the_Mongol_Empire"], ["Battle of the Kalka River", "https://en.wikipedia.org/wiki/Battle_of_the_Kalka_River"]]
  },
  {
    id: "rome", name: "Rome", era: "Imperial legions, 27 BC – AD 193", adj: "Roman", icon: "🏛️",
    line: "Iron infantry. Watch the queen.",
    mult: { P: 0.35, N: 1.1, B: 0.6, R: 0.7, Q: 2.2, K: 0.8 },
    orders: [],
    why: [
      ["P", "A unit that ran could face decimation: one man in ten killed by his own comrades. It was rare, but everyone knew about it."],
      ["Q", "The Praetorian Guard stood closest to the emperor. They killed Caligula and Pertinax, then auctioned off the throne in 193."],
      ["B", "Priesthoods were state offices, and the emperor himself was the chief priest."]
    ],
    src: [["Decimation", "https://en.wikipedia.org/wiki/Decimation_(punishment)"], ["Praetorian Guard", "https://www.worldhistory.org/Praetorian_Guard/"]]
  },
  {
    id: "france", name: "France", era: "Crécy to Agincourt, 1346–1415", adj: "French", icon: "🏰",
    line: "Knights who can't resist a charge.",
    mult: { P: 1.3, N: 1.1, B: 1, R: 1, Q: 1, K: 0.8 },
    orders: [{ on: "attack", p: "N", x: 0.15 }, { on: "retreat", p: "N", x: 3 }],
    why: [
      ["N", "At Agincourt the nobles jostled for places in the front line. Tell them to capture and they're gone. Tell them to fall back and they'll take it as an insult."],
      ["P", "The knights despised their own crossbowmen, and at Crécy treated them as cowards for pulling back. It didn't do much for morale."]
    ],
    src: [["Battle of Agincourt", "https://en.wikipedia.org/wiki/Battle_of_Agincourt"], ["Battle of Crécy", "https://en.wikipedia.org/wiki/Battle_of_Cr%C3%A9cy"]]
  },
  {
    id: "prussia", name: "Prussia", era: "Frederick the Great, 1740–1786", adj: "Prussian", icon: "🥁",
    line: "Perfect in formation. Don't leave them alone.",
    mult: { P: 0.3, N: 1.4, B: 1, R: 0.6, Q: 0.8, K: 0.6 },
    orders: [{ on: "open", p: "P", x: 4 }],
    why: [
      ["P", "Frederick is said to have wanted soldiers to fear their officers more than the enemy. But he opened his book on war with fourteen ways to stop desertion, so a pawn left on its own may slip away."],
      ["N", "By a famous story, the cavalry general Seydlitz put off the king's order to charge at Zorndorf in 1758 until he judged the moment right."]
    ],
    src: [["Seydlitz", "https://en.wikipedia.org/wiki/Friedrich_Wilhelm_von_Seydlitz"], ["Why Frederick won", "https://warhistory.org/article/the-seven-years-war-why-frederick-won-ii"]]
  },
  {
    id: "poland", name: "Poland–Lithuania", era: "The Commonwealth, 1569–1668", adj: "Polish-Lithuanian", icon: "🪽",
    line: "Nobles with a legal right to say no.",
    mult: { P: 1.1, N: 1.8, B: 1, R: 1.2, Q: 1.7, K: 1 },
    orders: [{ on: "attack", p: "N", x: 0.12 }],
    why: [
      ["NQ", "The law let nobles refuse obedience to a king who broke his word, and in 1606 and 1665 they took up arms over it."],
      ["N", "Give the winged hussars something to charge, though, and they fly. At Kircholm in 1605 they broke a Swedish army about three times their size."]
    ],
    src: [["Rokosz", "https://en.wikipedia.org/wiki/Rokosz"], ["Battle of Kircholm", "https://en.wikipedia.org/wiki/Battle_of_Kircholm"]]
  },
  {
    id: "ottoman", name: "Ottomans", era: "Age of the Janissaries, 1600–1650", adj: "Ottoman", icon: "🌙",
    line: "Elite guards who fire their own sultans.",
    mult: { P: 0.9, N: 0.8, B: 1.4, R: 2, Q: 0.9, K: 1 },
    orders: [{ on: "attack", p: "R", x: 0.3 }],
    why: [
      ["R", "The rooks are the Janissaries: superb in an assault, dangerous when idle. They overthrew Osman II in 1622, partly because he planned to replace them."],
      ["B", "Religious scholars joined the Janissaries in deposing Sultan Ibrahim in 1648. A ruler needed their blessing, and could lose it."]
    ],
    src: [["Osman II", "https://en.wikipedia.org/wiki/Osman_II"], ["Ibrahim", "https://en.wikipedia.org/wiki/Ibrahim_of_the_Ottoman_Empire"]]
  },
  {
    id: "zulu", name: "Zulu Kingdom", era: "Shaka to Cetshwayo, 1816–1879", adj: "Zulu", icon: "🛡️",
    line: "Fearless going forward. Hard to call back.",
    mult: { P: 0.6, N: 0.8, B: 1, R: 1, Q: 1, K: 0.6 },
    orders: [{ on: "danger", p: "PNBRQ", x: 0.4 }, { on: "attack", p: "PN", x: 0.5 }, { on: "retreat", p: "PNBRQ", x: 2.5 }],
    why: [
      ["PN", "Shaka's regiments were drilled hard, and warriors reported for cowardice were threatened with death. Danger barely moves them."],
      ["↓", "In 1879 Prince Dabulamanzi ignored King Cetshwayo's order to stay out of Natal and attacked Rorke's Drift, because his men had missed the main battle. They don't like being held back."]
    ],
    src: [["Dabulamanzi kaMpande", "https://en.wikipedia.org/wiki/Dabulamanzi_kaMpande"], ["Shaka", "https://en.wikipedia.org/wiki/Shaka"]]
  },
  {
    id: "bengal", name: "Bengal", era: "Siraj ud-Daulah at Plassey, 1757", adj: "Bengali", icon: "🐘",
    line: "Loyal knights, a treacherous queen. Hard mode.",
    mult: { P: 1.1, N: 0.35, B: 1, R: 1.8, Q: 2.4, K: 1 },
    orders: [{ on: "danger", p: "N", x: 0.7 }],
    why: [
      ["Q", "The queen is Mir Jafar, the army's commander. The British had promised him the throne, so he stood and watched the battle."],
      ["R", "The rooks are Rai Durlabh and Yar Latif, who stood still with him. Together they held back about two thirds of the army."],
      ["N", "The knights are Mir Madan and Mohanlal, who charged anyway. Mir Madan died doing it."]
    ],
    src: [["Battle of Plassey", "https://en.wikipedia.org/wiki/Battle_of_Plassey"], ["Mir Jafar", "https://en.wikipedia.org/wiki/Mir_Jafar"]]
  },
  {
    id: "ming", name: "Ming China", era: "Qi Jiguang to the fall, 1550–1644", adj: "Ming", icon: "🐉",
    line: "Drilled squads behind a wall that might open.",
    mult: { P: 0.45, N: 0.9, B: 1, R: 2, Q: 1, K: 0.8 },
    orders: [],
    why: [
      ["P", "General Qi Jiguang punished whole squads together: if the leader died in battle, his men could be executed. Everyone stuck close to orders."],
      ["R", "The rooks are the Great Wall. In 1644 Wu Sangui, the general guarding Shanhai Pass, let the Manchu army through."]
    ],
    src: [["Jixiao Xinshu", "https://en.wikipedia.org/wiki/Jixiao_Xinshu"], ["Battle of Shanhai Pass", "https://en.wikipedia.org/wiki/Battle_of_Shanhai_Pass"]]
  }
];
