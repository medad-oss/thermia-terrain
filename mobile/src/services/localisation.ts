/**
 * Position ponctuelle du technicien (US « Signaler une panne »).
 * Aucun suivi en continu : une seule lecture, au moment de l'envoi.
 */
import * as Location from 'expo-location';

export interface Position {
  latitude: number;
  longitude: number;
  precisionM?: number;
}

export async function positionActuelle(): Promise<Position | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    const resultat = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return {
      latitude: resultat.coords.latitude,
      longitude: resultat.coords.longitude,
      precisionM: resultat.coords.accuracy ? Math.round(resultat.coords.accuracy) : undefined,
    };
  } catch {
    // GPS désactivé ou indisponible : le message part sans coordonnées.
    return null;
  }
}
