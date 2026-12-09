/**
 * Photos : stockage dans le dossier privé de l'application (RG16), jamais la galerie.
 * L'API factice ne stocke pas de binaire : le base64 part avec la mutation (voir README, écarts).
 */
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

const DOSSIER = `${FileSystem.documentDirectory ?? ''}thermia-photos/`;

export const MAX_PHOTOS = 10;

export type SourcePhoto = 'camera' | 'galerie';

export interface PhotoChoisie {
  uri: string;
  base64: string;
}

async function ensureDossier(): Promise<void> {
  if (!FileSystem.documentDirectory) return; // web : pas de dossier natif
  const info = await FileSystem.getInfoAsync(DOSSIER);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(DOSSIER, { intermediates: true });
  }
}

export async function demanderPermission(source: SourcePhoto): Promise<boolean> {
  if (Platform.OS === 'web') return true;
  const resultat =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  return resultat.granted;
}

export async function prendrePhoto(source: SourcePhoto): Promise<PhotoChoisie | null> {
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality: 0.35,
    base64: true,
    allowsEditing: false,
  };

  const resultat =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);

  if (resultat.canceled || !resultat.assets?.[0]) return null;
  const asset = resultat.assets[0];
  return { uri: asset.uri, base64: asset.base64 ?? '' };
}

/** Copie la photo dans le dossier privé : la galerie n'est jamais modifiée. */
export async function conserverPhoto(uri: string, id: string): Promise<string> {
  if (Platform.OS === 'web' || !FileSystem.documentDirectory) return uri;
  await ensureDossier();
  const extension = uri.split('.').pop()?.split('?')[0] ?? 'jpg';
  const destination = `${DOSSIER}${id}.${extension}`;
  try {
    await FileSystem.copyAsync({ from: uri, to: destination });
    return destination;
  } catch {
    return uri;
  }
}

export async function lireBase64(uri: string): Promise<string> {
  try {
    return await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  } catch {
    return '';
  }
}

export async function supprimerPhoto(uri: string): Promise<void> {
  if (Platform.OS === 'web' || !uri.startsWith('file://')) return;
  try {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {
    // fichier déjà absent : rien à faire.
  }
}
