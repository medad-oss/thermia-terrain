/// <reference types="jest" />
import { canTransition, isModifiable, nextActions, STATUTS } from '../statuts';

describe('Cycle de vie d’une intervention (RG01, RG04)', () => {
  it('autorise le parcours nominal', () => {
    expect(canTransition('planifiee', 'en_route')).toBe(true);
    expect(canTransition('en_route', 'sur_place')).toBe(true);
    expect(canTransition('sur_place', 'terminee')).toBe(true);
  });

  it('autorise le client absent depuis les trois statuts actifs', () => {
    expect(canTransition('planifiee', 'client_absent')).toBe(true);
    expect(canTransition('en_route', 'client_absent')).toBe(true);
    expect(canTransition('sur_place', 'client_absent')).toBe(true);
  });

  it('refuse de sauter une étape ou de revenir en arrière', () => {
    expect(canTransition('planifiee', 'sur_place')).toBe(false);
    expect(canTransition('planifiee', 'terminee')).toBe(false);
    expect(canTransition('en_route', 'planifiee')).toBe(false);
    expect(canTransition('terminee', 'sur_place')).toBe(false);
  });

  it('rend une intervention terminée non modifiable (RG01)', () => {
    expect(isModifiable('terminee')).toBe(false);
    expect(isModifiable('client_absent')).toBe(false);
    expect(isModifiable('sur_place')).toBe(true);
  });

  it('ne propose aucune action sur un statut terminal', () => {
    expect(nextActions('terminee')).toHaveLength(0);
    expect(nextActions('client_absent')).toHaveLength(0);
    expect(nextActions('planifiee')[0].vers).toBe('en_route');
    expect(nextActions('en_route')[0].vers).toBe('sur_place');
  });

  it('conserve les cinq statuts du diagramme d’états', () => {
    expect(STATUTS).toEqual(['planifiee', 'en_route', 'sur_place', 'terminee', 'client_absent']);
  });
});
