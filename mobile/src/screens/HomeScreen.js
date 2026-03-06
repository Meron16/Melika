import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();

  const items = [
    { title: 'Submit an idea', subtitle: 'Startup idea incubator', screen: 'IdeaForm' },
    { title: 'My startups', subtitle: 'View and manage your ideas', screen: 'MyStartups' },
    { title: 'Co-founder matches', subtitle: 'AI-matched teams', screen: 'Matches' },
    { title: 'Find startups', subtitle: 'Join startups that need your skills', screen: 'Marketplace' },
    { title: 'My teams', subtitle: 'Teams you belong to', screen: 'MyTeams' },
    { title: 'Profile', subtitle: 'Edit profile and skills', screen: 'Profile' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.name || user?.email || 'there'}!</Text>
        <Text style={styles.hint}>Choose an option below.</Text>
      </View>
      {items.map((item) => (
        <TouchableOpacity
          key={item.screen}
          style={styles.card}
          onPress={() => navigation.navigate(item.screen)}
          activeOpacity={0.7}
        >
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { padding: 20, paddingBottom: 8 },
  greeting: { fontSize: 20, fontWeight: '600', color: '#1a1a2e' },
  hint: { fontSize: 14, color: '#666', marginTop: 4 },
  card: { backgroundColor: '#fff', marginHorizontal: 20, marginVertical: 6, padding: 18, borderRadius: 12, borderWidth: 1, borderColor: '#eee' },
  cardTitle: { fontSize: 17, fontWeight: '600', color: '#1a1a2e' },
  cardSubtitle: { fontSize: 14, color: '#666', marginTop: 4 },
});
