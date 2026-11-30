import { beforeEach, describe, expect, it } from 'vitest';
import { derivePet, PET_STATS } from '@/lib/pet';
import { game, type Character } from '@/lib/game';
import { STARS } from '@/lib/stars';
const empty = { xp:0,awarded:[],spheres:[],log:[] };
const explorer: Character = { name:'Test Explorer',callsign:'TEST',presentation:'Unspecified',skin:'test',hair:'Short',body:'Standard',suit:'test',accent:'test',insignia:'◇' };
describe('unique companions',()=>{
 beforeEach(()=>{localStorage.clear();game.reset();});
 it('one seed retains species, name, star and stats on repeated reads',()=>{
  const a=derivePet('explorer-one',empty),b=derivePet('explorer-one',empty);
  expect(b).toEqual(a);
  expect(STARS.some(s=>s.name===a.homeStar)).toBe(true);
  expect(derivePet('explorer-two',empty).points).not.toEqual(a.points);
 });
 it('only an initialised explorer receives one persisted seed',()=>{
  expect(game.ensurePet()).toBe(false);
  game.set({character:explorer});expect(game.ensurePet()).toBe(true);
  const seed=game.get().petSeed;expect(typeof seed).toBe('string');
  expect(game.ensurePet()).toBe(false);expect(game.get().petSeed).toBe(seed);
  game.set({character:{...explorer,name:'Edited'}});expect(game.ensurePet()).toBe(false);expect(game.get().petSeed).toBe(seed);
  expect(JSON.parse(localStorage.getItem('celestara-v1') ?? '{}')['petSeed']).toBe(seed);
 });
 it('renaming changes the name without rerolling identity',()=>{
  game.set({character:explorer});game.ensurePet();const seed=game.get().petSeed;
  expect(game.renamePet('  NOVA  ')).toBe(true);expect(game.get().petName).toBe('NOVA');expect(game.get().petSeed).toBe(seed);
  expect(game.renamePet(' ')).toBe(false);
 });
 it.each([['Curiosity','obj:Sirius',2],['Focus','lock:Sirius',3],['Insight','read:f1',3]] as const)('%s grows only once per rewarded discovery', (stat,key,points)=>{
  game.set({character:explorer,petSeed:'stable'});const before=derivePet('stable',game.get()).stats[stat];
  expect(game.award(key,'Test','Test',10)).toBe(true);
  expect(derivePet('stable',game.get()).stats[stat]).toBe(before+points);
  expect(game.award(key,'Test','Test',10)).toBe(false);
  expect(derivePet('stable',game.get()).stats[stat]).toBe(before+points);
 });
 it('passed sphere gives 8 Courage and repeated trial gives nothing',()=>{
  const before=derivePet('stable',game.get()).stats.Courage;
  expect(game.passSphere('moon',1)).toBe(true);
  expect(derivePet('stable',game.get()).stats.Courage).toBe(before+8);
  expect(game.passSphere('moon',1)).toBe(false);
  expect(derivePet('stable',game.get()).stats.Courage).toBe(before+8);
 });
 it('five distinct rewarded activities give one Bond point',()=>{
  const before=derivePet('stable',empty).stats.Bond;
  const p={...empty,awarded:['a','b','c','d','e','a']};
  expect(derivePet('stable',p).stats.Bond).toBe(before+1);
 });
 it('levels grow each 100 XP and stats are capped at 100',()=>{
  expect(derivePet('stable',{...empty,xp:99}).level).toBe(1);
  expect(derivePet('stable',{...empty,xp:100}).level).toBe(2);
  expect(derivePet('stable',{...empty,xp:100000}).level).toBe(60);
  const p={...empty,awarded:Array.from({length:1000},(_,i)=>`obj:${i}`)};
  const pet=derivePet('stable',p);expect(pet.stats.Curiosity).toBe(100);
  for(const s of PET_STATS) expect(pet.stats[s]).toBeLessThanOrEqual(100);
 });
 it('an explicit full reset clears the seed and saved name',()=>{
  game.set({character:explorer,petSeed:'stable',petName:'Nova'});game.reset();
  expect(game.get().petSeed).toBeUndefined();expect(game.get().petName).toBeUndefined();
 });
});
