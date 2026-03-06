import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function IdeaFormScreen({ navigation }) {
  const { getAuthHeader, apiUrl } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('create'); // create | draft

  const submit = async (isDraft = false) => {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Missing fields', 'Please enter title and description.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/startups'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ title: title.trim(), description: description.trim(), category: category.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create');
      if (isDraft) {
        Alert.alert('Saved', 'Idea saved as draft. Submit when ready from My startups.');
      } else {
        const subRes = await fetch(apiUrl(`/api/startups/${data.id}/submit`), {
          method: 'POST',
          headers: getAuthHeader(),
        });
        if (!subRes.ok) throw new Error('Submit failed');
        Alert.alert('Submitted', 'Your idea has been submitted for validation.');
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          placeholder="Startup title"
          value={title}
          onChangeText={setTitle}
          style={styles.input}
        />
        <Text style={styles.label}>Description</Text>
        <TextInput
          placeholder="Describe your idea..."
          value={description}
          onChangeText={setDescription}
          style={[styles.input, styles.textArea]}
          multiline
          numberOfLines={6}
        />
        <Text style={styles.label}>Category (optional)</Text>
        <TextInput
          placeholder="e.g. tech, micro, retail"
          value={category}
          onChangeText={setCategory}
          style={styles.input}
        />
        <TouchableOpacity style={styles.primaryButton} onPress={() => submit(false)} disabled={loading}>
          <Text style={styles.primaryButtonText}>{loading ? 'Submitting...' : 'Submit for validation'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => submit(true)} disabled={loading}>
          <Text style={styles.secondaryButtonText}>Save as draft</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  form: { padding: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 16, backgroundColor: '#fff' },
  textArea: { minHeight: 120, textAlignVertical: 'top' },
  primaryButton: { backgroundColor: '#6366f1', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  primaryButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  secondaryButton: { padding: 14, alignItems: 'center', marginTop: 8 },
  secondaryButtonText: { color: '#6366f1', fontSize: 16 },
});
