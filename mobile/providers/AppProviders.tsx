import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { INITIAL_SAVED_LOCATIONS } from '@/constants/weather';
import {
  getSavedLocations,
  removeSavedLocation,
  upsertSavedLocation,
  type SavedLocationRecord,
} from '@/database/locationsRepo';
import { useLocation, type LocationPermissionState } from '@/hooks/useLocation';

export type TempUnit = 'C' | 'F';
export type SpeedUnit = 'kmh' | 'mph';

interface UnitsContextValue {
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
  setTempUnit: (unit: TempUnit) => void;
  setSpeedUnit: (unit: SpeedUnit) => void;
  formatTemp: (celsius: number) => string;
  formatSpeed: (kmh: number) => string;
}

interface ActiveLocationContextValue {
  activeLocation: SavedLocationRecord;
  savedLocations: SavedLocationRecord[];
  setActiveLocation: (loc: SavedLocationRecord) => void;
  addSavedLocation: (
    loc: Omit<SavedLocationRecord, 'sortOrder' | 'createdAtMs'>
  ) => Promise<void>;
  deleteSavedLocation: (id: string) => Promise<void>;
  refreshGpsLocation: () => Promise<void>;
  gpsPermissionState: LocationPermissionState;
  gpsLoading: boolean;
}

const DEFAULT_LOCATION: SavedLocationRecord = {
  id: INITIAL_SAVED_LOCATIONS[0].id,
  name: INITIAL_SAVED_LOCATIONS[0].name,
  region: INITIAL_SAVED_LOCATIONS[0].region,
  country: INITIAL_SAVED_LOCATIONS[0].country,
  lat: INITIAL_SAVED_LOCATIONS[0].lat,
  lon: INITIAL_SAVED_LOCATIONS[0].lon,
  isCurrent: true,
  sortOrder: 0,
  createdAtMs: 0,
};

const UnitsContext = createContext<UnitsContextValue | null>(null);
const ActiveLocationContext = createContext<ActiveLocationContextValue | null>(null);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 10,
      retry: 1,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [tempUnit, setTempUnit] = useState<TempUnit>('C');
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>('kmh');
  const [savedLocations, setSavedLocations] = useState<SavedLocationRecord[]>([
    DEFAULT_LOCATION,
  ]);
  const [activeLocation, setActiveLocation] =
    useState<SavedLocationRecord>(DEFAULT_LOCATION);

  const {
    permissionState: gpsPermissionState,
    loading: gpsLoading,
    requestCurrentPosition,
  } = useLocation();

  useEffect(() => {
    let mounted = true;
    (async () => {
      const existing = await getSavedLocations();
      if (!mounted) return;
      if (existing.length > 0) {
        setSavedLocations(existing);
        setActiveLocation(existing[0]);
      } else {
        for (const loc of INITIAL_SAVED_LOCATIONS) {
          await upsertSavedLocation({
            id: loc.id,
            name: loc.name,
            region: loc.region,
            country: loc.country,
            lat: loc.lat,
            lon: loc.lon,
            isCurrent: Boolean(loc.isCurrent),
          });
        }
        const seeded = await getSavedLocations();
        if (mounted && seeded.length > 0) {
          setSavedLocations(seeded);
          setActiveLocation(seeded[0]);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const addSavedLocation = useCallback(
    async (loc: Omit<SavedLocationRecord, 'sortOrder' | 'createdAtMs'>) => {
      await upsertSavedLocation(loc);
      const updated = await getSavedLocations();
      if (updated.length > 0) {
        setSavedLocations(updated);
      } else {
        setSavedLocations((prev) => [
          ...prev,
          { ...loc, sortOrder: prev.length, createdAtMs: Date.now() },
        ]);
      }
    },
    []
  );

  const deleteSavedLocation = useCallback(
    async (id: string) => {
      await removeSavedLocation(id);
      setSavedLocations((prev) => {
        const next = prev.filter((item) => item.id !== id);
        if (activeLocation.id === id && next.length > 0) {
          setActiveLocation(next[0]);
        }
        return next;
      });
    },
    [activeLocation.id]
  );

  const refreshGpsLocation = useCallback(async () => {
    const pos = await requestCurrentPosition();
    if (!pos) return;
    const currentRecord: Omit<SavedLocationRecord, 'sortOrder' | 'createdAtMs'> = {
      id: 'loc-1',
      name: pos.name,
      region: pos.region,
      country: pos.country,
      lat: pos.lat,
      lon: pos.lon,
      isCurrent: true,
    };
    await upsertSavedLocation(currentRecord);
    const updated = await getSavedLocations();
    if (updated.length > 0) {
      setSavedLocations(updated);
      setActiveLocation(updated[0]);
    } else {
      const fallback: SavedLocationRecord = {
        ...currentRecord,
        sortOrder: 0,
        createdAtMs: Date.now(),
      };
      setActiveLocation(fallback);
    }
  }, [requestCurrentPosition]);

  const unitsValue = useMemo<UnitsContextValue>(
    () => ({
      tempUnit,
      speedUnit,
      setTempUnit,
      setSpeedUnit,
      formatTemp: (celsius: number) => {
        const val = tempUnit === 'C' ? celsius : (celsius * 9) / 5 + 32;
        return `${Math.round(val)}°`;
      },
      formatSpeed: (kmh: number) => {
        const val = speedUnit === 'kmh' ? kmh : kmh * 0.621371;
        return `${Math.round(val)} ${speedUnit === 'kmh' ? 'km/h' : 'mph'}`;
      },
    }),
    [tempUnit, speedUnit]
  );

  const locationValue = useMemo<ActiveLocationContextValue>(
    () => ({
      activeLocation,
      savedLocations,
      setActiveLocation,
      addSavedLocation,
      deleteSavedLocation,
      refreshGpsLocation,
      gpsPermissionState,
      gpsLoading,
    }),
    [
      activeLocation,
      savedLocations,
      addSavedLocation,
      deleteSavedLocation,
      refreshGpsLocation,
      gpsPermissionState,
      gpsLoading,
    ]
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <UnitsContext.Provider value={unitsValue}>
            <ActiveLocationContext.Provider value={locationValue}>
              {children}
            </ActiveLocationContext.Provider>
          </UnitsContext.Provider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export function useUnits() {
  const ctx = useContext(UnitsContext);
  if (!ctx) {
    throw new Error('useUnits must be used within AppProviders');
  }
  return ctx;
}

export function useActiveLocation() {
  const ctx = useContext(ActiveLocationContext);
  if (!ctx) {
    throw new Error('useActiveLocation must be used within AppProviders');
  }
  return ctx;
}
