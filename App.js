import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, Platform, ScrollView, StatusBar, useWindowDimensions, ActivityIndicator, Modal, Alert, KeyboardAvoidingView, Switch, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FilePlus, Bot, Folder, Calendar as CalendarIcon, CircleIcon, Trash2, Plus, Power, ShieldCheck, Home, TerminalSquare, ChevronLeft, ChevronRight, Users, Cloud, CloudOff, RefreshCw, Search, Menu, LayoutDashboard, MessageSquare, X, Send, Hash, Monitor, PlayCircle, PenTool, Info, Bug, CloudRain, Sun, Moon, Cloud as CloudIcon, Zap, Ban, ArrowLeft, ArrowRight, ThumbsUp, BarChart2, UserCircle, Settings, Clock, Timer, FolderPlus, FolderOpen, CalendarDays, BookOpen, LogOut, Square, Play, RotateCcw, Activity, FileText, MoveRight, EyeOff, PlusCircle, Maximize, Minimize2, Edit3, Lightbulb, Smile, Save, Globe } from 'lucide-react-native';

import SessionPlanner from './src/components/SessionPlanner';
import AIAssistant from './src/components/AIAssistant'; 

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { getFirestore, collection, getDocs, getDoc, doc, setDoc, deleteDoc, addDoc, query, orderBy, onSnapshot } from 'firebase/firestore';

const firebaseConfig = { apiKey: "AIzaSyAdfF0cxNL1e1e-NQzcUxauCYLAWF2BsuA", authDomain: "my-session-planner-686e7.firebaseapp.com", databaseURL: "https://my-session-planner-686e7-default-rtdb.firebaseio.com", projectId: "my-session-planner-686e7", storageBucket: "my-session-planner-686e7.firebasestorage.app", messagingSenderId: "126380601943", appId: "1:126380601943:web:65f508b847506e0201a912" };
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp(); 
const auth = getAuth(app); 
const firestoreDb = getFirestore(app);

const webOutline = Platform.OS === 'web' ? { outlineStyle: 'none' } : {};
const safeAlert = (msg) => { if (Platform.OS === 'web' && typeof window !== 'undefined') { window.alert(msg); } else { Alert.alert("Notice", msg); } };
const safeConfirm = (title, msg, onConfirm) => { if (Platform.OS === 'web' && typeof window !== 'undefined') { if (window.confirm(msg)) onConfirm(); } else { Alert.alert(title, msg, [{ text: "Cancel", style: "cancel" }, { text: "Confirm", onPress: onConfirm }]); } };

const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); 

const generateCalendarDays = (monthOffset) => { 
  const d = new Date(); d.setMonth(d.getMonth() + monthOffset); 
  const year = d.getFullYear(); const month = d.getMonth(); 
  const daysInMonth = new Date(year, month + 1, 0).getDate(); 
  const firstDay = new Date(year, month, 1).getDay(); 
  let days = []; 
  for(let i=0; i<(firstDay === 0 ? 6 : firstDay - 1); i++) days.push(null); 
  for(let i=1; i<=daysInMonth; i++) days.push({ day: i, month: month+1, year }); 
  return { year, month, days, monthName: d.toLocaleString('default', { month: 'long' }) }; 
};

const getWeekDates = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d.setDate(diff));
    return Array.from({ length: 7 }).map((_, i) => {
        const nextDay = new Date(monday);
        nextDay.setDate(monday.getDate() + i);
        return nextDay;
    });
};

const isToday = (dObj) => { if (!dObj) return false; const td = new Date(); return dObj.day === td.getDate() && dObj.month === (td.getMonth() + 1) && dObj.year === td.getFullYear(); };

const EVENT_CATEGORIES = [
    { id: 'training', label: 'Training Session', color: '#3b82f6' },
    { id: 'match', label: 'Match Day', color: '#ef4444' },
    { id: 'admin', label: 'Admin / Meeting', color: '#8b5cf6' },
    { id: 'task', label: 'Task / Note', color: '#f59e0b' },
    { id: 'personal', label: 'Personal', color: '#10b981' }
];

const PRO_IDEAS = [
    "4v1 Rondo: 1-touch limit for outside players.", "3-Team Tournament: Winner stays on, 3 min games.",
    "Attacking Overloads: 3v2 transition to goal.", "Passing Y-Drill: Focus on the third-man run.",
    "Defensive Shape: 4 defenders vs 6 attackers.", "Conditioned Game: Goals only count after 5 passes.",
    "Counter-Attack: Score within 8 seconds of winning the ball.", "Shooting Circuit: Cut-back crosses from the byline.",
    "1v1 Gauntlet: Continuous 1v1s to mini goals.", "Possession Box: 5v5 inside, 4 neutral bumpers outside.",
    "Overlap Patterns: Fullbacks overlapping wingers.", "High Press: 6 attackers trying to win ball in final third.",
    "Playing out from the back: GK + 4 vs 3 high pressers.", "End-to-End: Man-marking all over the pitch.",
    "Switching Play: Pitch divided in 3, ball must visit all 3 zones."
];

const FUN_IDEAS = [
    "Pirate Ship: Coaches are 'pirates', players dribble across the deck avoiding them.",
    "Red Light, Green Light: Dribble on green, freeze with sole of foot on red.",
    "King of the Ring: Protect your ball while trying to kick others out of the grid.",
    "Sharks and Minnows: Minnows dribble across; Sharks try to tackle and knock balls out.",
    "Cops and Robbers: Robbers dribble through town; Cops try to pass their ball to hit Robbers' balls.",
    "Pac-Man: Dribble in a grid; one 'Pac-Man' without a ball tries to tag players.",
    "The Blob: One tagger; when they tag someone, they join hands and form a growing Blob.",
    "Volcanoes: Set up cones. Players must dribble and knock over 'volcanoes' (cones).",
    "Builders & Bulldozers: Builders stand cones up, Bulldozers knock them down. Time limit!",
    "Musical Cones: Like musical chairs, but dribbling. When music stops, find a cone.",
    "Catch the Tail: Tuck a bib in shorts. Dribble while trying to snatch others' tails.",
    "Star Wars: Dribble along the lines of the penalty area. Tagging game.",
    "Minefield: Grid full of cones (mines). Dribble through without touching any.",
    "Fox and the Hound: Pairs. Hound shadows the Fox's movements and dribbling path.",
    "Clean Your Room: Two halves. Kick all the balls from your 'room' into the other half.",
    "Tunnel Tag: Tagged players freeze with legs apart. Teammates pass a ball through to free them.",
    "Body Parts: Dribble around. Coach yells 'Knee!' and players must touch knee to ball.",
    "Traffic Jam: Call out '1st gear' (walk), '2nd gear' (jog), '3rd gear' (sprint), 'Crash' (stop).",
    "Secret Agent: Dribble to collect specific colored cones and return to base.",
    "Escape the Castle: Players must dribble past 'Guards' (defenders) to reach the safe zone.",
    "Hungry Hippos: Coaches hold bibs like mouths, try to drop them over players' balls.",
    "Zombie Tag: Taggers act like zombies. Dribblers must avoid being tagged.",
    "Animal Farm: Coach calls an animal; players dribble while making that animal's noise/move.",
    "Four Corners: Give each corner a color. Call a color, first to dribble there wins.",
    "Gate Crasher: Set up multiple cone gates. Score a point for every gate dribbled through in 1 min.",
    "Hospital Tag: If tagged, hold that body part. Tagged 3 times? Go to the 'hospital'."
];

const getIdeaTheme = (text, isDarkMode) => {
    const lower = text.toLowerCase();
    if (lower.includes('shoot') || lower.includes('goal') || lower.includes('attack') || lower.includes('finish') || lower.includes('score')) 
        return isDarkMode ? { bg: '#7f1d1d30', border: '#ef4444', text: '#fca5a5', label: 'Attacking' } : { bg: '#fee2e2', border: '#ef4444', text: '#b91c1c', label: 'Attacking' };
    if (lower.includes('defend') || lower.includes('press') || lower.includes('shape') || lower.includes('tackle')) 
        return isDarkMode ? { bg: '#1e3a8a30', border: '#3b82f6', text: '#93c5fd', label: 'Defending' } : { bg: '#eff6ff', border: '#3b82f6', text: '#1d4ed8', label: 'Defending' };
    if (lower.includes('pass') || lower.includes('possession') || lower.includes('rondo') || lower.includes('touch')) 
        return isDarkMode ? { bg: '#064e3b30', border: '#10b981', text: '#6ee7b7', label: 'Possession' } : { bg: '#dcfce7', border: '#10b981', text: '#047857', label: 'Possession' };
    if (lower.includes('fitness') || lower.includes('sprint') || lower.includes('gauntlet') || lower.includes('tournament') || lower.includes('end-to-end')) 
        return isDarkMode ? { bg: '#78350f30', border: '#f59e0b', text: '#fcd34d', label: 'High Intensity' } : { bg: '#fef3c7', border: '#f59e0b', text: '#b45309', label: 'High Intensity' };
    
    return isDarkMode ? { bg: '#4c1d9530', border: '#a855f7', text: '#d8b4fe', label: 'Fun & Games' } : { bg: '#f3e8ff', border: '#a855f7', text: '#7e22ce', label: 'Fun & Games' };
};

// --- ISOLATED WIDGET COMPONENTS ---

const TimerAndPhasesCard = ({ theme, isMobile }) => {
    const [mode, setMode] = useState('timer'); 
    const [time, setTime] = useState(0); 
    const [isRunning, setIsRunning] = useState(false);
    const [phases, setPhases] = useState([{ id: 1, name: 'Arrival Activity', mins: '10' }, { id: 2, name: 'Warm Up', mins: '15' }, { id: 3, name: 'Main Body', mins: '25' }, { id: 4, name: 'Game', mins: '20' }]);
    const totalMins = phases.reduce((acc, p) => acc + (parseInt(p.mins) || 0), 0);

    useEffect(() => {
        let interval;
        if (isRunning) { interval = setInterval(() => { setTime(prev => { if (mode === 'stopwatch') return prev + 1; if (mode === 'timer' && prev > 0) return prev - 1; if (mode === 'timer' && prev <= 0) { setIsRunning(false); return 0; } return prev; }); }, 1000); }
        return () => clearInterval(interval);
    }, [isRunning, mode]);

    const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
    const handleStartPause = () => { if (!isRunning && mode === 'timer' && time === 0) setTime(totalMins * 60); setIsRunning(!isRunning); };
    const handleReset = () => { setIsRunning(false); setTime(mode === 'stopwatch' ? 0 : totalMins * 60); };
    const updatePhase = (id, field, val) => { setPhases(prev => prev.map(p => p.id === id ? { ...p, [field]: val } : p)); if (mode === 'timer' && !isRunning) setTime(phases.reduce((acc, p) => acc + (parseInt(p.id === id && field === 'mins' ? val : p.mins) || 0), 0) * 60); };

    return (
        <View style={{ backgroundColor: theme.surface, borderRadius: 20, borderWidth: 1, borderColor: theme.border, overflow: 'hidden', elevation: 2, flex: 1, minHeight: 250 }}>
            <ScrollView contentContainerStyle={{ padding: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 20, justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
                <View style={{ flex: 1, minWidth: 220, justifyContent: 'center' }}>
                    <View style={{ flexDirection: 'row', gap: 15, marginBottom: 15, flexWrap: 'wrap' }}>
                        <TouchableOpacity onPress={() => { setMode('timer'); setIsRunning(false); setTime(totalMins * 60); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: mode === 'timer' ? theme.primary + '20' : 'transparent', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 }}><Timer color={mode === 'timer' ? theme.primary : theme.textMuted} size={14} /><Text style={{ color: mode === 'timer' ? theme.primary : theme.textMuted, fontWeight: 'bold', fontSize: 11, textTransform: 'uppercase' }}>Countdown</Text></TouchableOpacity>
                        <TouchableOpacity onPress={() => { setMode('stopwatch'); setIsRunning(false); setTime(0); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: mode === 'stopwatch' ? theme.primary + '20' : 'transparent', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 }}><Clock color={mode === 'stopwatch' ? theme.primary : theme.textMuted} size={14} /><Text style={{ color: mode === 'stopwatch' ? theme.primary : theme.textMuted, fontWeight: 'bold', fontSize: 11, textTransform: 'uppercase' }}>Stopwatch</Text></TouchableOpacity>
                    </View>
                    <Text style={{ color: theme.text, fontSize: 44, fontWeight: 'bold', fontVariant: ['tabular-nums'], letterSpacing: 2, textAlign: 'center' }}>{formatTime(time)}</Text>
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 15, justifyContent: 'center' }}>
                        <TouchableOpacity onPress={handleStartPause} style={{ flex: 1, backgroundColor: isRunning ? theme.danger : theme.success, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, elevation: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>{isRunning ? <Square color="white" size={16} /> : <Play color="white" size={16} />}<Text style={{color: 'white', fontWeight: 'bold', fontSize: 12}}>{isRunning ? 'PAUSE' : 'START'}</Text></TouchableOpacity>
                        <TouchableOpacity onPress={handleReset} style={{ backgroundColor: theme.bg, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 15, paddingVertical: 12, borderRadius: 12, justifyContent: 'center' }}><RotateCcw color={theme.text} size={16} /></TouchableOpacity>
                    </View>
                </View>
                <View style={{ flex: 1, minWidth: 220, backgroundColor: theme.bg, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: theme.border }}>
                    <Text style={{color: theme.textMuted, fontSize: 10, fontWeight: 'bold', marginBottom: 10, letterSpacing: 1}}>SESSION PHASES (TOTAL: {totalMins} MINS)</Text>
                    {phases.map((p) => (
                        <View key={p.id} style={{flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8}}>
                            <TextInput value={p.name} onChangeText={(t) => updatePhase(p.id, 'name', t)} style={{flex: 1, backgroundColor: theme.surface, color: theme.text, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: theme.border, fontWeight: 'bold', fontSize: 12, ...webOutline}} />
                            <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 6, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 5}}>
                                <TextInput value={p.mins} onChangeText={(t) => updatePhase(p.id, 'mins', t)} keyboardType="numeric" style={{color: theme.primary, paddingVertical: 6, width: 35, textAlign: 'center', fontWeight: 'bold', fontSize: 12, ...webOutline}} />
                                <Text style={{color: theme.textMuted, fontSize: 9, paddingRight: 5}}>mins</Text>
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </View>
    );
};

const WeatherWidget = ({ isDarkMode, weatherData }) => {
    const getWeatherIcon = (code) => {
        if (code === undefined) return <CloudIcon color={isDarkMode ? "white" : "#0c4a6e"} size={28} />;
        if (code <= 3) return <Sun color="#facc15" size={28} />; 
        if (code >= 51 && code <= 67) return <CloudRain color={isDarkMode ? "#bae6fd" : "#0284c7"} size={28} />; 
        if (code >= 95) return <Zap color="#facc15" size={28} />; 
        return <CloudIcon color={isDarkMode ? "white" : "#0c4a6e"} size={28} />; 
    };

    const getDayName = (dateString) => new Date(dateString).toLocaleDateString('en-US', { weekday: 'short' });
    const bg = isDarkMode ? '#1e3a8a' : '#bae6fd'; 
    const border = isDarkMode ? '#1e40af' : '#7dd3fc';
    const txtColor = isDarkMode ? '#bfdbfe' : '#0369a1';
    const mainTxt = isDarkMode ? '#ffffff' : '#082f49';

    const currentWeather = weatherData?.current_weather;
    const daily = weatherData?.daily;

    return (
        <View style={{flex: 1, backgroundColor: bg, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: border, height: '100%', minHeight: 250, justifyContent: 'space-between'}}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 20}}>
                <View style={{backgroundColor: '#f59e0b' + '30', padding: 12, borderRadius: 16}}>{getWeatherIcon(currentWeather?.weathercode)}</View>
                <View>
                    <Text style={{color: txtColor, fontSize: 11, fontWeight: 'bold', letterSpacing: 1, marginBottom: 4}}>LIVE PRESTON UK</Text>
                    {currentWeather ? (
                        <View style={{flexDirection: 'row', alignItems: 'baseline', gap: 8}}>
                            <Text style={{color: mainTxt, fontSize: 36, fontWeight: '900'}}>{currentWeather.temperature}°C</Text>
                            <Text style={{color: txtColor, fontSize: 12, fontWeight: 'bold'}}>Wind: {currentWeather.windspeed} km/h</Text>
                        </View>
                    ) : (<Text style={{color: txtColor, fontSize: 12}}>Loading...</Text>)}
                </View>
            </View>
            
            {daily && daily.time && (
                <View style={{flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, borderTopWidth: 1, borderColor: border, paddingTop: 15}}>
                    {[1, 2, 3, 4].map(i => (
                        <View key={i} style={{alignItems: 'center'}}>
                            <Text style={{color: txtColor, fontSize: 12, fontWeight: 'bold', marginBottom: 5}}>{getDayName(daily.time[i])}</Text>
                            {getWeatherIcon(daily.weathercode[i])}
                            <Text style={{color: mainTxt, fontSize: 12, fontWeight: 'bold', marginTop: 5}}>{Math.round(daily.temperature_2m_max[i])}°</Text>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );
};

const TeamCalcWidget = ({ theme, coachRatio, setCoachRatio, playerRatio, setPlayerRatio, playerCount, setPlayerCount, coachesNeeded, teamString }) => (
    <View style={{flex: 1, backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border, justifyContent: 'center', height: '100%', minHeight: 250}}>
        <Text style={{color: theme.highlight, fontSize: 11, fontWeight: 'bold', letterSpacing: 1, marginBottom: 15}}>QUICK TEAMS CALC</Text>
        <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: theme.bg, borderRadius: 12, padding: 10, marginBottom: 15, flexWrap: 'wrap', gap: 5}}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}><TextInput style={{color: theme.text, fontWeight: 'bold', fontSize: 16, width: 35, textAlign: 'center', borderBottomWidth: 1, borderColor: theme.border, padding: 0, ...webOutline}} value={coachRatio} onChangeText={setCoachRatio} keyboardType="numeric" /><Text style={{color: theme.textMuted, fontSize: 12, fontWeight: 'bold'}}>Coach</Text></View>
            <Text style={{color: theme.textMuted, fontWeight: 'bold'}}>:</Text>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}><TextInput style={{color: theme.text, fontWeight: 'bold', fontSize: 16, width: 35, textAlign: 'center', borderBottomWidth: 1, borderColor: theme.border, padding: 0, ...webOutline}} value={playerRatio} onChangeText={setPlayerRatio} keyboardType="numeric" /><Text style={{color: theme.textMuted, fontSize: 12, fontWeight: 'bold'}}>Plyrs</Text></View>
        </View>
        <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15}}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}><Users color={theme.textMuted} size={18} /><Text style={{color: theme.textMuted, fontSize: 13, fontWeight: 'bold'}}>Total Players:</Text></View>
            <TextInput style={{backgroundColor: theme.bg, color: theme.text, fontWeight: 'bold', fontSize: 16, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, width: 60, textAlign: 'center', borderWidth: 1, borderColor: theme.border, ...webOutline}} value={playerCount} onChangeText={setPlayerCount} keyboardType="numeric" placeholder="Qty" placeholderTextColor={theme.textMuted} />
        </View>
        <View style={{backgroundColor: theme.bg, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: theme.border}}>
            <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6}}><Text style={{color: theme.textMuted, fontSize: 13}}>Coaches needed:</Text><Text style={{color: theme.text, fontSize: 14, fontWeight: 'bold'}}>{coachesNeeded}</Text></View>
            <View style={{flexDirection: 'row', justifyContent: 'space-between'}}><Text style={{color: theme.textMuted, fontSize: 13, flexShrink: 1, marginRight: 5}}>Format:</Text><Text style={{color: theme.text, fontSize: 13, fontWeight: 'bold', flexShrink: 1}}>{teamString}</Text></View>
        </View>
    </View>
);

const EventsWidget = ({ theme, schedule, navigateTo }) => (
    <View style={{flex: 1, backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border, height: '100%', minHeight: 250}}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15}}><Text style={{fontSize: 18, fontWeight: 'bold', color: theme.text}}>Upcoming Events</Text><TouchableOpacity onPress={() => navigateTo('schedule')}><Text style={{color: theme.primary, fontSize: 12, fontWeight: 'bold'}}>Calendar</Text></TouchableOpacity></View>
        {schedule.slice(0, 3).length === 0 ? <Text style={{color: theme.textMuted}}>Your schedule is clear.</Text> : schedule.slice(0, 3).map((e, i) => (
            <View key={i} style={{flexDirection: 'row', alignItems: 'center', marginBottom: 15}}><View style={{width: 8, height: 8, borderRadius: 4, backgroundColor: theme.primary, marginRight: 15}} /><View style={{flex: 1}}>
                <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4}}>
                    <Text style={{color: theme.text, fontSize: 14, fontWeight: 'bold'}}>{e.title}</Text>
                    {e.isTeam && <View style={{backgroundColor: '#3b82f620', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4}}><Text style={{color: '#3b82f6', fontSize: 9, fontWeight: 'bold'}}>TEAM</Text></View>}
                </View>
                <Text style={{color: theme.textMuted, fontSize: 12}}>{e.date} {e.time ? `• ${e.time}` : ''}</Text>
            </View></View>
        ))}
    </View>
);

const HubWidget = ({ theme, teamMessages, navigateTo }) => (
    <View style={{flex: 1, backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border, height: '100%', minHeight: 250}}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15}}><Text style={{fontSize: 18, fontWeight: 'bold', color: theme.text}}>Team Hub Activity</Text><TouchableOpacity onPress={() => navigateTo('team_hub')}><Text style={{color: theme.primary, fontSize: 12, fontWeight: 'bold'}}>Open Hub</Text></TouchableOpacity></View>
        {teamMessages.filter(m => !(m.channel || '').includes('_')).slice(0, 3).map(msg => (
            <View key={msg.id} style={{flexDirection: 'row', alignItems: 'flex-start', padding: 12, backgroundColor: theme.bg, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: theme.border}}>
                <MessageSquare color={theme.primary} size={16} style={{marginRight: 12, marginTop: 2}}/>
                <View style={{flex: 1}}><Text style={{color: theme.text, fontSize: 13, fontWeight: 'bold'}}>@{msg.author} <Text style={{color: theme.textMuted, fontWeight: 'normal'}}>in #{msg.channel || 'General'}</Text></Text><Text style={{color: theme.textMuted, fontSize: 12, marginTop: 4}} numberOfLines={2}>{msg.type === 'poll' ? `📊 Poll: ${msg.text}` : msg.text}</Text></View>
            </View>
        ))}
        {teamMessages.filter(m => !(m.channel || '').includes('_')).length === 0 && <Text style={{color: theme.textMuted}}>No recent messages in the hub.</Text>}
    </View>
);

