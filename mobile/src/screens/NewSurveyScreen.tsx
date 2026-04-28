import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, ScrollView } from 'react-native';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { BigButton } from '../components/BigButton';
import { useStore } from '../hooks/useStore';
import { colors, spacing, fontSize, borderRadius } from '../utils/theme';

export function NewSurveyScreen() {
  const nav = useNavigation();
  const addSurvey = useStore((s) => s.addSurvey);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    setGpsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location', 'Location permission needed for GPS coordinates');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLatitude(loc.coords.latitude);
      setLongitude(loc.coords.longitude);
    } catch {
      Alert.alert('GPS', 'Could not get location. You can enter coordinates manually.');
    } finally {
      setGpsLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a survey name');
      return;
    }
    setLoading(true);
    try {
      await addSurvey({
        name: name.trim(),
        description: description.trim() || undefined,
        status: 'IN_PROGRESS',
        startDate: new Date().toISOString(),
        latitude: latitude ?? undefined,
        longitude: longitude ?? undefined,
      });
      nav.goBack();
    } catch (err) {
      Alert.alert('Error', 'Failed to create survey');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Survey Name *</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="e.g., North Ridge Section A"
        placeholderTextColor={colors.textLight}
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        placeholder="Optional notes about this survey"
        placeholderTextColor={colors.textLight}
        multiline
        numberOfLines={3}
      />

      <View style={styles.gpsSection}>
        <Text style={styles.label}>GPS Location</Text>
        {gpsLoading ? (
          <Text style={styles.gpsText}>Getting GPS fix...</Text>
        ) : latitude && longitude ? (
          <Text style={styles.gpsText}>
            📍 {latitude.toFixed(6)}, {longitude.toFixed(6)}
          </Text>
        ) : (
          <Text style={styles.gpsText}>No GPS fix available</Text>
        )}
        <BigButton title="Refresh GPS" onPress={getLocation} variant="outline" style={styles.gpsBtn} />
      </View>

      <BigButton title="Create Survey" onPress={handleCreate} loading={loading} style={styles.createBtn} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  label: { fontSize: fontSize.md, fontWeight: '600', color: colors.text, marginBottom: spacing.xs, marginTop: spacing.md },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md,
    padding: spacing.md, fontSize: fontSize.lg, backgroundColor: colors.surface, color: colors.text,
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  gpsSection: { marginTop: spacing.md, padding: spacing.md, backgroundColor: colors.surface, borderRadius: borderRadius.md },
  gpsText: { fontSize: fontSize.md, color: colors.textSecondary, marginVertical: spacing.xs },
  gpsBtn: { marginTop: spacing.sm },
  createBtn: { marginTop: spacing.xl },
});
