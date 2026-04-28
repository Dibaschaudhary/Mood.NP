import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from './navigation/AppNavigator';
import { seedDefaultSpecies } from './services/database';
import { startAutoSync, stopAutoSync } from './services/sync';
import { useStore } from './hooks/useStore';

export default function App() {
  const user = useStore((s) => s.user);

  useEffect(() => {
    seedDefaultSpecies().catch(console.warn);
  }, []);

  useEffect(() => {
    if (user && user.token) {
      startAutoSync(60000);
    }
    return () => stopAutoSync();
  }, [user]);

  return (
    <>
      <StatusBar style="light" />
      <AppNavigator />
    </>
  );
}