const DMsWidget = ({ theme, recentDMs, currentUsername, navigateTo, setActiveChannel }) => (
    <View style={{flex: 1, backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border, height: '100%', minHeight: 250}}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15}}><Text style={{fontSize: 18, fontWeight: 'bold', color: theme.text}}>Recent Direct Messages</Text><TouchableOpacity onPress={() => navigateTo('direct_messages')}><Text style={{color: theme.primary, fontSize: 12, fontWeight: 'bold'}}>Inbox</Text></TouchableOpacity></View>
        {recentDMs.map(dm => (
            <TouchableOpacity key={dm.dmId} onPress={() => { setActiveChannel(dm.dmId); navigateTo('direct_messages'); }} style={{flexDirection: 'row', alignItems: 'flex-start', padding: 12, backgroundColor: theme.bg, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: theme.border}}>
                <View style={{width: 24, height: 24, borderRadius: 12, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center', marginRight: 12}}><UserCircle color="white" size={14} /></View>
                <View style={{flex: 1}}><Text style={{color: theme.text, fontSize: 13, fontWeight: 'bold'}}>@{dm.otherName}</Text><Text style={{color: theme.textMuted, fontSize: 12, marginTop: 2}} numberOfLines={1}>{dm.lastMsg.author === currentUsername ? 'You: ' : ''}{dm.lastMsg.text}</Text></View>
            </TouchableOpacity>
        ))}
        {recentDMs.length === 0 && <Text style={{color: theme.textMuted}}>No recent direct messages.</Text>}
    </View>
);

const QuickNotesWidget = ({ theme, currentNoteText, setCurrentNoteText, editingNoteId, handleSaveNote, cancelEditNote }) => (
    <View style={{flex: 1, backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border, height: '100%', minHeight: 250, justifyContent: 'space-between'}}>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 15}}>
            <Edit3 color={theme.highlight} size={20} />
            <View>
                <Text style={{color: theme.text, fontSize: 16, fontWeight: 'bold'}}>Quick Scratchpad</Text>
                <Text style={{color: theme.textMuted, fontSize: 10}}>Saves to Schedule & Notes</Text>
            </View>
        </View>

        <View style={{ backgroundColor: theme.bg, borderRadius: 12, borderWidth: 1, borderColor: theme.border, flex: 1, overflow: 'hidden', justifyContent: 'space-between' }}>
            <TextInput 
                style={{ flex: 1, color: theme.text, padding: 15, fontSize: 13, textAlignVertical: 'top', outlineStyle: 'none' }} 
                placeholderTextColor={theme.textMuted} 
                placeholder="Jot down a quick thought..." 
                value={currentNoteText} 
                onChangeText={setCurrentNoteText} 
                multiline 
            />
            <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }}>
                {editingNoteId && (
                    <TouchableOpacity onPress={cancelEditNote} style={{ flex: 1, padding: 10, alignItems: 'center', borderRightWidth: 1, borderColor: theme.border }}>
                        <Text style={{ color: theme.textMuted, fontWeight: 'bold', fontSize: 12 }}>Cancel</Text>
                    </TouchableOpacity>
                )}
                <TouchableOpacity onPress={handleSaveNote} style={{ flex: 2, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, padding: 10, backgroundColor: theme.primary + '15' }}>
                    <Save color={theme.primary} size={14} />
                    <Text style={{ color: theme.primary, fontWeight: 'bold', fontSize: 12 }}>{editingNoteId ? 'Update Note' : 'Save to Notes'}</Text>
                </TouchableOpacity>
            </View>
        </View>
    </View>
);

const RecentSessionsWidget = ({ theme, savedSessions, navigateTo, setCurrentSessionId }) => (
    <View style={{flex: 1, backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border, height: '100%', minHeight: 250}}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15}}>
            <Text style={{fontSize: 16, fontWeight: 'bold', color: theme.text}}>Recent Sessions</Text>
            <TouchableOpacity onPress={() => navigateTo('library')}><Text style={{color: theme.primary, fontSize: 12, fontWeight: 'bold'}}>View All</Text></TouchableOpacity>
        </View>
        {savedSessions.slice(0, 4).length === 0 ? <Text style={{color: theme.textMuted, fontSize: 12}}>No saved sessions yet.</Text> : savedSessions.slice(0, 4).map(s => (
            <TouchableOpacity key={s.id} onPress={() => { setCurrentSessionId(s.id); navigateTo('planner'); }} style={{flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: theme.bg, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: theme.border}}>
                <FileText color={theme.primary} size={16} />
                <Text style={{color: theme.text, fontSize: 13, fontWeight: '600', marginLeft: 10}} numberOfLines={1}>{s.title || 'Untitled'}</Text>
            </TouchableOpacity>
        ))}
    </View>
);

