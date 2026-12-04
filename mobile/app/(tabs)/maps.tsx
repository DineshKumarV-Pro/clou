import React, { useState } from 'react';
import { View } from 'react-native';

import { ScreenContainer } from '@/components/layouts/ScreenContainer';
import { Typography } from '@/components/ui/Typography';
import { RadarMapCanvas, type RadarLayer } from '@/features/radar/RadarMapCanvas';
import { useActiveLocation } from '@/providers/AppProviders';
import { colors, spacing } from '@/theme';

export default function MapsScreen() {
  const [layer, setLayer] = useState<RadarLayer>('rain');
  const { activeLocation } = useActiveLocation();

  return (
    <ScreenContainer scrollable={false}>
      <View style={{ marginBottom: spacing.md }}>
        <Typography variant="heading">Weather Maps</Typography>
        <Typography variant="caption" color={colors.textSecondary}>
          {activeLocation.name} · Precipitation, cloud, temp & wind layers
        </Typography>
      </View>

      <RadarMapCanvas
        layer={layer}
        onSelectLayer={setLayer}
        latitude={activeLocation.lat}
        longitude={activeLocation.lon}
      />
    </ScreenContainer>
  );
}
