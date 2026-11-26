export const RANKS = [
  { name: "Cadet", xp: 0, glyph: "◇" },
  { name: "Navigator", xp: 150, glyph: "◈" },
  { name: "Stellar Explorer", xp: 400, glyph: "✧" },
  { name: "Cosmic Specialist", xp: 900, glyph: "✦" },
  { name: "Celestial Commander", xp: 1800, glyph: "✶" },
  { name: "Universal Pioneer", xp: 3200, glyph: "✷" },
  { name: "Keeper of the Archive", xp: 5000, glyph: "☉" },
];
export function rankFor(xp: number) {
  let i = 0;
  RANKS.forEach((r, k) => { if (xp >= r.xp) i = k; });
  const next = RANKS[i + 1];
  const rank = RANKS[i] ?? { name: "Cadet", xp: 0, glyph: "◇" };
  return { index: i, rank, next, progress: next ? (xp - rank.xp) / (next.xp - rank.xp) : 1 };
}

export const SPHERES = [
  { id: "moon", n: "I", name: "The Moon", realm: "Perception and Instinct", themes: ["Memory", "Perception", "Emotion", "Cycles", "Reflection"], attrs: ["Observation", "Awareness", "Memory"], color: "#c9d1dc", env: "A silver realm of floating ruins above reflective oceans.", xp: 0,
    history: "In Ptolemaic astronomy the Moon was the nearest sphere, marking the boundary between the changing world below and the heavens above.",
    question: "What does the Moon's light actually come from?", answers: ["Its own glow", "Reflected sunlight", "Starlight"], correct: 1 },
  { id: "mercury", n: "II", name: "Mercury", realm: "Knowledge and Intelligence", themes: ["Communication", "Language", "Reason", "Mathematics"], attrs: ["Intelligence", "Analysis", "Navigation"], color: "#7fd8e8", env: "A labyrinth of floating libraries and illuminated networks.", xp: 150,
    history: "Mercury was linked with Hermes, messenger of the gods; Hermetic texts (2nd–3rd c. CE) are attributed to Hermes Trismegistus.",
    question: "Why is Mercury only seen near the horizon at dawn or dusk?", answers: ["It orbits close to the Sun", "It is very small", "It is behind Earth"], correct: 0 },
  { id: "venus", n: "III", name: "Venus", realm: "Harmony and Connection", themes: ["Beauty", "Relationships", "Balance", "Creativity"], attrs: ["Creativity", "Collaboration", "Harmony"], color: "#e8c98f", env: "Luminous gardens and harmonic light structures.", xp: 400,
    history: "Babylonians tracked Venus as Ishtar; the Venus Tablet of Ammisaduqa records its cycles over 21 years.",
    question: "Venus's appearance repeats about every how many years?", answers: ["8", "12", "29"], correct: 0 },
  { id: "sun", n: "IV", name: "The Sun", realm: "Identity and Illumination", themes: ["Identity", "Consciousness", "Purpose"], attrs: ["Leadership", "Confidence", "Self-knowledge"], color: "#f0b54a", env: "A golden expanse around a colossal artificial structure.", xp: 900,
    history: "In the geocentric order the Sun sat at the middle of the seven, which Neoplatonists read as a symbol of the intellect.",
    question: "How long does sunlight take to reach Earth?", answers: ["8 seconds", "8 minutes", "8 hours"], correct: 1 },
  { id: "mars", n: "V", name: "Mars", realm: "Will and Conflict", themes: ["Courage", "Determination", "Action", "Discipline"], attrs: ["Precision", "Courage", "Determination"], color: "#d9614a", env: "A red battlefield of abandoned ancient machines.", xp: 1800,
    history: "Mars's apparent backward (retrograde) loops puzzled ancient astronomers and drove epicycle models.",
    question: "What causes Mars's retrograde motion?", answers: ["Mars reverses orbit", "Earth overtakes Mars", "Atmospheric refraction"], correct: 1 },
  { id: "jupiter", n: "VI", name: "Jupiter", realm: "Wisdom and Expansion", themes: ["Wisdom", "Philosophy", "Justice"], attrs: ["Wisdom", "Strategy", "Cosmic knowledge"], color: "#d8a878", env: "Floating temples within a vast atmosphere.", xp: 3200,
    history: "Galileo's 1610 discovery of Jupiter's four large moons undermined the idea that everything orbits Earth.",
    question: "Who discovered Jupiter's four largest moons?", answers: ["Kepler", "Galileo", "Ptolemy"], correct: 1 },
  { id: "saturn", n: "VII", name: "Saturn", realm: "Time and Boundaries", themes: ["Time", "Structure", "Limits", "Transformation"], attrs: ["Mastery", "Patience", "Discipline"], color: "#a99ac8", env: "A dark ringed world of gates and temporal mechanisms.", xp: 5000,
    history: "Saturn, the slowest visible planet, was the outermost classical sphere; some Gnostic texts link the outermost Archon to it.",
    question: "Roughly how long is Saturn's orbit?", answers: ["12 years", "29 years", "84 years"], correct: 1 },
];