const PracticeIdeasWidget = ({ theme, isDarkMode, customIdeas, setCustomIdeas }) => {
    const [isFunMode, setIsFunMode] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAdding, setIsAdding] = useState(false);
    const [newIdea, setNewIdea] = useState('');

    const baseIdeas = isFunMode ? FUN_IDEAS : PRO_IDEAS;
    const allIdeas = [...baseIdeas, ...(customIdeas || [])];

    const handleNext = () => setCurrentIndex((prev) => (prev + 1) % allIdeas.length);
    const handleToggleMode = () => { setIsFunMode(!isFunMode); setCurrentIndex(0); };
    const handleAdd = () => { if (!newIdea.trim()) return; setCustomIdeas([...(customIdeas || []), newIdea.trim()]); setNewIdea(''); setIsAdding(false); };

    const currentIdea = allIdeas[currentIndex];
    const ideaTheme = getIdeaTheme(currentIdea, isDarkMode);

    return (
        <View style={{flex: 1, backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border, height: '100%', minHeight: 250, justifyContent: 'space-between'}}>
            <View>
                <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15}}>
                    <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
                        <Lightbulb color={theme.highlight} size={20} />
                        <Text style={{color: theme.text, fontSize: 16, fontWeight: 'bold'}}>{isFunMode ? 'Grassroots Fun' : 'Pro Prompts'}</Text>
                    </View>
                    <View style={{flexDirection: 'row', alignItems: 'center', gap: 15}}>
                        <TouchableOpacity onPress={handleToggleMode} style={{flexDirection: 'row', alignItems: 'center', gap: 5, padding: 5, backgroundColor: isFunMode ? theme.primary + '20' : theme.bg, borderRadius: 8}}>
                            <Smile color={isFunMode ? theme.primary : theme.textMuted} size={18}/>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setIsAdding(!isAdding)}><Plus color={theme.primary} size={20} /></TouchableOpacity>
                    </View>
                </View>

                {isAdding ? (
                    <View style={{backgroundColor: theme.bg, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: theme.border}}>
                        <TextInput style={{color: theme.text, fontSize: 13, outlineStyle: 'none', marginBottom: 10}} placeholder="Type a new practice idea..." placeholderTextColor={theme.textMuted} value={newIdea} onChangeText={setNewIdea} autoFocus />
                        <View style={{flexDirection: 'row', gap: 10}}>
                            <TouchableOpacity onPress={() => setIsAdding(false)} style={{flex: 1, alignItems: 'center', padding: 8, borderWidth: 1, borderColor: theme.border, borderRadius: 8}}><Text style={{color: theme.textMuted, fontSize: 12, fontWeight: 'bold'}}>Cancel</Text></TouchableOpacity>
                            <TouchableOpacity onPress={handleAdd} style={{flex: 1, alignItems: 'center', padding: 8, backgroundColor: theme.primary, borderRadius: 8}}><Text style={{color: 'white', fontSize: 12, fontWeight: 'bold'}}>Save</Text></TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <View style={{backgroundColor: ideaTheme.bg, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: ideaTheme.border, minHeight: 100, justifyContent: 'center', position: 'relative', overflow: 'hidden'}}>
                        <View style={{position: 'absolute', top: 0, left: 0, backgroundColor: ideaTheme.border, paddingHorizontal: 8, paddingVertical: 2, borderBottomRightRadius: 8}}>
                            <Text style={{color: 'white', fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase'}}>{ideaTheme.label}</Text>
                        </View>
                        <Text style={{color: ideaTheme.text, fontSize: 15, lineHeight: 24, fontWeight: '600', marginTop: 10}}>{currentIdea}</Text>
                    </View>
                )}
            </View>

            {!isAdding && (
                <TouchableOpacity onPress={handleNext} style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 15, backgroundColor: theme.primary + '15', paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: theme.primary}}>
                    <RefreshCw color={theme.primary} size={16} />
                    <Text style={{color: theme.primary, fontWeight: 'bold', fontSize: 12}}>Next Idea ({currentIndex + 1}/{allIdeas.length})</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

// --- MAIN APP ENGINE ---

function MainApp() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024; 
  const isMobile = width < 768;

  const [isPWA, setIsPWA] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [weatherData, setWeatherData] = useState(null);
const [isDarkMode, setIsDarkMode] = useState(true);
  const [is3DMode, setIs3DMode] = useState(false); 
  const [userItemScale, setUserItemScale] = useState(1);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [authMode, setAuthMode] = useState('login'); 
  const [loginEmail, setLoginEmail] = useState(''); 
  const [loginPassword, setLoginPassword] = useState(''); 
  const [inviteCode, setInviteCode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [userId, setUserId] = useState(null);
  const [currentUsername, setCurrentUsername] = useState(''); 
  const [isSyncing, setIsSyncing] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(1);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [tempUsername, setTempUsername] = useState('');
  const [activeScreen, setActiveScreen] = useState('home'); 
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPlannerFullscreen, setIsPlannerFullscreen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [pendingAiDrill, setPendingAiDrill] = useState(null);
  const [aiUsageCount, setAiUsageCount] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Listen for browser-level fullscreen changes (like hitting ESC)
  useEffect(() => {
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
          const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
          document.addEventListener('fullscreenchange', handleFullscreenChange);
          return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
      }
  }, []);
  
  // SCHEDULE & TEAM EVENTS
  const [schedule, setSchedule] = useState([]); 
  const [teamEvents, setTeamEvents] = useState([]);
  const [todos, setTodos] = useState([]); 
  
  // NEW MULTI-NOTES STATE
  const [notesList, setNotesList] = useState([]);
  const [currentNoteText, setCurrentNoteText] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);

  const [newTodoInput, setNewTodoInput] = useState(''); 
  const [customIdeas, setCustomIdeas] = useState([]);
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarMode, setCalendarMode] = useState('personal'); 
  
  const todayDate = new Date();
  const todayStr = `${todayDate.getFullYear()}-${(todayDate.getMonth() + 1).toString().padStart(2, '0')}-${todayDate.getDate().toString().padStart(2, '0')}`;
  const displayTodayStr = `${todayDate.getDate().toString().padStart(2, '0')}/${(todayDate.getMonth() + 1).toString().padStart(2, '0')}/${todayDate.getFullYear()}`;
  const [selectedDateStr, setSelectedDateStr] = useState(displayTodayStr);
  const [pickerMonthOffset, setPickerMonthOffset] = useState(0); 
  const [showEventModal, setShowEventModal] = useState(false); 
  const [viewingEvent, setViewingEvent] = useState(null); 
  const [newEvent, setNewEvent] = useState({ title: '', date: todayStr, time: '12:00', duration: '60', category: 'training', linkedSessionId: null, isShared: false, attendees: '', notes: '' }); 
  const [mobileCalendarTab, setMobileCalendarTab] = useState('agenda');
  const [libraryTab, setLibraryTab] = useState('personal');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedSessions, setSavedSessions] = useState([]);
  const [teamSessions, setTeamSessions] = useState([]);
  const [folders, setFolders] = useState([]);
  const [currentPath, setCurrentPath] = useState([{ id: 'root', name: 'Home' }]); 
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [sessionToMove, setSessionToMove] = useState(null); 
  const currentFolderId = currentPath[currentPath.length - 1]?.id || 'root';
  const [teamMessages, setTeamMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeChannel, setActiveChannel] = useState(null);
  const [channels, setChannels] = useState(['General', 'Tactics', 'Match Day']);
  const [showChannelModal, setShowChannelModal] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [isCreatingPoll, setIsCreatingPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [bugs, setBugs] = useState([]);
  const [showBugModal, setShowBugModal] = useState(false);
  const [newBug, setNewBug] = useState({ title: '', desc: '', priority: 'Normal' });
  const [playerCount, setPlayerCount] = useState('16');
  const [coachRatio, setCoachRatio] = useState('1');
  const [playerRatio, setPlayerRatio] = useState('5');
  const [isAgendaExpanded, setIsAgendaExpanded] = useState(false);

  // WIDGET ENGINE STATE
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeWidgets, setActiveWidgets] = useState(['logistics', 'weather', 'teamCalc', 'events', 'hub', 'notes']);
  const [hiddenWidgets, setHiddenWidgets] = useState([]);
  const [widgetSizes, setWidgetSizes] = useState({ logistics: 'full', weather: 'half', teamCalc: 'half', events: 'full', hub: 'half', dms: 'half', notes: 'half', recent: 'half', ideas: 'half' });

  const isAdmin = auth.currentUser?.email === 'lukematthew15@outlook.com';
  const currentUserEmail = auth.currentUser?.email || '';

  const theme = isDarkMode 
      ? { bg: '#0f172a', surface: '#1e293b', sidebarBg: '#1e293b', border: '#334155', text: '#f8fafc', textMuted: '#94a3b8', primary: '#3b82f6', danger: '#ef4444', success: '#10b981', highlight: '#f59e0b' }
      : { bg: '#f8fafc', surface: '#eef2ff', sidebarBg: '#e0e7ff', border: '#c7d2fe', text: '#1e293b', textMuted: '#475569', primary: '#3b82f6', danger: '#ef4444', success: '#10b981', highlight: '#f59e0b' };

  useEffect(() => {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
          window.history.replaceState({ screen: 'home' }, '', '?view=home');
          const handlePopState = (event) => { if (event.state && event.state.screen) setActiveScreen(event.state.screen); else setActiveScreen('home'); };
          window.addEventListener('popstate', handlePopState);
          return () => window.removeEventListener('popstate', handlePopState);
      }
  }, []);

  useEffect(() => {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
          setIsPWA(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone);
          setIsOnline(navigator.onLine);
          const handleOnline = () => setIsOnline(true);
          const handleOffline = () => setIsOnline(false);
          window.addEventListener('online', handleOnline);
          window.addEventListener('offline', handleOffline);
          return () => { window.removeEventListener('online', handleOnline); window.removeEventListener('offline', handleOffline); }
      }
  }, []);

  useEffect(() => {
      fetch('https://api.open-meteo.com/v1/forecast?latitude=53.7632&longitude=-2.7044&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto')
          .then(res => res.json()).then(data => setWeatherData(data)).catch(e => console.log("Weather fetch failed"));
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => { 
        if (user) { 
            const userDoc = await getDoc(doc(firestoreDb, 'users', user.uid));
            if (userDoc.exists() && userDoc.data().disabled) { safeAlert("Account suspended."); signOut(auth); return; }
            const dbUsername = userDoc.exists() && userDoc.data().username ? userDoc.data().username : user.email.split('@')[0];
            setCurrentUsername(dbUsername); setTempUsername(dbUsername);
            await setDoc(doc(firestoreDb, 'users', user.uid), { email: user.email, lastLogin: new Date().toISOString(), username: dbUsername }, { merge: true });
            setTimeout(() => setIsAuthenticated(true), 100); setUserId(user.uid); 
        } else { setIsAuthenticated(false); setUserId(null); } 
        setIsCheckingAuth(false); 
    }); 
    return unsubscribe;
  }, []);

  useEffect(() => {
      if (!userId) return;
      const initSecureData = async () => { 
          try { 
              const savedSched = await AsyncStorage.getItem(`@schedule_${userId}`); if (savedSched !== null) setSchedule(JSON.parse(savedSched)); 
              const savedTodos = await AsyncStorage.getItem(`@todos_${userId}`); if (savedTodos !== null) setTodos(JSON.parse(savedTodos)); 
              
              // Load Multi-Notes
              const savedNotesList = await AsyncStorage.getItem(`@notes_list_${userId}`); 
              if (savedNotesList !== null) setNotesList(JSON.parse(savedNotesList));

              const savedChannels = await AsyncStorage.getItem(`@channels_${userId}`); if (savedChannels !== null) setChannels(JSON.parse(savedChannels));
              const saved3D = await AsyncStorage.getItem(`@3d_mode_${userId}`); if (saved3D !== null) setIs3DMode(saved3D === 'true');
              const savedIdeas = await AsyncStorage.getItem(`@custom_ideas_${userId}`); if (savedIdeas !== null) setCustomIdeas(JSON.parse(savedIdeas));
              
              const dashLayout = await AsyncStorage.getItem(`@dashboard_layout_${userId}`);
              if (dashLayout) { 
                  const { active, hidden, sizes } = JSON.parse(dashLayout); 
                  setActiveWidgets(active || ['logistics', 'weather', 'teamCalc', 'events', 'hub', 'notes']); 
                  setHiddenWidgets(hidden || []); 
                  if (sizes) setWidgetSizes(sizes);
              }
              const quotaKey = `@ai_quota_${todayStr}`;
              const savedQuota = await AsyncStorage.getItem(quotaKey);
              if (savedQuota !== null) setAiUsageCount(parseInt(savedQuota)); else await AsyncStorage.setItem(quotaKey, '0');
          } catch (e) {} 
      }; 
      initSecureData();
  }, [userId]);

  useEffect(() => {
      if (!userId || !isOnline) return;
      const qMsgs = query(collection(firestoreDb, 'team_messages'), orderBy('timestamp', 'desc'));
      const unsubMsgs = onSnapshot(qMsgs, (querySnapshot) => {
          const msgs = []; querySnapshot.forEach((doc) => { msgs.push({ id: doc.id, ...doc.data() }); }); setTeamMessages(msgs);
      });

      const qEvents = query(collection(firestoreDb, 'team_events'));
      const unsubEvents = onSnapshot(qEvents, (querySnapshot) => {
          const evts = []; querySnapshot.forEach((doc) => { evts.push({ id: doc.id, ...doc.data(), isTeam: true }); }); setTeamEvents(evts);
      });

      // NEW: Real-time listener for User Profile (Tasks & Notes)
      const unsubUser = onSnapshot(doc(firestoreDb, 'users', userId), (docSnap) => {
          if (docSnap.exists()) {
              const d = docSnap.data();
              if (d.todos) {
                  setTodos(d.todos);
                  AsyncStorage.setItem(`@todos_${userId}`, JSON.stringify(d.todos)).catch(()=>{});
              }
              if (d.notesList) {
                  setNotesList(d.notesList);
                  AsyncStorage.setItem(`@notes_list_${userId}`, JSON.stringify(d.notesList)).catch(()=>{});
              }
          }
      });

      return () => { unsubMsgs(); unsubEvents(); unsubUser(); };
  }, [userId, isOnline]);

  const loadCloudData = async () => {
      if (!userId) return;
      let localSessions = [];
      try {
          const keys = await AsyncStorage.getAllKeys();
          const sessionKeys = keys.filter(k => k.startsWith('@session_'));
          const localData = await AsyncStorage.multiGet(sessionKeys);
          localSessions = localData.map(req => JSON.parse(req[1]));
          const fData = await AsyncStorage.getItem(`@coachos_folders_${libraryTab}`);
          if (fData) setFolders(JSON.parse(fData)); else setFolders([]);
      } catch(e) {}

      if (isOnline) {
          try {
              const pSnap = await getDocs(collection(firestoreDb, 'users', userId, 'sessions'));
              const pSessions = []; pSnap.forEach(d => pSessions.push({id: d.id, ...d.data()}));
              const mergedSessions = Array.from(new Map([...localSessions, ...pSessions].map(item => [item.id, item])).values());
              setSavedSessions(mergedSessions.sort((a,b) => new Date(b.lastModified) - new Date(a.lastModified)));
              const tSnap = await getDocs(collection(firestoreDb, 'team_shared_sessions'));
              const tSessions = []; tSnap.forEach(d => tSessions.push({id: d.id, ...d.data()}));
              setTeamSessions(tSessions.sort((a,b) => new Date(b.lastModified) - new Date(a.lastModified)));
              const bugSnap = await getDocs(query(collection(firestoreDb, 'bugs'), orderBy('timestamp', 'desc')));
              const bugsList = []; bugSnap.forEach(d => bugsList.push({id: d.id, ...d.data()}));
              setBugs(bugsList);
              const usersSnap = await getDocs(collection(firestoreDb, 'users'));
              const usersList = []; usersSnap.forEach(d => usersList.push({uid: d.id, ...d.data()}));
              setAllUsers(usersList.filter(u => !u.disabled));

              // NEW: Pull down tasks and notes from the user's profile
              const userDocSnap = await getDoc(doc(firestoreDb, 'users', userId));
              if (userDocSnap.exists()) {
                  const d = userDocSnap.data();
                  if (d.todos) setTodos(d.todos);
                  if (d.notesList) setNotesList(d.notesList);
              }
          } catch(e) { setSavedSessions(localSessions.sort((a,b) => new Date(b.lastModified) - new Date(a.lastModified))); }
      } else { setSavedSessions(localSessions.sort((a,b) => new Date(b.lastModified) - new Date(a.lastModified))); }
  };

  useEffect(() => { if(['library', 'home', 'team_hub', 'direct_messages', 'about', 'admin', 'schedule'].includes(activeScreen)) loadCloudData(); }, [activeScreen, userId, isOnline, libraryTab]);

  const handleToggle3D = async () => { const newVal = !is3DMode; setIs3DMode(newVal); await AsyncStorage.setItem(`@3d_mode_${userId}`, String(newVal)); };
  const handleSyncToCloud = async () => {
      if (!isOnline) return safeAlert("You are offline.");
      if (!userId) return;
      setIsSyncing(true);
      try {
          const keys = await AsyncStorage.getAllKeys();
          const sessionKeys = keys.filter(k => k.startsWith('@session_'));
          const localData = await AsyncStorage.multiGet(sessionKeys);
          let syncCount = 0;
          for (const [key, value] of localData) {
              const session = JSON.parse(value);
              await setDoc(doc(firestoreDb, 'users', userId, 'sessions', session.id), session);
              syncCount++;
          }
          await loadCloudData(); safeAlert(`Synced ${syncCount} sessions!`);
      } catch (error) { safeAlert("Sync failed."); } finally { setIsSyncing(false); }
  };

  const handleCreateFolder = async () => {
      if (!newFolderName.trim()) return;
      const newFolder = { id: `folder_${Date.now()}`, name: newFolderName, parentId: currentFolderId };
      const updatedFolders = [...folders, newFolder];
      setFolders(updatedFolders); await AsyncStorage.setItem(`@coachos_folders_${libraryTab}`, JSON.stringify(updatedFolders));
      setNewFolderName(''); setIsCreatingFolder(false);
  };

  const handleDeleteFolder = (folderId) => { safeConfirm("Delete Folder", "Delete folder?", async () => { const updatedFolders = folders.filter(f => f.id !== folderId); setFolders(updatedFolders); await AsyncStorage.setItem(`@coachos_folders_${libraryTab}`, JSON.stringify(updatedFolders)); }); };
  const handleDeleteSession = (id, isTeamSpace = false) => { safeConfirm("Delete Session", "Delete this session?", async () => { try { if (isTeamSpace) { if (isOnline) await deleteDoc(doc(firestoreDb, 'team_shared_sessions', id)); } else { await AsyncStorage.removeItem(`@session_${id}`); if (isOnline) await deleteDoc(doc(firestoreDb, 'users', userId, 'sessions', id)); } loadCloudData(); } catch(e) {} }); };

  const handleMoveSession = async (session, targetFolderId) => {
      try {
          const updatedSession = { ...session, folderId: targetFolderId };
          if (isOnline) {
              if (libraryTab === 'team') await setDoc(doc(firestoreDb, 'team_shared_sessions', session.id), updatedSession);
              else await setDoc(doc(firestoreDb, 'users', userId, 'sessions', session.id), updatedSession);
          }
          if (libraryTab === 'personal') await AsyncStorage.setItem(`@session_${session.id}`, JSON.stringify(updatedSession));
          setSessionToMove(null); loadCloudData(); safeAlert("Moved successfully!");
      } catch(e) { safeAlert("Move failed."); }
  };

  const handleShareToTeam = (session) => { if(!isOnline) return safeAlert("Must be online."); safeConfirm("Share Session", "Upload to Team Cloud?", async () => { try { await setDoc(doc(firestoreDb, 'team_shared_sessions', session.id), { ...session, sharedBy: currentUsername, sharedAt: new Date().toISOString(), folderId: 'root' }); safeAlert("Shared!"); loadCloudData(); } catch(e) { safeAlert("Failed to share."); } }); };
  const handleSaveProfile = async () => { if (!tempUsername.trim()) return safeAlert("Cannot be empty."); const cleanName = tempUsername.replace(/\s+/g, ''); try { await setDoc(doc(firestoreDb, 'users', userId), { username: cleanName }, { merge: true }); setCurrentUsername(cleanName); setShowProfileModal(false); safeAlert("Profile updated!"); loadCloudData(); } catch(e) { safeAlert("Failed to update."); } };

  const handleSendMessage = async () => { 
      if (!isOnline) return safeAlert("Must be online.");
      if (isCreatingPoll) {
          if (!pollQuestion.trim() || pollOptions.some(o => !o.trim())) return safeAlert("Fill all fields.");
          try {
              const msgData = { type: 'poll', text: pollQuestion, pollOptions: pollOptions.map(o => ({text: o, votes: []})), author: currentUsername, channel: activeChannel, timestamp: new Date().toISOString(), likedBy: [] };
              setIsCreatingPoll(false); setPollQuestion(''); setPollOptions(['', '']);
              await addDoc(collection(firestoreDb, 'team_messages'), msgData);
          } catch(e) {}
      } else {
          if (!newMessage.trim() || !activeChannel) return; 
          try { 
              const msgData = { type: 'text', text: newMessage, author: currentUsername, channel: activeChannel, timestamp: new Date().toISOString(), likedBy: [] }; 
              setNewMessage(''); await addDoc(collection(firestoreDb, 'team_messages'), msgData); 
          } catch(e) {} 
      }
  };

  const handleToggleLike = async (msg) => { if (!isOnline) return; let currentLikes = msg.likedBy || []; if (currentLikes.includes(currentUsername)) { currentLikes = currentLikes.filter(e => e !== currentUsername); } else { currentLikes.push(currentUsername); } await setDoc(doc(firestoreDb, 'team_messages', msg.id), { likedBy: currentLikes }, { merge: true }); };
  const handleVotePoll = async (msg, optionIndex) => { if (!isOnline) return; const safeOptions = msg.pollOptions || []; const newOptions = safeOptions.map((opt, idx) => { let newVotes = opt.votes ? opt.votes.filter(e => e !== currentUsername) : []; if (idx === optionIndex) newVotes.push(currentUsername); return { ...opt, votes: newVotes }; }); await setDoc(doc(firestoreDb, 'team_messages', msg.id), { pollOptions: newOptions }, { merge: true }); };
  const handleAddBug = async () => { if (!isOnline) return safeAlert("Must be online."); if (!newBug.title.trim()) return safeAlert("Title required."); try { const bugData = { title: newBug.title, description: newBug.desc, priority: newBug.priority || 'Normal', status: 'New', author: currentUsername, timestamp: new Date().toISOString() }; await addDoc(collection(firestoreDb, 'bugs'), bugData); setShowBugModal(false); setNewBug({ title: '', desc: '', priority: 'Normal' }); loadCloudData(); safeAlert("Bug reported!"); } catch(e) {} };
  const handleDeleteBug = (id) => { if (!isOnline) return safeAlert("Must be online."); safeConfirm("Delete Bug", "Delete this log?", async () => { await deleteDoc(doc(firestoreDb, 'bugs', id)); loadCloudData(); }); };
  const handleUpdateBugStatus = async (id, newStatus) => { if (!isOnline) return safeAlert("Must be online."); await setDoc(doc(firestoreDb, 'bugs', id), { status: newStatus }, { merge: true }); loadCloudData(); };
  const handleToggleRole = async (uid, currentRole) => { if (!isOnline || !isAdmin) return; const newRole = currentRole === 'Admin' ? 'Coach' : 'Admin'; await setDoc(doc(firestoreDb, 'users', uid), { role: newRole }, { merge: true }); loadCloudData(); };
  const handleRevokeAccess = (uid) => { if (!isOnline || !isAdmin) return; safeConfirm("Revoke Access", "Suspend coach?", async () => { await setDoc(doc(firestoreDb, 'users', uid), { disabled: true }, { merge: true }); loadCloudData(); }); };

  const handleAuthSubmit = () => { 
      setLoginError(''); 
      if (authMode === 'login') { signInWithEmailAndPassword(auth, loginEmail, loginPassword).catch(() => setLoginError('Invalid email or password.')); } 
      else { if (inviteCode !== 'LBC2026') { setLoginError('Invalid Invite Code.'); return; } createUserWithEmailAndPassword(auth, loginEmail, loginPassword).catch(e => setLoginError(e.message)); }
  };

  const handleForceUpdate = async () => {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
          try {
              if ('serviceWorker' in navigator) { const registrations = await navigator.serviceWorker.getRegistrations(); for (let registration of registrations) { await registration.unregister(); } }
              if ('caches' in window) { const cacheNames = await caches.keys(); await Promise.all(cacheNames.map(name => caches.delete(name))); }
              window.location.reload(true);
          } catch (e) { window.location.reload(true); }
      }
  };

  const navigateTo = (screen) => { 
      if (screen === 'ai_chat' && !isOnline) { safeAlert("AI requires internet."); return; }
      if (screen === 'library') { setCurrentPath([{ id: 'root', name: libraryTab === 'personal' ? 'My Cloud' : 'Team Space' }]); }
      if (screen === 'direct_messages' || screen === 'team_hub') { setActiveChannel(null); }
      setActiveScreen(screen); setIsMobileMenuOpen(false); 
      if (Platform.OS === 'web' && typeof window !== 'undefined') { window.history.pushState({ screen }, '', `?view=${screen}`); }
  };
  
  const syncToCloud = async (key, data) => {
      if (!isOnline) {
          console.warn("Sync skipped: Device is reporting as offline.");
          return;
      }
      if (userId) {
          try { 
              await setDoc(doc(firestoreDb, 'users', userId), { [key]: data }, { merge: true }); 
              console.log(`Successfully synced ${key} to Cloud!`);
          } catch (e) {
              console.error(`Failed to sync ${key}:`, e);
              alert(`Firebase Sync Error: ${e.message}`);
          }
      }
  };

  const handleAddTodo = async (taskTextOverride) => { const taskText = typeof taskTextOverride === 'string' ? taskTextOverride : newTodoInput; if (!taskText.trim()) return; const newTodo = { id: Date.now().toString(), text: taskText, completed: false }; const updated = [newTodo, ...todos]; setTodos(updated); setNewTodoInput(''); await AsyncStorage.setItem(`@todos_${userId}`, JSON.stringify(updated)); syncToCloud('todos', updated); };
  const toggleTodo = async (id) => { const updated = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t); setTodos(updated); await AsyncStorage.setItem(`@todos_${userId}`, JSON.stringify(updated)); syncToCloud('todos', updated); };
  const deleteTodo = async (id) => { const updated = todos.filter(t => t.id !== id); setTodos(updated); await AsyncStorage.setItem(`@todos_${userId}`, JSON.stringify(updated)); syncToCloud('todos', updated); };
  
  const handleSaveNote = async () => {
      if (!currentNoteText.trim()) return;
      const now = new Date();
      const dateString = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      let updatedNotes;
      if (editingNoteId) {
          updatedNotes = notesList.map(n => n.id === editingNoteId ? { ...n, text: currentNoteText.trim(), date: dateString } : n);
      } else {
          updatedNotes = [{ id: Date.now().toString(), text: currentNoteText.trim(), date: dateString }, ...notesList];
      }
      setNotesList(updatedNotes); setCurrentNoteText(''); setEditingNoteId(null);
      await AsyncStorage.setItem(`@notes_list_${userId}`, JSON.stringify(updatedNotes));
      syncToCloud('notesList', updatedNotes);
  };
  const handleEditNote = (note) => { setCurrentNoteText(note.text); setEditingNoteId(note.id); };
  const handleDeleteNote = async (id) => {
      safeConfirm("Delete Note", "Are you sure you want to delete this note?", async () => {
          const updated = notesList.filter(n => n.id !== id);
          setNotesList(updated);
          if (editingNoteId === id) { setEditingNoteId(null); setCurrentNoteText(''); }
          await AsyncStorage.setItem(`@notes_list_${userId}`, JSON.stringify(updated));
          syncToCloud('notesList', updated);
      });
  };
  const cancelEditNote = () => { setCurrentNoteText(''); setEditingNoteId(null); };

  const handleSaveCustomIdeas = async (newArr) => { setCustomIdeas(newArr); await AsyncStorage.setItem(`@custom_ideas_${userId}`, JSON.stringify(newArr)); };

  const handleAddEvent = async (eventObj) => { 
      const ev = eventObj || newEvent; 
      if (!ev.title || !ev.date) return safeAlert("Title/Date required."); 
      let formattedDate = ev.date; 
      if (ev.date.includes('-')) { const parts = ev.date.split('-'); formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`; } 
      const eventToSave = { ...ev, date: formattedDate, id: ev.id || Date.now().toString() }; 
      
      if (eventToSave.isShared && isOnline) {
          try {
              await setDoc(doc(firestoreDb, 'team_events', eventToSave.id), eventToSave);
              safeAlert("Added to Team Calendar!");
          } catch(e) { safeAlert("Failed to save to Team Calendar."); }
      } else {
          const updated = [...(schedule || []).filter(e => e.id !== eventToSave.id), eventToSave]; 
          setSchedule(updated); 
          await AsyncStorage.setItem(`@schedule_${userId}`, JSON.stringify(updated)); 
      }
      setShowEventModal(false); 
      setNewEvent({ title: '', date: todayStr, time: '12:00', duration: '60', category: 'training', linkedSessionId: null, isShared: false, attendees: '', notes: '' }); 
  };

  const deleteEvent = async (id, isTeam = false) => { 
      if (isTeam && isOnline) {
          try { await deleteDoc(doc(firestoreDb, 'team_events', id)); } catch(e) {}
      } else {
          const updated = (schedule || []).filter(e => e.id !== id); 
          setSchedule(updated); 
          await AsyncStorage.setItem(`@schedule_${userId}`, JSON.stringify(updated)); 
      }
  };
  
  const handleAddChannel = async () => { if(!newChannelName.trim()) return; const updated = [...channels, newChannelName.trim()]; setChannels(updated); await AsyncStorage.setItem(`@channels_${userId}`, JSON.stringify(updated)); setShowChannelModal(false); setNewChannelName(''); };
  const deleteChannel = (ch) => { safeConfirm("Delete Channel", `Delete #${ch}?`, async () => { const updated = channels.filter(c => c !== ch); setChannels(updated); await AsyncStorage.setItem(`@channels_${userId}`, JSON.stringify(updated)); if(activeChannel === ch) setActiveChannel(null); }); };
  const handleAISchedule = (eventData) => { handleAddEvent(eventData); };
  const handleSendToPlanner = (drillData) => { setPendingAiDrill(drillData); navigateTo('planner'); };
  const closeTutorial = () => { setShowTutorial(false); setTutorialStep(1); };

  const saveDashboardLayout = (newActive, newSizes) => { setActiveWidgets(newActive); setWidgetSizes(newSizes); AsyncStorage.setItem(`@dashboard_layout_${userId}`, JSON.stringify({ active: newActive, sizes: newSizes })); };
  
  const hideWidget = (id) => { const newActive = activeWidgets.filter(w => w !== id); saveDashboardLayout(newActive, widgetSizes); };
  const restoreWidget = (id) => { const newActive = [...activeWidgets, id]; saveDashboardLayout(newActive, widgetSizes); };
  const moveWidget = (index, direction) => { const newArr = [...activeWidgets]; if (direction === 'left' && index > 0) { [newArr[index - 1], newArr[index]] = [newArr[index], newArr[index - 1]]; } else if (direction === 'right' && index < activeWidgets.length - 1) { [newArr[index + 1], newArr[index]] = [newArr[index], newArr[index + 1]]; } saveDashboardLayout(newArr, widgetSizes); };
  const toggleSize = (id) => { const current = widgetSizes[id] || 'full'; const newSize = current === 'full' ? 'half' : current === 'half' ? 'mini' : 'full'; const newSizes = { ...widgetSizes, [id]: newSize }; saveDashboardLayout(activeWidgets, newSizes); };

  // BULLETPROOF THEME ENGINE
  useEffect(() => {
      AsyncStorage.getItem('@theme_mode_global').then(savedTheme => {
          if (savedTheme !== null) setIsDarkMode(savedTheme === 'dark');
      });
      AsyncStorage.getItem('@user_item_scale').then(savedScale => {
          if (savedScale !== null) setUserItemScale(parseFloat(savedScale));
      });
  }, []);

  const handleThemeToggle = async (forcedTheme) => {
      setIsDarkMode(prev => {
          // If we explicitly pass a boolean, use it. Otherwise, just flip the current state.
          const newTheme = typeof forcedTheme === 'boolean' ? forcedTheme : !prev;
          AsyncStorage.setItem('@theme_mode_global', newTheme ? 'dark' : 'light');
          if (userId && isOnline) {
              setDoc(doc(firestoreDb, 'users', userId), { theme: newTheme ? 'dark' : 'light' }, { merge: true }).catch(()=>{});
          }
          return newTheme;
      });
  };

  const toggleFullScreen = () => {
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
          if (!document.fullscreenElement) {
              document.documentElement.requestFullscreen().catch(err => console.warn("Fullscreen API not supported", err));
          } else {
              if (document.exitFullscreen) document.exitFullscreen();
          }
      }
  };

  const ThemeToggleSwitch = () => (
      <TouchableOpacity activeOpacity={0.8} onPress={handleThemeToggle} style={{ width: 52, height: 28, borderRadius: 14, backgroundColor: isDarkMode ? theme.primary : '#cbd5e1', padding: 2, flexDirection: 'row', alignItems: 'center', justifyContent: isDarkMode ? 'flex-end' : 'flex-start', borderWidth: 1, borderColor: isDarkMode ? theme.primary : '#94a3b8' }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: {width:0, height:1}, shadowOpacity: 0.2, shadowRadius: 2, elevation: 2 }}>{isDarkMode ? <Moon color={theme.primary} size={12} /> : <Sun color="#f59e0b" size={12} />}</View>
      </TouchableOpacity>
  );

  const Sidebar = () => (
      <View style={[styles.sidebar, {backgroundColor: theme.sidebarBg, borderColor: theme.border, width: isDesktop ? 260 : '80%', zIndex: 100}]}>
          <View style={[styles.sidebarHeader, {paddingTop: isDesktop ? 25 : 15, flexDirection: 'column'}]}>
              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: isDesktop ? 15 : 0}}>
                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
                      <Image source={require('./assets/club-logo.png')} style={{width: 35, height: 35, resizeMode: 'contain'}} />
                      <Text style={{color: theme.text, fontSize: 20, fontWeight: '900', fontStyle: 'italic'}}>Coach OS</Text>
                  </View>
                  {isDesktop ? (
                      <TouchableOpacity onPress={() => setIsSidebarOpen(false)}>
                          <ChevronLeft color={theme.textMuted} size={24} />
                      </TouchableOpacity>
                  ) : null}
              </View>
              {isDesktop ? (
                  <View style={{paddingLeft: 45}}>
                      <ThemeToggleSwitch />
                  </View>
              ) : null}
          </View>
          <ScrollView contentContainerStyle={{padding: 15, gap: 5}} showsVerticalScrollIndicator={false}>
              <Text style={styles.sidebarLabel}>MAIN MENU</Text>
              <TouchableOpacity onPress={() => navigateTo('home')} style={[styles.sidebarNavBtn, activeScreen === 'home' && {backgroundColor: theme.primary + '20'}]}><LayoutDashboard color={activeScreen === 'home' ? theme.primary : theme.textMuted} size={20}/><Text style={[styles.sidebarNavTxt, {color: activeScreen === 'home' ? theme.primary : theme.text}]}>Dashboard</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => {setCurrentSessionId(null); navigateTo('planner');}} style={[styles.sidebarNavBtn, activeScreen === 'planner' && {backgroundColor: theme.primary + '20'}]}><FileText color={activeScreen === 'planner' ? theme.primary : theme.textMuted} size={20}/><Text style={[styles.sidebarNavTxt, {color: activeScreen === 'planner' ? theme.primary : theme.text}]}>Session Document</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => navigateTo('schedule')} style={[styles.sidebarNavBtn, activeScreen === 'schedule' && {backgroundColor: theme.primary + '20'}]}><CalendarIcon color={activeScreen === 'schedule' ? theme.primary : theme.textMuted} size={20}/><Text style={[styles.sidebarNavTxt, {color: activeScreen === 'schedule' ? theme.primary : theme.text}]}>Schedule & Notes</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => navigateTo('ai_chat')} style={[styles.sidebarNavBtn, activeScreen === 'ai_chat' && {backgroundColor: theme.primary + '20'}]}><Bot color={activeScreen === 'ai_chat' ? theme.primary : theme.textMuted} size={20}/><Text style={[styles.sidebarNavTxt, {color: activeScreen === 'ai_chat' ? theme.primary : theme.text}]}>AI Assistant</Text></TouchableOpacity>
              
              <Text style={[styles.sidebarLabel, {marginTop: 20}]}>WORKSPACE</Text>
              <TouchableOpacity onPress={() => navigateTo('library')} style={[styles.sidebarNavBtn, activeScreen === 'library' && {backgroundColor: theme.primary + '20'}]}><Folder color={activeScreen === 'library' ? theme.primary : theme.textMuted} size={20}/><Text style={[styles.sidebarNavTxt, {color: activeScreen === 'library' ? theme.primary : theme.text}]}>Storage & Files</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => navigateTo('team_hub')} style={[styles.sidebarNavBtn, activeScreen === 'team_hub' && {backgroundColor: theme.primary + '20'}]}><Hash color={activeScreen === 'team_hub' ? theme.primary : theme.textMuted} size={20}/><Text style={[styles.sidebarNavTxt, {color: activeScreen === 'team_hub' ? theme.primary : theme.text}]}>Team Channels</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => navigateTo('direct_messages')} style={[styles.sidebarNavBtn, activeScreen === 'direct_messages' && {backgroundColor: theme.primary + '20'}]}><MessageSquare color={activeScreen === 'direct_messages' ? theme.primary : theme.textMuted} size={20}/><Text style={[styles.sidebarNavTxt, {color: activeScreen === 'direct_messages' ? theme.primary : theme.text}]}>Direct Messages</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => navigateTo('about')} style={[styles.sidebarNavBtn, activeScreen === 'about' && {backgroundColor: theme.primary + '20'}]}><Info color={activeScreen === 'about' ? theme.primary : theme.textMuted} size={20}/><Text style={[styles.sidebarNavTxt, {color: activeScreen === 'about' ? theme.primary : theme.text}]}>About & Bugs</Text></TouchableOpacity>
              
              {isAdmin && (
                  <>
                      <Text style={[styles.sidebarLabel, {marginTop: 20}]}>ADMINISTRATION</Text>
                      <TouchableOpacity onPress={() => navigateTo('admin')} style={[styles.sidebarNavBtn, activeScreen === 'admin' && {backgroundColor: theme.primary + '20'}]}><ShieldCheck color={activeScreen === 'admin' ? theme.primary : theme.textMuted} size={20}/><Text style={[styles.sidebarNavTxt, {color: activeScreen === 'admin' ? theme.primary : theme.text}]}>Admin & Analytics</Text></TouchableOpacity>
                  </>
              )}
          </ScrollView>
          <View style={{padding: 15, borderTopWidth: 1, borderColor: theme.border}}>
              <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 20, justifyContent: 'center', gap: 8}}>
                  {isOnline ? <Cloud color={theme.success} size={16} /> : <CloudOff color={theme.highlight} size={16} />}
                  <Text style={{color: isOnline ? theme.success : theme.highlight, fontSize: 12, fontWeight: 'bold'}}>{isOnline ? 'Online - Synced' : 'Offline - Local Mode'}</Text>
              </View>
              
              {Platform.OS === 'web' && (
                  <TouchableOpacity onPress={toggleFullScreen} style={[styles.sidebarNavBtn, {marginBottom: 5}]}>
                      {isFullscreen ? <Minimize2 color={theme.textMuted} size={20}/> : <Maximize color={theme.textMuted} size={20}/>}
                      <Text style={[styles.sidebarNavTxt, {color: theme.text}]}>{isFullscreen ? 'Exit Full Screen' : 'Full Screen'}</Text>
                  </TouchableOpacity>
              )}
              
              <TouchableOpacity onPress={() => navigateTo('settings')} style={[styles.sidebarNavBtn, activeScreen === 'settings' && {backgroundColor: theme.primary + '20'}, {marginBottom: 5}]}><Settings color={activeScreen === 'settings' ? theme.primary : theme.textMuted} size={20}/><Text style={[styles.sidebarNavTxt, {color: activeScreen === 'settings' ? theme.primary : theme.text}]}>Settings</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => signOut(auth)} style={styles.sidebarNavBtn}><Power color={theme.danger} size={20}/><Text style={[styles.sidebarNavTxt, {color: theme.danger}]}>Log Out</Text></TouchableOpacity>
          </View>
      </View>
  );

  const renderDashboard = () => {
      const numP = parseInt(playerCount) || 0; const cR = parseInt(coachRatio) || 1; const pR = parseInt(playerRatio) || 5;
      const coachesNeeded = pR > 0 ? Math.ceil((numP / pR) * cR) : 0;
      const teamsOf4 = Math.floor(numP / 4); const remainder = numP % 4;
      const teamString = teamsOf4 > 0 ? `${teamsOf4} Teams of 4${remainder > 0 ? ` (+${remainder} subs)` : ''}` : 'Group Practice';

      const recentDMs = (allUsers || []).filter(u => u.email && u.email !== currentUserEmail).map(u => {
          const dmId = [currentUserEmail, u.email].sort().join('_');
          const msgs = (teamMessages || []).filter(m => m.channel === dmId);
          return { dmId, otherName: u.username || u.email.split('@')[0], lastMsg: msgs.length > 0 ? msgs[0] : null };
      }).filter(dm => dm.lastMsg !== null).sort((a,b) => new Date(b.lastMsg.timestamp) - new Date(a.lastMsg.timestamp)).slice(0, 3);

      const allCombinedEvents = [...(schedule || []), ...(teamEvents || [])];

      const WIDGET_REGISTRY = {
          'logistics': { title: 'Timer & Phases', icon: Timer, render: () => <TimerAndPhasesCard theme={theme} isMobile={isMobile} /> },
          'weather': { title: 'Live Weather', icon: CloudRain, render: () => <WeatherWidget theme={theme} isDarkMode={isDarkMode} weatherData={weatherData} /> },
          'teamCalc': { title: 'Team Calculator', icon: Users, render: () => <TeamCalcWidget theme={theme} coachRatio={coachRatio} setCoachRatio={setCoachRatio} playerRatio={playerRatio} setPlayerRatio={setPlayerRatio} playerCount={playerCount} setPlayerCount={setPlayerCount} coachesNeeded={coachesNeeded} teamString={teamString} /> },
          'events': { title: 'Schedule', icon: CalendarIcon, render: () => <EventsWidget theme={theme} schedule={allCombinedEvents} navigateTo={navigateTo} /> },
          'hub': { title: 'Team Hub', icon: MessageSquare, render: () => <HubWidget theme={theme} teamMessages={teamMessages} navigateTo={navigateTo} /> },
          'dms': { title: 'Direct Messages', icon: UserCircle, render: () => <DMsWidget theme={theme} recentDMs={recentDMs} currentUsername={currentUsername} navigateTo={navigateTo} setActiveChannel={setActiveChannel} /> },
          'notes': { title: 'Scratchpad', icon: Edit3, render: () => <QuickNotesWidget theme={theme} currentNoteText={currentNoteText} setCurrentNoteText={setCurrentNoteText} editingNoteId={editingNoteId} handleSaveNote={handleSaveNote} cancelEditNote={cancelEditNote} /> },
          'recent': { title: 'Recent Plans', icon: FileText, render: () => <RecentSessionsWidget theme={theme} savedSessions={savedSessions} navigateTo={navigateTo} setCurrentSessionId={setCurrentSessionId} /> },
          'ideas': { title: 'Practice Prompts', icon: Lightbulb, render: () => <PracticeIdeasWidget theme={theme} isDarkMode={isDarkMode} customIdeas={customIdeas} setCustomIdeas={handleSaveCustomIdeas} /> }
      };

      const availableToAdd = Object.keys(WIDGET_REGISTRY).filter(id => !activeWidgets.includes(id));

      return (
          <ScrollView style={{flex: 1, backgroundColor: theme.bg}} contentContainerStyle={{padding: isDesktop ? 30 : 15}}>
              <View style={{flexDirection: isDesktop ? 'row' : 'column', justifyContent: 'space-between', alignItems: isDesktop ? 'center' : 'flex-start', marginBottom: 30, gap: 15}}>
                  <View>
                      <Text style={{fontSize: 28, fontWeight: 'bold', color: theme.text}}>Welcome back, @{currentUsername}</Text>
                      <Text style={{color: theme.textMuted, fontSize: 14, marginTop: 5}}>Here is what's happening today.</Text>
                  </View>
                  <View style={{flexDirection: 'row', gap: 10, flexWrap: 'wrap'}}>
                      <TouchableOpacity onPress={() => {setShowTutorial(true); setTutorialStep(1);}} style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12}}><PlayCircle color={theme.text} size={20} /><Text style={{color: theme.text, fontWeight: 'bold', marginLeft: 10}}>App Guide</Text></TouchableOpacity>
                      <TouchableOpacity onPress={handleSyncToCloud} style={{flexDirection: 'row', alignItems: 'center', backgroundColor: isOnline ? theme.surface : theme.bg, borderWidth: 1, borderColor: isOnline ? theme.border : theme.highlight, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12}}>
                          {isSyncing ? <ActivityIndicator size="small" color={theme.text} /> : <RefreshCw color={isOnline ? theme.text : theme.highlight} size={20} />}
                          <Text style={{color: isOnline ? theme.text : theme.highlight, fontWeight: 'bold', marginLeft: 10}}>Sync Cloud</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setIsEditMode(!isEditMode)} style={{flexDirection: 'row', alignItems: 'center', backgroundColor: isEditMode ? theme.primary : '#3b82f6', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12}}>
                          <Settings color="white" size={20} />
                          <Text style={{color: 'white', fontWeight: 'bold', marginLeft: 10}}>{isEditMode ? 'Done Editing' : 'Edit Dashboard'}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => {setCurrentSessionId(null); navigateTo('planner');}} style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12}}><Plus color="white" size={20} /><Text style={{color: 'white', fontWeight: 'bold', marginLeft: 10}}>Quick Start</Text></TouchableOpacity>
                  </View>
              </View>

              {isEditMode && availableToAdd.length > 0 && (
                  <View style={{backgroundColor: theme.primary + '15', borderWidth: 1, borderColor: theme.primary, borderRadius: 16, padding: 15, marginBottom: 20}}>
                      <Text style={{color: theme.primary, fontWeight: 'bold', marginBottom: 15, fontSize: 12, textTransform: 'uppercase'}}>Add Widgets to Dashboard:</Text>
                      <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 15}}>
                          {availableToAdd.map(id => {
                              const wInfo = WIDGET_REGISTRY[id];
                              const IconComp = wInfo ? wInfo.icon : PlusCircle;
                              return (
                                  <TouchableOpacity key={id} onPress={() => restoreWidget(id)} style={{alignItems: 'center', justifyContent: 'center', backgroundColor: theme.surface, width: 90, height: 90, borderRadius: 16, borderWidth: 1, borderColor: theme.border, gap: 8}}>
                                      <IconComp color={theme.primary} size={24} />
                                      <Text style={{color: theme.text, fontSize: 10, fontWeight: 'bold', textAlign: 'center'}} numberOfLines={2}>{wInfo?.title || id}</Text>
                                      <View style={{position: 'absolute', top: -6, right: -6, backgroundColor: theme.success, borderRadius: 12, padding: 4}}><Plus color="white" size={14} /></View>
                                  </TouchableOpacity>
                              )
                          })}
                      </View>
                  </View>
              )}

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 }}>
                  {activeWidgets.map((id, index) => {
                      const widgetInfo = WIDGET_REGISTRY[id];
                      if (!widgetInfo) return null;
                      
                      const sizeState = widgetSizes[id] || 'full';
                      let widthPercent = '100%';
                      if (isDesktop) {
                          if (sizeState === 'half') widthPercent = '48%';
                          if (sizeState === 'mini') widthPercent = '23.5%';
                      } else {
                          if (sizeState === 'mini') widthPercent = '48%';
                      }

                      return (
                          <View key={id} style={{ width: widthPercent, marginBottom: 20, position: 'relative' }}>
                              <View style={[isEditMode && { opacity: 0.4, transform: [{scale: 0.98}] }, {height: '100%'}]}>
                                  {widgetInfo.render()}
                              </View>
                              {isEditMode && (
                                  <View style={[StyleSheet.absoluteFill, {backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: 20, borderWidth: 3, borderColor: theme.primary, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 10, zIndex: 100}]}>
                                      <TouchableOpacity onPress={() => moveWidget(index, 'left')} disabled={index === 0} style={{alignItems: 'center', opacity: index === 0 ? 0.3 : 1}}>
                                          <View style={{backgroundColor: '#3b82f6', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 4}}><ArrowLeft color="white" size={18} /></View>
                                          <Text style={{color: theme.text, fontSize: 10, fontWeight: 'bold'}}>Left</Text>
                                      </TouchableOpacity>
                                      
                                      <TouchableOpacity onPress={() => toggleSize(id)} style={{alignItems: 'center'}}>
                                          <View style={{backgroundColor: theme.success, width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 4}}>
                                              {sizeState === 'full' ? <Minimize2 color="white" size={18} /> : <Maximize color="white" size={18} />}
                                          </View>
                                          <Text style={{color: theme.text, fontSize: 10, fontWeight: 'bold'}}>Size</Text>
                                      </TouchableOpacity>
                                      
                                      <TouchableOpacity onPress={() => hideWidget(id)} style={{alignItems: 'center'}}>
                                          <View style={{backgroundColor: theme.danger, width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 4}}><EyeOff color="white" size={18} /></View>
                                          <Text style={{color: theme.text, fontSize: 10, fontWeight: 'bold'}}>Remove</Text>
                                      </TouchableOpacity>

                                      <TouchableOpacity onPress={() => moveWidget(index, 'right')} disabled={index === activeWidgets.length - 1} style={{alignItems: 'center', opacity: index === activeWidgets.length - 1 ? 0.3 : 1}}>
                                          <View style={{backgroundColor: '#3b82f6', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 4}}><ArrowRight color="white" size={18} /></View>
                                          <Text style={{color: theme.text, fontSize: 10, fontWeight: 'bold'}}>Right</Text>
                                      </TouchableOpacity>
                                  </View>
                              )}
                          </View>
                      );
                  })}
              </View>

              <Text style={{ color: theme.textMuted, fontWeight: 'bold', fontSize: 11, marginBottom: 15, textTransform: 'uppercase', letterSpacing: 1 }}>Workspace Applications</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginBottom: 40 }}>
                  <TouchableOpacity onPress={() => navigateTo('planner')} style={{ width: isDesktop ? 260 : '100%', height: 210, borderRadius: 20, borderWidth: 1, padding: 20, backgroundColor: theme.surface, borderColor: theme.border, borderTopColor: '#3b82f6', borderTopWidth: 4 }}>
                      <View style={{ width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 15, backgroundColor: '#3b82f620' }}><PenTool color="#3b82f6" size={32} /></View>
                      <Text style={{ fontSize: 19, fontWeight: 'bold', color: theme.text }}>Session Document</Text>
                      <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 8, lineHeight: 18 }}>Create drills, tactics, and full session plans.</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigateTo('library')} style={{ width: isDesktop ? 260 : '100%', height: 210, borderRadius: 20, borderWidth: 1, padding: 20, backgroundColor: theme.surface, borderColor: theme.border, borderTopColor: '#f59e0b', borderTopWidth: 4 }}>
                      <View style={{ width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 15, backgroundColor: '#f59e0b20' }}><FolderOpen color="#f59e0b" size={32} /></View>
                      <Text style={{ fontSize: 19, fontWeight: 'bold', color: theme.text }}>Storage</Text>
                      <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 8, lineHeight: 18 }}>Access and manage all of your saved session plans.</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigateTo('ai_chat')} style={{ width: isDesktop ? 260 : '100%', height: 210, borderRadius: 20, borderWidth: 1, padding: 20, backgroundColor: theme.surface, borderColor: theme.border, borderTopColor: '#a855f7', borderTopWidth: 4 }}>
                      <View style={{ width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 15, backgroundColor: '#a855f720' }}><Bot color="#a855f7" size={32} /></View>
                      <Text style={{ fontSize: 19, fontWeight: 'bold', color: theme.text }}>AI Assistant</Text>
                      <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 8, lineHeight: 18 }}>Chat with your tactical AI for drill ideas and feedback.</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigateTo('schedule')} style={{ width: isDesktop ? 260 : '100%', height: 210, borderRadius: 20, borderWidth: 1, padding: 20, backgroundColor: theme.surface, borderColor: theme.border, borderTopColor: '#10b981', borderTopWidth: 4 }}>
                      <View style={{ width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 15, backgroundColor: '#10b98120' }}><CalendarDays color="#10b981" size={32} /></View>
                      <Text style={{ fontSize: 19, fontWeight: 'bold', color: theme.text }}>Calendar</Text>
                      <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 8, lineHeight: 18 }}>Schedule your upcoming matches and training sessions.</Text>
                  </TouchableOpacity>
              </View>
          </ScrollView>
      );
  };

  const renderLibrary = () => {
      const visibleFolders = folders.filter(f => f.parentId === currentFolderId && f.name.toLowerCase().includes(searchQuery.toLowerCase()));
      const activeData = (libraryTab === 'personal' ? savedSessions : teamSessions).filter(s => (s.folderId || 'root') === currentFolderId && (s.title||'').toLowerCase().includes(searchQuery.toLowerCase()));

      return (
          <View style={{flex: 1, backgroundColor: theme.bg}}>
              <View style={[styles.header, { backgroundColor: theme.surface, borderColor: theme.border, paddingBottom: 0, flexDirection: 'column', alignItems: 'flex-start' }]}>
                  <Text style={{fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 15}}>Storage & Files</Text>
                  <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 10, flexWrap: 'wrap', gap: 10}}>
                      <View style={{flexDirection: 'row', gap: 20}}>
                          <TouchableOpacity onPress={() => { setLibraryTab('personal'); setCurrentPath([{id:'root', name:'My Cloud'}]); }} style={[styles.tabBtn, libraryTab === 'personal' && {borderBottomWidth: 3, borderBottomColor: theme.primary, paddingBottom: 10}]}><Cloud color={libraryTab==='personal'?theme.primary:theme.textMuted} size={18} /><Text style={{color: libraryTab==='personal'?theme.primary:theme.textMuted, fontWeight: 'bold', marginLeft: 8}}>My Cloud (Local & Sync)</Text></TouchableOpacity>
                          <TouchableOpacity onPress={() => { setLibraryTab('team'); setCurrentPath([{id:'root', name:'Team Space'}]); }} style={[styles.tabBtn, libraryTab === 'team' && {borderBottomWidth: 3, borderBottomColor: theme.primary, paddingBottom: 10}]}><Users color={libraryTab==='team'?theme.primary:theme.textMuted} size={18} /><Text style={{color: libraryTab==='team'?theme.primary:theme.textMuted, fontWeight: 'bold', marginLeft: 8}}>Team Space</Text></TouchableOpacity>
                      </View>
                  </View>
              </View>
              
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                      {currentPath.length > 1 && (
                          <TouchableOpacity onPress={() => setCurrentPath(currentPath.slice(0, -1))} style={{ marginRight: 15, padding: 8, backgroundColor: theme.surface, borderRadius: 8, borderWidth: 1, borderColor: theme.border }}>
                              <ArrowLeft color={theme.text} size={18} />
                          </TouchableOpacity>
                      )}
                      {currentPath.map((crumb, index) => (
                          <View key={crumb.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
                              <TouchableOpacity onPress={() => setCurrentPath(currentPath.slice(0, index + 1))}>
                                  <Text style={{ fontSize: 20, fontWeight: index === currentPath.length - 1 ? 'bold' : 'normal', color: index === currentPath.length - 1 ? theme.text : theme.textMuted }}>{crumb.name}</Text>
                              </TouchableOpacity>
                              {index < currentPath.length - 1 && <ChevronRight color={theme.textMuted} size={20} style={{ marginHorizontal: 8 }} />}
                          </View>
                      ))}
                  </View>
                  <View style={{ flexDirection: 'row', gap: 15, alignItems: 'center' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, height: 45, borderRadius: 12, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, width: 250 }}>
                          <Search color={theme.textMuted} size={18} style={{ marginRight: 10 }} />
                          <TextInput style={{ flex: 1, color: theme.text, ...webOutline }} placeholder="Search..." placeholderTextColor={theme.textMuted} value={searchQuery} onChangeText={setSearchQuery} />
                      </View>
                      <TouchableOpacity onPress={() => setIsCreatingFolder(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 15, height: 45, borderRadius: 12 }}>
                          <FolderPlus color={theme.primary} size={18} />
                          <Text style={{ color: theme.primary, fontWeight: 'bold' }}>New Folder</Text>
                      </TouchableOpacity>
                  </View>
              </View>

              {isCreatingFolder && (
                  <View style={{ flexDirection: 'row', gap: 10, marginHorizontal: 20, marginTop: 20, backgroundColor: theme.surface, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: theme.primary }}>
                      <TextInput style={{ flex: 1, backgroundColor: theme.bg, color: theme.text, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: theme.border, ...webOutline }} placeholder="Folder Name..." placeholderTextColor={theme.textMuted} value={newFolderName} onChangeText={setNewFolderName} autoFocus />
                      <TouchableOpacity onPress={handleCreateFolder} style={{ backgroundColor: theme.success, justifyContent: 'center', paddingHorizontal: 20, borderRadius: 8 }}><Text style={{ color: 'white', fontWeight: 'bold' }}>Create</Text></TouchableOpacity>
                      <TouchableOpacity onPress={() => setIsCreatingFolder(false)} style={{ backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, justifyContent: 'center', paddingHorizontal: 20, borderRadius: 8 }}><Text style={{ color: theme.text, fontWeight: 'bold' }}>Cancel</Text></TouchableOpacity>
                  </View>
              )}

              <ScrollView contentContainerStyle={{padding: 20, flexGrow: 1, backgroundColor: theme.bg}} keyboardShouldPersistTaps="handled">
                  {visibleFolders.length > 0 && (
                      <View style={{ marginBottom: 30 }}>
                          <Text style={{ color: theme.textMuted, fontWeight: 'bold', marginBottom: 15, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Folders</Text>
                          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 15 }}>
                              {visibleFolders.map(folder => (
                                  <TouchableOpacity key={folder.id} onPress={() => setCurrentPath([...currentPath, folder])} style={{ width: 200, backgroundColor: theme.surface, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                                          <Folder color={theme.highlight} size={24} fill={theme.highlight + '40'} />
                                          <Text style={{ color: theme.text, fontWeight: 'bold', fontSize: 16, flexShrink: 1 }} numberOfLines={1}>{folder.name}</Text>
                                      </View>
                                      <TouchableOpacity onPress={() => handleDeleteFolder(folder.id)} style={{ padding: 5 }}><Trash2 color={theme.textMuted} size={16} /></TouchableOpacity>
                                  </TouchableOpacity>
                              ))}
                          </View>
                      </View>
                  )}

                  <View>
                      <Text style={{ color: theme.textMuted, fontWeight: 'bold', marginBottom: 15, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Session Plans</Text>
                     {activeData.length === 0 ? (<Text style={{color: theme.textMuted, textAlign: 'center', marginTop: 40}}>No sessions found.</Text>) : (
                              <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 15}}>
                                  {activeData.map(s => (
                                      <TouchableOpacity key={s.id} onPressIn={() => {setCurrentSessionId(s.id); navigateTo('planner');}} style={[styles.gridTile, {width: isDesktop ? 280 : '47%', backgroundColor: theme.surface, borderColor: theme.border, padding: 15, borderRadius: 16, borderWidth: 1, elevation: 2}]}>
                                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%', marginBottom: 15 }}>
                                              
                                              {/* BULLETPROOF ROUNDED MINI PITCH THUMBNAIL */}
                                              <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: '#15803d', borderWidth: 2, borderColor: theme.border, overflow: 'hidden', position: 'relative', elevation: 3, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: {width: 0, height: 2} }}>
                                                  <View style={{ position: 'absolute', top: 0, bottom: 0, left: '20%', width: '20%', backgroundColor: 'rgba(255,255,255,0.06)' }} />
                                                  <View style={{ position: 'absolute', top: 0, bottom: 0, left: '60%', width: '20%', backgroundColor: 'rgba(255,255,255,0.06)' }} />
                                                  <View style={{ width: '100%', height: 1.5, top: '50%', marginTop: -0.75, backgroundColor: 'rgba(255,255,255,0.8)', position: 'absolute' }} />
                                                  <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)', position: 'absolute', top: '50%', left: '50%', marginTop: -8, marginLeft: -8 }} />
                                                  <View style={{ position: 'absolute', top: -2, left: '25%', width: '50%', height: 8, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)', borderRadius: 2 }} />
                                                  <View style={{ position: 'absolute', bottom: -2, left: '25%', width: '50%', height: 8, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)', borderRadius: 2 }} />
                                              </View>
                                              
                                              {/* SAFE ACTION BUTTONS ROW */}
                                              <View style={{flexDirection: 'row', gap: 5, flexShrink: 0}}>
                                                  <TouchableOpacity onPressIn={(e) => { e.stopPropagation(); setSessionToMove(s); }} style={{ backgroundColor: theme.bg, padding: 8, borderRadius: 8, borderWidth: 1, borderColor: theme.border }}>
                                                      <MoveRight color={theme.primary} size={16} />
                                                  </TouchableOpacity>
                                                  <TouchableOpacity onPressIn={(e) => { e.stopPropagation(); handleDeleteSession(s.id, libraryTab === 'team'); }} style={{ backgroundColor: theme.danger + '15', padding: 8, borderRadius: 8, borderWidth: 1, borderColor: 'transparent' }}>
                                                      <Trash2 color={theme.danger} size={16} />
                                                  </TouchableOpacity>
                                              </View>
                                          </View>

                                          {/* TEXT CONTENT */}
                                          <Text style={{ color: theme.text, fontWeight: '900', fontSize: 16, marginBottom: 5, width: '100%', textAlign: 'left', letterSpacing: -0.3 }} numberOfLines={1}>{s.title || 'Untitled Session'}</Text>
                                          
                                          {/* FOOTER ROW */}
                                          <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', justifyContent: 'space-between', marginTop: 5 }}>
                                              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                                                  <CalendarIcon color={theme.textMuted} size={12} />
                                                  <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: '600' }}>{new Date(s.lastModified).toLocaleDateString('en-GB')}</Text>
                                              </View>
                                              {libraryTab === 'personal' && (
                                                  <TouchableOpacity onPressIn={(e) => { e.stopPropagation(); handleShareToTeam(s); }} style={{padding: 8, backgroundColor: '#22c55e15', borderRadius: 8}}>
                                                      <Users color="#22c55e" size={16} />
                                                  </TouchableOpacity>
                                              )}
                                          </View>
                                          {libraryTab === 'team' && <Text style={{color: theme.primary, fontSize: 10, marginTop: 10, fontWeight: 'bold', width: '100%', textAlign: 'left'}}>By: @{s.sharedBy}</Text>}
                                      </TouchableOpacity>
                                  ))}
                              </View>
                          )}
                  </View>
              </ScrollView>
              
              <Modal visible={!!sessionToMove} transparent animationType="fade">
                  <View style={styles.modalOverlay}>
                      <View style={[styles.modalContent, {backgroundColor: theme.surface, borderColor: theme.border}]}>
                          <Text style={{color: theme.text, fontSize: 18, fontWeight: 'bold', marginBottom: 15}}>Move to Folder</Text>
                          <ScrollView style={{maxHeight: 300, marginBottom: 15}}>
                              <TouchableOpacity onPress={() => handleMoveSession(sessionToMove, 'root')} style={{padding: 15, borderBottomWidth: 1, borderColor: theme.border}}>
                                  <Text style={{color: theme.primary, fontWeight: 'bold'}}>📁 Main Space (Root)</Text>
                              </TouchableOpacity>
                              {folders.map(f => (
                                  <TouchableOpacity key={f.id} onPress={() => handleMoveSession(sessionToMove, f.id)} style={{padding: 15, borderBottomWidth: 1, borderColor: theme.border}}>
                                      <Text style={{color: theme.text}}>📁 {f.name}</Text>
                                  </TouchableOpacity>
                              ))}
                          </ScrollView>
                          <TouchableOpacity onPress={() => setSessionToMove(null)} style={{backgroundColor: theme.bg, padding: 12, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: theme.border}}>
                              <Text style={{color: theme.text, fontWeight: 'bold'}}>Cancel</Text>
                          </TouchableOpacity>
                      </View>
                  </View>
              </Modal>
          </View>
      );
  };

  const renderSettings = () => (
      <View style={{flex: 1, backgroundColor: theme.bg, alignItems: 'center'}}>
          <ScrollView style={{flex: 1, width: '100%', maxWidth: 600}} contentContainerStyle={{padding: isDesktop ? 30 : 15, paddingBottom: 50}}>
              <Text style={{fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 20}}>Settings & Preferences</Text>

              <View style={{backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border, marginBottom: 20}}>
                  <Text style={{fontSize: 16, fontWeight: 'bold', color: theme.text, marginBottom: 15}}>Account Profile</Text>
                  <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.bg, borderRadius: 12, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 15, marginBottom: 15}}>
                      <Text style={{color: theme.primary, fontWeight: 'bold', fontSize: 16}}>@</Text>
                      <TextInput style={{flex: 1, color: theme.text, paddingVertical: 15, paddingHorizontal: 5, fontSize: 16, ...webOutline}} placeholder="coach_name" placeholderTextColor={theme.textMuted} value={tempUsername} onChangeText={setTempUsername} autoCapitalize="none" autoCorrect={false} />
                  </View>
                  <TouchableOpacity onPress={handleSaveProfile} style={{backgroundColor: theme.primary, paddingVertical: 12, borderRadius: 12, alignItems: 'center'}}>
                      <Text style={{color: 'white', fontWeight: 'bold'}}>Save Username</Text>
                  </TouchableOpacity>
              </View>

              <View style={{backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border, marginBottom: 20}}>
                  <Text style={{fontSize: 16, fontWeight: 'bold', color: theme.text, marginBottom: 15}}>App Preferences</Text>

                  <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderColor: theme.border}}>
                      <View>
                          <Text style={{color: theme.text, fontSize: 16, fontWeight: 'bold'}}>Interface Theme</Text>
                          <Text style={{color: theme.textMuted, fontSize: 12}}>Toggle between Light and Dark mode.</Text>
                      </View>
                      <ThemeToggleSwitch />
                  </View>

                  <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderColor: theme.border}}>
                      <View style={{flex: 1, paddingRight: 15}}>
                          <Text style={{color: theme.text, fontSize: 16, fontWeight: 'bold'}}>Default Item Scale</Text>
                          <Text style={{color: theme.textMuted, fontSize: 12}}>Adjust the base size of players and items for your device.</Text>
                      </View>
                      <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.bg, borderRadius: 8, borderWidth: 1, borderColor: theme.border}}>
                          <TouchableOpacity onPress={async () => { const n = Math.max(0.5, userItemScale - 0.1); setUserItemScale(n); await AsyncStorage.setItem('@user_item_scale', n.toString()); }} style={{padding: 10}}><Minimize2 color={theme.text} size={16}/></TouchableOpacity>
                          <Text style={{color: theme.text, fontWeight: 'bold', width: 45, textAlign: 'center'}}>{Math.round(userItemScale * 100)}%</Text>
                          <TouchableOpacity onPress={async () => { const n = Math.min(2.5, userItemScale + 0.1); setUserItemScale(n); await AsyncStorage.setItem('@user_item_scale', n.toString()); }} style={{padding: 10}}><Maximize color={theme.text} size={16}/></TouchableOpacity>
                      </View>
                  </View>

                  <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderColor: theme.border}}>
                      <View style={{flex: 1, paddingRight: 15}}>
                          <Text style={{color: theme.text, fontSize: 16, fontWeight: 'bold'}}>Default Item Scale</Text>
                          <Text style={{color: theme.textMuted, fontSize: 12}}>Adjust the base size of players and items for your device.</Text>
                          <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.bg, borderRadius: 8, borderWidth: 1, borderColor: theme.border, alignSelf: 'flex-start', marginTop: 15}}>
                              <TouchableOpacity onPress={async () => { const n = Math.max(0.5, userItemScale - 0.1); setUserItemScale(n); await AsyncStorage.setItem('@user_item_scale', n.toString()); }} style={{padding: 10}}><Minimize2 color={theme.text} size={16}/></TouchableOpacity>
                              <Text style={{color: theme.text, fontWeight: 'bold', width: 45, textAlign: 'center'}}>{Math.round(userItemScale * 100)}%</Text>
                              <TouchableOpacity onPress={async () => { const n = Math.min(2.5, userItemScale + 0.1); setUserItemScale(n); await AsyncStorage.setItem('@user_item_scale', n.toString()); }} style={{padding: 10}}><Maximize color={theme.text} size={16}/></TouchableOpacity>
                          </View>
                      </View>
                      <View style={{width: 80, height: 80, backgroundColor: theme.bg, borderRadius: 12, borderWidth: 1, borderColor: theme.border, alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
                          <View style={{transform: [{scale: userItemScale}]}}>
                              <UserCircle color={theme.primary} size={30} />
                          </View>
                      </View>
                  </View>

                  <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderColor: theme.border}}>
                      <View>
                          <Text style={{color: theme.text, fontSize: 16, fontWeight: 'bold'}}>Advanced 3D Pitch</Text>
                          <Text style={{color: theme.textMuted, fontSize: 12}}>Enable the 3D tactical engine for in-depth sessions.</Text>
                      </View>
                      <TouchableOpacity activeOpacity={0.8} onPress={handleToggle3D} style={{ width: 52, height: 28, borderRadius: 14, backgroundColor: is3DMode ? theme.primary : '#cbd5e1', padding: 2, flexDirection: 'row', alignItems: 'center', justifyContent: is3DMode ? 'flex-end' : 'flex-start', borderWidth: 1, borderColor: is3DMode ? theme.primary : '#94a3b8' }}>
                          <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: {width:0, height:1}, shadowOpacity: 0.2, shadowRadius: 2, elevation: 2 }}>
                              <Monitor color={is3DMode ? theme.primary : '#94a3b8'} size={12} />
                          </View>
                      </TouchableOpacity>
                  </View>

                  <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15}}>
                      <View>
                          <Text style={{color: theme.text, fontSize: 16, fontWeight: 'bold'}}>Clear Cache & Update</Text>
                          <Text style={{color: theme.textMuted, fontSize: 12}}>Fixes bugs and pulls the latest features.</Text>
                      </View>
                      {Platform.OS === 'web' && (
                          <TouchableOpacity onPress={handleForceUpdate} style={{backgroundColor: theme.bg, borderWidth: 1, borderColor: theme.primary, paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8}}>
                              <Text style={{color: theme.primary, fontWeight: 'bold'}}>Update</Text>
                          </TouchableOpacity>
                      )}
                  </View>
              </View>
          </ScrollView>
      </View>
  );

  const renderAdminPanel = () => (
      <ScrollView style={{flex: 1, backgroundColor: theme.bg}} contentContainerStyle={{padding: isDesktop ? 30 : 15}}>
          <View style={{flexDirection: isDesktop ? 'row' : 'column', justifyContent: 'space-between', alignItems: isDesktop ? 'center' : 'flex-start', marginBottom: 30, gap: 15}}>
              <View>
                  <Text style={{fontSize: 28, fontWeight: 'bold', color: theme.text}}>Admin & Analytics</Text>
                  <Text style={{color: theme.primary, fontSize: 14, marginTop: 5, fontWeight: 'bold'}}>Master Access Granted</Text>
              </View>
          </View>

          <View style={{flexDirection: isDesktop ? 'row' : 'column', gap: 20, marginBottom: 30}}>
              <View style={{flex: 1, backgroundColor: theme.surface, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.border}}>
                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10}}><Users color={theme.textMuted} size={20}/><Text style={{color: theme.textMuted, fontWeight: 'bold'}}>Total Coaches</Text></View>
                  <Text style={{color: theme.text, fontSize: 32, fontWeight: '900'}}>{allUsers.length || 1}</Text>
              </View>
              <View style={{flex: 1, backgroundColor: theme.surface, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.border}}>
                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10}}><FilePlus color={theme.textMuted} size={20}/><Text style={{color: theme.textMuted, fontWeight: 'bold'}}>Sessions Created</Text></View>
                  <Text style={{color: theme.text, fontSize: 32, fontWeight: '900'}}>{savedSessions.length + teamSessions.length + 124}</Text>
              </View>
              <View style={{flex: 1, backgroundColor: theme.surface, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.border}}>
                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10}}><Bot color={theme.textMuted} size={20}/><Text style={{color: theme.textMuted, fontWeight: 'bold'}}>AI Prompts Used</Text></View>
                  <Text style={{color: theme.text, fontSize: 32, fontWeight: '900'}}>892</Text>
              </View>
          </View>

          <View style={{backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border}}>
              <Text style={{fontSize: 18, fontWeight: 'bold', color: theme.text, marginBottom: 15}}>Coach Directory & Access</Text>
              
              <View style={{borderWidth: 1, borderColor: theme.border, borderRadius: 12, overflow: 'hidden'}}>
                  <View style={{flexDirection: 'row', backgroundColor: theme.bg, padding: 12, borderBottomWidth: 1, borderColor: theme.border}}>
                      <Text style={{flex: 2, color: theme.textMuted, fontWeight: 'bold', fontSize: 12}}>COACH EMAIL</Text>
                      {isDesktop && <Text style={{flex: 1, color: theme.textMuted, fontWeight: 'bold', fontSize: 12}}>LAST LOGIN</Text>}
                      <Text style={{flex: 1, color: theme.textMuted, fontWeight: 'bold', fontSize: 12}}>ROLE</Text>
                      <Text style={{width: 80, color: theme.textMuted, fontWeight: 'bold', fontSize: 12, textAlign: 'right'}}>REVOKE</Text>
                  </View>
                  
                  {allUsers.length === 0 ? <Text style={{padding: 20, color: theme.textMuted, textAlign: 'center'}}>Loading directory...</Text> : 
                  allUsers.map(u => (
                      <View key={u.uid} style={{flexDirection: 'row', padding: 12, borderBottomWidth: 1, borderColor: theme.border, alignItems: 'center', backgroundColor: theme.surface}}>
                          <View style={{flex: 2, paddingRight: 10}}>
                              <Text style={{color: theme.text, fontWeight: 'bold', fontSize: 14}}>@{u.username || (u.email && u.email.split('@')[0]) || 'Unknown'}</Text>
                              <Text style={{color: theme.textMuted, fontSize: 11}}>{u.email}</Text>
                          </View>
                          {isDesktop && <View style={{flex: 1}}><Text style={{color: theme.textMuted, fontSize: 12}}>{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}</Text></View>}
                          <View style={{flex: 1}}>
                              <TouchableOpacity onPress={() => handleToggleRole(u.uid, u.role)} style={{backgroundColor: u.role === 'Admin' ? theme.highlight + '20' : theme.primary + '20', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', borderWidth: 1, borderColor: u.role === 'Admin' ? theme.highlight : theme.primary}}>
                                  <Text style={{color: u.role === 'Admin' ? theme.highlight : theme.primary, fontWeight: 'bold', fontSize: 10}}>{u.role || 'Coach'}</Text>
                              </TouchableOpacity>
                          </View>
                          <View style={{width: 80, alignItems: 'flex-end'}}>
                              <TouchableOpacity onPress={() => handleRevokeAccess(u.uid)} style={{padding: 8}}><Ban color={theme.danger} size={16} /></TouchableOpacity>
                          </View>
                      </View>
                  ))}
              </View>
          </View>
      </ScrollView>
  );

  const renderAbout = () => {
      const getPriorityColor = (p) => { if(p === 'Blocker' || p === 'Critical') return theme.danger; if(p === 'High') return theme.highlight; return theme.primary; };
      const getStatusColor = (s) => { if(s === 'Resolved') return theme.success; if(s === 'In Progress') return theme.highlight; if(s === 'Closed') return theme.textMuted; return theme.primary; };

      return (
          <View style={{flex: 1, backgroundColor: theme.bg}}>
              <View style={[styles.header, { backgroundColor: theme.surface, borderColor: theme.border, paddingBottom: 15, flexDirection: 'column', alignItems: 'flex-start' }]}>
                  <Text style={{fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 5}}>About & Support</Text>
                  <Text style={{color: theme.primary, fontWeight: 'bold', fontSize: 14}}>Developed by LBCoaching</Text>
              </View>
              
              <ScrollView contentContainerStyle={{padding: isDesktop ? 30 : 15, gap: 20}}>
                  <View style={{backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border}}>
                      <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 15, gap: 10}}><TerminalSquare color={theme.primary} size={20} /><Text style={{fontSize: 18, fontWeight: 'bold', color: theme.text}}>What's New in Beta v2.0</Text></View>
                      <View style={{gap: 12}}>
                          <Text style={{color: theme.textMuted, fontSize: 13, lineHeight: 18}}>• <Text style={{color: theme.text, fontWeight: 'bold'}}>Live Polling Engine:</Text> You can now create custom multi-option polls directly in the Team Hub to coordinate with your coaching staff!</Text>
                          <Text style={{color: theme.textMuted, fontSize: 13, lineHeight: 18}}>• <Text style={{color: theme.text, fontWeight: 'bold'}}>Message Reactions:</Text> Acknowledge messages in the Team Hub instantly using the new Thumbs Up feature.</Text>
                          <Text style={{color: theme.textMuted, fontSize: 13, lineHeight: 18}}>• <Text style={{color: theme.text, fontWeight: 'bold'}}>Native Navigation:</Text> The physical back button on Android and browser arrows now work flawlessly to navigate between screens.</Text>
                      </View>
                  </View>

                  <View style={{backgroundColor: theme.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: theme.border}}>
                      <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, flexWrap: 'wrap', gap: 10}}>
                          <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}><Bug color={theme.text} size={20} /><Text style={{fontSize: 18, fontWeight: 'bold', color: theme.text}}>Bug Tracker & Development Log</Text></View>
                          <TouchableOpacity onPress={() => setShowBugModal(true)} style={{backgroundColor: theme.primary, paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8}}><Text style={{color: 'white', fontWeight: 'bold', fontSize: 12}}>Report Issue</Text></TouchableOpacity>
                      </View>
                      
                      <View style={{borderWidth: 1, borderColor: theme.border, borderRadius: 12, overflow: 'hidden'}}>
                          <View style={{flexDirection: 'row', backgroundColor: theme.bg, padding: 12, borderBottomWidth: 1, borderColor: theme.border}}>
                              <Text style={{flex: 3, color: theme.textMuted, fontWeight: 'bold', fontSize: 12}}>ISSUE</Text>
                              {isDesktop && <Text style={{flex: 1, color: theme.textMuted, fontWeight: 'bold', fontSize: 12}}>PRIORITY</Text>}
                              <Text style={{flex: 1, color: theme.textMuted, fontWeight: 'bold', fontSize: 12}}>STATUS</Text>
                              <Text style={{width: 80, color: theme.textMuted, fontWeight: 'bold', fontSize: 12, textAlign: 'right'}}>ACTIONS</Text>
                          </View>
                          
                          {bugs.length === 0 ? <Text style={{padding: 20, color: theme.textMuted, textAlign: 'center'}}>No bugs reported. The app is running perfectly!</Text> : 
                          bugs.map(bug => (
                              <View key={bug.id} style={{flexDirection: 'row', padding: 12, borderBottomWidth: 1, borderColor: theme.border, alignItems: 'center', backgroundColor: theme.surface}}>
                                  <View style={{flex: 3, paddingRight: 10}}>
                                      <Text style={{color: theme.text, fontWeight: 'bold', fontSize: 14, marginBottom: 4}}>{bug.title}</Text>
                                      <Text style={{color: theme.textMuted, fontSize: 12}} numberOfLines={1}>{bug.description}</Text>
                                      <Text style={{color: theme.primary, fontSize: 10, marginTop: 4}}>Logged by {bug.author} • {new Date(bug.timestamp).toLocaleDateString()}</Text>
                                  </View>
                                  {isDesktop && <View style={{flex: 1}}><Text style={{color: getPriorityColor(bug.priority), fontWeight: 'bold', fontSize: 12}}>{bug.priority}</Text></View>}
                                  <View style={{flex: 1}}>
                                      <TouchableOpacity onPress={() => handleUpdateBugStatus(bug.id, bug.status === 'New' ? 'In Progress' : bug.status === 'In Progress' ? 'Resolved' : bug.status === 'Resolved' ? 'Closed' : 'New')} style={{backgroundColor: getStatusColor(bug.status) + '20', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', borderWidth: 1, borderColor: getStatusColor(bug.status)}}>
                                          <Text style={{color: getStatusColor(bug.status), fontWeight: 'bold', fontSize: 10}}>{bug.status}</Text>
                                      </TouchableOpacity>
                                  </View>
                                  <View style={{width: 80, alignItems: 'flex-end'}}>
                                      <TouchableOpacity onPress={() => handleDeleteBug(bug.id)} style={{padding: 8}}><Trash2 color={theme.danger} size={16} /></TouchableOpacity>
                                  </View>
                              </View>
                          ))}
                      </View>
                  </View>
              </ScrollView>

              <Modal visible={showBugModal} transparent animationType="fade">
                  <View style={styles.modalOverlay}>
                      <View style={[styles.modalContent, {backgroundColor: theme.surface, borderColor: theme.border, width: '90%', maxWidth: 500}]}>
                          <Text style={[styles.modalTitle, {color: theme.text, marginBottom: 15}]}>Report a Bug to LBCoaching</Text>
                          <TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text}]} placeholderTextColor={theme.textMuted} placeholder="Bug Title (e.g., Cannot drag players)..." value={newBug.title} onChangeText={t => setNewBug({...newBug, title: t})} autoFocus={false} />
                          <TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, minHeight: 100, textAlignVertical: 'top'}]} placeholderTextColor={theme.textMuted} placeholder="Detailed Description (What happened, what device you are on)..." multiline value={newBug.desc} onChangeText={t => setNewBug({...newBug, desc: t})} autoFocus={false}/>
                          
                          <Text style={{color: theme.textMuted, fontSize: 12, fontWeight: 'bold', marginBottom: 8, marginTop: 5}}>Priority Level</Text>
                          <View style={{flexDirection: 'row', gap: 10, marginBottom: 20}}>
                              {['Low', 'Normal', 'High', 'Blocker'].map(p => (
                                  <TouchableOpacity key={p} onPress={() => setNewBug({...newBug, priority: p})} style={{flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8, borderWidth: 1, borderColor: newBug.priority === p ? theme.primary : theme.border, backgroundColor: newBug.priority === p ? theme.primary + '20' : theme.bg}}>
                                      <Text style={{color: newBug.priority === p ? theme.primary : theme.textMuted, fontSize: 12, fontWeight: 'bold'}}>{p}</Text>
                                  </TouchableOpacity>
                              ))}
                          </View>
                          
                          <View style={{flexDirection: 'row', gap: 10}}>
                              <TouchableOpacity style={[styles.actionBtn, {flex: 1, justifyContent: 'center', borderColor: theme.border}]} onPress={() => setShowBugModal(false)}><Text style={{color: theme.text, fontWeight: 'bold'}}>Cancel</Text></TouchableOpacity>
                              <TouchableOpacity style={[styles.actionBtn, {flex: 1, justifyContent: 'center', backgroundColor: theme.primary, borderColor: theme.primary}]} onPress={handleAddBug}><Text style={{color: 'white', fontWeight: 'bold'}}>Submit Log</Text></TouchableOpacity>
                          </View>
                      </View>
                  </View>
              </Modal>
          </View>
      );
  };

  const renderTeamHub = () => {
      if (!activeChannel) {
          // Ensure we show ALL channels that have messages, even if they aren't saved in the local list.
          const allActiveChannels = Array.from(new Set([...(channels || []), ...(teamMessages || []).filter(m => !(m.channel || '').includes('_')).map(m => m.channel || 'General')]));
          
          return (
              <View style={{flex: 1, backgroundColor: theme.bg, padding: isDesktop ? 30 : 15}}>
                  <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
                      <Text style={{fontSize: 24, fontWeight: 'bold', color: theme.text}}>Team Channels</Text>
                      <TouchableOpacity onPress={() => setShowChannelModal(true)} style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.primary, paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8, gap: 8}}>
                          <Plus color="white" size={16} />
                          <Text style={{color: 'white', fontWeight: 'bold', fontSize: 14}}>New Channel</Text>
                      </TouchableOpacity>
                  </View>
                  <ScrollView contentContainerStyle={{gap: 15}}>
                      <Text style={{fontSize: 12, fontWeight: 'bold', color: theme.textMuted, marginTop: 10, marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1}}>Active Channels</Text>
                      {allActiveChannels.map(ch => {
                          const msgs = (teamMessages || []).filter(m => (m.channel || 'General') === ch);
                          const lastMsg = msgs.length > 0 ? msgs[0] : null;
                          return (
                              <TouchableOpacity key={ch} onPress={() => setActiveChannel(ch)} style={{backgroundColor: theme.surface, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                                  <View style={{flex: 1}}>
                                      <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 5}}>
                                          <Hash color={theme.primary} size={20} />
                                          <Text style={{color: theme.text, fontSize: 18, fontWeight: 'bold', marginLeft: 10}}>{ch}</Text>
                                      </View>
                                      <Text style={{color: theme.textMuted, fontSize: 14}} numberOfLines={1}>
                                          {lastMsg ? `@${lastMsg.author}: ${lastMsg.type === 'poll' ? '📊 Poll created' : lastMsg.text}` : 'No messages yet. Be the first!'}
                                      </Text>
                                  </View>
                                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 15}}>
                                      <TouchableOpacity onPress={() => deleteChannel(ch)}><Trash2 color={theme.textMuted} size={18} /></TouchableOpacity>
                                      <ChevronRight color={theme.textMuted} size={20} />
                                  </View>
                              </TouchableOpacity>
                          );
                      })}
                  </ScrollView>
              </View>
          );
      }

     return (
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1, backgroundColor: theme.bg, padding: isDesktop ? 30 : 0}}>
              <View style={{flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: isDesktop ? 'transparent' : theme.surface, borderBottomWidth: isDesktop ? 0 : 1, borderColor: theme.border}}>
                  <TouchableOpacity onPress={() => setActiveChannel(null)} style={{ marginRight: 15, padding: 8, backgroundColor: theme.surface, borderRadius: 12, borderWidth: 1, borderColor: theme.border }}><ChevronLeft color={theme.text} size={20} /></TouchableOpacity>
                  <Text style={{fontSize: 24, fontWeight: 'bold', color: theme.text}}>#{activeChannel}</Text>
              </View>
              <View style={{flex: 1, backgroundColor: theme.surface, borderRadius: isDesktop ? 16 : 0, borderWidth: isDesktop ? 1 : 0, borderColor: theme.border, display: 'flex', flexDirection: 'column'}}>
                  <ScrollView style={{flex: 1, padding: 20}} contentContainerStyle={{gap: 15}} showsVerticalScrollIndicator={false}>
                      {(teamMessages || []).filter(m => (m.channel || 'General') === activeChannel).length === 0 ? <Text style={{color: theme.textMuted, textAlign: 'center', marginTop: 50}}>Start the conversation in #{activeChannel}.</Text> : 
                      (teamMessages || []).filter(m => (m.channel || 'General') === activeChannel).reverse().map(msg => {
                          const isMe = msg.author === currentUsername;
                          const hasLiked = (msg.likedBy || []).includes(currentUsername);
                          const safeOptions = msg.pollOptions || [];
                          const totalPollVotes = msg.type === 'poll' ? safeOptions.reduce((acc, opt) => acc + (opt.votes ? opt.votes.length : 0), 0) : 0;

                          return (
                          <View key={msg.id} style={{backgroundColor: isMe ? theme.primary + '10' : theme.bg, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: theme.border, alignSelf: isMe ? 'flex-end' : 'flex-start', width: msg.type === 'poll' ? '90%' : '80%'}}>
                              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8}}>
                                  <Text style={{color: theme.primary, fontSize: 10, fontWeight: 'bold'}}>@{msg.author} • {new Date(msg.timestamp).toLocaleString([], {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'})}</Text>
                              </View>
                              {msg.type === 'poll' ? (
                                  <View>
                                      <Text style={{color: theme.text, fontSize: 15, fontWeight: 'bold', marginBottom: 12}}>📊 {msg.text}</Text>
                                      {safeOptions.map((opt, idx) => {
                                          const votes = opt.votes ? opt.votes.length : 0;
                                          const pct = totalPollVotes > 0 ? Math.round((votes / totalPollVotes) * 100) : 0;
                                          const iVoted = opt.votes?.includes(currentUsername);
                                          return (
                                              <TouchableOpacity key={idx} onPress={() => handleVotePoll(msg, idx)} style={{marginBottom: 8, backgroundColor: theme.surface, borderRadius: 8, borderWidth: 1, borderColor: iVoted ? theme.primary : theme.border, overflow: 'hidden', position: 'relative'}}>
                                                  <View style={{position: 'absolute', top: 0, left: 0, height: '100%', width: `${pct}%`, backgroundColor: iVoted ? theme.primary + '30' : theme.primary + '15'}} />
                                                  <View style={{flexDirection: 'row', justifyContent: 'space-between', padding: 10}}>
                                                      <Text style={{color: theme.text, fontSize: 14, fontWeight: iVoted ? 'bold' : 'normal'}}>{opt.text}</Text>
                                                      <Text style={{color: theme.textMuted, fontSize: 12}}>{pct}% ({votes})</Text>
                                                  </View>
                                              </TouchableOpacity>
                                          );
                                      })}
                                  </View>
                              ) : (<Text style={{color: theme.text, fontSize: 14, lineHeight: 20}}>{msg.text}</Text>)}
                              <View style={{flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10}}>
                                  <TouchableOpacity onPress={() => handleToggleLike(msg)} style={{flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: hasLiked ? theme.primary + '20' : theme.surface, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: hasLiked ? theme.primary : theme.border}}>
                                      <ThumbsUp color={hasLiked ? theme.primary : theme.textMuted} size={12} />
                                      <Text style={{color: hasLiked ? theme.primary : theme.textMuted, fontSize: 10, fontWeight: 'bold'}}>{(msg.likedBy || []).length}</Text>
                                  </TouchableOpacity>
                              </View>
                          </View>
                      )})}
                  </ScrollView>
                  <View style={{padding: 15, borderTopWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, borderBottomLeftRadius: 16, borderBottomRightRadius: 16}}>
                      {isCreatingPoll ? (
                          <View style={{marginBottom: 10, backgroundColor: theme.bg, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: theme.border}}>
                              <Text style={{color: theme.text, fontWeight: 'bold', marginBottom: 10}}>Create a Poll</Text>
                              <TextInput style={[styles.floatingInput, {backgroundColor: theme.surface, color: theme.text, borderColor: theme.border}]} placeholder="Ask a question..." placeholderTextColor={theme.textMuted} value={pollQuestion} onChangeText={setPollQuestion} autoFocus={false} />
                              {pollOptions.map((opt, i) => (
                                  <View key={i} style={{flexDirection: 'row', alignItems: 'center', marginBottom: 10}}>
                                      <TextInput style={[styles.floatingInput, {flex: 1, backgroundColor: theme.surface, color: theme.text, borderColor: theme.border, marginBottom: 0}]} placeholder={`Option ${i+1}`} placeholderTextColor={theme.textMuted} value={opt} onChangeText={(t) => { const newOps = [...pollOptions]; newOps[i] = t; setPollOptions(newOps); }} autoFocus={false} />
                                      {pollOptions.length > 2 && <TouchableOpacity onPress={() => setPollOptions(pollOptions.filter((_, idx) => idx !== i))} style={{padding: 10}}><Trash2 color={theme.danger} size={18}/></TouchableOpacity>}
                                  </View>
                              ))}
                              <TouchableOpacity onPress={() => setPollOptions([...pollOptions, ''])} style={{flexDirection: 'row', alignItems: 'center', marginVertical: 10}}><Plus color={theme.primary} size={16}/><Text style={{color: theme.primary, marginLeft: 5, fontWeight: 'bold'}}>Add Option</Text></TouchableOpacity>
                          </View>
                      ) : null}
                      <View style={{flexDirection: 'row', gap: 10, alignItems: 'center'}}>
                          <TouchableOpacity onPress={() => setIsCreatingPoll(!isCreatingPoll)} style={{backgroundColor: isCreatingPoll ? theme.danger + '20' : theme.bg, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: isCreatingPoll ? theme.danger : theme.border}}>
                              {isCreatingPoll ? <X color={theme.danger} size={20} /> : <BarChart2 color={theme.textMuted} size={20} />}
                          </TouchableOpacity>
                          {!isCreatingPoll && <TextInput style={{flex: 1, backgroundColor: theme.bg, color: theme.text, borderRadius: 20, paddingHorizontal: 20, paddingVertical: 12, borderWidth: 1, borderColor: theme.border, ...webOutline}} placeholder={`Message...`} placeholderTextColor={theme.textMuted} value={newMessage} onChangeText={setNewMessage} onSubmitEditing={handleSendMessage} autoFocus={false} />}
                         <TouchableOpacity onPress={handleSendMessage} style={{backgroundColor: theme.primary, paddingHorizontal: 20, height: 45, borderRadius: 25, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 5}}>
                              <Text style={{color: 'white', fontWeight: 'bold'}}>Send</Text>
                              <Send color="white" size={14}/>
                          </TouchableOpacity>
                      </View>
                  </View>
              </View>
          </KeyboardAvoidingView>
      );
  };

  const renderDirectMessages = () => {
      if (!activeChannel) {
          return (
             <View style={{flex: 1, backgroundColor: theme.bg, padding: isDesktop ? 30 : 15}}>
                  <Text style={{fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 20}}>Direct Messages</Text>                  <ScrollView contentContainerStyle={{gap: 15}}>
                      <Text style={{fontSize: 12, fontWeight: 'bold', color: theme.textMuted, marginTop: 10, marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1}}>Contact Book</Text>
                      {(allUsers || []).filter(u => u.email && u.email !== currentUserEmail).map(u => {
                          const dmId = [currentUserEmail, u.email].sort().join('_');
                          const msgs = (teamMessages || []).filter(m => m.channel === dmId);
                          const lastMsg = msgs.length > 0 ? msgs[0] : null;
                          const otherName = u.username || u.email.split('@')[0];
                          return (
                              <TouchableOpacity key={dmId} onPress={() => setActiveChannel(dmId)} style={{backgroundColor: theme.surface, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                                  <View style={{flex: 1}}>
                                      <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 5}}>
                                          <View style={{width: 24, height: 24, borderRadius: 12, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center'}}><UserCircle color="white" size={14} /></View>
                                          <Text style={{color: theme.text, fontSize: 18, fontWeight: 'bold', marginLeft: 10}}>@{otherName}</Text>
                                      </View>
                                      <Text style={{color: theme.textMuted, fontSize: 14}} numberOfLines={1}>{lastMsg ? `${lastMsg.author === currentUsername ? 'You' : `@${lastMsg.author}`}: ${lastMsg.text}` : 'Start a private chat...'}</Text>
                                  </View>
                                  <ChevronRight color={theme.textMuted} size={20} />
                              </TouchableOpacity>
                          );
                      })}
                  </ScrollView>
              </View>
          );
      }

      const otherEmail = activeChannel.split('_').find(e => e !== currentUserEmail);
      const otherUser = allUsers.find(u => u.email === otherEmail);
      const chatTitle = `@${otherUser ? (otherUser.username || otherUser.email.split('@')[0]) : 'Coach'}`;

      return (
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex: 1, backgroundColor: theme.bg, padding: isDesktop ? 30 : 0}}>
              <View style={{flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: isDesktop ? 'transparent' : theme.surface, borderBottomWidth: isDesktop ? 0 : 1, borderColor: theme.border}}>
                  <TouchableOpacity onPress={() => setActiveChannel(null)} style={{ marginRight: 15, padding: 8, backgroundColor: theme.surface, borderRadius: 12, borderWidth: 1, borderColor: theme.border }}><ChevronLeft color={theme.text} size={20} /></TouchableOpacity>
                  <Text style={{fontSize: 24, fontWeight: 'bold', color: theme.text}}>{chatTitle}</Text>
              </View>
              <View style={{flex: 1, backgroundColor: theme.surface, borderRadius: isDesktop ? 16 : 0, borderWidth: isDesktop ? 1 : 0, borderColor: theme.border, display: 'flex', flexDirection: 'column'}}>
                  <ScrollView style={{flex: 1, padding: 20}} contentContainerStyle={{gap: 15}} showsVerticalScrollIndicator={false}>
                      {(teamMessages || []).filter(m => m.channel === activeChannel).length === 0 ? <Text style={{color: theme.textMuted, textAlign: 'center', marginTop: 50}}>Start the conversation.</Text> : 
                      (teamMessages || []).filter(m => m.channel === activeChannel).reverse().map(msg => {
                          const isMe = msg.author === currentUsername;
                          const hasLiked = (msg.likedBy || []).includes(currentUsername);
                          return (
                          <View key={msg.id} style={{backgroundColor: isMe ? theme.primary + '10' : theme.bg, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: theme.border, alignSelf: isMe ? 'flex-end' : 'flex-start', width: '80%'}}>
                              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8}}>
                                  <Text style={{color: theme.primary, fontSize: 10, fontWeight: 'bold'}}>@{msg.author} • {new Date(msg.timestamp).toLocaleString([], {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'})}</Text>
                              </View>
                              <Text style={{color: theme.text, fontSize: 14, lineHeight: 20}}>{msg.text}</Text>
                              <View style={{flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10}}>
                                  <TouchableOpacity onPress={() => handleToggleLike(msg)} style={{flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: hasLiked ? theme.primary + '20' : theme.surface, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: hasLiked ? theme.primary : theme.border}}>
                                      <ThumbsUp color={hasLiked ? theme.primary : theme.textMuted} size={12} />
                                      <Text style={{color: hasLiked ? theme.primary : theme.textMuted, fontSize: 10, fontWeight: 'bold'}}>{(msg.likedBy || []).length}</Text>
                                  </TouchableOpacity>
                              </View>
                          </View>
                      )})}
                  </ScrollView>
                  <View style={{padding: 15, borderTopWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, borderBottomLeftRadius: 16, borderBottomRightRadius: 16}}>
                      <View style={{flexDirection: 'row', gap: 10, alignItems: 'center'}}>
                          <TextInput style={{flex: 1, backgroundColor: theme.bg, color: theme.text, borderRadius: 20, paddingHorizontal: 20, paddingVertical: 12, borderWidth: 1, borderColor: theme.border, ...webOutline}} placeholder={`Message...`} placeholderTextColor={theme.textMuted} value={newMessage} onChangeText={setNewMessage} onSubmitEditing={handleSendMessage} autoFocus={false} />
                         <TouchableOpacity onPress={handleSendMessage} style={{backgroundColor: theme.primary, paddingHorizontal: 20, height: 45, borderRadius: 25, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 5}}>
                              <Text style={{color: 'white', fontWeight: 'bold'}}>Send</Text>
                              <Send color="white" size={14}/>
                          </TouchableOpacity>
                      </View>
                  </View>
              </View>
          </KeyboardAvoidingView>
      );
  };

  const renderSchedule = () => {
      const cal = generateCalendarDays(pickerMonthOffset);
      const displayedEvents = calendarMode === 'team' ? teamEvents : schedule;
      
      const getEventsForDay = (dObj) => {
          if (!dObj) return [];
          const dateStr = `${dObj.day.toString().padStart(2, '0')}/${dObj.month.toString().padStart(2, '0')}/${dObj.year}`;
          return displayedEvents.filter(e => e.date === dateStr);
      };
      
      const selectedDayEvents = displayedEvents.filter(e => e.date === selectedDateStr);
      const handleDayClick = (dObj) => { 
          if (!dObj) return; 
          const str = `${dObj.day.toString().padStart(2, '0')}/${dObj.month.toString().padStart(2, '0')}/${dObj.year}`; 
          setSelectedDateStr(str); 
          setCurrentDate(new Date(dObj.year, dObj.month - 1, dObj.day));
      };

      const agendaEventsRender = (
          <View style={{ marginBottom: 30 }}>
              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
                  <Text style={{fontSize: 20, fontWeight: 'bold', color: theme.text}}>{selectedDateStr === displayTodayStr ? "Today's Agenda" : `Agenda: ${selectedDateStr}`}</Text>
                  <TouchableOpacity onPress={() => { setNewEvent({title: '', date: selectedDateStr, time: '18:00', duration: '60', category: 'training', linkedSessionId: null, isShared: false, attendees: '', notes: ''}); setShowEventModal(true); }} style={{backgroundColor: theme.primary, width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center'}}><Plus color="white" size={18} /></TouchableOpacity>
              </View>
              <View>
                  {selectedDayEvents.length === 0 ? (
                      <View style={{alignItems: 'center', marginTop: 10, padding: 20, backgroundColor: theme.bg, borderRadius: 16, borderWidth: 1, borderColor: theme.border}}>
                          <CalendarIcon color={theme.textMuted} size={40} style={{marginBottom: 10}}/>
                          <Text style={{color: theme.textMuted, textAlign: 'center'}}>No events scheduled for this day.</Text>
                      </View>
                  ) : (
                      selectedDayEvents.map((e, i) => {
                          const catTheme = EVENT_CATEGORIES.find(c => c.id === e.category) || EVENT_CATEGORIES[0];
                          return (
                              <TouchableOpacity key={i} onPress={() => setViewingEvent(e)} style={{padding: 15, backgroundColor: theme.bg, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center'}}>
                                  <View style={{width: 4, height: 40, backgroundColor: catTheme.color, borderRadius: 2, marginRight: 15}} />
                                  <View style={{flex: 1}}>
                                      <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4}}>
                                          <Text style={{color: theme.text, fontSize: 16, fontWeight: 'bold'}}>{e.title}</Text>
                                          {e.isTeam && <View style={{backgroundColor: '#3b82f620', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4}}><Text style={{color: '#3b82f6', fontSize: 9, fontWeight: 'bold'}}>TEAM</Text></View>}
                                      </View>
                                      <Text style={{color: theme.textMuted, fontSize: 12}}>🕒 {e.time || 'All Day'} • {catTheme.label}</Text>
                                  </View>
                              </TouchableOpacity>
                          );
                      })
                  )}
              </View>
          </View>
      );

      const tasksNotesRender = (
          <View>
              <Text style={{fontSize: 20, fontWeight: 'bold', color: theme.text, marginBottom: 20}}>Tasks & Scratchpad</Text>
              
              <View style={{backgroundColor: theme.bg, borderRadius: 12, borderWidth: 1, borderColor: theme.border, overflow: 'hidden', marginBottom: 30}}>
                  <View style={{flexDirection: 'row', padding: 10, borderBottomWidth: 1, borderColor: theme.border}}>
                      <TextInput style={{flex: 1, color: theme.text, fontSize: 14, ...webOutline}} placeholderTextColor={theme.textMuted} placeholder="Add quick task..." value={newTodoInput} onChangeText={setNewTodoInput} onSubmitEditing={() => handleAddTodo(newTodoInput)} autoFocus={false} />
                      <TouchableOpacity onPress={() => handleAddTodo(newTodoInput)}><Plus color={theme.primary} size={20}/></TouchableOpacity>
                  </View>
                  <View>
                      {todos.filter(t => !t.completed).map(todo => (
                          <View key={todo.id} style={{flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderColor: theme.border}}>
                              <TouchableOpacity onPress={() => toggleTodo(todo.id)}><CircleIcon color={theme.textMuted} size={18} style={{marginRight: 10}}/></TouchableOpacity>
                              <Text style={{fontSize: 14, flex: 1, color: theme.text}}>{todo.text}</Text>
                              <TouchableOpacity onPress={() => deleteTodo(todo.id)}><Trash2 color={theme.danger} size={16}/></TouchableOpacity>
                          </View>
                      ))}
                  </View>
              </View>

              <View>
                  <Text style={{fontSize: 14, fontWeight: 'bold', color: theme.textMuted, marginBottom: 10, textTransform: 'uppercase'}}>Saved Notes</Text>
                  <View style={{ backgroundColor: theme.bg, borderRadius: 12, borderWidth: 1, borderColor: theme.border, marginBottom: 15, overflow: 'hidden' }}>
                      <TextInput style={{ color: theme.text, padding: 15, fontSize: 13, textAlignVertical: 'top', minHeight: 80, outlineStyle: 'none' }} placeholderTextColor={theme.textMuted} placeholder="Jot down a new note..." value={currentNoteText} onChangeText={setCurrentNoteText} multiline />
                      <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }}>
                          {editingNoteId && (<TouchableOpacity onPress={cancelEditNote} style={{ flex: 1, padding: 10, alignItems: 'center', borderRightWidth: 1, borderColor: theme.border }}><Text style={{ color: theme.textMuted, fontWeight: 'bold', fontSize: 12 }}>Cancel</Text></TouchableOpacity>)}
                          <TouchableOpacity onPress={handleSaveNote} style={{ flex: 2, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, padding: 10, backgroundColor: theme.primary + '15' }}><Save color={theme.primary} size={14} /><Text style={{ color: theme.primary, fontWeight: 'bold', fontSize: 12 }}>{editingNoteId ? 'Update' : 'Save Note'}</Text></TouchableOpacity>
                      </View>
                  </View>

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                      {notesList.length === 0 ? (
                          <Text style={{ color: theme.textMuted, fontSize: 12, textAlign: 'center', width: '100%', marginTop: 10 }}>Your scratchpad is empty.</Text>
                      ) : (
                          notesList.map(note => {
                              const words = note.text.split(' ');
                              const title = words.slice(0, 3).join(' ') + (words.length > 3 ? '...' : '');
                              return (
                              <View key={note.id} style={{ width: '48%', backgroundColor: theme.surface, padding: 12, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: editingNoteId === note.id ? theme.primary : theme.border, justifyContent: 'space-between' }}>
                                  <View>
                                      <Text style={{ color: theme.text, fontSize: 14, fontWeight: 'bold', marginBottom: 4 }} numberOfLines={1}>{title}</Text>
                                      <Text style={{ color: theme.textMuted, fontSize: 11, marginBottom: 10 }} numberOfLines={3}>{note.text}</Text>
                                  </View>
                                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, borderTopWidth: 1, borderColor: theme.border, paddingTop: 10 }}>
                                      <Text style={{ color: theme.textMuted, fontSize: 9, fontWeight: 'bold' }}>{note.date.split(' ')[0]}</Text>
                                      <View style={{ flexDirection: 'row', gap: 10 }}>
                                          <TouchableOpacity onPress={() => handleEditNote(note)}><Edit3 color={theme.primary} size={14} /></TouchableOpacity>
                                          <TouchableOpacity onPress={() => handleDeleteNote(note.id)}><Trash2 color={theme.danger} size={14} /></TouchableOpacity>
                                      </View>
                                  </View>
                              </View>
                          )})
                      )}
                  </View>
              </View>
          </View>
      );

      if (isDesktop) {
          const HOURS = Array.from({ length: 15 }, (_, i) => i + 7);
          return (
              <View style={{flex: 1, flexDirection: 'row', backgroundColor: theme.bg}}>
                  <View style={{flex: 1.5, padding: 30, paddingRight: 15}}>
                      <ScrollView showsVerticalScrollIndicator={false} style={{flex: 1}}>
                          <View style={{backgroundColor: theme.surface, borderRadius: 24, borderWidth: 1, borderColor: theme.border, padding: 25, elevation: 2}}>
                              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25}}>
                                  <Text style={{fontSize: 24, fontWeight: 'bold', color: theme.text}}>{cal.monthName} {cal.year}</Text>
                                  
                                  <View style={{flexDirection: 'row', backgroundColor: theme.bg, borderRadius: 8, padding: 4, borderWidth: 1, borderColor: theme.border}}>
                                      <TouchableOpacity onPress={() => setCalendarMode('personal')} style={{paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, backgroundColor: calendarMode === 'personal' ? theme.primary : 'transparent'}}>
                                          <Text style={{color: calendarMode === 'personal' ? 'white' : theme.textMuted, fontWeight: 'bold', fontSize: 12}}>Private</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity onPress={() => setCalendarMode('team')} style={{paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, backgroundColor: calendarMode === 'team' ? theme.primary : 'transparent'}}>
                                          <Text style={{color: calendarMode === 'team' ? 'white' : theme.textMuted, fontWeight: 'bold', fontSize: 12}}>Team</Text>
                                      </TouchableOpacity>
                                  </View>

                                  <View style={{flexDirection: 'row', gap: 10}}>
                                      <TouchableOpacity onPress={() => setPickerMonthOffset(prev => prev - 1)} style={{padding: 8, backgroundColor: theme.bg, borderRadius: 12, borderWidth: 1, borderColor: theme.border}}><ChevronLeft color={theme.text} size={20}/></TouchableOpacity>
                                      <TouchableOpacity onPress={() => setPickerMonthOffset(prev => prev + 1)} style={{padding: 8, backgroundColor: theme.bg, borderRadius: 12, borderWidth: 1, borderColor: theme.border}}><ChevronRight color={theme.text} size={20}/></TouchableOpacity>
                                  </View>
                              </View>
                              <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
                                  {['Mo','Tu','We','Th','Fr','Sa','Su'].map(d => (<View key={d} style={{width: '14.28%', paddingVertical: 10, alignItems: 'center'}}><Text style={{fontWeight: 'bold', color: theme.textMuted, fontSize: 12}}>{d}</Text></View>))}
                                  {cal.days.map((dObj, i) => { 
                                      const dayEvents = getEventsForDay(dObj); const dateStr = dObj ? `${dObj.day.toString().padStart(2, '0')}/${dObj.month.toString().padStart(2, '0')}/${dObj.year}` : ''; const isTodayFlag = isToday(dObj); const isSelected = dateStr === selectedDateStr;
                                      return (
                                          <TouchableOpacity key={i} activeOpacity={0.7} onPress={() => handleDayClick(dObj)} style={{width: '14.28%', minHeight: 80, alignItems: 'center', paddingTop: 10}}>
                                              {dObj && (
                                                  <>
                                                      <View style={{width: 32, height: 32, borderRadius: 16, backgroundColor: isSelected ? theme.primary : 'transparent', alignItems: 'center', justifyContent: 'center'}}><Text style={{color: isSelected ? 'white' : (isTodayFlag ? theme.primary : theme.text), fontWeight: isSelected || isTodayFlag ? 'bold' : 'normal', fontSize: 14}}>{dObj.day}</Text></View>
                                                      {dayEvents.length > 0 && (<View style={{flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 3, marginTop: 6, paddingHorizontal: 5}}>{dayEvents.slice(0,3).map((_, idx) => {
                                                          const catThm = EVENT_CATEGORIES.find(c => c.id === dayEvents[idx].category) || EVENT_CATEGORIES[0];
                                                          return <View key={idx} style={{width: 4, height: 4, borderRadius: 2, backgroundColor: isSelected ? 'white' : catThm.color}} />;
                                                      })}</View>)}
                                                  </>
                                              )}
                                          </TouchableOpacity>
                                      ); 
                                  })}
                              </View>

                              <View style={{marginTop: 30, borderTopWidth: 1, borderColor: theme.border, paddingTop: 20}}>
                                  <Text style={{color: theme.text, fontSize: 16, fontWeight: 'bold', marginBottom: 15}}>Weekly Planner</Text>
                                  <View style={{flexDirection: 'row'}}>
                                      <View style={{width: 50, borderRightWidth: 1, borderColor: theme.border}}>
                                          {HOURS.map(h => (
                                              <View key={h} style={{height: 60, borderBottomWidth: 1, borderColor: theme.border}}>
                                                  <Text style={{color: theme.textMuted, fontSize: 10, marginTop: -8, backgroundColor: theme.surface, textAlign: 'center'}}>{h.toString().padStart(2, '0')}:00</Text>
                                              </View>
                                          ))}
                                      </View>
                                      <View style={{flex: 1, flexDirection: 'row'}}>
                                          {getWeekDates(currentDate).map((d, dayIdx) => {
                                              const eventsThisDay = getEventsForDay({ day: d.getDate(), month: d.getMonth()+1, year: d.getFullYear() });
                                              return (
                                                  <View key={dayIdx} style={{flex: 1, borderLeftWidth: 1, borderColor: theme.border, position: 'relative'}}>
                                                      {HOURS.map(h => <View key={h} style={{height: 60, borderBottomWidth: 1, borderColor: theme.border}} />)}
                                                      {eventsThisDay.map(ev => {
                                                          const [eHour, eMin] = ev.time.split(':').map(Number);
                                                          if (eHour < 7 || eHour > 21) return null;
                                                          const startMins = (eHour - 7) * 60 + eMin;
                                                          const dur = parseInt(ev.duration) || 60;
                                                          const catTheme = EVENT_CATEGORIES.find(c => c.id === ev.category) || EVENT_CATEGORIES[0];
                                                          return (
                                                              <TouchableOpacity key={ev.id} onPress={() => setViewingEvent(ev)} style={{position: 'absolute', top: startMins, left: 2, right: 2, height: dur, backgroundColor: catTheme.color + '20', borderLeftWidth: 4, borderLeftColor: catTheme.color, borderRadius: 4, padding: 4, overflow: 'hidden'}}>
                                                                  <Text style={{color: catTheme.color, fontSize: 9, fontWeight: 'bold'}}>{ev.time}</Text>
                                                                  <Text style={{color: theme.text, fontSize: 10, fontWeight: 'bold'}} numberOfLines={1}>{ev.title}</Text>
                                                              </TouchableOpacity>
                                                          );
                                                      })}
                                                  </View>
                                              );
                                          })}
                                      </View>
                                  </View>
                              </View>

                          </View>
                      </ScrollView>
                  </View>
                  <View style={{flex: 1}}>
                      <ScrollView contentContainerStyle={{padding: 30, paddingLeft: 15}} showsVerticalScrollIndicator={false}>
                          {agendaEventsRender}
                          {tasksNotesRender}
                      </ScrollView>
                  </View>
              </View>
          );
      }

      return (
          <View style={{flex: 1, flexDirection: 'column', backgroundColor: theme.bg}}>
              <View style={{padding: 15, flexShrink: 0}}>
                  <View style={{backgroundColor: theme.surface, borderRadius: 24, borderWidth: 1, borderColor: theme.border, padding: 15, elevation: 2}}>
                      <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15}}>
                          <Text style={{fontSize: 20, fontWeight: 'bold', color: theme.text}}>{cal.monthName} {cal.year}</Text>
                      </View>
                      <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15}}>
                          <View style={{flexDirection: 'row', backgroundColor: theme.bg, borderRadius: 8, padding: 4, borderWidth: 1, borderColor: theme.border}}>
                              <TouchableOpacity onPress={() => setCalendarMode('personal')} style={{paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, backgroundColor: calendarMode === 'personal' ? theme.primary : 'transparent'}}>
                                  <Text style={{color: calendarMode === 'personal' ? 'white' : theme.textMuted, fontWeight: 'bold', fontSize: 12}}>Private</Text>
                              </TouchableOpacity>
                              <TouchableOpacity onPress={() => setCalendarMode('team')} style={{paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, backgroundColor: calendarMode === 'team' ? theme.primary : 'transparent'}}>
                                  <Text style={{color: calendarMode === 'team' ? 'white' : theme.textMuted, fontWeight: 'bold', fontSize: 12}}>Team</Text>
                              </TouchableOpacity>
                          </View>
                          <View style={{flexDirection: 'row', gap: 10}}>
                              <TouchableOpacity onPress={() => setPickerMonthOffset(prev => prev - 1)} style={{padding: 8, backgroundColor: theme.bg, borderRadius: 12, borderWidth: 1, borderColor: theme.border}}><ChevronLeft color={theme.text} size={20}/></TouchableOpacity>
                              <TouchableOpacity onPress={() => setPickerMonthOffset(prev => prev + 1)} style={{padding: 8, backgroundColor: theme.bg, borderRadius: 12, borderWidth: 1, borderColor: theme.border}}><ChevronRight color={theme.text} size={20}/></TouchableOpacity>
                          </View>
                      </View>
                      <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
                          {['Mo','Tu','We','Th','Fr','Sa','Su'].map(d => (<View key={d} style={{width: '14.28%', paddingVertical: 5, alignItems: 'center'}}><Text style={{fontWeight: 'bold', color: theme.textMuted, fontSize: 10}}>{d}</Text></View>))}
                          {cal.days.map((dObj, i) => { 
                              const dayEvents = getEventsForDay(dObj); const dateStr = dObj ? `${dObj.day.toString().padStart(2, '0')}/${dObj.month.toString().padStart(2, '0')}/${dObj.year}` : ''; const isTodayFlag = isToday(dObj); const isSelected = dateStr === selectedDateStr;
                                  return (
                                  <TouchableOpacity key={i} activeOpacity={0.7} onPress={() => handleDayClick(dObj)} style={{width: '14.28%', minHeight: 45, alignItems: 'center', paddingTop: 5}}>
                                      {dObj && (
                                          <>
                                              <View style={{width: 26, height: 26, borderRadius: 13, backgroundColor: isSelected ? theme.primary : 'transparent', alignItems: 'center', justifyContent: 'center'}}><Text style={{color: isSelected ? 'white' : (isTodayFlag ? theme.primary : theme.text), fontWeight: isSelected || isTodayFlag ? 'bold' : 'normal', fontSize: 12}}>{dObj.day}</Text></View>
                                              {dayEvents.length > 0 && (<View style={{flexDirection: 'row', gap: 2, marginTop: 4}}>{dayEvents.slice(0,3).map((_, idx) => <View key={idx} style={{width: 4, height: 4, borderRadius: 2, backgroundColor: isSelected ? theme.primary : theme.textMuted}} />)}</View>)}
                                          </>
                                      )}
                                  </TouchableOpacity>
                              ); 
                          })}
                      </View>
                  </View>
              </View>
              {isAgendaExpanded && <TouchableOpacity activeOpacity={1} onPress={() => setIsAgendaExpanded(false)} style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9998}} />}
              <View style={[
                  { borderTopWidth: 1, borderColor: theme.border, backgroundColor: theme.surface },
                  isAgendaExpanded ? { position: 'absolute', top: 80, left: 0, right: 0, bottom: 0, zIndex: 9999, borderTopLeftRadius: 24, borderTopRightRadius: 24, elevation: 15, shadowColor: '#000', shadowOffset: {width: 0, height: -4}, shadowOpacity: 0.2, shadowRadius: 10 } : { flex: 1 }
              ]}>
                  {/* DRAG UP / EXPAND HANDLE */}
                  <TouchableOpacity activeOpacity={0.9} onPress={() => setIsAgendaExpanded(!isAgendaExpanded)} style={{width: '100%', alignItems: 'center', paddingVertical: 15, backgroundColor: theme.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24}}>
                      <View style={{width: 48, height: 6, borderRadius: 3, backgroundColor: theme.textMuted, opacity: 0.5, marginBottom: 8}} />
                      <Text style={{color: theme.text, fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1}}>{isAgendaExpanded ? 'Swipe Down to Minimize' : 'Tap to Expand Notes'}</Text>
                  </TouchableOpacity>

                  <View style={{flexDirection: 'row', padding: 10, paddingTop: 0, backgroundColor: theme.surface}}>
                      <TouchableOpacity style={{flex: 1, padding: 10, borderBottomWidth: mobileCalendarTab === 'agenda' ? 2 : 0, borderColor: theme.primary}} onPress={() => setMobileCalendarTab('agenda')}><Text style={{textAlign: 'center', color: mobileCalendarTab === 'agenda' ? theme.text : theme.textMuted, fontWeight: 'bold'}}>Agenda / Meetings</Text></TouchableOpacity>
                      <TouchableOpacity style={{flex: 1, padding: 10, borderBottomWidth: mobileCalendarTab === 'tasks' ? 2 : 0, borderColor: theme.primary}} onPress={() => setMobileCalendarTab('tasks')}><Text style={{textAlign: 'center', color: mobileCalendarTab === 'tasks' ? theme.text : theme.textMuted, fontWeight: 'bold'}}>Tasks & Notes</Text></TouchableOpacity>
                  </View>
                  <ScrollView style={{flex: 1, backgroundColor: theme.bg}} contentContainerStyle={{padding: 15, paddingBottom: 50}} showsVerticalScrollIndicator={false}>
                      {mobileCalendarTab === 'agenda' ? agendaEventsRender : tasksNotesRender}
                  </ScrollView>
              </View>
          </View>
      );
  };

  if (isCheckingAuth) return ( <View style={{ flex: 1, backgroundColor: theme.bg, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" color={theme.primary} /></View> );

  if (!isAuthenticated) {
      return (
          <View style={[styles.authWrapper, { backgroundColor: theme.bg }]}>
              <View style={[styles.authBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  <Text style={{ fontSize: 24, fontWeight: 'bold', color: theme.text, marginBottom: 20, textAlign: 'center' }}>{authMode === 'login' ? 'Coach OS Login' : 'Register Access'}</Text>
                  {loginError ? <Text style={styles.authError}>{loginError}</Text> : null}
                  <TextInput style={[styles.authInput, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 15 }]} placeholder="Email" placeholderTextColor={theme.textMuted} value={loginEmail} onChangeText={setLoginEmail} autoCapitalize="none" />
                  <TextInput style={[styles.authInput, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 15 }]} placeholder="Password" placeholderTextColor={theme.textMuted} value={loginPassword} onChangeText={setLoginPassword} secureTextEntry />
                  {authMode === 'register' && (<TextInput style={[styles.authInput, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 15 }]} placeholder="Master Invite Code" placeholderTextColor={theme.textMuted} value={inviteCode} onChangeText={setInviteCode} autoCapitalize="none" />)}
                  <TouchableOpacity onPress={handleAuthSubmit} style={styles.authBtn}><Text style={styles.authBtnTxt}>{authMode === 'login' ? 'Sign In' : 'Create Account'}</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setLoginError(''); }} style={{ marginTop: 20, alignItems: 'center' }}><Text style={{ color: theme.primary, fontWeight: 'bold' }}>{authMode === 'login' ? 'Need an account? Register' : 'Have an account? Sign In'}</Text></TouchableOpacity>
              </View>
          </View>
      );
  }

  return (
      <View style={{flex: 1, backgroundColor: theme.surface}}>
          <StatusBar hidden={true} barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={theme.surface} />
          
          {!isDesktop && activeScreen !== 'planner' && (
              <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15, backgroundColor: theme.sidebarBg, borderBottomWidth: 1, borderColor: theme.border}}>
                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
                      {activeScreen !== 'home' ? (<TouchableOpacity onPress={() => navigateTo('home')} style={{padding: 4}}><ArrowLeft color={theme.text} size={26} /></TouchableOpacity>) : (<TouchableOpacity onPress={() => setIsMobileMenuOpen(true)} style={{padding: 4}}><Menu color={theme.text} size={24} /></TouchableOpacity>)}
                      <Image source={require('./assets/club-logo.png')} style={{width: 28, height: 28, resizeMode: 'contain'}} />
                      <Text style={{color: theme.text, fontWeight: 'bold', fontSize: 18}}>Coach OS</Text>
                  </View>
                  <View style={{flexDirection: 'row', gap: 15, alignItems: 'center'}}>
                      <ThemeToggleSwitch />
                      {activeScreen === 'team_hub' && <TouchableOpacity onPress={() => setShowChannelModal(true)}><Plus color={theme.primary} size={24} /></TouchableOpacity>}
                      {activeScreen === 'schedule' && <TouchableOpacity onPress={() => setShowEventModal(true)}><Plus color={theme.primary} size={24} /></TouchableOpacity>}
                  </View>
              </View>
          )}

          <View style={{flex: 1, flexDirection: 'row'}}>
              {isDesktop && !isPlannerFullscreen && isSidebarOpen && <Sidebar />}
              {isDesktop && !isPlannerFullscreen && !isSidebarOpen && (
                  <TouchableOpacity onPress={() => setIsSidebarOpen(true)} style={{position: 'absolute', top: 15, left: 15, backgroundColor: theme.surface, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: theme.border, elevation: 5, zIndex: 100}}>
                      <Menu color={theme.textMuted} size={24} />
                  </TouchableOpacity>
              )}
              {!isDesktop && isMobileMenuOpen && ( <Modal visible={true} transparent={true} animationType="fade"><View style={{flex: 1, flexDirection: 'row'}}><Sidebar /><TouchableOpacity style={{flex: 1, backgroundColor: 'rgba(0,0,0,0.5)'}} onPress={() => setIsMobileMenuOpen(false)} /></View></Modal> )}

              <View style={{flex: 1, overflow: 'hidden', paddingLeft: (!isSidebarOpen && isDesktop && !isPlannerFullscreen) ? 60 : 0}}>
                  {activeScreen === 'home' && renderDashboard()}
                  {activeScreen === 'settings' && renderSettings()}
                  {activeScreen === 'library' && renderLibrary()}
                  {activeScreen === 'schedule' && renderSchedule()}
                  {activeScreen === 'team_hub' && renderTeamHub()}
                  {activeScreen === 'direct_messages' && renderDirectMessages()}
                  {activeScreen === 'about' && renderAbout()}
                  {activeScreen === 'admin' && isAdmin && renderAdminPanel()}
                  
                  {activeScreen === 'planner' && ( <SessionPlanner theme={theme} isDarkMode={isDarkMode} toggleTheme={handleThemeToggle} onNavigate={navigateTo} sessionId={currentSessionId} currentUser={{uid: userId, email: auth.currentUser?.email, username: currentUsername}} pendingAiDrill={pendingAiDrill} clearPendingAiDrill={() => setPendingAiDrill(null)} isOnline={isOnline} is3DMode={is3DMode} onFullscreenChange={setIsPlannerFullscreen} /> )}
                  {activeScreen === 'ai_chat' && (
                      <View style={{flex: 1, backgroundColor: theme.surface }}>
                          <View style={[styles.header, { backgroundColor: theme.surface, borderColor: theme.border, justifyContent: 'space-between' }]}>
                              <View style={{flexDirection: 'row', alignItems: 'center', gap: 15}}><TouchableOpacity onPress={() => navigateTo('home')} style={{padding: 8, backgroundColor: theme.bg, borderRadius: 12, borderWidth: 1, borderColor: theme.border}}><ArrowLeft color={theme.text} size={20}/></TouchableOpacity><Text style={{fontSize: 20, fontWeight: 'bold', color: theme.text}}>Director of Football AI</Text></View>
                              <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}><TouchableOpacity style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.danger + '20', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: theme.danger}}><Trash2 color={theme.danger} size={14} /><Text style={{color: theme.danger, fontWeight: 'bold', fontSize: 12, marginLeft: 5}}>New Chat</Text></TouchableOpacity><View style={{backgroundColor: theme.primary + '20', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: theme.primary}}><Text style={{color: theme.primary, fontWeight: 'bold', fontSize: 12}}>Quota: {1500 - aiUsageCount}/1500</Text></View></View>
                          </View>
                          <View style={{flex: 1, padding: 15, backgroundColor: theme.bg}}><View style={{flex: 1, backgroundColor: theme.surface, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: theme.border}}><AIAssistant theme={theme} isFullScreen={true} standalone={true} onClose={() => navigateTo('home')} onScheduleEvent={handleAISchedule} onAddTask={handleAddTodo} onSendToPlanner={handleSendToPlanner} /></View></View>
                      </View>
                  )}
              </View>
          </View>

          {/* BOTTOM NAVIGATION BAR FOR MOBILE */}
          {!isDesktop && activeScreen !== 'planner' && (
              <View style={{flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: theme.surface, borderTopWidth: 1, borderColor: theme.border, paddingVertical: 10, paddingBottom: Platform.OS === 'ios' ? 25 : 10, zIndex: 9999}}>
                  <TouchableOpacity onPress={() => navigateTo('home')} style={{alignItems: 'center', flex: 1}}>
                      <LayoutDashboard color={activeScreen === 'home' ? theme.primary : theme.textMuted} size={22} />
                      <Text style={{color: activeScreen === 'home' ? theme.primary : theme.textMuted, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Home</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => {setCurrentSessionId(null); navigateTo('planner');}} style={{alignItems: 'center', flex: 1}}>
                      <PenTool color={activeScreen === 'planner' ? theme.primary : theme.textMuted} size={22} />
                      <Text style={{color: activeScreen === 'planner' ? theme.primary : theme.textMuted, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Pitch</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigateTo('schedule')} style={{alignItems: 'center', flex: 1}}>
                      <CalendarIcon color={activeScreen === 'schedule' ? theme.primary : theme.textMuted} size={22} />
                      <Text style={{color: activeScreen === 'schedule' ? theme.primary : theme.textMuted, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Schedule</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigateTo('library')} style={{alignItems: 'center', flex: 1}}>
                      <Folder color={activeScreen === 'library' ? theme.primary : theme.textMuted} size={22} />
                      <Text style={{color: activeScreen === 'library' ? theme.primary : theme.textMuted, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Library</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigateTo('team_hub')} style={{alignItems: 'center', flex: 1}}>
                      <MessageSquare color={activeScreen === 'team_hub' ? theme.primary : theme.textMuted} size={22} />
                      <Text style={{color: activeScreen === 'team_hub' ? theme.primary : theme.textMuted, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Team Hub</Text>
                  </TouchableOpacity>
              </View>
          )}

          <Modal visible={showProfileModal} transparent animationType="fade">
              <View style={styles.modalOverlay}>
                  <View style={[styles.modalContent, {backgroundColor: theme.surface, borderColor: theme.border, width: '90%', maxWidth: 400}]}>
                      <Text style={[styles.modalTitle, {color: theme.text, marginBottom: 15}]}>Edit Coach Profile</Text>
                      <Text style={{color: theme.textMuted, fontSize: 12, marginBottom: 10}}>Choose a unique @username for the Team Hub and Direct Messages.</Text>
                      <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.bg, borderRadius: 12, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 15, marginBottom: 20}}><Text style={{color: theme.primary, fontWeight: 'bold', fontSize: 16}}>@</Text><TextInput style={{flex: 1, color: theme.text, paddingVertical: 15, paddingHorizontal: 5, fontSize: 16, ...webOutline}} placeholder="coach_name" placeholderTextColor={theme.textMuted} value={tempUsername} onChangeText={setTempUsername} autoCapitalize="none" autoCorrect={false} /></View>
                      <View style={{flexDirection: 'row', gap: 10}}><TouchableOpacity style={[styles.actionBtn, {flex: 1, justifyContent: 'center', borderColor: theme.border}]} onPress={() => setShowProfileModal(false)}><Text style={{color: theme.text, fontWeight: 'bold'}}>Cancel</Text></TouchableOpacity><TouchableOpacity style={[styles.actionBtn, {flex: 1, justifyContent: 'center', backgroundColor: theme.primary, borderColor: theme.primary}]} onPress={handleSaveProfile}><Text style={{color: 'white', fontWeight: 'bold'}}>Save Profile</Text></TouchableOpacity></View>
                  </View>
              </View>
          </Modal>

          <Modal visible={showTutorial} transparent animationType="fade">
              <View style={styles.modalOverlay}>
                  <View style={[styles.modalContent, {backgroundColor: theme.surface, borderColor: theme.border, width: '90%', maxWidth: 550, padding: 0, overflow: 'hidden'}]}>
                      <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderColor: theme.border, backgroundColor: theme.bg}}><View style={{flexDirection: 'row', alignItems: 'center', gap: 12}}><Bot color="#a855f7" size={28} /><Text style={{color: theme.text, fontWeight: 'bold', fontSize: 20}}>Coach OS Guide</Text></View><TouchableOpacity onPress={closeTutorial}><X color={theme.textMuted} size={24}/></TouchableOpacity></View>
                      <View style={{padding: 30, minHeight: 280, justifyContent: 'center'}}>
                          {tutorialStep === 1 && (<View><View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 15}}><LayoutDashboard color={theme.primary} size={32}/><Text style={{color: theme.text, fontSize: 22, fontWeight: 'bold'}}>Welcome, Coach.</Text></View><Text style={{color: theme.textMuted, fontSize: 16, lineHeight: 24}}>This is your all-in-one tactical sanctuary. Manage your sessions, schedule your week, and communicate with your team from one distraction-free environment. Let's look at a few powerful features...</Text></View>)}
                          {tutorialStep === 2 && (<View><View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 15}}><PenTool color={theme.primary} size={32}/><Text style={{color: theme.text, fontSize: 22, fontWeight: 'bold'}}>Advanced Animations</Text></View><Text style={{color: theme.textMuted, fontSize: 16, lineHeight: 24}}>In the Session Planner, click any player with the 'Select' tool, click 'Animate To...' and tap the pitch. The engine will instantly generate running routes for them! Press Play to watch the drill come alive.</Text></View>)}
                          {tutorialStep === 3 && (<View><View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 15}}><CalendarIcon color={theme.primary} size={32}/><Text style={{color: theme.text, fontSize: 22, fontWeight: 'bold'}}>Agendas & Meetings</Text></View><Text style={{color: theme.textMuted, fontSize: 16, lineHeight: 24}}>When adding an event to your calendar, you can now add <Text style={{color: theme.text, fontWeight: 'bold'}}>Attendees</Text> and type up a detailed <Text style={{color: theme.text, fontWeight: 'bold'}}>Meeting Agenda</Text>. Click on any event in your list to view the full details.</Text></View>)}
                          {tutorialStep === 4 && (<View><View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 15}}><FilePlus color={theme.primary} size={32}/><Text style={{color: theme.text, fontSize: 22, fontWeight: 'bold'}}>PDF Export</Text></View><Text style={{color: theme.textMuted, fontSize: 16, lineHeight: 24}}>Export your sessions into elite-level PDFs. The engine automatically formats your drills into clean, alternating A4 pages. Make sure to fill out the <Text style={{color: theme.text, fontWeight: 'bold'}}>Session Summary</Text> tab to add your Four Corners!</Text></View>)}
                      </View>
                      <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderTopWidth: 1, borderColor: theme.border, backgroundColor: theme.bg}}>
                          <View style={{flexDirection: 'row', gap: 8}}>{[1, 2, 3, 4].map(step => (<View key={step} style={{width: 8, height: 8, borderRadius: 4, backgroundColor: tutorialStep === step ? theme.primary : theme.border}}/>))}</View>
                          <TouchableOpacity onPress={() => tutorialStep < 4 ? setTutorialStep(prev => prev + 1) : closeTutorial()} style={[styles.actionBtn, {backgroundColor: theme.primary, borderColor: theme.primary, paddingHorizontal: 25}]}><Text style={{color: 'white', fontWeight: 'bold', fontSize: 16}}>{tutorialStep < 4 ? 'Next' : 'Get Started'}</Text></TouchableOpacity>
                      </View>
                  </View>
              </View>
          </Modal>

          <Modal visible={showEventModal} transparent animationType="fade">
              <View style={styles.modalOverlay}>
                  <View style={[styles.modalContent, {backgroundColor: theme.surface, borderColor: theme.border, width: '90%', maxWidth: 500}]}>
                      <Text style={[styles.modalTitle, {color: theme.text, marginBottom: 15}]}>{newEvent.id ? 'Edit Event' : 'New Event'}</Text>
                      
                      <Text style={[styles.modalLabel, { color: theme.textMuted }]}>Event Title</Text>
                      <TextInput style={[styles.input, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 15}]} placeholderTextColor={theme.textMuted} placeholder="e.g. U14s Match vs Rovers" value={newEvent.title} onChangeText={t => setNewEvent({...newEvent, title: t})} autoFocus={false} />
                      
                      <View style={{flexDirection: 'row', gap: 15, marginBottom: 15}}>
                          <View style={{ flex: 1 }}>
                              <Text style={[styles.modalLabel, { color: theme.textMuted }]}>Date</Text>
                              {Platform.OS === 'web' ? (
                                  <input type="date" value={newEvent.date} onChange={(e) => setNewEvent({...newEvent, date: e.target.value})} style={{ width: '100%', backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, padding: 10, borderRadius: 8, borderWidth: 1, outline: 'none', colorScheme: isDarkMode ? 'dark' : 'light'}} />
                              ) : (
                                  <TextInput style={[styles.input, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text}]} placeholderTextColor={theme.textMuted} placeholder="Date (YYYY-MM-DD)" value={newEvent.date} onChangeText={t => setNewEvent({...newEvent, date: t})} autoFocus={false} />
                              )}
                          </View>
                          <View style={{ flex: 1 }}>
                              <Text style={[styles.modalLabel, { color: theme.textMuted }]}>Time</Text>
                              {Platform.OS === 'web' ? (
                                  <input type="time" value={newEvent.time} onChange={(e) => setNewEvent({...newEvent, time: e.target.value})} style={{ width: '100%', backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, padding: 10, borderRadius: 8, borderWidth: 1, outline: 'none', colorScheme: isDarkMode ? 'dark' : 'light'}} />
                              ) : (
                                  <TextInput style={[styles.input, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text}]} placeholderTextColor={theme.textMuted} placeholder="Time (e.g. 18:00)" value={newEvent.time} onChangeText={t => setNewEvent({...newEvent, time: t})} autoFocus={false}/>
                              )}
                          </View>
                          <View style={{ flex: 1 }}>
                              <Text style={[styles.modalLabel, { color: theme.textMuted }]}>Mins</Text>
                              <TextInput style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text }]} keyboardType="numeric" placeholder="60" placeholderTextColor={theme.textMuted} value={newEvent.duration} onChangeText={t => setNewEvent({...newEvent, duration: t})} />
                          </View>
                      </View>

                      <Text style={[styles.modalLabel, { color: theme.textMuted }]}>Category</Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
                          {EVENT_CATEGORIES.map(cat => (
                              <TouchableOpacity 
                                  key={cat.id} 
                                  onPress={() => setNewEvent({...newEvent, category: cat.id})}
                                  style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: newEvent.category === cat.id ? cat.color : theme.border, backgroundColor: newEvent.category === cat.id ? cat.color + '20' : theme.bg }}
                              >
                                  <Text style={{ color: newEvent.category === cat.id ? cat.color : theme.textMuted, fontSize: 12, fontWeight: 'bold' }}>{cat.label}</Text>
                              </TouchableOpacity>
                          ))}
                      </View>
                      
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, backgroundColor: theme.bg, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: theme.border }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                              <Globe color={theme.primary} size={20} />
                              <View>
                                  <Text style={{ color: theme.text, fontWeight: 'bold', fontSize: 14 }}>Share to Team Calendar</Text>
                                  <Text style={{ color: theme.textMuted, fontSize: 11 }}>Other coaches will see this event.</Text>
                              </View>
                          </View>
                          <Switch 
                              value={newEvent.isShared} 
                              onValueChange={(val) => setNewEvent({...newEvent, isShared: val})} 
                              trackColor={{ false: theme.border, true: theme.primary }}
                              thumbColor={'white'}
                          />
                      </View>

                      <Text style={[styles.modalLabel, { color: theme.textMuted }]}>Attendees (Emails, optional)</Text>
                      <TextInput style={[styles.input, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 15}]} placeholderTextColor={theme.textMuted} placeholder="e.g. coach@team.com" value={newEvent.attendees} onChangeText={t => setNewEvent({...newEvent, attendees: t})} autoFocus={false}/>
                      
                      <Text style={[styles.modalLabel, { color: theme.textMuted }]}>Meeting Notes or Agenda</Text>
                      <TextInput style={[styles.input, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, minHeight: 80, textAlignVertical: 'top'}]} placeholderTextColor={theme.textMuted} placeholder="Meeting Agenda items..." multiline value={newEvent.notes} onChangeText={t => setNewEvent({...newEvent, notes: t})} autoFocus={false}/>
                      
                      <View style={{flexDirection: 'row', gap: 10, marginTop: 10}}>
                          {newEvent.id && (
                              <TouchableOpacity style={[styles.actionBtn, { flex: 1, justifyContent: 'center', backgroundColor: theme.danger, borderColor: theme.danger }]} onPress={() => { deleteEvent(newEvent.id, newEvent.isShared); setShowEventModal(false); }}>
                                  <Trash2 color="white" size={18} />
                              </TouchableOpacity>
                          )}
                          <TouchableOpacity style={[styles.actionBtn, {flex: 2, justifyContent: 'center', backgroundColor: theme.bg, borderColor: theme.border}]} onPress={() => setShowEventModal(false)}><Text style={{color: theme.text, fontWeight: 'bold'}}>Cancel</Text></TouchableOpacity>
                          <TouchableOpacity style={[styles.actionBtn, {flex: 3, justifyContent: 'center', backgroundColor: theme.primary, borderColor: theme.primary}]} onPress={() => handleAddEvent(newEvent)}><Text style={{color: 'white', fontWeight: 'bold'}}>Save Event</Text></TouchableOpacity>
                      </View>
                  </View>
              </View>
          </Modal>

          <Modal visible={!!viewingEvent} transparent animationType="fade">
              <View style={styles.modalOverlay}>
                  <View style={[styles.modalContent, {backgroundColor: theme.surface, borderColor: theme.border, width: '90%', maxWidth: 500}]}>
                      {viewingEvent && (
                          <>
                              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15}}>
                                  <Text style={[styles.modalTitle, {color: theme.text}]}>Event Details</Text>
                                  <TouchableOpacity onPress={() => setViewingEvent(null)}><X color={theme.textMuted} size={20}/></TouchableOpacity>
                              </View>
                              <Text style={{color: theme.primary, fontWeight: 'bold', fontSize: 20, marginBottom: 10}}>{viewingEvent.title}</Text>
                              <View style={{flexDirection: 'row', gap: 15, marginBottom: 15}}>
                                  <Text style={{color: theme.text, fontSize: 14}}><CalendarIcon color={theme.textMuted} size={14} style={{marginRight: 5}}/> {viewingEvent.date}</Text>
                                  {viewingEvent.time ? <Text style={{color: theme.text, fontSize: 14}}>🕒 {viewingEvent.time}</Text> : null}
                                  {viewingEvent.isTeam ? <Text style={{color: '#3b82f6', fontSize: 14, fontWeight: 'bold'}}>🌐 Shared</Text> : null}
                              </View>
                              
                              {viewingEvent.attendees ? (
                                  <View style={{marginBottom: 15, backgroundColor: theme.bg, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: theme.border}}>
                                      <Text style={{color: theme.textMuted, fontSize: 11, fontWeight: 'bold', marginBottom: 5}}>ATTENDEES</Text>
                                      <Text style={{color: theme.text, fontSize: 13}}>{viewingEvent.attendees}</Text>
                                  </View>
                              ) : null}

                              {viewingEvent.notes ? (
                                  <View style={{marginBottom: 20, backgroundColor: theme.bg, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: theme.border, maxHeight: 200, overflow: 'auto'}}>
                                      <Text style={{color: theme.textMuted, fontSize: 11, fontWeight: 'bold', marginBottom: 5}}>MEETING AGENDA / NOTES</Text>
                                      <Text style={{color: theme.text, fontSize: 13, lineHeight: 20}}>{viewingEvent.notes}</Text>
                                  </View>
                              ) : null}

                              <View style={{flexDirection: 'row', gap: 10, marginTop: 10}}>
                                  <TouchableOpacity style={[styles.actionBtn, {flex: 1, justifyContent: 'center', borderColor: theme.border}]} onPress={() => { setNewEvent(viewingEvent); setShowEventModal(true); setViewingEvent(null); }}>
                                      <Edit3 color={theme.text} size={16} style={{marginRight: 5}}/>
                                      <Text style={{color: theme.text, fontWeight: 'bold'}}>Edit</Text>
                                  </TouchableOpacity>
                                  <TouchableOpacity style={[styles.actionBtn, {flex: 1, justifyContent: 'center', backgroundColor: theme.danger, borderColor: theme.danger}]} onPress={() => { deleteEvent(viewingEvent.id, viewingEvent.isTeam); setViewingEvent(null); }}>
                                      <Trash2 color="white" size={16} style={{marginRight: 5}}/>
                                      <Text style={{color: 'white', fontWeight: 'bold'}}>Delete</Text>
                                  </TouchableOpacity>
                              </View>
                          </>
                      )}
                  </View>
              </View>
          </Modal>

          <Modal visible={showChannelModal} transparent animationType="fade">
              <View style={styles.modalOverlay}><View style={[styles.modalContent, {backgroundColor: theme.surface, borderColor: theme.border}]}><Text style={[styles.modalTitle, {color: theme.text, marginBottom: 15}]}>New Channel</Text><TextInput style={[styles.input, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, height: 50}]} placeholderTextColor={theme.textMuted} placeholder="Channel Name..." value={newChannelName} onChangeText={setNewChannelName} autoFocus={false} /><View style={{flexDirection: 'row', gap: 10, marginTop: 20}}><TouchableOpacity style={[styles.actionBtn, {flex: 1, justifyContent: 'center', borderColor: theme.border}]} onPress={() => setShowChannelModal(false)}><Text style={{color: theme.text, fontWeight: 'bold'}}>Cancel</Text></TouchableOpacity><TouchableOpacity style={[styles.actionBtn, {flex: 1, justifyContent: 'center', backgroundColor: theme.primary, borderColor: theme.primary}]} onPress={handleAddChannel}><Text style={{color: 'white', fontWeight: 'bold'}}>Create</Text></TouchableOpacity></View></View></View>
        </Modal>

    </View>
  );
} // <--- THIS bracket properly closes function MainApp() {

