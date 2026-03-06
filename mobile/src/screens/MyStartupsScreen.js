import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function MyStartupsScreen() {
  const { getAuthHeader, apiUrl } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchList = async () => {
    try {
      const res = await fetch(apiUrl('/api/startups/me/list'), { headers: getAuthHeader() });
      const data = await res.ok ? res.json() : [];
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setList([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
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
      ListEmptyComponent={<Text style={styles.empty}>No startups yet. Submit an idea from Home.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.meta}>{item.stage} · {item.status}</Text>
          {item.feasibilityScore != null && <Text style={styles.score}>Feasibility: {(item.feasibilityScore * 100).toFixed(0)}%</Text>}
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
  score: { fontSize: 13, color: '#6366f1', marginTop: 4 },
});
