import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function MarketplaceScreen() {
  const { getAuthHeader, apiUrl } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchList = async () => {
    try {
      const res = await fetch(apiUrl('/api/marketplace/startups'));
      const data = await res.ok ? res.json() : [];
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const apply = async (startupId) => {
    try {
      const res = await fetch(apiUrl('/api/marketplace/join-request'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ startupId }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Failed');
      }
      Alert.alert('Applied', 'Your request was sent to the startup.');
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
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      contentContainerStyle={styles.list}
      ListEmptyComponent={<Text style={styles.empty}>No startups in marketplace yet.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.meta}>{item.category} · {item.stage}</Text>
          {item.needs?.length > 0 && (
            <Text style={styles.skills}>Needs: {item.needs.map((n) => n.skill?.name).filter(Boolean).join(', ')}</Text>
          )}
          <TouchableOpacity style={styles.button} onPress={() => apply(item.id)}>
            <Text style={styles.buttonText}>Apply to join</Text>
          </TouchableOpacity>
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
  skills: { fontSize: 13, color: '#6366f1', marginTop: 4 },
  button: { backgroundColor: '#6366f1', padding: 10, borderRadius: 8, marginTop: 8, alignSelf: 'flex-start' },
  buttonText: { color: '#fff', fontWeight: '600' },
});
