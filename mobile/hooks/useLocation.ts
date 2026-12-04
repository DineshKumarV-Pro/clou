import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';

export type LocationPermissionState =
  | 'undetermined'
  | 'granted'
  | 'denied'
  | 'services-disabled'
  | 'unavailable';

export interface GpsPosition {
  lat: number;
  lon: number;
  name: string;
  region: string | null;
  country: string | null;
}

export function useLocation() {
  const [permissionState, setPermissionState] =
    useState<LocationPermissionState>('undetermined');
  const [loading, setLoading] = useState(false);

  const requestCurrentPosition = useCallback(async (): Promise<GpsPosition | null> => {
    if (Platform.OS === 'web') {
      setPermissionState('unavailable');
      return null;
    }

    setLoading(true);
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        setPermissionState('services-disabled');
        return null;
      }

      const existing = await Location.getForegroundPermissionsAsync();
      let status = existing.status;
      if (status !== Location.PermissionStatus.GRANTED && existing.canAskAgain) {
        const requested = await Location.requestForegroundPermissionsAsync();
        status = requested.status;
      }

      if (status !== Location.PermissionStatus.GRANTED) {
        setPermissionState('denied');
        return null;
      }

      setPermissionState('granted');

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      let name = 'Current Location';
      let region: string | null = null;
      let country: string | null = null;

      try {
        const [place] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
        if (place) {
          name = place.city ?? place.subregion ?? place.region ?? 'Current Location';
          region = place.region ?? null;
          country = place.country ?? null;
        }
      } catch {
        // Reverse geocoding can fail offline; coordinates remain valid
      }

      return { lat, lon, name, region, country };
    } catch {
      setPermissionState('unavailable');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    permissionState,
    loading,
    requestCurrentPosition,
  };
}
