import { describe, expect, it } from 'vitest';
import * as A from 'astronomy-engine';
import { getReferenceSky, resolveTopic } from '@/lib/intelligence';
import { moonPhaseName, compass } from '@/lib/sky-brief';
const date=new Date('2026-11-30T12:00:00Z');
describe('astronomy-grounded Intelligence',()=>{
 it('uses actual Moon topocentric coordinates for the observer and UTC time',()=>{
  const moon=getReferenceSky(date,{lat:51.4779,lon:0,source:'Manual'}).find(o=>o.id==='Moon');
  expect(moon).toBeDefined();if(!moon) throw new Error('Moon missing');
  const observer=new A.Observer(51.4779,0,0);
  const eq=A.Equator(A.Body.Moon,date,observer,true,true), h=A.Horizon(date,observer,eq.ra,eq.dec,'normal');
  expect(moon.az).toBeCloseTo(h.azimuth,9);expect(moon.alt).toBeCloseTo(h.altitude,9);
  const other=getReferenceSky(date,{lat:-33.9,lon:18.4,source:'Manual'}).find(o=>o.id==='Moon');
  expect(other?.alt).not.toBeCloseTo(moon.alt,1);
 });
 it('has no invented current sky when location is absent or invalid',()=>{
  expect(getReferenceSky(date,null)).toEqual([]);
  expect(getReferenceSky(date,{lat:91,lon:0,source:'Manual'})).toEqual([]);
  expect(getReferenceSky(date,{lat:0,lon:NaN,source:'Manual'})).toEqual([]);
 });
 it('keeps objects below the horizon in the data rather than claiming they are up',()=>{
  const sky=getReferenceSky(date,{lat:51.4779,lon:0,source:'Manual'});
  expect(sky.some(o=>o.alt<0)).toBe(true);expect(sky.some(o=>o.alt>0)).toBe(true);
  for (const o of sky) { expect(o.az).toBeGreaterThanOrEqual(0);expect(o.az).toBeLessThan(360);expect(o.alt).toBeGreaterThanOrEqual(-90);expect(o.alt).toBeLessThanOrEqual(90); }
 });
 it.each([['Why is Draco a dragon?','Draco'],['Tell me about Capricorn and the Sea Goat','Capricornus'],['What did Gnostic traditions say about Saturn?','Saturn'],['What is M42?','Orion Nebula (M42)'],['What am I looking at?','Moon']])('resolves %s to %s',(q,topic)=>{expect(resolveTopic(q,'Moon')).toBe(topic);});
 it('does not read Sun in unsung or Mars in marsh',()=>{expect(resolveTopic('An unsung tale about marsh plants','Moon')).toBe('Moon');});
 it('phase quadrants and compass follow physical angle conventions',()=>{
  expect(moonPhaseName(0)).toBe('New Moon');expect(moonPhaseName(90)).toBe('First quarter');expect(moonPhaseName(180)).toBe('Full Moon');expect(moonPhaseName(270)).toBe('Last quarter');
  expect(compass(90)).toBe('E');expect(compass(180)).toBe('S');expect(compass(359)).toBe('N');
 });
});
