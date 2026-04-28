import React, { useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView,
} from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BigButton } from '../components/BigButton';
import { SyncStatusBadge } from '../components/SyncStatusBadge';
import { useStore } from '../hooks/useStore';
import { colors, spacing, fontSize, borderRadius } from '../utils/theme';
import { RootStackParamList, Tree } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function SurveyDetailScreen() {
  const nav = useNavigation<Nav>();
  const route = useRoute();
  const { surveyId } = route.params as { surveyId: string };
  const { surveys, currentTrees, loadTrees, updateSurveyStatus, removeSurvey, removeTree } = useStore();
  const survey = surveys.find((s) => s.id === surveyId);


  useFocusEffect(
    useCallback(() => {
      loadTrees(surveyId);
    }, [surveyId, loadTrees])
  );

  if (!survey) {
    return (
      <View style={styles.center}>
        <Text>Survey not found</Text>
      </View>
    );
  }

  const handleComplete = () => {
    Alert.alert('Complete Survey', 'Mark this survey as completed?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Complete', onPress: () => updateSurveyStatus(surveyId, 'COMPLETED') },
    ]);
  };

  const handleDelete = () => {
    Alert.alert('Delete Survey', 'This will delete the survey and all its trees. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await removeSurvey(surveyId);
          nav.goBack();
        },
      },
    ]);
  };

  const handleDeleteTree = (treeId: string) => {
    Alert.alert('Delete Tree', 'Remove this tree record?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await removeTree(treeId);
          loadTrees(surveyId);
        },
      },
    ]);
  };

  const renderTree = ({ item }: { item: Tree }) => (
    <TouchableOpacity style={styles.treeCard} onLongPress={() => handleDeleteTree(item.id)}>
      <View style={styles.treeHeader}>
        <Text style={styles.treeName}>{item.species}</Text>
        <SyncStatusBadge status={item.syncStatus} size="small" />
      </View>
      <View style={styles.treeDetails}>
        <View style={styles.treeDetail}>
          <Text style={styles.detailLabel}>DBH</Text>
          <Text style={styles.detailValue}>{item.dbh} cm</Text>
        </View>
        {item.height ? (
          <View style={styles.treeDetail}>
            <Text style={styles.detailLabel}>Height</Text>
            <Text style={styles.detailValue}>{item.height} m</Text>
          </View>
        ) : null}
        <View style={styles.treeDetail}>
          <Text style={styles.detailLabel}>GPS</Text>
          <Text style={styles.detailValue}>{item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}</Text>
        </View>
        {item.accuracy ? (
          <View style={styles.treeDetail}>
            <Text style={styles.detailLabel}>±</Text>
            <Text style={styles.detailValue}>{item.accuracy.toFixed(0)}m</Text>
          </View>
        ) : null}
      </View>
      {item.notes ? <Text style={styles.notes}>📝 {item.notes}</Text> : null}
      {item.photoUri ? <Text style={styles.photoIndicator}>📷 Photo attached</Text> : null}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.surveyInfo}>
          <View style={styles.infoRow}>
            <Text style={styles.surveyName}>{survey.name}</Text>
            <SyncStatusBadge status={survey.syncStatus} />
          </View>
          {survey.description ? <Text style={styles.surveyDesc}>{survey.description}</Text> : null}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{currentTrees.length}</Text>
              <Text style={styles.statLabel}>Trees</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{survey.status.replace('_', ' ')}</Text>
              <Text style={styles.statLabel}>Status</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{new Date(survey.startDate).toLocaleDateString()}</Text>
              <Text style={styles.statLabel}>Started</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Trees ({currentTrees.length})</Text>
        {currentTrees.map((tree) => renderTree({ item: tree }))}

        {currentTrees.length === 0 && (
          <View style={styles.emptyTrees}>
            <Text style={styles.emptyIcon}>🌳</Text>
            <Text style={styles.emptyText}>No trees recorded yet</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {survey.status === 'IN_PROGRESS' && (
          <>
            <BigButton title="Add Tree" onPress={() => nav.navigate('AddTree', { surveyId })} style={styles.addBtn} />
            <BigButton title="Complete" onPress={handleComplete} variant="secondary" style={styles.completeBtn} />
          </>
        )}
        <BigButton title="Map" onPress={() => nav.navigate('MapView', { surveyId })} variant="outline" style={styles.mapBtn} />
        <BigButton title="🗑" onPress={handleDelete} variant="danger" style={styles.deleteBtn} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: spacing.lg },
  surveyInfo: {
    backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.lg,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  surveyName: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text, flex: 1, marginRight: spacing.sm },
  surveyDesc: { fontSize: fontSize.md, color: colors.textSecondary, marginTop: spacing.xs },
  statsRow: { flexDirection: 'row', marginTop: spacing.md, justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statValue: { fontSize: fontSize.lg, fontWeight: '700', color: colors.primary },
  statLabel: { fontSize: fontSize.sm, color: colors.textSecondary },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  treeCard: {
    backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: spacing.md,
    marginBottom: spacing.sm, elevation: 1,
  },
  treeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  treeName: { fontSize: fontSize.lg, fontWeight: '600', color: colors.primary },
  treeDetails: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.xs, gap: spacing.md },
  treeDetail: { flexDirection: 'row', alignItems: 'center' },
  detailLabel: { fontSize: fontSize.sm, color: colors.textSecondary, marginRight: 4 },
  detailValue: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text },
  notes: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing.xs },
  photoIndicator: { fontSize: fontSize.sm, color: colors.primary, marginTop: 2 },
  emptyTrees: { alignItems: 'center', marginTop: 40 },
  emptyIcon: { fontSize: 40, marginBottom: spacing.sm },
  emptyText: { fontSize: fontSize.md, color: colors.textSecondary },
  footer: { flexDirection: 'row', padding: spacing.md, gap: spacing.xs },
  addBtn: { flex: 2 },
  completeBtn: { flex: 1 },
  mapBtn: { flex: 1 },
  deleteBtn: { width: 52 },
});
