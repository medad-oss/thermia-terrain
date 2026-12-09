import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from './types';
import { LoginScreen } from '../screens/LoginScreen';
import { TodayScreen } from '../screens/TodayScreen';
import { InterventionDetailScreen } from '../screens/InterventionDetailScreen';
import { ReportScreen } from '../screens/ReportScreen';
import { PhotoScreen } from '../screens/PhotoScreen';
import { SignatureScreen } from '../screens/SignatureScreen';
import { RecapScreen } from '../screens/RecapScreen';
import { ClientAbsentScreen } from '../screens/ClientAbsentScreen';
import { SyncQueueScreen } from '../screens/SyncQueueScreen';
import { HelpScreen } from '../screens/HelpScreen';
import { SuccessScreen } from '../screens/SuccessScreen';
import { colors, font, spacing } from '../theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.primary,
    text: colors.primary,
    border: colors.border,
  },
};

function Splash() {
  return (
    <View style={styles.splash}>
      <Ionicons name="flame" size={64} color={colors.action} />
      <Text style={[font.title, { color: colors.surface, marginTop: spacing.md }]}>Thermia Terrain</Text>
      <ActivityIndicator color={colors.action} style={{ marginTop: spacing.lg }} />
      <Text style={[font.caption, { color: '#C9D6E4', marginTop: spacing.sm }]}>Chargement de votre journée…</Text>
    </View>
  );
}

export function RootNavigator() {
  const { session, pret } = useApp();

  if (!pret) return <Splash />;

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        {!session ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="Today" component={TodayScreen} />
            <Stack.Screen name="Intervention" component={InterventionDetailScreen} />
            <Stack.Screen name="Report" component={ReportScreen} />
            <Stack.Screen name="Photos" component={PhotoScreen} />
            <Stack.Screen name="Signature" component={SignatureScreen} />
            <Stack.Screen name="Recap" component={RecapScreen} />
            <Stack.Screen name="ClientAbsent" component={ClientAbsentScreen} />
            <Stack.Screen name="SyncQueue" component={SyncQueueScreen} />
            <Stack.Screen name="Help" component={HelpScreen} />
            <Stack.Screen name="Success" component={SuccessScreen} options={{ gestureEnabled: false }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