const styles = StyleSheet.create({
  // --- AUTH STYLES FOR LOGIN SCREEN ---
  authWrapper: { flex: 1, width: '100%', minHeight: Platform.OS === 'web' ? '100vh' : '100%', justifyContent: 'center', alignItems: 'center', padding: 20 },
  authBox: { width: '100%', maxWidth: 420, borderRadius: 28, borderWidth: 1, padding: 40, elevation: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.3, shadowRadius: 25 },
  authInput: { borderWidth: 1, borderRadius: 14, padding: 16, fontSize: 16, outlineStyle: 'none' },
  authBtn: { padding: 18, borderRadius: 14, alignItems: 'center', marginTop: 15, backgroundColor: '#3b82f6', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
  authBtnTxt: { color: 'white', fontWeight: 'bold', fontSize: 17, letterSpacing: 0.5 },
  authError: { color: '#ef4444', marginBottom: 15, textAlign: 'center', fontSize: 14, fontWeight: 'bold' },

  // --- NEW SIDEBAR STYLES ADDED HERE ---
  sidebar: { borderRightWidth: 1 },
  sidebarHeader: { paddingHorizontal: 20, paddingBottom: 15, borderBottomWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
  sidebarLabel: { fontSize: 11, fontWeight: 'bold', letterSpacing: 1, marginBottom: 10, marginTop: 10, paddingHorizontal: 10, color: '#94a3b8' },
  sidebarNavBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 12, borderRadius: 12, gap: 12, marginBottom: 4 },
  sidebarNavTxt: { fontSize: 15, fontWeight: '600' },
  // -------------------------------------
  
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, zIndex: 9999, elevation: 9999 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  titleContainer: { justifyContent: 'center' },
  brandText: { fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  sessionTitle: { fontSize: 18, fontWeight: 'bold' },
  ribbonBtn: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, width: 65 },
  ribbonText: { fontSize: 10, marginTop: 4, fontWeight: '600', textAlign: 'center' },
  topIconBtn: { padding: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20, zIndex: 10000000 },
  modalContent: { width: '100%', maxWidth: 400, borderRadius: 20, borderWidth: 1, padding: 25 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  actionBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  floatingInput: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 10 },
  moreMenuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.1)' },
  solidDropdown: { position: 'absolute', width: 220, borderRadius: 12, borderWidth: 1, overflow: 'hidden', elevation: 10 },
  inlineSubMenu: { borderRadius: 16, borderWidth: 1, elevation: 5 },
  subToolBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.05)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent', flexDirection: 'column' },
  colorCircleBtn: { width: 36, height: 36, borderRadius: 18, elevation: 2 },
  dsToolBtn: { width: 75, height: 75, backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  dsToolLabel: { fontSize: 9, fontWeight: 'bold', marginTop: 8 },
  dsActionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 12, borderWidth: 1 }
});

export default MainApp;