export const FRAGMENTS = [
  { id: "f1", title: "Transmission 0 — The Signal", unlock: "Open the live sky", kind: "Fiction",
    text: "Observer. You looked up. Most never do. What you see is a fraction of what is there. Begin with the light that reaches you." },
  { id: "f2", title: "Record I — Sphere of the Moon", unlock: "Complete Sphere I", kind: "Fiction",
    text: "The first gate reflects. It shows you what you already believe. Ask: is the reflection the thing?" },
  { id: "f3", title: "Historical Record — The Seven", unlock: "Reach Navigator", kind: "History",
    text: "Antiquity knew seven moving lights: Moon, Mercury, Venus, Sun, Mars, Jupiter, Saturn. Some Gnostic texts (e.g. Apocryphon of John, Nag Hammadi codices, c. 4th c. CE copies) describe seven or twelve rulers (Archons) of the heavens; the details differ widely between sources." },
  { id: "f4", title: "Record II — The Demiurge", unlock: "Complete Sphere II", kind: "Fiction",
    text: "The builder of this layer did not intend a prison. It intended order. Order, held too tightly, becomes a wall. Was it wrong to build?" },
  { id: "f5", title: "Historical Record — Pleroma", unlock: "Reach Stellar Explorer", kind: "History",
    text: "'Pleroma' (Greek: fullness) appears in Valentinian Gnostic thought as the totality of divine emanations, the Aeons. CELESTARA's Pleroma is a fictional adaptation." },
  { id: "f6", title: "Record III — Draco's Coordinates", unlock: "Identify Draco", kind: "Fiction",
    text: "Thuban, in Draco, was the pole star when the pyramids rose (c. 2600 BCE — a real fact of precession). The Archive marks it as the first lock." },
  { id: "f7", title: "Record VII — Three Endings", unlock: "Complete Sphere VII", kind: "Fiction",
    text: "Return, and teach. Remain, and listen. Go beyond, and become the question. The Archive does not choose for you." },
  { id: "sphere-venus", title: "Record III — The Harmony", unlock: "Complete Sphere III", kind: "Fiction", text: "Two lights can share a sky without becoming one. The third gate asks you to create harmony without erasing difference. Connection is not sameness." },
  { id: "sphere-sun", title: "Record IV — The Inner Light", unlock: "Complete Sphere IV", kind: "Fiction", text: "The golden builder offers a name for everything, including you. You accept a name, but not a limit. Identity is the light you carry, not the walls around it." },
  { id: "sphere-mars", title: "Record V — The Still Machine", unlock: "Complete Sphere V", kind: "Fiction", text: "The machines are silent. Their last command was to win. You cross the battlefield without restarting them. Sometimes courage is refusing the conflict you inherited." },
  { id: "sphere-jupiter", title: "Record VI — The Open Temple", unlock: "Complete Sphere VI", kind: "Fiction", text: "The temple has no throne. Wisdom is not the height from which you speak, but the space you leave for another voice. The sixth gate opens when certainty makes room for wonder." },
];

export const DISCLAIMERS = {
  spheres: "The seven spheres follow the seven classical planets known in antiquity — not the modern planets. Gnostic traditions (Sethian, Valentinian, Basilidean and others) disagree about the rulers, the number of heavens and salvation; there was no single Gnostic doctrine. Gameplay story is fiction.",
};

export const SHOP = [
  { id: "suit-aurum", name: "Aurum Spacesuit", cost: 120, kind: "Spacesuit" },
  { id: "suit-void", name: "Void Spacesuit", cost: 200, kind: "Spacesuit" },
  { id: "hud-gold", name: "Antique Gold HUD", cost: 80, kind: "HUD theme" },
  { id: "aura", name: "Aeon Aura effect", cost: 150, kind: "Avatar effect" },
  { id: "sigil-ouro", name: "Ouroboros Insignia", cost: 60, kind: "Insignia" },
];

export const SKILLS = ["Navigation", "Astronomy", "Discovery", "Observation", "Intelligence", "Mythology", "Exploration", "Gnosis"];
