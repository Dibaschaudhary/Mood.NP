import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SyncStatus } from '../types';
import { colors, fontSize } from '../utils/theme';

interface Props {
  status: SyncStatus;
  size?: 'small' | 'normal';
}

export function SyncStatusBadge({ status, size = 'normal' }: Props) {
  const color = status === 'synced' ? colors.syncDone : status === 'error' ? colors.syncError : colors.syncPending;
  const label = status === 'synced' ? 'Synced' : status === 'error' ? 'Error' : 'Pending';

  return (
    <View style={[styles.badge, { backgroundColor: color + '20', borderColor: color }, size === 'small' && styles.small]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, { color }, size === 'small' && styles.smallText]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  small: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  text: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  smallText: {
    fontSize: 10,
  },
});
