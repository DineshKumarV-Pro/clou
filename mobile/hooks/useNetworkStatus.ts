import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

export interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  isOffline: boolean;
}

export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>({
    isConnected: true,
    isInternetReachable: null,
    isOffline: false,
  });

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const isConnected = state.isConnected ?? true;
      const isInternetReachable = state.isInternetReachable ?? null;
      const isOffline = !isConnected || isInternetReachable === false;
      setStatus({ isConnected, isInternetReachable, isOffline });
    });

    return () => unsubscribe();
  }, []);

  return status;
}
