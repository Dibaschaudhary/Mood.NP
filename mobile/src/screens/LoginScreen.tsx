import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { BigButton } from '../components/BigButton';
import { useStore } from '../hooks/useStore';
import { login, register, setApiUrl } from '../services/api';
import { colors, spacing, fontSize, borderRadius } from '../utils/theme';

export function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [serverUrl, setServerUrl] = useState('http://10.0.2.2:3000/api');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showOffline, setShowOffline] = useState(false);
  const setUser = useStore((s) => s.setUser);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Please enter username and password');
      return;
    }
    setLoading(true);
    try {
      setApiUrl(serverUrl);
      const user = isRegister
        ? await register(username, email, password)
        : await login(username, password);
      setUser(user);
    } catch (err) {
      Alert.alert('Error', (err as Error).message || 'Connection failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOffline = () => {
    setUser({
      id: 'offline-user',
      username: 'Offline User',
      email: 'offline@local',
      role: 'FIELD_WORKER',
      token: '',
    });
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.icon}>🌲</Text>
          <Text style={styles.title}>Forest Inventory</Text>
          <Text style={styles.subtitle}>Tree Data Collection App</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            placeholderTextColor={colors.textLight}
          />
          {isRegister && (
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={colors.textLight}
            />
          )}
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholderTextColor={colors.textLight}
          />

          <BigButton
            title={isRegister ? 'Register' : 'Sign In'}
            onPress={handleLogin}
            loading={loading}
          />

          <BigButton
            title={isRegister ? 'Back to Login' : 'Create Account'}
            onPress={() => setIsRegister(!isRegister)}
            variant="outline"
            style={styles.secondaryBtn}
          />

          <BigButton
            title="Continue Offline"
            onPress={() => setShowOffline(true)}
            variant="secondary"
            style={styles.secondaryBtn}
          />

          {showOffline && (
            <View style={styles.offlineNote}>
              <Text style={styles.offlineText}>
                Offline mode lets you collect data without a server connection.
                Data will sync when you connect later.
              </Text>
              <BigButton title="Start Offline" onPress={handleOffline} variant="outline" />
            </View>
          )}

          <View style={styles.serverConfig}>
            <Text style={styles.serverLabel}>Server URL:</Text>
            <TextInput
              style={[styles.input, styles.serverInput]}
              value={serverUrl}
              onChangeText={setServerUrl}
              autoCapitalize="none"
              placeholderTextColor={colors.textLight}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  icon: { fontSize: 64, marginBottom: spacing.sm },
  title: { fontSize: fontSize.title, fontWeight: '700', color: colors.primary },
  subtitle: { fontSize: fontSize.md, color: colors.textSecondary, marginTop: spacing.xs },
  form: { backgroundColor: colors.surface, padding: spacing.lg, borderRadius: borderRadius.lg, elevation: 2 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md,
    padding: spacing.md, fontSize: fontSize.lg, marginBottom: spacing.md, color: colors.text,
  },
  secondaryBtn: { marginTop: spacing.sm },
  offlineNote: {
    marginTop: spacing.md, padding: spacing.md,
    backgroundColor: colors.background, borderRadius: borderRadius.md,
  },
  offlineText: { fontSize: fontSize.md, color: colors.textSecondary, marginBottom: spacing.md, lineHeight: 20 },
  serverConfig: { marginTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  serverLabel: { fontSize: fontSize.sm, color: colors.textSecondary, marginBottom: spacing.xs },
  serverInput: { fontSize: fontSize.sm },
});
