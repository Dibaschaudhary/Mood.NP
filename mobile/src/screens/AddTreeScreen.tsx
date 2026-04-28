import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, Alert, ScrollView,
  TouchableOpacity, Modal, FlatList,
} from 'react-native';
import * as Location from 'expo-location';
import { useNavigation, useRoute } from '@react-navigation/native';
import { BigButton } from '../components/BigButton';
import { useStore } from '../hooks/useStore';
import { colors, spacing, fontSize, borderRadius } from '../utils/theme';
import { Species } from '../types';

export function AddTreeScreen() {
  const nav = useNavigation();
  const route = useRoute();
  const { surveyId } = route.params as { surveyId: string };
  const { species: speciesList, addTree, loadSpecies } = useStore();

  const [selectedSpecies, setSelectedSpecies] = useState('');
  const [speciesOther, setSpeciesOther] = useState('');
  const [dbh, setDbh] = useState('');
  const [height, setHeight] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [showSpeciesPicker, setShowSpeciesPicker] = useState(false);
  const [speciesSearch, setSpeciesSearch] = useState('');

  useEffect(() => {
    loadSpecies();
    getLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getLocation = async () => {
    setGpsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setLatitude(loc.coords.latitude.toString());
      setLongitude(loc.coords.longitude.toString());
      setAccuracy(loc.coords.accuracy);
    } catch {
      Alert.alert('GPS', 'Could not get GPS location');
    } finally {
      setGpsLoading(false);
    }
  };

  const filteredSpecies = speciesList.filter((s) =>
    s.commonName.toLowerCase().includes(speciesSearch.toLowerCase()) ||
    (s.scientific && s.scientific.toLowerCase().includes(speciesSearch.toLowerCase()))
  );

  const handleSave = async () => {
    if (!selectedSpecies) { Alert.alert('Error', 'Please select a species'); return; }
    if (!dbh || isNaN(Number(dbh)) || Number(dbh) <= 0) { Alert.alert('Error', 'Please enter a valid DBH'); return; }
    if (!latitude || !longitude) { Alert.alert('Error', 'GPS location is required'); return; }

    setLoading(true);
    try {
      await addTree({
        surveyId,
        species: selectedSpecies === 'Other' ? 'Other' : selectedSpecies,
        speciesOther: selectedSpecies === 'Other' ? speciesOther : undefined,
        dbh: Number(dbh),
        height: height ? Number(height) : undefined,
        latitude: Number(latitude),
        longitude: Number(longitude),
        accuracy: accuracy ?? undefined,
        notes: notes.trim() || undefined,
      });
      Alert.alert('Success', 'Tree recorded successfully', [
        { text: 'Add Another', onPress: () => { resetForm(); getLocation(); } },
        { text: 'Done', onPress: () => nav.goBack() },
      ]);
    } catch {
      Alert.alert('Error', 'Failed to save tree');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedSpecies('');
    setSpeciesOther('');
    setDbh('');
    setHeight('');
    setNotes('');
  };

  const renderSpeciesItem = ({ item }: { item: Species | { id: string; commonName: string } }) => (
    <TouchableOpacity
      style={styles.speciesItem}
      onPress={() => { setSelectedSpecies(item.commonName); setShowSpeciesPicker(false); }}
    >
      <Text style={styles.speciesName}>{item.commonName}</Text>
      {'scientific' in item && item.scientific ? (
        <Text style={styles.speciesScientific}>{item.scientific}</Text>
      ) : null}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {/* Species Selection */}
      <Text style={styles.label}>Species *</Text>
      <TouchableOpacity style={styles.picker} onPress={() => setShowSpeciesPicker(true)}>
        <Text style={selectedSpecies ? styles.pickerText : styles.pickerPlaceholder}>
          {selectedSpecies || 'Select species...'}
        </Text>
      </TouchableOpacity>
      {selectedSpecies === 'Other' && (
        <TextInput
          style={styles.input}
          placeholder="Enter species name"
          value={speciesOther}
          onChangeText={setSpeciesOther}
          placeholderTextColor={colors.textLight}
        />
      )}

      {/* DBH */}
      <Text style={styles.label}>DBH (cm) *</Text>
      <TextInput
        style={styles.input}
        value={dbh}
        onChangeText={setDbh}
        keyboardType="decimal-pad"
        placeholder="Diameter at breast height"
        placeholderTextColor={colors.textLight}
      />

      {/* Height */}
      <Text style={styles.label}>Height (m)</Text>
      <TextInput
        style={styles.input}
        value={height}
        onChangeText={setHeight}
        keyboardType="decimal-pad"
        placeholder="Estimated tree height"
        placeholderTextColor={colors.textLight}
      />

      {/* GPS */}
      <View style={styles.gpsBox}>
        <Text style={styles.label}>GPS Location *</Text>
        {gpsLoading ? (
          <Text style={styles.gpsText}>📡 Getting GPS fix...</Text>
        ) : (
          <Text style={styles.gpsText}>
            📍 {latitude && longitude
              ? `${Number(latitude).toFixed(6)}, ${Number(longitude).toFixed(6)}${accuracy ? ` (±${accuracy.toFixed(0)}m)` : ''}`
              : 'No location'}
          </Text>
        )}
        <View style={styles.gpsRow}>
          <TextInput style={[styles.input, styles.gpsInput]} value={latitude} onChangeText={setLatitude}
            keyboardType="decimal-pad" placeholder="Latitude" placeholderTextColor={colors.textLight} />
          <TextInput style={[styles.input, styles.gpsInput]} value={longitude} onChangeText={setLongitude}
            keyboardType="decimal-pad" placeholder="Longitude" placeholderTextColor={colors.textLight} />
        </View>
        <BigButton title="Refresh GPS" onPress={getLocation} variant="outline" style={styles.gpsRefresh} />
      </View>

      {/* Notes */}
      <Text style={styles.label}>Notes</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Any observations..."
        placeholderTextColor={colors.textLight}
        multiline
        numberOfLines={3}
      />

      <BigButton title="Save Tree" onPress={handleSave} loading={loading} style={styles.saveBtn} />

      {/* Species Picker Modal */}
      <Modal visible={showSpeciesPicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Select Species</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search species..."
              value={speciesSearch}
              onChangeText={setSpeciesSearch}
              placeholderTextColor={colors.textLight}
            />
            <FlatList
              data={[...filteredSpecies, { id: 'other', commonName: 'Other' }]}
              keyExtractor={(item) => item.id}
              renderItem={renderSpeciesItem}
              style={styles.speciesList}
            />
            <BigButton title="Cancel" onPress={() => setShowSpeciesPicker(false)} variant="outline" />
          </View>
        </View>
      </Modal>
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
  picker: {
    borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md,
    padding: spacing.md, backgroundColor: colors.surface,
  },
  pickerText: { fontSize: fontSize.lg, color: colors.text },
  pickerPlaceholder: { fontSize: fontSize.lg, color: colors.textLight },
  gpsBox: { backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: spacing.md, marginTop: spacing.sm },
  gpsText: { fontSize: fontSize.md, color: colors.textSecondary, marginVertical: spacing.xs },
  gpsRow: { flexDirection: 'row', gap: spacing.sm },
  gpsInput: { flex: 1 },
  gpsRefresh: { marginTop: spacing.sm },
  saveBtn: { marginTop: spacing.xl, marginBottom: spacing.xl },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: spacing.lg, maxHeight: '70%',
  },
  modalTitle: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  searchInput: {
    borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md,
    padding: spacing.md, fontSize: fontSize.md, marginBottom: spacing.sm, color: colors.text,
  },
  speciesList: { maxHeight: 300 },
  speciesItem: { padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  speciesName: { fontSize: fontSize.lg, color: colors.text, fontWeight: '500' },
  speciesScientific: { fontSize: fontSize.sm, color: colors.textSecondary, fontStyle: 'italic' },
});
