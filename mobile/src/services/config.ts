/**
 * Configuration de l'API factice (json-server).
 * - EXPO_PUBLIC_API_URL force l'URL (utile sur un vrai téléphone).
 * - Sinon on déduit l'hôte du serveur Expo (même machine que l'API).
 */
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const API_PORT = 3000;

export function resolveApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv.trim().replace(/\/$/, '');
  }

  const expoGoHost = (
    Constants as unknown as { manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } }
  ).manifest2?.extra?.expoGo?.debuggerHost;
  const hostUri = Constants.expoConfig?.hostUri ?? expoGoHost;

  if (typeof hostUri === 'string' && hostUri.length > 0) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:${API_PORT}`;
    }
  }

  // Émulateur Android : 10.0.2.2 pointe vers la machine hôte.
  if (Platform.OS === 'android') return `http://10.0.2.2:${API_PORT}`;
  return `http://127.0.0.1:${API_PORT}`;
}

export const API_BASE_URL = resolveApiBaseUrl();
export const REQUEST_TIMEOUT_MS = 8000;
