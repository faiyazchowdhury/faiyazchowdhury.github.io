// App registry — the launcher renders one tile per entry, in this order.
//
// To add an app:
//   1. Put it in its own folder at the repo root:  /<slug>/index.html
//   2. Add an entry below.
//
// Fields:
//   slug   (required) folder name; the tile links to <slug>/
//   name   (required) label under the tile (keep it short, ~10 chars)
//   blurb  (optional) one line shown in the detail list
//   icon   (optional) relative path to a square image (png/svg). If omitted, a glyph tile is drawn.
//   glyph  (optional) 1–2 characters or an emoji for the glyph tile (default: first letter of name)
//   hue    (optional) 0–360, tints the glyph tile (default: derived from slug)
//   href   (optional) override the link entirely (e.g. an external URL)
//   ios, android (optional) used instead of href on that kind of phone (e.g. its app store page)
//   section (optional) heading the tile is grouped under; sections appear in the order first used

window.APPS = [
  {
    slug: "rollplay",
    name: "RollPlay",
    blurb: "Roll a weighted die for what to do next",
    glyph: "⚄",
    hue: 255,
    section: "Lifestyle",
  },
  {
    slug: "journey",
    name: "Journey",
    blurb: "Long-term goals, step by step",
    glyph: "⛰",
    hue: 95,
    section: "Lifestyle",
  },
  {
    slug: "probe",
    name: "Probe",
    blurb: "Check in on your needs: hunger, thirst, energy, mood…",
    glyph: "◆",
    hue: 145,
    section: "Lifestyle",
  },
  {
    slug: "yaksok",
    name: "Yaksok",
    blurb: "Plans hangouts with the friends you care about",
    icon: "icons/yaksok.png",
    href: "https://yaksok.app/",
    ios: "https://apps.apple.com/us/app/yaksok/id6846154413",
    android: "https://yaksok.app/beta",
    section: "Projects",
  },
  {
    slug: "musescore",
    name: "MuseScore",
    blurb: "My note-colouring work on the MuseScore notation app",
    glyph: "♬",
    hue: 225,
    href: "https://github.com/musescore/MuseScore/pull/32994",
    section: "Projects",
  },
  {
    slug: "stochastic-chess",
    name: "Chess",
    blurb: "Stochastic chess: pick an army that may disobey, and play a friend online",
    glyph: "♞",
    hue: 20,
    section: "Projects",
  },
  {
    slug: "robotics",
    name: "Robotics",
    blurb: "Robotics projects: robots, controls, circuits and games from my ECE degrees",
    glyph: "⚙",
    hue: 190,
    section: "Projects",
  },
  {
    slug: "repertoire",
    name: "Repertoire",
    blurb: "Guitar and piano pieces to learn and perform",
    glyph: "𝄞",
    hue: 30,
    section: "Music",
  },
  {
    slug: "vocal-range",
    name: "Range",
    blurb: "Songs that fit my voice, and how far to transpose them",
    glyph: "♪",
    hue: 300,
    section: "Music",
  },
  {
    slug: "midee",
    name: "midee",
    blurb: "MIDI player & falling-notes visualizer",
    icon: "midee/icons/icon-192.png",
    section: "Music",
  },
  {
    slug: "guitar-tools",
    name: "Guitar",
    blurb: "Metronome, tuner, scale finder and chord identifier",
    glyph: "♫",
    hue: 45,
    section: "Music",
  },
];

// Off the launcher for now. The folders are still here: move an entry back up to show it again.
//  {
//    slug: "living-well",
//    name: "Living Well",
//    blurb: "A short guide to living well, and the daily practices you pick from it",
//    glyph: "☀",
//    hue: 40,
//    section: "Lifestyle",
//  },
//  {
//    slug: "chords",
//    name: "Chords",
//    blurb: "Chord progressions by degree, and the songs that use them",
//    glyph: "IV",
//    hue: 150,
//    section: "Music",
//  },
//  {
//    slug: "learn",
//    name: "Learn",
//    blurb: "Cognitive science topics, with a confidence rating for each",
//    glyph: "✦",
//    hue: 200,
//    section: "Miscellaneous",
//  },
//  {
//    slug: "history",
//    name: "History",
//    blurb: "The world's territories on a globe, through time",
//    glyph: "◍",
//    hue: 210,
//    section: "Miscellaneous",
//  },
//  {
//    slug: "potency",
//    name: "Potency",
//    blurb: "Rank countries by GDP, consumption, inequality and carbon",
//    glyph: "◎",
//    hue: 175,
//    section: "Miscellaneous",
//  },
//  {
//    slug: "philosophy",
//    name: "Philosophy",
//    blurb: "Philosophies and ideas, measured on one scale of good",
//    glyph: "✧",
//    hue: 50,
//    section: "Miscellaneous",
//  },
