import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';

export default function ThemeToggle({ isOn, onToggle }) {
  return (
    <TouchableOpacity 
      activeOpacity={0.8} 
      onPress={onToggle} // This must trigger the function passed from App.js
      style={styles.container}
    >
      <View style={[styles.track, { backgroundColor: isOn ? '#3b82f6' : '#d1d5db' }]}>
        <View style={[styles.thumb, { alignSelf: isOn ? 'flex-end' : 'flex-start' }]} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { padding: 5 },
  track: { width: 44, height: 24, borderRadius: 12, padding: 2, justifyContent: 'center' },
  thumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: 'white', shadowColor: '#000', shadowOpacity: 0.2, elevation: 2 }
});