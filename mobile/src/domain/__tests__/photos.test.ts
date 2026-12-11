import { validatePhotos } from '../rules';
import type { Photo } from '../models';

const photo = (type: Photo['type']): Pick<Photo, 'type'> => ({ type });

describe('validatePhotos — photo avant et photo après obligatoires', () => {
  it('accepte une photo avant et une photo après', () => {
    expect(validatePhotos([photo('avant'), photo('apres')])).toHaveLength(0);
  });

  it('signale la photo avant manquante', () => {
    expect(validatePhotos([photo('apres')]).map((m) => m.code)).toEqual(['PHOTO_AVANT']);
  });

  it('signale la photo après manquante', () => {
    expect(validatePhotos([photo('avant'), photo('autre')]).map((m) => m.code)).toEqual(['PHOTO_APRES']);
  });

  it('signale les deux photos quand il n’y a aucune photo', () => {
    expect(validatePhotos([]).map((m) => m.code)).toEqual(['PHOTO_AVANT', 'PHOTO_APRES']);
  });
});
