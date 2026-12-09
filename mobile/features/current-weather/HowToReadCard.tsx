import React from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { colors, spacing } from '@/theme';

interface HowToReadCardProps {
  onDismiss: () => void;
  onSeeSources: () => void;
}

const ITEMS = [
  {
    num: '01',
    lead: 'Live, Cached or Offline',
    body: ' tells you how fresh a reading is, and the time is always shown.',
  },
  {
    num: '02',
    lead: 'The orange point',
    body: ' marks what matters right now: the next event, or the current moment on a timeline.',
  },
  {
    num: '03',
    lead: 'Sources',
    body: ' are listed under Data and sources, with what each one covers.',
  },
] as const;

export function HowToReadCard({ onDismiss, onSeeSources }: HowToReadCardProps) {
  return (
    <Card
      style={{
        borderWidth: 2,
        borderColor: colors.accent,
        padding: spacing.xl,
        gap: 14,
      }}
    >
      <Typography variant="overline" color={colors.textMuted}>
        How to read CLOU
      </Typography>

      {ITEMS.map((item) => (
        <View
          key={item.num}
          style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}
        >
          <Typography
            variant="overline"
            color={colors.highlightText}
            style={{ width: 22 }}
          >
            {item.num}
          </Typography>
          <Text
            style={{
              flex: 1,
              fontSize: 15,
              lineHeight: 22,
              color: colors.textPrimary,
            }}
          >
            <Text style={{ fontWeight: '600' }}>{item.lead}</Text>
            {item.body}
          </Text>
        </View>
      ))}

      <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
        <Button
          title="Got it"
          onPress={onDismiss}
          style={{ flex: 1, height: 48 }}
        />
        <Button
          title="See sources"
          variant="secondary"
          onPress={onSeeSources}
          style={{ flex: 1, height: 48 }}
        />
      </View>
    </Card>
  );
}
