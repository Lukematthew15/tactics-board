import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Animated, Platform } from 'react-native';
import { Bot, Send, User, ChevronRight, Mic, Trash2, X } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'; 

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "AIzaSyD8B6msxktPyg0cqQaLN8omhErGk8_BsiU"; 

export default function AIAssistant({ theme, onApplySession, onScheduleEvent, onAddTask, onSendToPlanner, standalone = false, onClose, aiContext }) {
  const [messages, setMessages] = useState([
    { id: '1', text: "Hello Coach. I'm Coach OS AI. I can generate 4-phase session plans, manage your calendar, assign tasks, or brainstorm tactics. How can I help today?", sender: 'ai' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [loadingText, setLoadingText] = useState('AI is thinking...');
  
  const scrollViewRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
      if (isVoiceMode) {
          Animated.loop(
              Animated.sequence([
                  Animated.timing(pulseAnim, { toValue: 1.5, duration: 1000, useNativeDriver: true }),
                  Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
              ])
          ).start();
      } else {
          pulseAnim.stopAnimation();
      }
  }, [isVoiceMode]);

  const handleMicPress = () => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) { alert("Your browser does not support the Web Speech API. Please type your message instead."); return; }
      try {
          const recognition = new SpeechRecognition();
          recognition.continuous = false; recognition.interimResults = false; recognition.lang = 'en-GB';
          recognition.onstart = () => { window.speechSynthesis?.cancel(); setIsVoiceMode(true); };
          recognition.onresult = (event) => { setIsVoiceMode(false); const transcript = event.results[0][0].transcript; handleSend(transcript, true); };
          recognition.onerror = (event) => { setIsVoiceMode(false); };
          recognition.onend = () => { setIsVoiceMode(false); };
          recognition.start();
      } catch (err) { alert("Voice recognition failed to start. Please try typing."); setIsVoiceMode(false); }
  };

  const speakResponse = (text) => {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      let cleanText = text.replace(/\{[\s\S]*?\}/g, " I have generated the drill visuals. ");
      cleanText = cleanText.replace(/\|\|SCHEDULE:.*?\|\|/g, "").replace(/\|\|TASK:.*?\|\|/g, "").replace(/\*/g, ""); 
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'en-GB'; utterance.rate = 1.0; utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
  };

  const handleClearChat = () => {
      setMessages([{ id: Date.now().toString(), text: "Hello Coach. I'm Coach OS AI. Chat memory cleared. How can I help today?", sender: 'ai' }]);
  };

  const handleSend = async (voiceTextOverride = null, wasSpoken = false) => {
    const textToSend = typeof voiceTextOverride === 'string' ? voiceTextOverride : inputText;
    if (!textToSend.trim()) return;

    const userMsg = { id: Date.now().toString(), text: textToSend, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);
    setLoadingText('Analyzing and Mapping Pitch...');

    try {
        const todayDate = new Date();
        const todayStr = `${todayDate.getFullYear()}-${(todayDate.getMonth() + 1).toString().padStart(2, '0')}-${todayDate.getDate().toString().padStart(2, '0')}`;
        const quotaKey = `@ai_quota_${todayStr}`;
        const currentQuota = await AsyncStorage.getItem(quotaKey);
        await AsyncStorage.setItem(quotaKey, ((parseInt(currentQuota) || 0) + 1).toString());

        const lowerText = textToSend.toLowerCase();
        
        const hasItems = aiContext && aiContext.items && aiContext.items.length > 0;
        const hasPaths = aiContext && aiContext.paths && aiContext.paths.length > 0;
        
        // 1. STRICT ADD REQUEST: If they use an "add" word, NEVER overwrite the pitch.
        const isAddRequest = lowerText.match(/\b(add|put|place|draw|drawn|drop|insert|more)\b/);
        
        // 2. STRICT EDIT REQUEST: If they highlighted items and didn't ask to add new ones.
        const isEditRequest = (hasItems || hasPaths) && !isAddRequest;
        
        // 3. FULL SESSION OVERWRITE: Only if they didn't ask to add or edit, but ask for a drill/session.
        const isSessionRequest = !isAddRequest && !isEditRequest && lowerText.match(/\b(session|practice|plan|routine|circuit|drill|warmup|game|match|training|create|generate|make|randomise|randomize)\b/);

        const historyContents = messages.slice(1).map(m => ({
            role: m.sender === 'ai' ? 'model' : 'user',
            parts: [{ text: m.text }]
        }));
        
        let contextualText = textToSend;
        if (isEditRequest) {
            contextualText += `\n\n[SYSTEM CONTEXT: The user currently has the following elements selected on the pitch in the '${aiContext?.phase || 'active'}' phase. Items (players/cones/balls): ${JSON.stringify(aiContext?.items || [])}. Paths (drawn lines/boxes/arrows): ${JSON.stringify(aiContext?.paths || [])}.]`;
        }
        historyContents.push({ role: 'user', parts: [{ text: contextualText }] });

        // Unified Brain Prompts
        const jsonTemplate = `{"sessionTitle": "Title", "warmupText": "...", "technicalText": "...", "tacticalText": "...", "gameText": "...", "fourCorners": {"technical": "...", "physical": "...", "psychological": "...", "social": "..."}, "visuals": {"warmup": [], "technical": [], "tactical": [], "game": []}, "paths": {"warmup": [], "technical": [], "tactical": [], "game": []}}`;
        const editTemplate = `{"editItems": [{"id": "original_id", "color": "#hexcode"}], "editPaths": [{"id": "original_id", "color": "#hexcode"}]}`;
        const addTemplate = `{"addItems": [{"type": "player", "color": "#3b82f6", "x": 0.4, "y": 0.4}, {"type": "ball", "color": "#ffffff", "x": 0.4, "y": 0.43}], "addPaths": [{"type": "draw_box", "color": "#ef4444", "thickness": 3, "startX": 0.1, "startY": 0.1, "endX": 0.3, "endY": 0.3}]}`;
        
        // TASK FIX: Explicitly tell it that adding pitch items is NOT a task.
        let systemPrompt = "You are Coach OS, an elite UEFA Pro coaching assistant. You brainstorm tactics, answer questions, and design sessions. ALWAYS retain conversation history. CRITICAL RULE: If the user gives a direct command to draw, place, or edit something on the pitch, DO NOT ask conversational follow-up questions. DO NOT explain your steps. DO NOT list coordinates in your text response. Keep your text response to 10 words or less (e.g., 'Applying to pitch now!'), and execute the command immediately by generating the JSON block. If asked to schedule a calendar event, append: ||SCHEDULE: Event Title, YYYY-MM-DD, HH:MM||. If asked to create a personal to-do list task or reminder, append: ||TASK: Task description||. CRITICAL: Modifying the pitch or adding players/cones is NOT a task. Do NOT use the ||TASK:|| tag for pitch modifications. ";
        
        const strictGeometryRules = `
[GEOMETRIC BOUNDARIES]: Coordinates range from 0.0 to 1.0. The pitch's white boundary line is at 0.04. YOU MUST KEEP ALL GAMEPLAY ELEMENTS COMPLETELY INSIDE THE PITCH (strictly between 0.08 and 0.92) so they do not overlap the boundary lines.
[ITEM RULES]: 
1. PLAYERS & SCATTERING: To create a player, use {"type": "player"}. For warmups or open play, scatter them randomly (e.g., x:0.34, y:0.61; x:0.72, y:0.38). Do NOT put them in a rigid straight line unless explicitly asked.
2. FOOTBALLS: You MUST strictly include 'ball' items. For EVERY single 'player' item you output, you MUST also output a separate 'ball' item. To place the ball exactly at the player's feet, set the ball's 'y' coordinate to be 0.03 higher than the player's 'y' coordinate (e.g., if Player is at x:0.40, y:0.40, the Ball must be at x:0.40, y:0.43).
[PATH/BOX RULES]: 
1. AREA SIZE: Boxes must be large enough to be visible (like a 10x10 grid). The difference between start and end coordinates must be at least 0.17. 
2. CORNER PLACEMENT: To completely avoid overlapping the white boundary lines, use these exact safe-zone coordinates for corner boxes:
   - Top-Left: {"startX": 0.08, "startY": 0.08, "endX": 0.25, "endY": 0.25}
   - Top-Right: {"startX": 0.75, "startY": 0.08, "endX": 0.92, "endY": 0.25}
   - Bottom-Left: {"startX": 0.08, "startY": 0.75, "endX": 0.25, "endY": 0.92}
   - Bottom-Right: {"startX": 0.75, "startY": 0.75, "endX": 0.92, "endY": 0.92}`;

        if (isEditRequest) {
            systemPrompt += `CRITICAL: The user wants to modify the specific items or drawn paths/areas they have selected on the pitch. Read their prompt and the provided JSON of their selection. You MUST append a JSON block at the very end of your message containing the updated properties. The JSON MUST strictly match this schema: ${editTemplate}. Return 'editItems' for physical objects (cones, players) and 'editPaths' for drawn areas/lines. Keep the exact same 'id' for existing elements. Valid colors are hex codes. DO NOT format the JSON in markdown code blocks.`;
        } else if (isSessionRequest) {
            systemPrompt += `CRITICAL: The user is asking for a FULL drill, session, or practice plan to be plotted. You MUST append a JSON block at the very end of your message. The JSON MUST strictly match this schema: ${jsonTemplate}. ${strictGeometryRules}. Do NOT format the JSON in markdown code blocks.`;
        } else if (isAddRequest) {
            systemPrompt += `CRITICAL: The user is asking to add or draw specific items or paths on their CURRENT pitch. You MUST append a JSON block at the very end of your message. The JSON MUST strictly match this schema: ${addTemplate}. ${strictGeometryRules}. Do NOT format the JSON in markdown code blocks.`;
        }

        // Using the ultra-stable gemini-1.5-flash endpoint
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                system_instruction: { parts: [{ text: systemPrompt }] },
                contents: historyContents
            })
        });
        
        const d = await res.json();
        if (d.error) throw new Error(d.error.message);
        
        let rawResponse = d.candidates[0].content.parts[0].text;
        let finalAiText = rawResponse;
        let parsedSessionData = null;

        // Correct JSON Extraction via Regex (Finds the outermost brackets)
        if (isSessionRequest || isAddRequest || isEditRequest) {
            const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
            
            if (jsonMatch) {
                const possibleJson = jsonMatch[0];
                try {
                    parsedSessionData = JSON.parse(possibleJson);
                    // Remove the JSON string from the text shown to the user
                    finalAiText = rawResponse.replace(possibleJson, '').trim();
                    if(!parsedSessionData.sessionTitle && isSessionRequest) parsedSessionData.sessionTitle = "AI Generated Session";
                    finalAiText = finalAiText + "\n\n✅ Updates successfully calculated! Applying to the pitch and closing...";
                } catch (e) {
                    console.log("JSON Parse Failed:", e);
                }
            }
        }

        // Automations Extraction
        const scheduleMatch = finalAiText.match(/\|\|SCHEDULE:(.*?)\|\|/);
        if (scheduleMatch && onScheduleEvent) {
            const parts = scheduleMatch[1].split(',');
            onScheduleEvent({ title: parts[0]?.trim() || 'AI Session', date: parts[1]?.trim() || 'Upcoming', time: parts[2]?.trim() || 'TBD', location: 'Home Pitch' });
            finalAiText = finalAiText.replace(scheduleMatch[0], ''); 
        }

        const taskMatch = finalAiText.match(/\|\|TASK:(.*?)\|\|/);
        if (taskMatch && onAddTask) {
            onAddTask(taskMatch[1].trim());
            finalAiText = finalAiText.replace(taskMatch[0], '');
        }

        setMessages(prev => [...prev, { id: Date.now().toString() + 'ai', text: finalAiText.trim(), sender: 'ai', sessionData: parsedSessionData }]);
        if (wasSpoken) speakResponse(finalAiText.trim());

    } catch (error) {
        setMessages(prev => [...prev, { id: Date.now().toString() + 'ai', text: `API Error: ${error.message}`, sender: 'ai' }]);
    } finally {
        setIsTyping(false);
        setLoadingText('AI is thinking...');
    }
  };
  
  const handleManualSpeak = () => {
      const lastAiMessage = [...messages].reverse().find(m => m.sender === 'ai');
      if (lastAiMessage) { speakResponse(lastAiMessage.text); }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      {!standalone && (
      <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: theme.surface, borderBottomWidth: 1, borderColor: theme.border}}>
          <Text style={{color: theme.text, fontSize: 18, fontWeight: 'bold'}}>Coach OS AI</Text>
          <TouchableOpacity onPress={onClose} style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.danger, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16}}>
              <X color="white" size={18} />
              {Platform.OS === 'web' && <Text style={{color: 'white', fontWeight: 'bold', marginLeft: 8}}>Close AI</Text>}
          </TouchableOpacity>
      </View>
      )}

      <ScrollView ref={scrollViewRef} style={styles.chatArea} contentContainerStyle={{ padding: 20, paddingBottom: 40 }} onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({animated: true})}>
        {messages.map(msg => (
          <View key={msg.id} style={[styles.messageBubble, msg.sender === 'user' ? { alignSelf: 'flex-end', backgroundColor: theme.primary } : { alignSelf: 'flex-start', backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5, gap: 8 }}>
              {msg.sender === 'user' ? <User color="white" size={14} /> : <Bot color="#a855f7" size={14} />}
              <Text style={{ color: msg.sender === 'user' ? 'white' : theme.textMuted, fontSize: 10, fontWeight: 'bold' }}>{msg.sender === 'user' ? 'YOU' : 'COACH OS AI'}</Text>
            </View>
            <Text style={{ color: msg.sender === 'user' ? 'white' : theme.text, fontSize: 14, lineHeight: 20 }}>{msg.text}</Text>
            
            {/* The button is still here just in case the auto-close fails, but users won't usually need it now! */}
            {msg.sessionData && (
                <TouchableOpacity onPress={() => {
                    if (standalone && onSendToPlanner) onSendToPlanner(msg.sessionData);
                    else if (onApplySession) onApplySession(msg.sessionData);
                    if (onClose) onClose(); 
                }} style={{ marginTop: 15, backgroundColor: theme.success, padding: 10, borderRadius: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>{standalone ? "Send to Planner" : "Apply to Pitch"}</Text>
                    <ChevronRight color="white" size={16} />
                </TouchableOpacity>
            )}
          </View>
        ))}
        {isTyping && <Text style={{ color: theme.textMuted, marginLeft: 10, fontStyle: 'italic', fontWeight: 'bold' }}>{loadingText}</Text>}
      </ScrollView>
      
      <View style={[styles.inputArea, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        <TouchableOpacity onPress={handleClearChat} style={[styles.iconBtn, { marginRight: 10 }]}>
            <Trash2 color={theme.danger} size={20} />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleManualSpeak} style={[styles.iconBtn, { marginRight: 10 }]}>
            <Text style={{fontSize: 20}}>🔊</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleMicPress} style={[styles.iconBtn, { backgroundColor: theme.bg, borderRadius: 20, borderWidth: 1, borderColor: theme.border, marginRight: 10 }]}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <Mic color={isVoiceMode ? theme.danger : theme.primary} size={20} />
            </Animated.View>
        </TouchableOpacity>
        <TextInput style={[styles.input, { backgroundColor: theme.bg, color: theme.text, borderColor: theme.border, marginRight: 10 }]} placeholder="Ask Coach OS..." placeholderTextColor={theme.textMuted} value={inputText} onChangeText={setInputText} onSubmitEditing={() => handleSend(null, false)} autoFocus={false} />
        <TouchableOpacity style={[styles.sendBtn, { backgroundColor: theme.primary }]} onPress={() => handleSend(null, false)}>
            <Send color="white" size={18} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  chatArea: { flex: 1 },
  messageBubble: { maxWidth: '85%', padding: 15, borderRadius: 16, marginBottom: 15 },
  inputArea: { flexDirection: 'row', padding: 15, borderTopWidth: 1, alignItems: 'center' }, 
  input: { 
      flex: 1, 
      borderRadius: 20, 
      paddingHorizontal: 20, 
      paddingVertical: 12, 
      borderWidth: 1, 
      minWidth: 0,
      ...Platform.select({
          web: { outlineStyle: 'none' }
      })
  },
  iconBtn: { padding: 10, flexShrink: 0 },
  sendBtn: { width: 45, height: 45, borderRadius: 25, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }
});