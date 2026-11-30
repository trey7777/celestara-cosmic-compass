import * as A from 'astronomy-engine';
import { computeSky, type SkyObject } from './sky';
import { describeObject, lightLevel, moonPhaseName } from './sky-brief';
import { MYTH_NOTES } from './mythology';
import { SPHERES, rankFor } from './content';
import { sphereAccess } from './sphere-progress';
import { SPHERE_LORE } from './sphere-lore';
import { STARS, DEEP_SKY } from './stars';
import type { State } from './game';
import type { Pet } from './pet';

export type Section = { label: 'Astronomy' | 'History & myth' | 'CELESTARA fiction' | 'Reference limits'; text: string };
export type Source = { name: string; url: string };
export type Answer = { sections: Section[]; sources: Source[]; time: string };
export type Observer = { lat: number; lon: number; source: 'GPS' | 'Manual' };
export type Context = { date: Date; observer: Observer | null; about: string; game: State; pet: Pet | null };
const ASTRO = { name: 'Astronomy Engine · calculations', url: 'https://github.com/cosinekitty/astronomy' };
const CATALOGUE = { name: 'Yale Bright Star Catalogue · J2000', url: 'https://cdsarc.cds.unistra.fr/viz-bin/cat/V/50' };
const IAU = { name: 'IAU · constellation boundaries', url: 'https://www.iau.org/public/themes/constellations/' };
const HYGINUS = { name: 'Hyginus · Astronomica (ancient myth)', url: 'https://www.theoi.com/Text/HyginusAstronomica.html' };
const ARATUS = { name: 'Aratus · Phaenomena (ancient sky)', url: 'https://www.theoi.com/Text/AratusPhaenomena.html' };
const GNOSTIC = { name: 'Apocryphon of John · translated ancient text', url: 'https://www.gnosis.org/naghamm/apocjn.html' };
const ORIGEN = { name: 'Origen · Contra Celsum VI', url: 'https://www.newadvent.org/fathers/04166.htm' };
const NASA = { name: 'NASA · solar system facts', url: 'https://science.nasa.gov/solar-system/' };
const NAMES = [...STARS.map(s => s.name), ...DEEP_SKY.map(s => s.name), 'Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
// Whole-word matching avoids interpreting "sun" inside "unsung", or "Mars" inside "marsh".
const mentions = (q: string, term: string) => (` ${normalize(q)} `).includes(` ${normalize(term)} `);
export const OBJECT_OPTIONS = [...new Set([...NAMES, ...Object.keys(MYTH_NOTES).filter(k => k !== 'Gnostic')])].sort();
export function resolveTopic(question: string, about: string): string {
  const byName = OBJECT_OPTIONS.find(n => mentions(question, n));
  if (byName) return byName;
  const deep = DEEP_SKY.find(d => {
    const code = d.name.match(/\((M\d+)\)/)?.[1];
    return mentions(question, d.name.split(' (')[0] ?? d.name) || (!!code && mentions(question, code));
  });
  if (deep) return deep.name;
  const aliases: Record<string, string> = { 'sea goat': 'Capricornus', capricorn: 'Capricornus', 'north star': 'Polaris', 'big dipper': 'Ursa Major', 'southern cross': 'Crux', 'milky way': 'Sagittarius' };
  for (const [key, value] of Object.entries(aliases)) if (mentions(question, key)) return value;
  return about;
}
export function getReferenceSky(date: Date, observer: Observer | null): SkyObject[] {
  if (!observer || !Number.isFinite(observer.lat) || !Number.isFinite(observer.lon) || Math.abs(observer.lat) > 90 || Math.abs(observer.lon) > 180) return [];
  return computeSky(date, observer.lat, observer.lon);
}
function astroLine(o: SkyObject, sky: SkyObject[]) {
  const sun = sky.find(s => s.id === 'Sun');
  const caution = o.alt > 0 ? ` ${sun ? lightLevel(sun.alt) : 'Light conditions unknown'}. Above the horizon does not guarantee visibility: weather, terrain and light pollution are not measured.` : '';
  return describeObject(o) + '.' + caution;
}

/** Explicit reference mode: deterministic topic lookup, never a simulated AI answer. */
export function referenceAnswer(question: string, c: Context): Answer {
  const sections: Section[] = [], sources: Source[] = [];
  const add = (label: Section['label'], text: string) => sections.push({ label, text });
  const q = normalize(question);
  const topic = resolveTopic(question, c.about);
  const sky = getReferenceSky(c.date, c.observer);
  const object = sky.find(o => o.name === topic);
  const star = STARS.find(o => o.name === topic);
  const deep = DEEP_SKY.find(o => o.name === topic);
  const constellation = object?.con ?? (star ? A.Constellation(star.ra, star.dec).name : deep ? A.Constellation(deep.ra, deep.dec).name : topic);
  const isPet = /\b(pet|companion|bond|stats|hatchling)\b/.test(q);
  const isProgress = /\b(unlock|next sphere|rank|xp|progress|mission|gate)\b/.test(q);
  const isGnostic = /\b(gnostic|gnosis|archon|pleroma|demiurge|aeon|source|religion)\b/.test(q);
  const isSky = /\b(tonight|direction|sky now|sky tonight|discover now|visible now|above me)\b/.test(q) && !OBJECT_OPTIONS.some(n => mentions(question, n));
  const isAstrology = /\b(astrology|natal|birthday|destiny|horoscope|personality)\b/.test(q);

  if (isPet) {
    if (c.pet) {
      const p = c.pet;
      add('CELESTARA fiction', `${p.name} is your ${p.species}, level ${p.level} (${p.stage}). ${p.trait} Stats: ${Object.entries(p.stats).map(([s,v]) => `${s} ${v}/100`).join(', ')}. Curiosity grows from unique discoveries; Focus from target locks; Insight from Archive reads; Courage from passed spheres; Bond from unique rewarded activities. Every 100 explorer XP adds a level, up to 60. These are game stats, not psychological measurements. Your pet is saved on this device, not to an account.`);
      const home = sky.find(o => o.name === p.homeStar);
      const hs = STARS.find(s => s.name === p.homeStar);
      add('Astronomy', `Its fictional home is linked to the real star ${p.homeStar}. ${home ? astroLine(home, sky) : hs ? `Catalogue RA ${hs.ra}h, Dec ${hs.dec}° (J2000). Location is off, so its current altitude is unknown.` : ''}`);
      sources.push(ASTRO, CATALOGUE);
    } else add('CELESTARA fiction', 'Initialise your explorer identity on the Character page to meet your companion. Its identity stays the same when you edit your explorer.');
  } else if (isProgress) {
    const r = rankFor(c.game.xp);
    const next = SPHERES.find(s => !c.game.spheres.includes(s.id));
    const requested = SPHERES.find(s => mentions(question, s.id));
    const s = requested ?? next;
    let text = `You are a ${r.rank.name} with ${c.game.xp} XP. ${r.next ? `${r.next.xp - c.game.xp} XP to ${r.next.name}.` : 'You have reached the highest rank.'} `;
    if (s) {
      const a = sphereAccess(s.id, c.game.xp, c.game.spheres);
      text += `${s.name} requires ${s.xp} XP and every earlier sphere. ${a.done ? 'Its trial is already complete.' : a.unlocked ? 'Its gate is open; complete its trial on the Spheres page.' : `${a.xpNeeded} XP still needed.${a.missing.length ? ` Pass ${a.missing.map(m => m.name).join(', ')} first.` : ''}`} `;
      text += `Realm: ${s.realm}. ${SPHERE_LORE[s.id]?.reflection ?? ''}`;
    } else text += 'All seven spheres are complete. Choose Return, Remain or Go beyond on the Spheres page.';
    text += ` Earn XP through new sky discoveries, target locks, Archive records and missions. ${c.game.profile?.interests.includes('Mythology') ? 'Your interest in mythology makes Archive records a good next stop.' : c.game.profile?.interests.includes('Astronomy') ? 'Your interest in astronomy makes a new constellation a good next discovery.' : ''}`;
    add('CELESTARA fiction', text);
  } else if (isAstrology) {
    add('Astronomy', 'Astronomy calculates physical positions. Constellations are IAU-defined regions of the sky; traditional tropical zodiac signs are equal 30° divisions measured from the equinox. They are not the same boundaries.');
    add('History & myth', 'Astrology is a symbolic and historical practice. There is no scientific evidence that a birthday or planetary position determines personality or destiny. CELESTARA birth symbolism and pet traits are fictional, not predictions.');
    sources.push(IAU, NASA);
  } else if (isGnostic) {
    add('History & myth', MYTH_NOTES['Gnostic'] ?? 'Gnostic traditions differ.');
    if (topic === 'Saturn') add('History & myth', MYTH_NOTES['Saturn'] ?? '');
    add('CELESTARA fiction', 'The Archive, its seven realms, companions and named gatekeepers are CELESTARA inventions inspired by ancient sources. They are not scientific models or one universal religious doctrine.');
    sources.push(GNOSTIC, ORIGEN);
  } else if (isSky) {
    if (!c.observer) add('Astronomy', 'No observer location is set, so current sky positions are unavailable.');
    else {
      const sun = sky.find(o => o.id === 'Sun');
      const up = sky.filter(o => o.alt > 0 && o.kind !== 'Sun' && o.kind !== 'Moon').sort((a,b) => a.mag - b.mag).slice(0,5);
      add('Astronomy', `${sun ? `Sun altitude ${sun.alt.toFixed(1)}°: ${lightLevel(sun.alt)}.` : ''}\n${up.map(describeObject).join('\n')}\nThese are calculated directions, not camera observations. Weather and obstructions are unknown.`);
    }
    sources.push(ASTRO, CATALOGUE);
  } else {
    const explicit = OBJECT_OPTIONS.some(n => mentions(question,n)) || /\b(looking|selected|this object|myth|history|dragon|sea goat|capricorn|north star|big dipper|southern cross|milky way|moon phase|tell me|what is)\b/.test(q);
    if (!explicit) {
      add('Reference limits', 'This reference mode cannot interpret that question reliably. Choose an object and ask about its astronomy or mythology, your next sphere, the current sky, or your companion. Open-ended AI conversation is not connected yet.');
    } else {
      if (object) {
        add('Astronomy', astroLine(object, sky));
        sources.push(ASTRO, CATALOGUE, IAU);
      } else if (star || deep) {
        const o = star ?? deep;
        if (o) add('Astronomy', `${topic}: catalogue J2000 RA ${o.ra}h, Dec ${o.dec}°. ${star ? `Visual magnitude ${star.mag}.` : `Type: ${deep?.kind}.`} IAU constellation: ${constellation}. No location is set, so there is no current altitude or visibility estimate.`);
        sources.push(CATALOGUE, IAU);
      } else if (MYTH_NOTES[topic] && !['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Gnostic'].includes(topic)) {
        add('Astronomy', `${topic} is an IAU constellation, a defined sky region rather than a physically connected group of stars. Its stars lie at different distances. A constellation cannot be assigned one star's altitude.`);
        sources.push(IAU);
      } else if (['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune'].includes(topic)) {
        add('Astronomy', `${topic} is a real solar-system body. No location is set, so its current direction is unknown.`);
        sources.push(NASA);
      }
      if (topic === 'Moon') {
        add('Astronomy', `Lunar phase: ${moonPhaseName(A.MoonPhase(c.date))}; ${Math.round(A.Illumination(A.Body.Moon,c.date).phase_fraction * 100)}% illuminated. Moonlight is reflected sunlight; phases come from the Sun–Earth–Moon geometry, not normally Earth's shadow.`);
        sources.push(ASTRO, NASA);
      }
      const lore = MYTH_NOTES[topic] ?? MYTH_NOTES[constellation];
      if (lore) {
        add('History & myth', lore + ' These are historical traditions, not physical explanations of the sky.');
        sources.push(HYGINUS, ARATUS);
        if (topic === 'Saturn') sources.push(ORIGEN);
      } else add('History & myth', 'No sourced mythology note is included for this object. A story will not be invented and presented as history.');
      const sphere = SPHERES.find(s => s.id === topic.toLowerCase());
      const fictional = sphere ? SPHERE_LORE[sphere.id] : undefined;
      if (fictional) add('CELESTARA fiction', `${sphere?.name}: ${sphere?.realm}. ${fictional.story}`);
    }
  }
  return { sections, sources: sources.filter((s,i,a) => a.findIndex(t => t.url === s.url) === i), time: c.date.toISOString() };
}
