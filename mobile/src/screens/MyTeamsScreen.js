import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function MyTeamsScreen() {
  const { getAuthHeader, apiUrl } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchList = async () => {
    try {
      const res = await fetch(apiUrl('/api/teams/me'), { headers: getAuthHeader() });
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
      ListEmptyComponent={<Text style={styles.empty}>You are not in any team yet. Check Co-founder matches or Find startups.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.meta}>{item.startup?.title} · {item.status}</Text>
          {item.members?.length > 0 && (
            <Text style={styles.members}>Members: {item.members.map((m) => m.user?.name || m.user?.email).filter(Boolean).join(', ')}</Text>
          )}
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
  members: { fontSize: 13, color: '#6366f1', marginTop: 4 },
});
