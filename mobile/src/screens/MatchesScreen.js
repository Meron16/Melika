import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function MatchesScreen() {
  const { getAuthHeader, apiUrl } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchList = async () => {
    try {
      const res = await fetch(apiUrl('/api/teams/matches'), { headers: getAuthHeader() });
      const data = await res.ok ? res.json() : [];
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const joinTeam = async (startupId) => {
    try {
      const res = await fetch(apiUrl('/api/teams/join'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ startupId }),
      });
      if (!res.ok) throw new Error('Failed to join');
      Alert.alert('Success', 'You joined the team.');
      fetchList();
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  useEffect(() => { fetchList(); }, []);
  const onRefresh = () => { setRefreshing(true); fetchList(); };

  if (loading) return <View style={styles.centered}><Text>Loading...</Text></View>;

  return (
    <FlatList
      data={list}
      keyExtractor={(item) => item.startup?.id || item.id || String(Math.random())}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      contentContainerStyle={styles.list}
      ListEmptyComponent={<Text style={styles.empty}>No co-founder matches yet. Add skills in Profile and wait for matching.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>{item.startup?.title}</Text>
          <Text style={styles.meta}>Match score: {(item.score * 100).toFixed(0)}%</Text>
          {!item.accepted && (
            <TouchableOpacity style={styles.button} onPress={() => joinTeam(item.startup?.id)}>
              <Text style={styles.buttonText}>Join team</Text>
            </TouchableOpacity>
          )}
          {item.accepted && <Text style={styles.joined}>Joined</Text>}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 20, paddingBottom: 40 },
  empty: { textAlign: 'center', color: '#666', marginTop: 24 },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#eee' },
  title: { fontSize: 17, fontWeight: '600', color: '#1a1a2e' },
  meta: { fontSize: 14, color: '#666', marginTop: 4 },
  button: { backgroundColor: '#6366f1', padding: 10, borderRadius: 8, marginTop: 8, alignSelf: 'flex-start' },
  buttonText: { color: '#fff', fontWeight: '600' },
  joined: { color: '#22c55e', marginTop: 8, fontWeight: '600' },
});
