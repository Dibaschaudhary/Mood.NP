import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { useRoute, useFocusEffect } from '@react-navigation/native';
import { useStore } from '../hooks/useStore';
import { colors, spacing, fontSize, borderRadius } from '../utils/theme';
import { Tree } from '../types';

// MapView is only available on native platforms
let MapView: React.ComponentType<Record<string, unknown>> | null = null;
let Marker: React.ComponentType<Record<string, unknown>> | null = null;
let Callout: React.ComponentType<Record<string, unknown>> | null = null;

try {
  if (Platform.OS !== 'web') {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const maps = require('react-native-maps');
    MapView = maps.default;
    Marker = maps.Marker;
    Callout = maps.Callout;
  }
} catch {
  // Maps not available
}

export function MapScreen() {
  const route = useRoute();
  const surveyId = (route.params as { surveyId?: string })?.surveyId;
  const { loadTrees, loadAllTrees } = useStore();
  const [trees, setTrees] = useState<Tree[]>([]);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState({
    latitude: 48.4284,
    longitude: -123.3656,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  });

  const loadTreeData = useCallback(async () => {
    setLoading(true);
    try {
      let treeData: Tree[];
      if (surveyId) {
        await loadTrees(surveyId);
        treeData = useStore.getState().currentTrees;
      } else {
        treeData = await loadAllTrees();
      }
      setTrees(treeData);

      if (treeData.length > 0) {
        const avgLat = treeData.reduce((sum, t) => sum + t.latitude, 0) / treeData.length;
        const avgLng = treeData.reduce((sum, t) => sum + t.longitude, 0) / treeData.length;
        const latSpread = Math.max(...treeData.map((t) => t.latitude)) - Math.min(...treeData.map((t) => t.latitude));
        const lngSpread = Math.max(...treeData.map((t) => t.longitude)) - Math.min(...treeData.map((t) => t.longitude));
        setRegion({
          latitude: avgLat,
          longitude: avgLng,
          latitudeDelta: Math.max(latSpread * 1.5, 0.005),
          longitudeDelta: Math.max(lngSpread * 1.5, 0.005),
        });
      }
    } finally {
      setLoading(false);
    }
  }, [surveyId, loadTrees, loadAllTrees]);

  useFocusEffect(
    useCallback(() => {
      loadTreeData();
    }, [loadTreeData])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading map data...</Text>
      </View>
    );
  }

  if (!MapView || !Marker || !Callout) {
    return (
      <View style={styles.container}>
        <View style={styles.fallbackMap}>
          <Text style={styles.fallbackTitle}>🗺️ Map View</Text>
          <Text style={styles.fallbackSubtitle}>
            {trees.length} trees recorded
          </Text>
          {trees.map((tree) => (
            <View key={tree.id} style={styles.treeListItem}>
              <Text style={styles.treeListSpecies}>{tree.species}</Text>
              <Text style={styles.treeListCoords}>
                {tree.latitude.toFixed(5)}, {tree.longitude.toFixed(5)}
              </Text>
              <Text style={styles.treeListDetail}>
                DBH: {tree.dbh}cm {tree.height ? `• H: ${tree.height}m` : ''}
              </Text>
            </View>
          ))}
          {trees.length === 0 && (
            <Text style={styles.emptyText}>No trees to display</Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={region}
        showsUserLocation
        showsMyLocationButton
      >
        {trees.map((tree) => (
          <Marker
            key={tree.id}
            coordinate={{ latitude: tree.latitude, longitude: tree.longitude }}
            pinColor={tree.syncStatus === 'synced' ? colors.syncDone : colors.syncPending}
          >
            <Callout>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{tree.species}</Text>
                <Text style={styles.calloutText}>DBH: {tree.dbh} cm</Text>
                {tree.height ? <Text style={styles.calloutText}>Height: {tree.height} m</Text> : null}
                {tree.notes ? <Text style={styles.calloutText}>📝 {tree.notes}</Text> : null}
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
      <View style={styles.legend}>
        <Text style={styles.legendText}>🟢 Synced  🟡 Pending  Total: {trees.length}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: spacing.md, color: colors.textSecondary },
  map: { flex: 1 },
  callout: { padding: spacing.sm, minWidth: 150 },
  calloutTitle: { fontSize: fontSize.md, fontWeight: '700', color: colors.primary },
  calloutText: { fontSize: fontSize.sm, color: colors.text, marginTop: 2 },
  legend: {
    position: 'absolute', bottom: spacing.lg, left: spacing.lg, right: spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.9)', padding: spacing.sm,
    borderRadius: borderRadius.md, alignItems: 'center',
  },
  legendText: { fontSize: fontSize.sm, color: colors.text },
  fallbackMap: { flex: 1, padding: spacing.lg },
  fallbackTitle: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.primary, textAlign: 'center' },
  fallbackSubtitle: { fontSize: fontSize.md, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.lg },
  treeListItem: {
    backgroundColor: colors.surface, padding: spacing.md, borderRadius: borderRadius.md,
    marginBottom: spacing.sm, elevation: 1,
  },
  treeListSpecies: { fontSize: fontSize.lg, fontWeight: '600', color: colors.primary },
  treeListCoords: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: 2 },
  treeListDetail: { fontSize: fontSize.sm, color: colors.text, marginTop: 2 },
  emptyText: { textAlign: 'center', color: colors.textSecondary, marginTop: 40, fontSize: fontSize.md },
});
