import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, Alert,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BigButton } from '../components/BigButton';
import { SyncStatusBadge } from '../components/SyncStatusBadge';
import { useStore } from '../hooks/useStore';
import { performSync } from '../services/sync';
import { colors, spacing, fontSize, borderRadius } from '../utils/theme';
import { RootStackParamList, Survey } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function SurveysScreen() {
  const nav = useNavigation<Nav>();
  const { surveys, loadSurveys, syncPending, updateSyncCounts } = useStore();
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadSurveys();
      updateSyncCounts();
    }, [loadSurveys, updateSyncCounts])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSurveys();
    await updateSyncCounts();
    setRefreshing(false);
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await performSync();
      if (result.success) {
        await loadSurveys();
        await updateSyncCounts();
        Alert.alert('Sync Complete', `Surveys: ${result.surveysSync}, Trees: ${result.treesSync}`);
      } else {
        Alert.alert('Sync', 'No connection or nothing to sync');
      }
    } catch {
      Alert.alert('Sync Error', 'Failed to sync data');
    } finally {
      setSyncing(false);
    }
  };

  const renderSurvey = ({ item }: { item: Survey }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => nav.navigate('SurveyDetail', { surveyId: item.id })}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
        <SyncStatusBadge status={item.syncStatus} size="small" />
      </View>
      <View style={styles.cardMeta}>
        <Text style={styles.metaText}>
          {item.treeCount || 0} trees • {item.status.replace('_', ' ')}
        </Text>
        <Text style={styles.metaDate}>
          {new Date(item.startDate).toLocaleDateString()}
        </Text>
      </View>
      {item.description ? (
        <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
      ) : null}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Surveys</Text>
        {syncPending > 0 && (
          <TouchableOpacity style={styles.syncBadge} onPress={handleSync}>
            <Text style={styles.syncText}>{syncPending} pending</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={surveys}
        keyExtractor={(s) => s.id}
        renderItem={renderSurvey}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>No surveys yet</Text>
            <Text style={styles.emptySubtext}>Tap below to start your first survey</Text>
          </View>
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[colors.primary]} />}
      />

      <View style={styles.footer}>
        <BigButton
          title="Sync Now"
          onPress={handleSync}
          variant="outline"
          loading={syncing}
          style={styles.syncBtn}
        />
        <BigButton
          title="+ New Survey"
          onPress={() => nav.navigate('NewSurvey')}
          style={styles.newBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm,
  },
  title: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.text },
  syncBadge: {
    backgroundColor: colors.syncPending + '30', paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 12,
  },
  syncText: { color: colors.syncPending, fontSize: fontSize.sm, fontWeight: '600' },
  list: { padding: spacing.lg, paddingTop: spacing.sm },
  card: {
    backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.md,
    marginBottom: spacing.md, elevation: 1,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, flex: 1, marginRight: spacing.sm },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
  metaText: { fontSize: fontSize.sm, color: colors.textSecondary },
  metaDate: { fontSize: fontSize.sm, color: colors.textLight },
  desc: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing.xs },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: spacing.md },
  emptyText: { fontSize: fontSize.xl, fontWeight: '600', color: colors.text },
  emptySubtext: { fontSize: fontSize.md, color: colors.textSecondary, marginTop: spacing.xs },
  footer: { flexDirection: 'row', padding: spacing.lg, gap: spacing.sm },
  syncBtn: { flex: 1 },
  newBtn: { flex: 2 },
});
