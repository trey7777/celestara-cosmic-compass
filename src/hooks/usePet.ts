import { useEffect } from 'react';
import { game, type State } from '@/lib/game';
import { derivePet } from '@/lib/pet';
export function usePet(g: State) {
  useEffect(() => { if (g.character && !g.petSeed) game.ensurePet(); }, [g.character, g.petSeed]);
  if (!g.petSeed || !g.character) return null;
  const pet = derivePet(g.petSeed, g);
  return { ...pet, name: g.petName ?? pet.name };
}
