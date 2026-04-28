import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../hooks/useStore';
import { LoginScreen } from '../screens/LoginScreen';
import { SurveysScreen } from '../screens/SurveysScreen';
import { NewSurveyScreen } from '../screens/NewSurveyScreen';
import { SurveyDetailScreen } from '../screens/SurveyDetailScreen';
import { AddTreeScreen } from '../screens/AddTreeScreen';
import { MapScreen } from '../screens/MapScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { colors } from '../utils/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabNavigator() {
  const syncPending = useStore((s) => s.syncPending);

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textLight,
        tabBarStyle: { paddingBottom: 4, height: 56 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="Surveys"
        component={SurveysScreen}
        options={{
          title: 'Surveys',
          tabBarIcon: ({ color, size }) => <Ionicons name="clipboard-outline" size={size} color={color} />,
          tabBarBadge: syncPending > 0 ? syncPending : undefined,
        }}
      />
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{
          title: 'Map',
          tabBarIcon: ({ color, size }) => <Ionicons name="map-outline" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const user = useStore((s) => s.user);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.white,
          headerTitleStyle: { fontWeight: '600' },
        }}
      >
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Main" component={TabNavigator} options={{ headerShown: false }} />
            <Stack.Screen name="NewSurvey" component={NewSurveyScreen} options={{ title: 'New Survey' }} />
            <Stack.Screen name="SurveyDetail" component={SurveyDetailScreen} options={{ title: 'Survey Details' }} />
            <Stack.Screen name="AddTree" component={AddTreeScreen} options={{ title: 'Add Tree' }} />
            <Stack.Screen name="MapView" component={MapScreen} options={{ title: 'Tree Map' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
