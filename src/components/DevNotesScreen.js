import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, TextInput, useWindowDimensions } from 'react-native';
import { ArrowLeft, Send, Bug, Lightbulb, CheckCircle } from 'lucide-react-native';
import ThemeToggle from './ThemeToggle';

export default function DevNotesScreen({ theme, isDarkMode, toggleTheme, onNavigate }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const [feedbackType, setFeedbackType] = useState('bug'); // 'bug' or 'feature'
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
      if (!feedbackText.trim()) return;
      // In Phase 2, this will save to the Firebase database!
      console.log(`Submitting ${feedbackType}:`, feedbackText);
      setIsSubmitted(true);
      setFeedbackText('');
      setTimeout(() => setIsSubmitted(false), 3000); // Reset after 3 seconds
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
                <TouchableOpacity onPress={() => onNavigate('home')} style={[styles.backBtn, { borderColor: theme.border }]}><ArrowLeft color={theme.text} size={24} /></TouchableOpacity>
                <View>
                    <Text style={[styles.title, { color: theme.text }]}>Dev Notes & Feedback</Text>
                    <Text style={{ color: theme.textMuted, fontSize: 16, marginTop: 5 }}>Beta Testing Hub v1.0.0</Text>
                </View>
            </View>
            <ThemeToggle isOn={isDarkMode} onToggle={toggleTheme} theme={theme} />
        </View>

        <View style={[styles.workspace, isDesktop && styles.workspaceDesktop]}>
            
            {/* LEFT COLUMN: Changelog & Known Issues */}
            <ScrollView style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border, flex: 1 }]}>
                <Text style={{ color: theme.text, fontSize: 20, fontWeight: 'bold', marginBottom: 20 }}>What's New in Beta</Text>
                
                <View style={styles.updateCard}>
                    <Text style={[styles.updateDate, { color: theme.primary }]}>Latest Update</Text>
                    <Text style={{ color: theme.text, fontSize: 15, lineHeight: 22, marginTop: 5 }}>
                        • Added AI Assistant with 4-phase session generation.{'\n'}
                        • Integrated Calendar task scheduling.{'\n'}
                        • Multi-page PDF Export engine fully operational.{'\n'}
                        • Item Rotation added to Session Planner.
                    </Text>
                </View>

                <Text style={{ color: theme.text, fontSize: 20, fontWeight: 'bold', marginTop: 30, marginBottom: 15 }}>Known Issues</Text>
                <Text style={{ color: theme.textMuted, fontSize: 15, lineHeight: 22 }}>
                    • Cloud saving is currently being built (currently uses local storage).{'\n'}
                    • Mobile touch events on Safari occasionally require a double tap.
                </Text>
            </ScrollView>

            {/* RIGHT COLUMN: Feedback Form */}
            <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border, flex: 1.2 }]}>
                <Text style={{ color: theme.text, fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>Submit Feedback</Text>
                <Text style={{ color: theme.textMuted, marginBottom: 25 }}>Help us improve Coach OS. Report a bug you found or request a new feature for the next update.</Text>

                <View style={{ flexDirection: 'row', gap: 15, marginBottom: 20 }}>
                    <TouchableOpacity 
                        onPress={() => setFeedbackType('bug')}
                        style={[styles.typeBtn, { borderColor: feedbackType === 'bug' ? theme.danger : theme.border, backgroundColor: feedbackType === 'bug' ? theme.danger + '20' : 'transparent' }]}
                    >
                        <Bug color={feedbackType === 'bug' ? theme.danger : theme.textMuted} size={20} />
                        <Text style={{ color: feedbackType === 'bug' ? theme.danger : theme.text, fontWeight: 'bold' }}>Report a Bug</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        onPress={() => setFeedbackType('feature')}
                        style={[styles.typeBtn, { borderColor: feedbackType === 'feature' ? theme.primary : theme.border, backgroundColor: feedbackType === 'feature' ? theme.primary + '20' : 'transparent' }]}
                    >
                        <Lightbulb color={feedbackType === 'feature' ? theme.primary : theme.textMuted} size={20} />
                        <Text style={{ color: feedbackType === 'feature' ? theme.primary : theme.text, fontWeight: 'bold' }}>Feature Request</Text>
                    </TouchableOpacity>
                </View>

                <TextInput 
                    style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text }]}
                    placeholder={feedbackType === 'bug' ? "Describe the bug and how to trigger it..." : "Describe the feature you'd like to see..."}
                    placeholderTextColor={theme.textMuted}
                    multiline
                    value={feedbackText}
                    onChangeText={setFeedbackText}
                />

                <TouchableOpacity 
                    onPress={handleSubmit} 
                    style={[styles.submitBtn, { backgroundColor: isSubmitted ? theme.success : theme.primary }]}
                >
                    {isSubmitted ? <CheckCircle color="white" size={20} /> : <Send color="white" size={20} />}
                    <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
                        {isSubmitted ? "Feedback Sent!" : "Submit to Developer"}
                    </Text>
                </TouchableOpacity>

            </View>

        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 30 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  backBtn: { padding: 10, borderRadius: 12, borderWidth: 1 },
  title: { fontSize: 32, fontWeight: '900', letterSpacing: -1 },
  workspace: { flex: 1, gap: 20 },
  workspaceDesktop: { flexDirection: 'row' },
  panel: { borderRadius: 24, borderWidth: 1, padding: 30 },
  updateCard: { backgroundColor: 'rgba(150,150,150,0.1)', padding: 20, borderRadius: 16 },
  updateDate: { fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  typeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 15, borderRadius: 12, borderWidth: 1 },
  input: { flex: 1, borderWidth: 1, borderRadius: 16, padding: 20, fontSize: 16, textAlignVertical: 'top', minHeight: 200, marginBottom: 20 },
  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 18, borderRadius: 16 }
});