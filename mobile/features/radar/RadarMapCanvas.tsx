import React from 'react';
import { Platform, View } from 'react-native';
import { CloudRain, Layers } from 'lucide-react-native';

import { GlassPanel } from '@/components/ui/GlassPanel';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { getGatewayBaseUrl } from '@/services/weather/gatewayClient';
import { colors, radius, spacing } from '@/theme';

export type RadarLayer = 'rain' | 'clouds' | 'temp' | 'wind';

const OWM_LAYER_MAP: Record<RadarLayer, string> = {
  rain: 'precipitation_new',
  clouds: 'clouds_new',
  temp: 'temp_new',
  wind: 'wind_new',
};

interface RadarMapCanvasProps {
  layer: RadarLayer;
  onSelectLayer: (layer: RadarLayer) => void;
  latitude: number;
  longitude: number;
}

const layerOptions: { id: RadarLayer; label: string }[] = [
  { id: 'rain', label: 'Rain' },
  { id: 'clouds', label: 'Clouds' },
  { id: 'temp', label: 'Temp' },
  { id: 'wind', label: 'Wind' },
];

export function RadarMapCanvas({
  layer,
  onSelectLayer,
  latitude,
  longitude,
}: RadarMapCanvasProps) {
  const gatewayUrl = getGatewayBaseUrl();
  const owmLayer = OWM_LAYER_MAP[layer];

  const renderMap = () => {
    if (Platform.OS === 'web') {
      return (
        <View
          style={{
            flex: 1,
            backgroundColor: '#E0F2FE',
            alignItems: 'center',
            justifyContent: 'center',
            padding: spacing['2xl'],
          }}
        >
          <CloudRain size={44} color={colors.accent} />
          <Typography variant="title" style={{ marginTop: spacing.md }}>
            Weather Map Layers
          </Typography>
          <Typography
            variant="caption"
            color={colors.textSecondary}
            style={{ textAlign: 'center', marginTop: 4 }}
          >
            Native MapView renders on Android & iOS devices. Active layer: {owmLayer}.
          </Typography>
        </View>
      );
    }

    const mapsModule = require('react-native-maps');
    const MapView = mapsModule.default;
    const UrlTile = mapsModule.UrlTile;

    return (
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude,
          longitude,
          latitudeDelta: 3.5,
          longitudeDelta: 3.5,
        }}
        showsUserLocation
        showsCompass={false}
      >
        {gatewayUrl ? (
          <UrlTile
            urlTemplate={`${gatewayUrl}/v1/tiles/${owmLayer}/{z}/{x}/{y}.png`}
            maximumZ={19}
            tileSize={256}
            opacity={0.68}
            zIndex={1}
          />
        ) : null}
      </MapView>
    );
  };

  return (
    <View
      style={{
        flex: 1,
        borderRadius: radius['3xl'],
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      {renderMap()}

      {/* Top layer selector */}
      <View
        style={{
          position: 'absolute',
          top: 12,
          left: 12,
          right: 12,
          flexDirection: 'row',
          gap: 8,
        }}
      >
        <GlassPanel
          intensity={36}
          borderRadius={radius.full}
          style={{
            flex: 1,
            flexDirection: 'row',
            padding: 4,
            gap: 4,
          }}
        >
          {layerOptions.map((opt) => {
            const active = opt.id === layer;
            return (
              <ScalePressable
                key={opt.id}
                haptic="selection"
                onPress={() => onSelectLayer(opt.id)}
                style={{
                  flex: 1,
                  minHeight: 36,
                  borderRadius: radius.full,
                  backgroundColor: active ? colors.accent : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  variant="caption"
                  color={active ? colors.textInverse : colors.textPrimary}
                  style={{ fontWeight: active ? '700' : '500', fontSize: 12 }}
                >
                  {opt.label}
                </Typography>
              </ScalePressable>
            );
          })}
        </GlassPanel>
      </View>

      {/* Bottom status / attribution bar */}
      <View
        style={{
          position: 'absolute',
          bottom: 12,
          left: 12,
          right: 12,
        }}
      >
        <GlassPanel
          intensity={40}
          borderRadius={radius['2xl']}
          style={{
            padding: spacing.md,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: spacing.sm,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
            <Layers size={15} color={colors.accent} />
            <Typography variant="caption" color={colors.textSecondary} style={{ fontWeight: '600' }}>
              {gatewayUrl
                ? `Live OpenWeather ${layer} layer`
                : 'Connect gateway URL for live weather map tiles'}
            </Typography>
          </View>
          <Typography variant="caption" color={colors.textMuted} style={{ fontSize: 11 }}>
            © OpenWeather
          </Typography>
        </GlassPanel>
      </View>
    </View>
  );
}
