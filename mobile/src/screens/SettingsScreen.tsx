import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { BigButton } from '../components/BigButton';
import { useStore } from '../hooks/useStore';
import { performSync, isOnline } from '../services/sync';
import { getSyncCounts } from '../services/database';
import { colors, spacing, fontSize, borderRadius } from '../utils/theme';

export function SettingsScreen() {
  const { user, setUser, updateSyncCounts } = useStore();
  const [online, setOnline] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncDetails, setSyncDetails] = useState({ pending: 0, synced: 0, error: 0 });

  useEffect(() => {
    checkStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkStatus = async () => {
    const isOL = await isOnline();
    setOnline(isOL);
    const counts = await getSyncCounts();
    setSyncDetails(counts);
    await updateSyncCounts();
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await performSync();
      if (result.success) {
        Alert.alert('Sync Complete', `Surveys: ${result.surveysSync}\nTrees: ${result.treesSync}\nErrors: ${result.errors}`);
      } else {
        Alert.alert('Sync', 'No connection available or nothing to sync');
      }
    } catch {
      Alert.alert('Error', 'Sync failed');
    } finally {
      setSyncing(false);
      checkStatus();
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure? Unsynced data will remain on device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', onPress: () => setUser(null) },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Username</Text>
          <Text style={styles.rowValue}>{user?.username}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Role</Text>
          <Text style={styles.rowValue}>{user?.role}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Connection</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Status</Text>
          <View style={[styles.statusDot, { backgroundColor: online ? colors.success : colors.error }]} />
          <Text style={styles.rowValue}>{online ? 'Online' : 'Offline'}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sync Status</Text>
        <View style={styles.syncGrid}>
          <View style={styles.syncItem}>
            <Text style={[styles.syncValue, { color: colors.syncPending }]}>{syncDetails.pending}</Text>
            <Text style={styles.syncLabel}>Pending</Text>
          </View>
          <View style={styles.syncItem}>
            <Text style={[styles.syncValue, { color: colors.syncDone }]}>{syncDetails.synced}</Text>
            <Text style={styles.syncLabel}>Synced</Text>
          </View>
          <View style={styles.syncItem}>
            <Text style={[styles.syncValue, { color: colors.syncError }]}>{syncDetails.error}</Text>
            <Text style={styles.syncLabel}>Errors</Text>
          </View>
        </View>
        <BigButton title="Sync Now" onPress={handleSync} loading={syncing} style={styles.btn} />
        <BigButton title="Refresh Status" onPress={checkStatus} variant="outline" style={styles.btn} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>About</Text>
        <Text style={styles.aboutText}>Forest Inventory App v1.0.0</Text>
        <Text style={styles.aboutText}>Offline-first tree data collection</Text>
      </View>

      <BigButton title="Logout" onPress={handleLogout} variant="danger" style={styles.logoutBtn} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  card: {
    backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.md,
    marginBottom: spacing.md, elevation: 1,
  },
  cardTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  rowLabel: { fontSize: fontSize.md, color: colors.textSecondary, width: 100 },
  rowValue: { fontSize: fontSize.md, fontWeight: '500', color: colors.text },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: spacing.xs },
  syncGrid: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: spacing.md },
  syncItem: { alignItems: 'center' },
  syncValue: { fontSize: fontSize.xxl, fontWeight: '700' },
  syncLabel: { fontSize: fontSize.sm, color: colors.textSecondary },
  btn: { marginTop: spacing.sm },
  aboutText: { fontSize: fontSize.md, color: colors.textSecondary, marginBottom: spacing.xs },
  logoutBtn: { marginTop: spacing.md, marginBottom: spacing.xl },
});
