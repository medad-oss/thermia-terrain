import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store/AppContext';
import type { RootStackParamList, TabParamList } from './types';
import { LoginScreen } from '../screens/LoginScreen';
import { TodayScreen } from '../screens/TodayScreen';
import { CalendrierScreen } from '../screens/CalendrierScreen';
import { SosScreen } from '../screens/SosScreen';
import { CompteScreen } from '../screens/CompteScreen';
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

const Pile = createNativeStackNavigator<RootStackParamList>();
const Onglets = createBottomTabNavigator<TabParamList>();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
  },
};

const optionsPile = {
  headerShown: false,
  contentStyle: { backgroundColor: colors.background },
  animation: 'slide_from_right' as const,
};

function Splash() {
  return (
    <View style={styles.splash}>
      <Ionicons name="flame" size={64} color={colors.surface} />
      <Text style={[font.display, { color: colors.surface, marginTop: spacing.md }]}>Thermia Terrain</Text>
      <ActivityIndicator color={colors.surface} style={{ marginTop: spacing.lg }} />
      <Text style={[font.caption, { color: '#D7E3F0', marginTop: spacing.sm }]}>Chargement de votre journée…</Text>
    </View>
  );
}

/** Parcours complet d'une intervention, disponible depuis Accueil et Calendrier. */
function ecransIntervention() {
  return (
    <>
      <Pile.Screen name="Intervention" component={InterventionDetailScreen} />
      <Pile.Screen name="Report" component={ReportScreen} />
      <Pile.Screen name="Photos" component={PhotoScreen} />
      <Pile.Screen name="Signature" component={SignatureScreen} />
      <Pile.Screen name="Recap" component={RecapScreen} />
      <Pile.Screen name="ClientAbsent" component={ClientAbsentScreen} />
      <Pile.Screen name="Success" component={SuccessScreen} options={{ gestureEnabled: false }} />
    </>
  );
}

function PileAccueil() {
  return (
    <Pile.Navigator screenOptions={optionsPile}>
      <Pile.Screen name="Today" component={TodayScreen} />
      {ecransIntervention()}
      <Pile.Screen name="SyncQueue" component={SyncQueueScreen} />
    </Pile.Navigator>
  );
}

function PileCalendrier() {
  return (
    <Pile.Navigator screenOptions={optionsPile}>
      <Pile.Screen name="Calendrier" component={CalendrierScreen} />
      {ecransIntervention()}
    </Pile.Navigator>
  );
}

function PileSos() {
  return (
    <Pile.Navigator screenOptions={optionsPile}>
      <Pile.Screen name="SOS" component={SosScreen} />
      <Pile.Screen name="ClientAbsent" component={ClientAbsentScreen} />
    </Pile.Navigator>
  );
}

function PileCompte() {
  return (
    <Pile.Navigator screenOptions={optionsPile}>
      <Pile.Screen name="Compte" component={CompteScreen} />
      <Pile.Screen name="Help" component={HelpScreen} />
    </Pile.Navigator>
  );
}

const ICONES: Record<keyof TabParamList, keyof typeof Ionicons.glyphMap> = {
  Accueil: 'home-outline',
  Calendrier: 'calendar-outline',
  SOS: 'alert-circle-outline',
  Synchronisation: 'cloud-upload-outline',
  Compte: 'person-circle-outline',
};

export function RootNavigator() {
  const { session, pret, enAttente, synchronisation } = useApp();

  if (!pret) return <Splash />;

  if (!session) {
    return (
      <NavigationContainer theme={theme}>
        <Pile.Navigator screenOptions={optionsPile}>
          <Pile.Screen name="Login" component={LoginScreen} />
        </Pile.Navigator>
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer theme={theme}>
      <Onglets.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingTop: 6,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
          tabBarIcon: ({ color }) => (
            <Ionicons
              name={route.name === 'Synchronisation' && synchronisation ? 'sync' : ICONES[route.name]}
              size={24}
              color={color}
            />
          ),
        })}
      >
        <Onglets.Screen name="Accueil" component={PileAccueil} />
        <Onglets.Screen name="Calendrier" component={PileCalendrier} />
        <Onglets.Screen name="SOS" component={PileSos} />
        <Onglets.Screen
          name="Synchronisation"
          component={SyncQueueScreen}
          options={{
            tabBarBadge: enAttente > 0 ? (enAttente > 9 ? '9+' : enAttente) : undefined,
            tabBarBadgeStyle: { backgroundColor: colors.primary, color: colors.surface, fontSize: 10 },
          }}
        />
        <Onglets.Screen name="Compte" component={PileCompte} />
      </Onglets.Navigator>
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
