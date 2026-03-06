import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import IdeaFormScreen from './src/screens/IdeaFormScreen';
import MyStartupsScreen from './src/screens/MyStartupsScreen';
import MatchesScreen from './src/screens/MatchesScreen';
import MarketplaceScreen from './src/screens/MarketplaceScreen';
import MyTeamsScreen from './src/screens/MyTeamsScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Stack = createNativeStackNavigator();

function AppStack() {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#1a1a2e' }, headerTintColor: '#fff' }}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Code H.E.R' }} />
      <Stack.Screen name="IdeaForm" component={IdeaFormScreen} options={{ title: 'Submit idea' }} />
      <Stack.Screen name="MyStartups" component={MyStartupsScreen} options={{ title: 'My startups' }} />
      <Stack.Screen name="Matches" component={MatchesScreen} options={{ title: 'Co-founder matches' }} />
      <Stack.Screen name="Marketplace" component={MarketplaceScreen} options={{ title: 'Find startups' }} />
      <Stack.Screen name="MyTeams" component={MyTeamsScreen} options={{ title: 'My teams' }} />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppStack />
      </NavigationContainer>
    </AuthProvider>
  );
}
