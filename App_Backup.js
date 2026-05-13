import React, { useState, useRef, useMemo, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, SafeAreaView, Platform, ScrollView, Animated, PanResponder, StatusBar, useWindowDimensions, KeyboardAvoidingView, Keyboard, Linking, Alert, LayoutAnimation, UIManager, Modal, ActivityIndicator } from 'react-native';
import Svg, { Line as SvgLine, Polygon, Rect, Ellipse, G, Circle, Path, Polyline } from 'react-native-svg';
import * as Print from 'expo-print';
import * as NavigationBar from 'expo-navigation-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Shirt, Trash2, Download, Minus, ArrowRight, Undo2, Redo2, Pointer, Square, SplitSquareHorizontal, Maximize, Plus, Palette, Settings2, Check, MoreHorizontal, Copy, Users, StickyNote, Info, Printer, Edit2, Box, ChevronDown, Home, Save, Folder, FilePlus, Search, Calendar as CalendarIcon, MapPin, ListTodo, ChevronLeft, ChevronRight, Circle as CircleIcon, CheckCircle2, Power, Cloud, Smartphone as PhoneIcon, TerminalSquare, X, Wand2, Minimize, Tag, FileText, FolderPlus, FolderOpen, Filter, Moon, Sun, Bot, CalendarDays, Edit3 } from 'lucide-react-native';

import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { getDatabase, ref, set, push, onValue, remove, update } from 'firebase/database';

const firebaseConfig = { apiKey: "AIzaSyAdfF0cxNL1e1e-NQzcUxauCYLAWF2BsuA", authDomain: "my-session-planner-686e7.firebaseapp.com", databaseURL: "https://my-session-planner-686e7-default-rtdb.firebaseio.com", projectId: "my-session-planner-686e7", storageBucket: "my-session-planner-686e7.firebasestorage.app", messagingSenderId: "126380601943", appId: "1:126380601943:web:65f508b847506e0201a912" };
const app = initializeApp(firebaseConfig); 
const auth = getAuth(app); 
const database = getDatabase(app);

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const safeAlert = (title, message) => { 
  if (Platform.OS === 'web') { window.alert(title + "\n\n" + message); } 
  else { Alert.alert(title, message); } 
};

const safeConfirm = (title, message, onConfirm) => { 
  if (Platform.OS === 'web') { if (window.confirm(title + "\n\n" + message)) onConfirm(); } 
  else { Alert.alert(title, message, [{text: "Cancel", style: "cancel"}, {text: "Confirm", style: "destructive", onPress: onConfirm}]); } 
};

const TIME_OPTIONS = []; 
for(let h=6; h<=22; h++) { 
  TIME_OPTIONS.push(`${h < 10 ? `0${h}` : h}:00`); 
  TIME_OPTIONS.push(`${h < 10 ? `0${h}` : h}:30`); 
}

const getWeekStrip = () => { 
  const today = new Date(); let strip = []; 
  for(let i=0; i<7; i++) { 
    let d = new Date(today); d.setDate(today.getDate() + i); 
    strip.push({ dateString: `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth()+1).toString().padStart(2, '0')}/${d.getFullYear()}`, dayNum: d.getDate(), dayName: d.toLocaleDateString('en-GB', {weekday: 'short'}) }); 
  } 
  return strip; 
};

const generateCalendarDays = (monthOffset) => { 
  const d = new Date(); d.setMonth(d.getMonth() + monthOffset); 
  const year = d.getFullYear(); const month = d.getMonth(); 
  const daysInMonth = new Date(year, month + 1, 0).getDate(); 
  const firstDay = new Date(year, month, 1).getDay(); 
  let days = []; 
  for(let i=0; i<firstDay; i++) days.push(null); 
  for(let i=1; i<=daysInMonth; i++) days.push({ day: i, month: month+1, year }); 
  return { year, month, days, monthName: d.toLocaleString('default', { month: 'long' }) }; 
};

const folderColors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];
const cornerPresets = { tech: ['Passing','Dribbling','Shooting','First Touch','Tackling','Heading','Crossing'], psych: ['Decision Making','Confidence','Focus','Resilience','Communication','Composure'], phys: ['Agility','Balance','Speed','Stamina','Strength','Power','Coordination'], social: ['Teamwork','Leadership','Respect','Encouragement','Discipline'] };
const colors = ['#1e293b', '#f97316', '#ffffff', '#ef4444', '#facc15', '#22c55e', '#3b82f6'];
const getCornerPlaceholder = (corner) => { if (corner==='tech') return 'e.g. Focus on passing accuracy...'; if (corner==='psych') return 'e.g. Encourage quick decision making...'; if (corner==='phys') return 'e.g. High intensity agility work...'; return 'e.g. Teamwork and communication...'; };

const DEFAULT_DRILLS = [ 
  { id: 0, name: 'Warm Up', history: [], redoStack: [], layout: 2, notes: '', tech: '', psych: '', phys: '', social: '', tags: '' }, 
  { id: 1, name: 'Drill 1', history: [], redoStack: [], layout: 2, notes: '', tech: '', psych: '', phys: '', social: '', tags: '' }, 
  { id: 2, name: 'Drill 2', history: [], redoStack: [], layout: 2, notes: '', tech: '', psych: '', phys: '', social: '', tags: '' }, 
  { id: 3, name: 'Drill 3', history: [], redoStack: [], layout: 2, notes: '', tech: '', psych: '', phys: '', social: '', tags: '' }, 
  { id: 4, name: 'Game', history: [], redoStack: [], layout: 0, notes: '', tech: '', psych: '', phys: '', social: '', tags: '' }, 
  { id: 5, name: 'Cooldown', history: [], redoStack: [], layout: 0, notes: '', tech: '', psych: '', phys: '', social: '', tags: '' } 
];

// SVG Icons
const AppLogo = ({size=18, style})=>(<Svg width={size} height={size} viewBox="0 0 24 24" style={style}><Rect x="2" y="2" width="20" height="20" rx="4" fill="#166534"/><Circle cx="12" cy="12" r="3" fill="none" stroke="#fff" strokeWidth="1.5"/><SvgLine x1="12" y1="2" x2="12" y2="22" stroke="#fff" strokeWidth="1.5"/></Svg>);
const BigLogo = ({size=80, isDarkMode}) => ( <View style={{position: 'relative', width: size, height: size, alignItems: 'center', justifyContent: 'center', marginBottom: 20}}><View style={{position: 'absolute', width: size*0.8, height: size*0.8, borderRadius: size*0.4, backgroundColor: isDarkMode ? 'rgba(30,41,59,0.8)' : 'rgba(255,255,255,0.8)', blurRadius: 20}} /><Svg width={size} height={size} viewBox="0 0 24 24"><Rect x="2" y="2" width="20" height="20" rx="4" fill="#166534"/><Circle cx="12" cy="12" r="3" fill="none" stroke="#fff" strokeWidth="1.5"/><SvgLine x1="12" y1="2" x2="12" y2="22" stroke="#fff" strokeWidth="1.5"/><SvgLine x1="2" y1="7" x2="6" y2="7" stroke="#fff" strokeWidth="1"/><SvgLine x1="6" y1="7" x2="6" y2="17" stroke="#fff" strokeWidth="1"/><SvgLine x1="2" y1="17" x2="6" y2="17" stroke="#fff" strokeWidth="1"/><SvgLine x1="22" y1="7" x2="18" y2="7" stroke="#fff" strokeWidth="1"/><SvgLine x1="18" y1="7" x2="18" y2="17" stroke="#fff" strokeWidth="1"/><SvgLine x1="22" y1="17" x2="18" y2="17" stroke="#fff" strokeWidth="1"/></Svg></View> );
const FlatConeIcon = ({color,size=26,style})=>(<Svg width={size} height={size*0.55} viewBox="0 0 26 14" style={style}><Path d="M 9,3 L 2,10 C 2,14 24,14 24,10 L 17,3 C 17,1 9,1 9,3 Z" fill={color}/><Ellipse cx="13" cy="2.5" rx="3.5" ry="1.5" fill="#166534"/><Path d="M 2,10 C 2,14 24,14 24,10 C 24,11.5 2,11.5 2,10 Z" fill="rgba(0,0,0,0.15)"/></Svg>);
const CircleMarkerIcon = ({color,size=22,style})=>(<Svg width={size} height={size} viewBox="0 0 24 24" style={style}><Circle cx="12" cy="12" r="10" fill={color}/><Circle cx="12" cy="12" r="10" stroke="rgba(0,0,0,0.2)" strokeWidth="2" fill="none"/></Svg>);
const CurvePassIcon = ({color,size=22,style})=>(<Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><Path d="M 3 20 C 8 4 16 4 21 20" strokeDasharray="4 4"/><SvgLine x1="18" y1="17" x2="24" y2="23"/><SvgLine x1="18" y1="23" x2="24" y2="17"/></Svg>);
const GoalIcon = ({color="#fff",size=32})=>(<Svg width={size} height={size*0.6} viewBox="0 0 40 24"><Polygon points="6,4 34,4 38,20 2,20" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.5)" strokeWidth="0.5" strokeDasharray="1 1"/><SvgLine x1="10" y1="18" x2="30" y2="18" stroke="rgba(255,255,255,0.6)" strokeWidth="1"/><SvgLine x1="6" y1="4" x2="10" y2="18" stroke="rgba(255,255,255,0.6)" strokeWidth="1"/><SvgLine x1="34" y1="4" x2="30" y2="18" stroke="rgba(255,255,255,0.6)" strokeWidth="1"/><Polyline points="2,20 2,2 38,2 38,20" fill="none" stroke={color} strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter"/></Svg>);
const PopupNetIcon = ({color="#ccff00",size=26})=>(<Svg width={size} height={size*0.7} viewBox="0 0 40 24"><Path d="M 4,20 C 4,2 36,2 36,20 Z" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.5)" strokeWidth="0.5" strokeDasharray="2 2"/><Path d="M 4,20 C 4,2 36,2 36,20 Z" fill="none" stroke={color} strokeWidth="3"/><SvgLine x1="2" y1="20" x2="38" y2="20" stroke="#111" strokeWidth="4" strokeLinecap="round"/></Svg>);
const MannequinIcon = ({color="#ccff00",size=24})=>(<Svg width={size} height={size*1.5} viewBox="0 0 30 40"><Circle cx="15" cy="6" r="4" fill="none" stroke={color} strokeWidth="2.5"/><Path d="M 8,11 L 22,11 L 20,24 L 10,24 Z" fill={color}/><Rect x="12" y="24" width="2" height="14" fill={color}/><Rect x="16" y="24" width="2" height="14" fill={color}/><Rect x="9" y="36" width="12" height="4" fill="#111" rx="1"/></Svg>);
const HurdleIcon = ({color="#ccff00",size=26})=>(<Svg width={size} height={size*0.8} viewBox="0 0 30 20"><Path d="M 4,18 L 4,6 C 4,4 6,4 8,4 L 22,4 C 24,4 26,4 26,6 L 26,18" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><Rect x="2" y="16" width="4" height="3" fill="#111" rx="1"/><Rect x="24" y="16" width="4" height="3" fill="#111" rx="1"/></Svg>);
const LadderIcon = ({size=26})=>(<Svg width={size} height={size*1.5} viewBox="0 0 20 40"><SvgLine x1="5" y1="2" x2="5" y2="38" stroke="#111" strokeWidth="2"/><SvgLine x1="15" y1="2" x2="15" y2="38" stroke="#111" strokeWidth="2"/>{[6,11,16,21,26,31,36].map(y=>(<SvgLine key={y} x1="5" y1={y} x2="15" y2={y} stroke="#ccff00" strokeWidth="2.5"/>))}</Svg>);
const CornerFlagIcon = ({size=26})=>(<Svg width={size} height={size*1.5} viewBox="0 0 20 40"><SvgLine x1="4" y1="36" x2="4" y2="4" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/><Path d="M 5,4 L 18,8 L 5,14 Z" fill="#ef4444"/><Rect x="2" y="36" width="4" height="4" fill="#111" rx="1"/></Svg>);

const generateRawSVGForPrint = (history, layout) => {
    let s = `<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg" style="width:100%; height:auto; border-radius:12px;">`;
    s += `<rect width="800" height="600" fill="#166534" />`;
    s += `<rect x="32" y="24" width="736" height="552" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="4"/>`;
    if(layout === 0) { s += `<line x1="32" y1="300" x2="768" y2="300" stroke="rgba(255,255,255,0.4)" stroke-width="4"/><circle cx="400" cy="300" r="120" stroke="rgba(255,255,255,0.4)" stroke-width="4" fill="none"/><rect x="160" y="24" width="480" height="108" stroke="rgba(255,255,255,0.4)" stroke-width="4" fill="none"/><rect x="160" y="468" width="480" height="108" stroke="rgba(255,255,255,0.4)" stroke-width="4" fill="none"/>`; }
    if(layout === 1) { s += `<rect x="160" y="390" width="480" height="186" stroke="rgba(255,255,255,0.4)" stroke-width="4" fill="none"/><path d="M 280 390 A 120 120 0 0 1 520 390" stroke="rgba(255,255,255,0.4)" stroke-width="4" fill="none"/>`; }
    if(layout === 2) { s += `<rect x="120" y="330" width="560" height="246" stroke="rgba(255,255,255,0.4)" stroke-width="4" fill="none"/><rect x="280" y="486" width="240" height="90" stroke="rgba(255,255,255,0.4)" stroke-width="4" fill="none"/><circle cx="400" cy="402" r="6" fill="rgba(255,255,255,0.4)"/><path d="M 320 330 A 80 80 0 0 1 480 330" stroke="rgba(255,255,255,0.4)" stroke-width="4" fill="none"/>`; }
    if(layout === 3) { s += `<line x1="32" y1="300" x2="768" y2="300" stroke="rgba(255,255,255,0.4)" stroke-width="4"/><circle cx="400" cy="300" r="200" stroke="rgba(255,255,255,0.4)" stroke-width="4" fill="none"/>`; }
    history.forEach(i => {
        const x = (i.x || 0) * 800; const y = (i.y || 0) * 600; const sw = (i.strokeWidth || 4) * 2;
        if(i.type === 'line') s += `<line x1="${(i.startX||0)*800}" y1="${(i.startY||0)*600}" x2="${(i.endX||0)*800}" y2="${(i.endY||0)*600}" stroke="${i.color}" stroke-width="${sw}" stroke-dasharray="15,15"/>`;
        else if(i.type === 'arrow') s += `<line x1="${(i.startX||0)*800}" y1="${(i.startY||0)*600}" x2="${(i.endX||0)*800}" y2="${(i.endY||0)*600}" stroke="${i.color}" stroke-width="${sw}" stroke-linecap="round"/>`; 
        else if(i.type === 'box') s += `<rect x="${Math.min(i.startX||0, i.endX||0)*800}" y="${Math.min(i.startY||0, i.endY||0)*600}" width="${Math.abs((i.endX||0)-(i.startX||0))*800}" height="${Math.abs((i.endY||0)-(i.startY||0))*600}" stroke="${i.color}" stroke-width="${sw}" fill="none"/>`;
        else if(i.type === 'pen' && i.points) s += `<polyline points="${i.points.map(p=>`${p.x*800},${p.y*600}`).join(' ')}" stroke="${i.color}" stroke-width="${sw}" fill="none" stroke-linejoin="round"/>`;
        else if(i.type === 'circle_draw') s += `<ellipse cx="${(i.startX||0)*800}" cy="${(i.startY||0)*600}" rx="${(i.endX||0)*800}" ry="${(i.endY||0)*600}" stroke="${i.color}" stroke-width="${sw}" fill="none"/>`;
        else if(i.type === 'player') s += `<circle cx="${x+18}" cy="${y+18}" r="18" fill="${i.color}" stroke="white" stroke-width="3"/>`;
        else if(i.type === 'ball') s += `<circle cx="${x+12}" cy="${y+12}" r="10" fill="white" stroke="black" stroke-width="2"/>`;
        else if(i.type === 'cone' && i.coneType === 'flat') s += `<ellipse cx="${x+15}" cy="${y+15}" rx="14" ry="6" fill="${i.color}"/><circle cx="${x+15}" cy="${y+13}" r="4" fill="#166534"/>`;
        else if(i.type === 'cone') s += `<circle cx="${x+15}" cy="${y+15}" r="12" fill="${i.color}" stroke="rgba(0,0,0,0.2)" stroke-width="2"/>`;
        else if(i.type === 'note') s += `<rect x="${x}" y="${y}" width="150" height="60" fill="white" stroke="#facc15" stroke-width="3" rx="8"/><text x="${x+15}" y="${y+35}" fill="black" font-size="18" font-family="sans-serif" font-weight="bold">${(i.text||'').substring(0,20)}</text>`;
        else if(i.type === 'mannequin') s += `<path d="M${x+5},${y+35} L${x+25},${y+35} L${x+20},${y+15} L${x+10},${y+15} Z" fill="${i.color}"/><circle cx="${x+15}" cy="${y+8}" r="6" stroke="${i.color}" fill="none" stroke-width="3"/>`;
        else if(i.type === 'hurdle') s += `<path d="M${x+5},${y+25} L${x+5},${y+10} L${x+25},${y+10} L${x+25},${y+25}" fill="none" stroke="${i.color}" stroke-width="4"/>`;
    });
    s += `</svg>`; return s;
};

const CustomSlider = ({ value, onValueChange, activeColor }) => {
  const sliderWidth = useRef(0);
  const handleTouch = (e) => { if(!sliderWidth.current) return; let x = e.nativeEvent.locationX; let pct = Math.max(0, Math.min(1, x / sliderWidth.current)); let val = Math.round((2 + pct * 8) / 2) * 2; if (val !== value) onValueChange(val); };
  const thumbColor = activeColor === '#ffffff' ? '#94a3b8' : activeColor;
  return ( 
    <View style={{width: 140, height: 40, justifyContent: 'center', paddingHorizontal: 10}} onLayout={e => { sliderWidth.current = e.nativeEvent.layout.width - 20; }} onStartShouldSetResponder={()=>true} onResponderGrant={handleTouch} onResponderMove={handleTouch}>
      <View style={{height: 6, backgroundColor: 'rgba(148,163,184,0.3)', borderRadius: 3}} pointerEvents="none">
        <View style={{width: `${((value-2)/8)*100}%`, height: '100%', backgroundColor: thumbColor, borderRadius: 3}} />
      </View>
      <View style={{position: 'absolute', left: `${((value-2)/8)*100}%`, marginLeft: 10, width: 24, height: 24, borderRadius: 12, backgroundColor: thumbColor, transform: [{translateX: -12}], elevation: 4, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 4, borderWidth: 2, borderColor: 'white'}} pointerEvents="none" />
    </View> 
  );
};

const DraggableItem = ({ item, isLocked, activeTool, isSelected, onSelect, onDragStart, onDragEnd, onClone, pitchDims, onUpdateItemText, focusedNoteId, onFocusNote }) => {
  const pan = useRef(new Animated.ValueXY()).current; const rotation = item?.rotation || 0;
  const [liveControl, setLiveControl] = useState(null); const [liveScale, setLiveScale] = useState(null);
  const currentScale = liveScale !== null ? liveScale : (item.scale || 1); const isResizingRef = useRef(false);
  const pW = pitchDims?.width || 1; const pH = pitchDims?.height || 1;

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => (isLocked || activeTool === 'copy') && item?.type !== 'note',
    onMoveShouldSetPanResponder: (e, gs) => { if (isResizingRef.current) return false; return (isLocked || activeTool === 'copy') && (Math.abs(gs.dx) > 5 || Math.abs(gs.dy) > 5); },
    onPanResponderGrant: () => { Keyboard.dismiss(); pan.setValue({ x: 0, y: 0 }); if(onDragStart) onDragStart(); },
    onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
    onPanResponderRelease: (e, gs) => {
      const movedPctX = gs.dx / pW; const movedPctY = gs.dy / pH; const isTap = Math.abs(gs.dx) < 5 && Math.abs(gs.dy) < 5; let updatedItem = { ...item };
      if (isTap && item.type !== 'note') {
        if (activeTool === 'copy') { if(onClone) onClone(item, 0, 0, rotation); pan.setValue({ x: 0, y: 0 }); if(onDragEnd) onDragEnd(updatedItem, isTap, gs); return;
        } else if (isLocked && activeTool === null) { if(onSelect) onSelect(); updatedItem.rotation = (rotation + 45) % 360; pan.setValue({ x: 0, y: 0 }); if(onDragEnd) onDragEnd(updatedItem, isTap, gs); return; }
      }
      if (!isTap) {
          if (['line', 'arrow', 'box', 'curve'].includes(item.type)) { updatedItem.startX += movedPctX; updatedItem.startY += movedPctY; updatedItem.endX += movedPctX; updatedItem.endY += movedPctY; if (item.type === 'curve') { updatedItem.controlX += movedPctX; updatedItem.controlY += movedPctY; }
          } else if (item.type === 'pen') { updatedItem.points = (updatedItem.points || []).map(p => ({ x: p.x + movedPctX, y: p.y + movedPctY }));
          } else { updatedItem.x += movedPctX; updatedItem.y += movedPctY; updatedItem.rotation = rotation; }
      }
      pan.setValue({ x: 0, y: 0 }); if(onDragEnd) onDragEnd(updatedItem, isTap, gs); 
    },
  }), [isLocked, activeTool, pitchDims, item, rotation, onSelect]);

  const controlPanResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true, onStartShouldSetPanResponderCapture: () => true, onMoveShouldSetPanResponder: () => true, onMoveShouldSetPanResponderCapture: () => true,
    onPanResponderGrant: (e) => { e.stopPropagation(); if(onDragStart) onDragStart(); },
    onPanResponderMove: (e, gs) => { setLiveControl({ x: item.controlX + (gs.dx / pW), y: item.controlY + (gs.dy / pH) }); },
    onPanResponderRelease: (e, gs) => { let updatedItem = { ...item, controlX: (item.controlX || 0) + (gs.dx / pW), controlY: (item.controlY || 0) + (gs.dy / pH) }; setLiveControl(null); if(onDragEnd) onDragEnd(updatedItem, false, gs); },
  }), [item, pitchDims, onDragStart, onDragEnd]);

  const resizePanResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true, onStartShouldSetPanResponderCapture: () => true, onMoveShouldSetPanResponder: () => true, onMoveShouldSetPanResponderCapture: () => true,
    onPanResponderGrant: (e) => { e.stopPropagation(); isResizingRef.current = true; if(onDragStart) onDragStart(); },
    onPanResponderMove: (e, gs) => { const change = (gs.dx + gs.dy) / 250; setLiveScale(Math.max(0.6, Math.min(3, (item.scale || 1) + change))); },
    onPanResponderRelease: (e, gs) => { isResizingRef.current = false; const change = (gs.dx + gs.dy) / 250; const newScale = Math.max(0.6, Math.min(3, (item.scale || 1) + change)); setLiveScale(null); if(onDragEnd) onDragEnd({ ...item, scale: newScale }, false, gs); },
    onPanResponderTerminate: () => { isResizingRef.current = false; setLiveScale(null); }
  }), [item, onDragStart, onDragEnd]);

  if (!item || !pW) return null; 
  const isDrawing = ['line', 'arrow', 'box', 'curve', 'pen', 'circle_draw'].includes(item.type);
  const sw = item.strokeWidth || 4; const cX = liveControl ? liveControl.x : item.controlX; const cY = liveControl ? liveControl.y : item.controlY;
  
  let minX=0, maxX=0, minY=0, maxY=0, grabLeft=0, grabTop=0;
  if (isDrawing) {
      if (item.type === 'pen') { minX = Math.min(...(item.points || []).map(p=>p.x)); maxX = Math.max(...(item.points || []).map(p=>p.x)); minY = Math.min(...(item.points || []).map(p=>p.y)); maxY = Math.max(...(item.points || []).map(p=>p.y)); grabLeft = ((minX + maxX)/2) * pW - 22; grabTop = ((minY + maxY)/2) * pH - 22;
      } else if (item.type === 'curve') { minX = Math.min(item.startX, item.endX, cX); maxX = Math.max(item.startX, item.endX, cX); minY = Math.min(item.startY, item.endY, cY); maxY = Math.max(item.startY, item.endY, cY); grabLeft = item.startX * pW - 22; grabTop = item.startY * pH - 22; 
      } else if (item.type === 'circle_draw') { minX = item.startX - item.endX; maxX = item.startX + item.endX; minY = item.startY - item.endY; maxY = item.startY + item.endY; grabLeft = item.startX * pW - 22; grabTop = item.startY * pH - 22;
      } else { minX = Math.min(item.startX, item.endX); maxX = Math.max(item.startX, item.endX); minY = Math.min(item.startY, item.endY); maxY = Math.max(item.startY, item.endY); grabLeft = item.type === 'box' ? maxX * pW - 22 : ((minX + maxX)/2) * pW - 22; grabTop = item.type === 'box' ? maxY * pH - 22 : ((minY + maxY)/2) * pH - 22; }
  }

  return (
    <>
      <Animated.View {...panResponder.panHandlers} pointerEvents={(!isLocked && activeTool !== 'copy') ? "none" : "box-none"} style={[{ position: 'absolute' }, isDrawing ? { transform: pan.getTranslateTransform(), top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%', zIndex: 5 } : { transform: [...pan.getTranslateTransform(), { rotate: `${rotation}deg` }], left: (item.x||0) * pW, top: (item.y||0) * pH, zIndex: 10 }]}>
        {isDrawing ? (
          <>
            <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
              <G>
                {isSelected ? <Rect x={minX*pW - 5} y={minY*pH - 5} width={(maxX-minX)*pW + 10} height={(maxY-minY)*pH + 10} stroke="#facc15" strokeWidth="2" strokeDasharray="5, 5" fill="rgba(250, 204, 21, 0.1)" /> : null}
                {item.type === 'line' ? <SvgLine x1={item.startX * pW} y1={item.startY * pH} x2={item.endX * pW} y2={item.endY * pH} stroke={item.color} strokeWidth={sw} strokeDasharray="10, 10" strokeLinecap="round" strokeLinejoin="round" /> : null}
                {item.type === 'arrow' ? <><SvgLine x1={item.startX * pW} y1={item.startY * pH} x2={item.endX * pW} y2={item.endY * pH} stroke={item.color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" /><Polygon points={`0,-${sw + 2} ${sw * 2.5},0 0,${sw + 2}`} fill={item.color} transform={`translate(${item.endX * pW}, ${item.endY * pH}) rotate(${(Math.atan2((item.endY - item.startY)*pH, (item.endX - item.startX)*pW) * 180) / Math.PI})`} /></> : null}
                {item.type === 'box' ? <Rect x={Math.min(item.startX, item.endX)*pW} y={Math.min(item.startY, item.endY)*pH} width={Math.abs(item.endX - item.startX)*pW} height={Math.abs(item.endY - item.startY)*pH} stroke={item.color} strokeWidth={sw} fill="transparent" strokeLinecap="round" strokeLinejoin="round" /> : null}
                {item.type === 'pen' ? <Path d={`M ${(item.points[0]?.x || 0) * pW},${(item.points[0]?.y || 0) * pH} ` + (item.points || []).map((p, i, a) => i === 0 ? '' : `Q ${(a[i-1].x * pW + p.x * pW)/2},${(a[i-1].y * pH + p.y * pH)/2} ${p.x * pW},${p.y * pH}`).join(' ')} fill="none" stroke={item.color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" /> : null}
                {item.type === 'circle_draw' ? <Ellipse cx={item.startX * pW} cy={item.startY * pH} rx={item.endX * pW} ry={item.endY * pH} stroke={item.color} strokeWidth={sw} fill="transparent" /> : null}
                {item.type === 'curve' ? ( <><Path d={`M ${item.startX * pW} ${item.startY * pH} Q ${cX * pW} ${cY * pH} ${item.endX * pW} ${item.endY * pH}`} fill="none" stroke={item.color} strokeWidth={sw} strokeDasharray="10, 10" strokeLinecap="round" strokeLinejoin="round" /><G transform={`translate(${item.endX * pW}, ${item.endY * pH}) rotate(${(Math.atan2((item.endY - cY)*pH, (item.endX - cX)*pW) * 180) / Math.PI})`}><SvgLine x1={-6} y1={-6} x2={6} y2={6} stroke={item.color} strokeWidth={Math.max(2, sw-1)} strokeLinecap="round" strokeLinejoin="round" /><SvgLine x1={-6} y1={6} x2={6} y2={-6} stroke={item.color} strokeWidth={Math.max(2, sw-1)} strokeLinecap="round" strokeLinejoin="round" /></G></> ) : null}
              </G>
            </Svg>
            {(isLocked || activeTool === 'copy') ? <View style={[styles.grabPoint, { left: grabLeft, top: grabTop, borderColor: item.color }]} pointerEvents="auto">{activeTool === 'copy' ? <Copy color={item.color} size={18} /> : <Pointer color={item.color} size={18} />}</View> : null}
          </>
        ) : (
          <View style={styles.iconContainer} pointerEvents="auto">
            {isSelected && item.type !== 'note' ? <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(250, 204, 21, 0.4)', borderRadius: 8, borderWidth: 1, borderColor: '#facc15' }]} pointerEvents="none" /> : null}
            {item.type === 'player' ? <Shirt color="white" size={28} fill={item.color} /> : null}
            {item.type === 'cone' && item.coneType === 'flat' ? <FlatConeIcon color={item.color} size={20} /> : null}
            {item.type === 'cone' && item.coneType === 'circle' ? <CircleMarkerIcon color={item.color} size={20} /> : null}
            {item.type === 'ball' ? <Text style={{ fontSize: 18 }}>⚽</Text> : null}
            {item.type === 'net_full' ? <GoalIcon color="#ffffff" size={40} /> : null}
            {item.type === 'net_mini' ? <PopupNetIcon color={item.color} size={26} /> : null}
            {item.type === 'mannequin' ? <MannequinIcon color={item.color} size={24} /> : null}
            {item.type === 'hurdle' ? <HurdleIcon color={item.color} size={26} /> : null}
            {item.type === 'flag' ? <CornerFlagIcon size={28} /> : null}
            {item.type === 'ladder' ? <LadderIcon size={26} /> : null}
            {item.type === 'note' ? (
                <View style={[styles.stickyNoteOnPitch, isSelected && {borderColor: '#facc15', borderWidth: 2}, { minWidth: 100 * currentScale, minHeight: 50 * currentScale, padding: 8 * currentScale, borderRadius: 12 * currentScale }]}>
                   <TextInput style={[styles.stickyNoteInput, { color: item.color === '#ffffff' ? '#1e293b' : item.color, fontSize: 14 * currentScale }]} multiline scrollEnabled={true} disableFullscreenUI={true} placeholder="Note..." placeholderTextColor="rgba(0,0,0,0.3)" value={item.text} onChangeText={(txt) => onUpdateItemText(item.id, txt)} autoFocus={focusedNoteId === item.id} onFocus={() => { if(onFocusNote) onFocusNote(); if(onSelect) onSelect(); }} />
                   {isLocked && isSelected && activeTool === null ? ( <View {...resizePanResponder.panHandlers} style={styles.noteResizeHandle} pointerEvents="auto"><View style={{width: 14, height: 14, borderRadius: 7, backgroundColor: '#2563eb'}} /></View> ) : null}
                </View>
            ) : null}
          </View>
        )}
      </Animated.View>
      {isLocked && item.type === 'curve' && isSelected && activeTool === null ? ( <View {...controlPanResponder.panHandlers} style={{ position: 'absolute', left: (cX * pW) - 24, top: (cY * pH) - 24, width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(34, 197, 94, 0.4)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.8)', elevation: 5, zIndex: 9999 }} pointerEvents="auto" /> ) : null}
    </>
  );
};

export default function App() {
  const { width, height } = useWindowDimensions();
  const isDesktop = width >= 768; 
  const isLandscapeMobile = !isDesktop && width > height;
  const drawingLineRef = useRef(null); 

  const [isAuthenticated, setIsAuthenticated] = useState(false); 
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [loginEmail, setLoginEmail] = useState(''); 
  const [loginPassword, setLoginPassword] = useState(''); 
  const [loginError, setLoginError] = useState('');
  const [userId, setUserId] = useState(null);

  const handleLogin = () => { setLoginError(''); signInWithEmailAndPassword(auth, loginEmail, loginPassword).catch(() => setLoginError('Invalid email or password.')); };
  const handleLogout = () => { safeConfirm("Log Out", "Are you sure you want to log out and exit?", () => signOut(auth)); };

  const [activeScreen, setActiveScreen] = useState('home'); 
  const [focusedNoteId, setFocusedNoteId] = useState(null); 
  const [cloudSessions, setCloudSessions] = useState([]); 
  const [privateSessions, setPrivateSessions] = useState([]); 
  const [localSessions, setLocalSessions] = useState([]); 
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [sessionStorageLocation, setSessionStorageLocation] = useState(null);
  const [schedule, setSchedule] = useState([]); 
  const [todos, setTodos] = useState([]); 
  const [schedNotes, setSchedNotes] = useState([]);
  const [pitchDims, setPitchDims] = useState({ width: 1, height: 1 }); 
  const [sessionName, setSessionName] = useState(''); 
  const [sessionFolder, setSessionFolder] = useState(''); 
  const [activeTab, setActiveTab] = useState(1); 
  const [drills, setDrills] = useState(JSON.parse(JSON.stringify(DEFAULT_DRILLS)));

  const [selectedItems, setSelectedItems] = useState([]); 
  const [selectedTool, setSelectedTool] = useState(null); 
  const [activeColor, setActiveColor] = useState('#ffffff'); 
  const displayColor = activeColor === '#ffffff' ? '#94a3b8' : activeColor;
  const [activeStrokeWidth, setActiveStrokeWidth] = useState(4); 
  const [activeConeType, setActiveConeType] = useState('flat'); 
  const [isLocked, setIsLocked] = useState(true); 
  const [isDragging, setIsDragging] = useState(false); 
  const [currentLine, setCurrentLine] = useState(null);
  
  const [showDrawTools, setShowDrawTools] = useState(false); 
  const [showItemsMenu, setShowItemsMenu] = useState(false); 
  const [showFormationsMenu, setShowFormationsMenu] = useState(false); 
  const [showPitchSelector, setShowPitchSelector] = useState(false);
  const [showDrillSelector, setShowDrillSelector] = useState(false); 
  const [showTopMoreMenu, setShowTopMoreMenu] = useState(false); 
  const [showColorStrip, setShowColorStrip] = useState(false);
  const [showSessionEdit, setShowSessionEdit] = useState(false); 
  const [showDrillRename, setShowDrillRename] = useState(false); 
  const [tempDrillName, setTempDrillName] = useState('');
  const [editCorner, setEditCorner] = useState(null); 
  const [showDrillNotes, setShowDrillNotes] = useState(false); 
  const [showSaveDropdown, setShowSaveDropdown] = useState(false);
  const [showManageFoldersModal, setShowManageFoldersModal] = useState(false); 
  const [folderEditMap, setFolderEditMap] = useState({});
  
  const [isFsMenuOpen, setIsFsMenuOpen] = useState(false); 
  const [fullScreenUI, setFullScreenUI] = useState(false);
  const [showViewModes, setShowViewModes] = useState(false); 
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true); 
  
  const [librarySearch, setLibrarySearch] = useState(''); 
  const [libraryTab, setLibraryTab] = useState('private'); 
  const [selectedLibraryFolder, setSelectedLibraryFolder] = useState(null); 
  const [selectedLibraryTag, setSelectedLibraryTag] = useState(null);
  const [customFolders, setCustomFolders] = useState([]); 
  const [showNewFolderModal, setShowNewFolderModal] = useState(false); 
  const [newFolderName, setNewFolderName] = useState('');
  const [folderActionMenu, setFolderActionMenu] = useState(null); 
  const [folderEditName, setFolderEditName] = useState('');
  const [libEditSession, setLibEditSession] = useState(null); 
  const [libEditName, setLibEditName] = useState(''); 
  const [libEditFolder, setLibEditFolder] = useState('');
  
  const [scheduleTab, setScheduleTab] = useState('calendar'); 
  const [schedLeftTab, setSchedLeftTab] = useState('tasks'); 
  const [showSevenDayView, setShowSevenDayView] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false); 
  const [newEvent, setNewEvent] = useState({ title: '', date: '', time: '', location: '', group: '', sessionId: null, sessionLoc: null }); 
  const [newTodoInput, setNewTodoInput] = useState(''); 
  const [newSchedNoteInput, setNewSchedNoteInput] = useState(''); 
  const [showDatePicker, setShowDatePicker] = useState(false); 
  const [showTimePicker, setShowTimePicker] = useState(false); 
  const [pickerMonthOffset, setPickerMonthOffset] = useState(0); 
  const [selectedTimelineDay, setSelectedTimelineDay] = useState(''); 
  const [managerSession, setManagerSession] = useState(null); 
  const [showTagsModal, setShowTagsModal] = useState(false); 
  const [newTagInput, setNewTagInput] = useState(''); 
  const [devLogs, setDevLogs] = useState([]); 
  const [newLogInput, setNewLogInput] = useState('');
  const [showAIModal, setShowAIModal] = useState(false); 
  const [aiPrompt, setAiPrompt] = useState(''); 
  const [isGenerating, setIsGenerating] = useState(false);

  const currentDate = new Date().toLocaleDateString('en-GB', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' });
  const currentDrill = drills[activeTab];
  const history = currentDrill.history; const redoStack = currentDrill.redoStack; const pitchLayout = currentDrill.layout; const notes = currentDrill.notes;
  const techNotes = currentDrill.tech; const psychNotes = currentDrill.psych; const physNotes = currentDrill.phys; const socialNotes = currentDrill.social; const currentTags = currentDrill.tags;

  // NEW GLASSMORPHISM THEME
  const theme = isDarkMode 
      ? { bg: '#0b0f19', surface: 'rgba(30, 41, 59, 0.7)', border: 'rgba(255,255,255,0.1)', text: '#f8fafc', textMuted: '#94a3b8', primary: '#3b82f6', danger: '#ef4444', success: '#10b981', menuBg: 'rgba(15, 23, 42, 0.95)' } 
      : { bg: '#f1f5f9', surface: 'rgba(255, 255, 255, 0.9)', border: 'rgba(0,0,0,0.05)', text: '#0f172a', textMuted: '#64748b', primary: '#2563eb', danger: '#ef4444', success: '#16a34a', menuBg: 'rgba(255, 255, 255, 0.95)' };

  useEffect(() => {
    const initSystemUI = async () => { if (!isDesktop && Platform.OS === 'android') { try { await NavigationBar.setVisibilityAsync("hidden"); await NavigationBar.setBehaviorAsync('overlay-swipe'); await NavigationBar.setBackgroundColorAsync(theme.bg); } catch (e) {} } }; initSystemUI();
    const unsubscribe = onAuthStateChanged(auth, (user) => { if (user) { setTimeout(() => setIsAuthenticated(true), 100); setUserId(user.uid); } else { setIsAuthenticated(false); setUserId(null); } setIsCheckingAuth(false); }); return unsubscribe;
  }, [theme.bg]);

  useEffect(() => {
      if (Platform.OS === 'web') {
          const style = document.createElement('style');
          style.innerHTML = `@media print { body { background: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } .no-print { display: none !important; } .print-only { display: block !important; position: absolute; top: 0; left: 0; width: 100%; background: white; z-index: 999999; } @page { margin: 10mm; } } .print-only { display: none; }`;
          document.head.appendChild(style);
      }
      if (!userId) return;
      const initSecureData = async () => { try { const savedTheme = await AsyncStorage.getItem(`@theme_${userId}`); if (savedTheme !== null) setIsDarkMode(savedTheme === 'dark'); const savedSched = await AsyncStorage.getItem(`@schedule_${userId}`); if (savedSched !== null) setSchedule(JSON.parse(savedSched)); const savedTodos = await AsyncStorage.getItem(`@todos_${userId}`); if (savedTodos !== null) setTodos(JSON.parse(savedTodos)); const savedNotes = await AsyncStorage.getItem(`@sched_notes_${userId}`); if (savedNotes !== null) setSchedNotes(JSON.parse(savedNotes)); const savedLocalSessions = await AsyncStorage.getItem(`@local_sessions_${userId}`); if (savedLocalSessions !== null) setLocalSessions(JSON.parse(savedLocalSessions)); const sLogs = await AsyncStorage.getItem('@dev_logs'); if (sLogs !== null) setDevLogs(JSON.parse(sLogs)); } catch (e) {} }; initSecureData();
      
      const cloudRef = ref(database, 'shared_sessions'); const unsubscribeCloud = onValue(cloudRef, (snapshot) => { const data = snapshot.val(); setCloudSessions(data ? Object.keys(data).map(k => ({...data[k], id: k})).reverse() : []); });
      const privateRef = ref(database, `user_data/${userId}/private_sessions`); const unsubscribePrivate = onValue(privateRef, (snapshot) => { const data = snapshot.val(); setPrivateSessions(data ? Object.keys(data).map(k => ({...data[k], id: k})).reverse() : []); });
      const settingsRef = ref(database, `user_data/${userId}/settings`); const unsubscribeFolders = onValue(settingsRef, (snapshot) => { const data = snapshot.val(); if (data && data.customFolders) { setCustomFolders(data.customFolders); } else { setCustomFolders([]); } });
      
      const today = new Date(); setSelectedTimelineDay(`${today.getDate().toString().padStart(2, '0')}/${(today.getMonth()+1).toString().padStart(2, '0')}/${today.getFullYear()}`); return () => { unsubscribeCloud(); unsubscribePrivate(); unsubscribeFolders(); };
  }, [userId]);

  const toggleTheme = () => { const newTheme = !isDarkMode; setIsDarkMode(newTheme); AsyncStorage.setItem(`@theme_${userId}`, newTheme ? 'dark' : 'light'); };
  const weekStrip = getWeekStrip();
  const timelineEvents = schedule.filter(e => e.date === selectedTimelineDay).sort((a,b) => { if(!a.time) return 1; if(!b.time) return -1; return a.time.localeCompare(b.time); });

  const updateActiveDrill = (key, value) => { setDrills(prev => { const newDrills = [...prev]; newDrills[activeTab] = { ...newDrills[activeTab], [key]: typeof value === 'function' ? value(newDrills[activeTab][key]) : value }; return newDrills; }); };
  const setHistory = (val) => updateActiveDrill('history', val); const setRedoStack = (val) => updateActiveDrill('redoStack', val); const setPitchLayout = (val) => updateActiveDrill('layout', val); const setNotes = (val) => updateActiveDrill('notes', val); const setTechNotes = (val) => updateActiveDrill('tech', val); const setPsychNotes = (val) => updateActiveDrill('psych', val); const setPhysNotes = (val) => updateActiveDrill('phys', val); const setSocialNotes = (val) => updateActiveDrill('social', val); const setTagsNotes = (val) => updateActiveDrill('tags', val);

  const handleGenerateAI = () => {
     if(!aiPrompt.trim()) return; setIsGenerating(true);
     setTimeout(() => {
         const p = aiPrompt.toLowerCase(); let topic = "General Training";
         let d1 = { id: 0, name: 'Warm Up', notes: 'Players jog in a square. Dynamic stretches: high knees, heel flicks, lunges. Introduce balls: quick toe taps, foundations.', layout: 0, tech: 'Basic ball manipulation', psych: 'Focus and readiness', phys: 'Pulse raiser', social: 'Communication', tags: 'Warmup', history: [], redoStack: [] };
         let d2 = { id: 1, name: 'Technical', notes: 'Passing pairs. 5 yards apart. Focus on inside of the foot, locked ankle, firm pass.', layout: 2, tech: 'Passing accuracy, first touch', psych: 'Concentration', phys: 'Short bursts', social: 'Encouraging partner', tags: 'Technical', history: [], redoStack: [] };
         let d3 = { id: 2, name: 'Skill Practice', notes: '3v1 Keep away (Rondo). Defenders swap when they win the ball. Attackers aim for 10 passes.', layout: 1, tech: 'Receiving under pressure, passing angles', psych: 'Decision making', phys: 'Agility', social: 'Teamwork', tags: 'Skill', history: [], redoStack: [] };
         let d4 = { id: 3, name: 'Small Sided Game', notes: '4v4 or 5v5 directional game. Normal rules, but goals only count if every player on the team has touched the ball in the buildup.', layout: 0, tech: 'Game realism', psych: 'Spatial awareness', phys: 'Match fitness', social: 'Working as a unit', tags: 'SSG', history: [], redoStack: [] };

         if(p.includes('defend')) { topic = "Defending"; d2.notes = "1v1 Defending. Attacker tries to dribble past defender. Defender focuses on body shape, side-on stance, and delaying the attacker."; d2.tech = "Jockeying, tackling"; d3.notes = "2v2 Defending in pairs. Pressure and Cover. First defender applies pressure, second drops to cover the pass/dribble."; } 
         else if (p.includes('shoot') || p.includes('finish') || p.includes('attack')) { topic = "Shooting & Finishing"; d2.notes = "Shooting line. Player passes to coach, coach sets it back, player strikes at goal. Focus on laces for power or inside foot for placement."; d2.tech = "Striking techniques"; d3.notes = "3v2 attacking overload. Quick passes to create a shooting opportunity before defenders recover."; } 
         else if (p.includes('pass') || p.includes('space') || p.includes('possess')) { topic = "Passing & Possession"; d2.notes = "Y-Shape Passing Drill. Player A passes to B, B drops to C, C plays long to D. Follow your pass. Focus on weight of pass and body shape to receive."; d2.tech = "First touch, scanning, pass weight."; d3.notes = "4v4+2 Neutral Possession. Team in possession uses 2 neutral players on outside to create a 6v4 overload. Count passes."; }
         else if (p.includes('dribbl')) { topic = "Dribbling"; d2.notes = "Cone slalom. Players dribble through cones using inside/outside of both feet. Keep ball close."; d2.tech = "Close control, using both feet"; d3.notes = "1v1s to target goals. Attacker uses a skill move to beat defender and score in mini nets."; }
         
         d2.history = [{id: 1, type: 'player', x: 0.4, y: 0.6, color: '#ef4444', scale: 1, rotation: 0}, {id: 2, type: 'player', x: 0.6, y: 0.6, color: '#3b82f6', scale: 1, rotation: 0}, {id: 3, type: 'ball', x: 0.5, y: 0.6, scale: 1, rotation: 0}, {id: 9, type: 'arrow', startX: 0.45, startY: 0.6, endX: 0.55, endY: 0.6, color: 'white', strokeWidth: 4}];
         d3.history = [{id: 4, type: 'cone', coneType: 'flat', x: 0.3, y: 0.4, color: '#facc15', scale: 1, rotation: 0}, {id: 5, type: 'cone', coneType: 'flat', x: 0.7, y: 0.4, color: '#facc15', scale: 1, rotation: 0}, {id: 6, type: 'cone', coneType: 'flat', x: 0.3, y: 0.8, color: '#facc15', scale: 1, rotation: 0}, {id: 7, type: 'cone', coneType: 'flat', x: 0.7, y: 0.8, color: '#facc15', scale: 1, rotation: 0}, {id: 8, type: 'player', x: 0.5, y: 0.6, color: '#ef4444', scale: 1, rotation: 0}, {id: 10, type: 'player', x: 0.4, y: 0.5, color: '#3b82f6', scale: 1, rotation: 0}, {id: 11, type: 'player', x: 0.6, y: 0.5, color: '#3b82f6', scale: 1, rotation: 0}];

         setDrills([ d1, d2, d3, d4, { id: 4, name: 'Match', history: [], redoStack: [], layout: 0, notes: 'Free play. Let them play and observe if they apply the theme.', tech: '', psych: '', phys: '', social: '', tags: '' }, { id: 5, name: 'Cooldown', history: [], redoStack: [], layout: 0, notes: 'Light jog, static stretches.', tech: '', psych: '', phys: '', social: '', tags: '' } ]);
         setSessionName(`AI: ${topic}`); setShowAIModal(false); setIsGenerating(false); setAiPrompt(''); setActiveScreen('planner'); setActiveTab(0); hideAllMenus();
     }, 1500); 
  };

  const saveSessionAction = async (method) => { animateUI(); setShowSaveDropdown(false); if (!userId) { safeAlert("Error", "User not authenticated."); return; } const sessionData = { name: sessionName || 'Untitled Session', folder: sessionFolder || 'Uncategorized', date: currentDate, drills: drills, lastUpdated: Date.now(), authorId: userId }; try { if (method === 'local') { let updatedLocal = [...localSessions]; const id = (sessionStorageLocation === 'local' && currentSessionId) ? currentSessionId : Date.now().toString(); sessionData.id = id; if (sessionStorageLocation === 'local' && currentSessionId) { updatedLocal = updatedLocal.map(s => s.id === currentSessionId ? sessionData : s); } else { updatedLocal.unshift(sessionData); setCurrentSessionId(id); } await AsyncStorage.setItem(`@local_sessions_${userId}`, JSON.stringify(updatedLocal)); setLocalSessions(updatedLocal); setSessionStorageLocation('local'); safeAlert("Success", "Saved to Offline Hard Drive."); } else if (method === 'private') { if (sessionStorageLocation === 'private' && currentSessionId && currentSessionId.length > 15) { await update(ref(database, `user_data/${userId}/private_sessions/${currentSessionId}`), sessionData); } else { const newRef = push(ref(database, `user_data/${userId}/private_sessions`)); await set(newRef, sessionData); setCurrentSessionId(newRef.key); } setSessionStorageLocation('private'); safeAlert("Success", "Saved to Private Cloud (Syncs Everywhere)."); } else if (method === 'shared') { if (sessionStorageLocation === 'shared' && currentSessionId && currentSessionId.length > 15) { await update(ref(database, `shared_sessions/${currentSessionId}`), sessionData); } else { const newRef = push(ref(database, 'shared_sessions')); await set(newRef, sessionData); setCurrentSessionId(newRef.key); } setSessionStorageLocation('shared'); safeAlert("Success", "Saved to Shared Coaching Cloud."); } } catch(e) { safeAlert("Save Error", `Failed to save: ${e.message}`); } };
  const loadSession = (session, loc) => { animateUI(); setDrills(session.drills); setSessionName(session.name); setSessionFolder(session.folder || ''); setCurrentSessionId(session.id); setSessionStorageLocation(loc); setActiveScreen('planner'); hideAllMenus(); setManagerSession(null); };
  const copySessionToAction = async (session, targetLoc) => { if (!userId) return; const copyData = { ...session }; delete copyData.id; copyData.name = `${copyData.name} (Copy)`; try { if (targetLoc === 'local') { copyData.id = Date.now().toString(); const updatedLocal = [copyData, ...localSessions]; await AsyncStorage.setItem(`@local_sessions_${userId}`, JSON.stringify(updatedLocal)); setLocalSessions(updatedLocal); } else if (targetLoc === 'private') { const newRef = push(ref(database, `user_data/${userId}/private_sessions`)); await set(newRef, copyData); } else if (targetLoc === 'shared') { const newRef = push(ref(database, 'shared_sessions')); await set(newRef, copyData); } safeAlert("Success", `Session copied to ${targetLoc.toUpperCase()} library!`); setManagerSession(null); } catch (e) { safeAlert("Error", "Failed to copy session."); } };
  const deleteSessionAction = async (session, loc) => { safeConfirm("Delete Session", `Permanently delete '${session.name}'?`, async () => { try { if (loc === 'local') { const updated = localSessions.filter(s => s.id !== session.id); setLocalSessions(updated); await AsyncStorage.setItem(`@local_sessions_${userId}`, JSON.stringify(updated)); } else if (loc === 'private') { await remove(ref(database, `user_data/${userId}/private_sessions/${session.id}`)); } else if (loc === 'shared') { await remove(ref(database, `shared_sessions/${session.id}`)); } safeAlert("Deleted", "Session removed."); setManagerSession(null); } catch(e) {} }); };
  
  const handleCreateFolder = async () => { if(!newFolderName.trim()) return; const updated = [...(customFolders||[]), newFolderName.trim()]; setCustomFolders(updated); update(ref(database, `user_data/${userId}/settings`), { customFolders: updated }); setShowNewFolderModal(false); setNewFolderName(''); };
  const handleEditFolders = async (oldName, newName) => { if(!newName.trim() || oldName === newName) { setFolderActionMenu(null); return; } const updated = (customFolders||[]).map(f => f === oldName ? newName.trim() : f); setCustomFolders(updated); update(ref(database, `user_data/${userId}/settings`), { customFolders: updated }); const updatedLocal = localSessions.map(s => s.folder === oldName ? {...s, folder: newName.trim()} : s); setLocalSessions(updatedLocal); await AsyncStorage.setItem(`@local_sessions_${userId}`, JSON.stringify(updatedLocal)); setFolderActionMenu(null); };
  const handleDeleteFolder = async (folderName) => { safeConfirm("Delete Folder", `Are you sure? All sessions inside will become 'Uncategorized'.`, async () => { const updated = (customFolders||[]).filter(f => f !== folderName); setCustomFolders(updated); update(ref(database, `user_data/${userId}/settings`), { customFolders: updated }); const updatedLocal = localSessions.map(s => s.folder === folderName ? {...s, folder: ''} : s); setLocalSessions(updatedLocal); await AsyncStorage.setItem(`@local_sessions_${userId}`, JSON.stringify(updatedLocal)); setFolderActionMenu(null); }); };
  const saveLibraryEdit = async () => { if (!libEditSession || !libEditName) return; try { if (libEditSession.loc === 'local') { const updated = localSessions.map(s => s.id === libEditSession.data.id ? {...s, name: libEditName, folder: libEditFolder} : s); setLocalSessions(updated); await AsyncStorage.setItem(`@local_sessions_${userId}`, JSON.stringify(updated)); } else if (libEditSession.loc === 'private') { await update(ref(database, `user_data/${userId}/private_sessions/${libEditSession.data.id}`), {name: libEditName, folder: libEditFolder}); } else if (libEditSession.loc === 'shared') { await update(ref(database, `shared_sessions/${libEditSession.data.id}`), {name: libEditName, folder: libEditFolder}); } setLibEditSession(null); } catch(e){} };
  
  const startNewSession = () => { animateUI(); setDrills(JSON.parse(JSON.stringify(DEFAULT_DRILLS))); setSessionName(''); setSessionFolder(''); setCurrentSessionId(null); setSessionStorageLocation(null); setActiveScreen('planner'); hideAllMenus(); };
  const handleGoHome = () => { const hasChanges = drills.some(d => d.history.length > 0 || d.notes !== ''); if (hasChanges && !currentSessionId) { setShowUnsavedModal(true); } else { animateUI(); setActiveScreen('home'); hideAllMenus(); } };

  const handleAddEvent = async () => { if (!newEvent.title || !newEvent.date) { safeAlert("Missing Info", "Title and Date are required."); return; } try { let updated; if (newEvent.id) { updated = schedule.map(e => e.id === newEvent.id ? newEvent : e); } else { const event = { ...newEvent, id: Date.now().toString() }; updated = [...schedule, event]; } updated.sort((a,b) => new Date(a.date.split('/').reverse().join('-')) - new Date(b.date.split('/').reverse().join('-'))); setSchedule(updated); await AsyncStorage.setItem(`@schedule_${userId}`, JSON.stringify(updated)); setShowEventModal(false); setNewEvent({ title: '', date: '', time: '', location: '', group: '', sessionId: null, sessionLoc: null }); } catch (e) {} };
  const deleteEvent = async (id) => { safeConfirm("Cancel Session", "Remove session from schedule?", async () => { const updated = schedule.filter(s => s.id !== id); setSchedule(updated); await AsyncStorage.setItem(`@schedule_${userId}`, JSON.stringify(updated)); }); };
  const handleAddTodo = async () => { if (!newTodoInput.trim()) return; const newTodo = { id: Date.now().toString(), text: newTodoInput, completed: false }; const updated = [newTodo, ...todos]; setTodos(updated); setNewTodoInput(''); await AsyncStorage.setItem(`@todos_${userId}`, JSON.stringify(updated)); };
  const toggleTodo = async (id) => { const updated = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t); setTodos(updated); await AsyncStorage.setItem(`@todos_${userId}`, JSON.stringify(updated)); };
  const deleteTodo = async (id) => { const updated = todos.filter(t => t.id !== id); setTodos(updated); await AsyncStorage.setItem(`@todos_${userId}`, JSON.stringify(updated)); };
  const handleAddSchedNote = async () => { if(!newSchedNoteInput.trim()) return; const newNote = { id: Date.now().toString(), text: newSchedNoteInput, date: new Date().toLocaleDateString('en-GB') }; const updated = [newNote, ...schedNotes]; setSchedNotes(updated); setNewSchedNoteInput(''); await AsyncStorage.setItem(`@sched_notes_${userId}`, JSON.stringify(updated)); };
  const deleteSchedNote = async (id) => { const updated = schedNotes.filter(n => n.id !== id); setSchedNotes(updated); await AsyncStorage.setItem(`@sched_notes_${userId}`, JSON.stringify(updated)); };
  const openMaps = (locationText) => { const url = Platform.OS === 'web' ? `https://google.com/maps/search/?api=1&query=${encodeURIComponent(locationText)}` : `https://maps.apple.com/?q=${encodeURIComponent(locationText)}`; Linking.openURL(url); };
  const addDevLog = async (logText) => { const log = { id: Date.now(), text: logText, time: new Date().toLocaleTimeString('en-GB') }; const updated = [log, ...devLogs].slice(0, 50); setDevLogs(updated); await AsyncStorage.setItem('@dev_logs', JSON.stringify(updated)); setNewLogInput(''); };
  const deleteLog = async (id) => { const updated = devLogs.filter(l => l.id !== id); setDevLogs(updated); await AsyncStorage.setItem('@dev_logs', JSON.stringify(updated)); };

  const isAnyDropdownOpen = showTopMoreMenu || showFormationsMenu || showPitchSelector || showDrillSelector || showSaveDropdown || showViewModes;
  const animateUI = () => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); };
  const hideAllMenus = () => { setShowDrawTools(false); setShowItemsMenu(false); setShowColorStrip(false); setShowTopMoreMenu(false); setShowFormationsMenu(false); setShowPitchSelector(false); setShowDrillSelector(false); setShowSaveDropdown(false); setIsFsMenuOpen(false); setShowViewModes(false); };
  const toggleSubMenu = (menu) => { Keyboard.dismiss(); animateUI(); const wasOpen = menu === 'items' ? showItemsMenu : (menu === 'draw' ? showDrawTools : (menu === 'color' ? showColorStrip : false)); hideAllMenus(); if (!wasOpen) { if (menu === 'items') setShowItemsMenu(true); if (menu === 'draw') setShowDrawTools(true); if (menu === 'color') setShowColorStrip(true); } };
  const handleTopMenuToggle = (menu) => { Keyboard.dismiss(); animateUI(); const wasOpen = menu === 'more' ? showTopMoreMenu : (menu === 'pitch' ? showPitchSelector : (menu === 'drill' ? showDrillSelector : (menu === 'view' ? showViewModes : (menu === 'formations' ? showFormationsMenu : false)))); hideAllMenus(); if (!wasOpen) { if (menu === 'more') setShowTopMoreMenu(true); if (menu === 'pitch') setShowPitchSelector(true); if (menu === 'drill') setShowDrillSelector(true); if (menu === 'view') setShowViewModes(true); if (menu === 'formations') setShowFormationsMenu(true); } };
  const toggleMoveMode = () => { Keyboard.dismiss(); animateUI(); if (selectedTool === null) { setIsLocked(!isLocked); } else { setIsLocked(true); setSelectedTool(null); } hideAllMenus(); };
  
  const handleToolSelect = (tool, extra = {}) => { animateUI(); setSelectedItems([]); setSelectedTool(tool); setIsLocked(false); if (extra.coneType) setActiveConeType(extra.coneType); hideAllMenus(); };
  const handleTouchStart = (e) => { Keyboard.dismiss(); if (isLocked) setSelectedItems([]); if (isLocked || !selectedTool || selectedTool === 'copy') return; const { locationX, locationY } = e.nativeEvent; const pX = locationX / pitchDims.width; const pY = locationY / pitchDims.height; if (['line', 'arrow', 'box', 'curve', 'pen', 'snap'].includes(selectedTool)) { setIsDragging(true); hideAllMenus(); let shape; if (selectedTool === 'pen' || selectedTool === 'snap') { shape = { type: 'pen', points: [{x: pX, y: pY}], color: activeColor, strokeWidth: activeStrokeWidth, id: Date.now(), isSnap: selectedTool === 'snap' }; } else if (selectedTool === 'curve') { shape = { type: 'curve', startX: pX, startY: pY, endX: pX, endY: pY, controlX: pX, controlY: pY, color: activeColor, strokeWidth: activeStrokeWidth, id: Date.now() }; } else { shape = { startX: pX, startY: pY, endX: pX, endY: pY, type: selectedTool, color: activeColor, strokeWidth: activeStrokeWidth, id: Date.now() }; } drawingLineRef.current = shape; setCurrentLine(shape); } else if (['player', 'cone', 'ball', 'net_full', 'net_mini', 'mannequin', 'hurdle', 'flag', 'ladder', 'note'].includes(selectedTool)) { animateUI(); hideAllMenus(); const iN = selectedTool === 'note'; const nI = { id: Date.now(), type: selectedTool, x: pX - (15 / pitchDims.width), y: pY - (15 / pitchDims.height), color: activeColor, coneType: activeConeType, rotation: 0, text: iN ? '' : undefined, scale: 1 }; setHistory(prev => [...prev, nI]); setRedoStack([]); if (iN) { setSelectedTool(null); setIsLocked(true); setSelectedItems([nI.id]); setFocusedNoteId(nI.id); } } };
  const handleTouchMove = (e) => { if (drawingLineRef.current) { const { locationX, locationY } = e.nativeEvent; const cX = locationX / pitchDims.width, cY = locationY / pitchDims.height; if (drawingLineRef.current.type === 'pen') { drawingLineRef.current.points.push({x: cX, y: cY}); } else if (drawingLineRef.current.type === 'curve') { const dX = cX - drawingLineRef.current.startX, dY = cY - drawingLineRef.current.startY; drawingLineRef.current.endX = cX; drawingLineRef.current.endY = cY; drawingLineRef.current.controlX = (drawingLineRef.current.startX || 0) + dX/2 - dY * 0.25; drawingLineRef.current.controlY = (drawingLineRef.current.startY || 0) + dY/2 + dX * 0.25; } else { drawingLineRef.current.endX = cX; drawingLineRef.current.endY = cY; } setCurrentLine({...drawingLineRef.current}); } };
  const handleTouchEnd = () => { setIsDragging(false); if (currentLine) { if (currentLine.isSnap && currentLine.points.length > 5) { const pts = currentLine.points; const minX = Math.min(...pts.map(p=>p.x)), maxX = Math.max(...pts.map(p=>p.x)); const minY = Math.min(...pts.map(p=>p.y)), maxY = Math.max(...pts.map(p=>p.y)); const w = maxX - minX, h = maxY - minY; const start = pts[0], end = pts[pts.length - 1]; const gap = Math.hypot(end.x - start.x, end.y - start.y); if (gap < Math.max(w, h) * 0.35) { let snapped = { ...currentLine, type: 'circle_draw', startX: minX+(w/2), startY: minY+(h/2), endX: w/2, endY: h/2 }; delete snapped.isSnap; setHistory(prev => [...prev, snapped]); } else { let sharpPts = [pts[0]]; let lastPt = pts[0]; for (let i=1; i<pts.length-1; i++) { if(Math.hypot(pts[i].x - lastPt.x, pts[i].y - lastPt.y) > 0.08) { sharpPts.push(pts[i]); lastPt = pts[i]; } } sharpPts.push(pts[pts.length-1]); let snapped = { ...currentLine, points: sharpPts, type: 'pen' }; delete snapped.isSnap; setHistory(prev => [...prev, snapped]); } } else { setHistory(prev => [...prev, currentLine]); } drawingLineRef.current = null; setCurrentLine(null); } };
  const undo = () => { animateUI(); if (history.length) { setRedoStack([history[history.length - 1], ...redoStack]); setHistory(history.slice(0, -1)); hideAllMenus(); } };
  const redo = () => { animateUI(); if (redoStack.length) { setHistory([...history, redoStack[0]]); setRedoStack(redoStack.slice(1)); hideAllMenus(); } };
  const applyFormation = (f) => { animateUI(); const nP = []; const add = (nX, nY) => { let x = nX, y = nY; if (pitchLayout === 1) { y = 0.5 + (nY * 0.45); } else if (pitchLayout === 2) { y = 0.65 + (nY * 0.35); } else if (pitchLayout === 3) { x = 0.25 + (nX * 0.5); y = 0.25 + (nY * 0.5); } nP.push({ id: Date.now() + Math.random(), type: 'player', color: activeColor, x, y, rotation: 0 }); }; add(0.5, 0.9); if (f === '4-4-2') { add(0.15, 0.75); add(0.35, 0.8); add(0.65, 0.8); add(0.85, 0.75); add(0.2, 0.5); add(0.4, 0.5); add(0.6, 0.5); add(0.8, 0.5); add(0.4, 0.25); add(0.6, 0.25); } else if (f === '4-3-3') { add(0.15, 0.75); add(0.35, 0.8); add(0.65, 0.8); add(0.85, 0.75); add(0.3, 0.5); add(0.5, 0.55); add(0.7, 0.5); add(0.2, 0.25); add(0.5, 0.2); add(0.8, 0.25); } setHistory(prev => [...prev.filter(i => i.type !== 'player'), ...nP]); hideAllMenus(); };
  
  const toggleLandscapeMode = async () => { animateUI(); hideAllMenus(); if (Platform.OS === 'web') { try { if (screen.orientation && screen.orientation.lock) { await screen.orientation.lock('landscape'); } else { safeAlert("Notice", "Rotate your device sideways manually."); } } catch(e) { safeAlert("Notice", "Rotate your device sideways manually."); } } };
  const togglePortraitMode = async () => { animateUI(); hideAllMenus(); if (Platform.OS === 'web') { try { if (screen.orientation && screen.orientation.lock) { await screen.orientation.lock('portrait'); } else { safeAlert("Notice", "Rotate your device back manually."); } } catch(e) { safeAlert("Notice", "Rotate your device back manually."); } } };

  const handleItemDragStart = () => { Keyboard.dismiss(); animateUI(); setIsDragging(true); hideAllMenus(); };
  const handleItemDragEnd = (item, isTap, gs) => { setIsDragging(false); const dY = item.y * pitchDims.height; const dX = item.x * pitchDims.width; const fD = gs && gs.vy > 1.2; let sD = false; if (!isDesktop && !fullScreenUI) { const iTY = dY > pitchDims.height - 80; const iTX = Math.abs(dX - (pitchDims.width / 2)) < 60; sD = (iTY && iTX) || fD; } else { const iTY = dY < 60; const iTX = dX < 60; sD = iTY || iTX || fD || (gs && gs.vx < -1.2); } if (!isTap && sD) setHistory(prev => prev.filter(i => i.id !== item.id)); else setHistory(prev => prev.map(i => (i.id === item.id) ? item : i)); };
  const handleItemClone = (orig, px, py, rot) => { const id = Date.now(); const oX = 0.05, oY = 0.05; if (['line', 'arrow', 'box', 'curve'].includes(orig.type)) { let cloned = { ...orig, id, startX: (orig.startX || 0) + oX, startY: (orig.startY || 0) + oY, endX: (orig.endX || 0) + oX, endY: (orig.endY || 0) + oY }; if (orig.type === 'curve') { cloned.controlX = (orig.controlX || 0) + oX; cloned.controlY = (orig.controlY || 0) + oY; } setHistory(prev => [...prev, cloned]); } else if (orig.type === 'pen') { setHistory(prev => [...prev, { ...orig, id, points: (orig.points || []).map(p => ({ x: p.x + oX, y: p.y + oY })) }]); } else { setHistory(prev => [...prev, { ...orig, id, rotation: rot, x: (orig.x || 0) + oX, y: (orig.y || 0) + oY, scale: orig.scale || 1 }]); } setSelectedTool(null); setIsLocked(true); };
  const handleColorSelect = (c) => { animateUI(); setActiveColor(c); if (selectedItems.length > 0) { setHistory(prev => prev.map(i => selectedItems.includes(i.id) ? { ...i, color: c } : i)); setSelectedItems([]); } };
  
  const exportPDF = async () => {
      hideAllMenus();
      if (Platform.OS === 'web') {
          let htmlContent = `<html><head><style>@page { margin: 15mm; } body { font-family: -apple-system, sans-serif; color: #1e293b; background: white; margin: 0; padding: 0; } .session-header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;} .session-header h1 { font-size: 28px; margin: 0 0 5px 0; color: #166534;} .drill-container { margin-bottom: 30px; page-break-inside: avoid; border: 1px solid #e2e8f0; border-radius: 12px; padding: 15px;} .drill-title { color: #2563eb; font-size: 22px; margin: 0 0 10px 0; font-weight: bold; } .notes-box { margin-bottom: 15px; padding: 10px; background: #f1f5f9; border-radius: 8px;} .notes-box h3 { margin: 0 0 5px 0; font-size: 14px; color: #475569;} .notes-box p { margin: 0; font-size: 13px; line-height: 1.4; color: #1e293b;} .grid { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; } .box { flex: 1; min-width: 45%; border: 2px solid; padding: 10px; border-radius: 8px; } .box h4 { margin: 0 0 5px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;} .box p { margin: 0; font-size: 12px; line-height: 1.3;} .tech { border-color: #ef4444; } .tech h4 { color: #b91c1c; } .psych { border-color: #22c55e; } .psych h4 { color: #15803d; } .phys { border-color: #f59e0b; } .phys h4 { color: #a16207; } .social { border-color: #3b82f6; } .social h4 { color: #1d4ed8; } .tag { background: #e2e8f0; padding: 4px 10px; border-radius: 15px; font-size: 10px; font-weight: bold; color: #475569; margin-right: 5px; text-transform: uppercase;}</style></head><body><div class="session-header"><h1>${sessionName || 'MSP Session Plan'}</h1><p style="color: #64748b; font-size: 14px; margin: 0;">Created: ${currentDate}</p></div>`;
          for (let i = 0; i < drills.length; i++) {
              const d = drills[i]; const hC = d.history.length > 0 || (d.notes && d.notes.trim() !== '') || (d.tech || d.psych || d.phys || d.social);
              if (!hC) continue;
              let svgStr = ''; if (d.history.length > 0) svgStr = generateRawSVGForPrint(d.history, d.layout);
              htmlContent += `<div class="drill-container"><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;"><div class="drill-title">${d.name}</div>${d.tags ? `<div style="display:flex;">${d.tags.split(',').map(t => `<span class="tag">${t.trim()}</span>`).join('')}</div>` : ''}</div>${svgStr ? `<div style="margin-bottom: 15px; border-radius: 12px; overflow: hidden;">${svgStr}</div>` : ''}${d.notes && d.notes.trim() !== '' ? `<div class="notes-box"><h3>Instructions</h3><p>${d.notes.replace(/\n/g, '<br/>')}</p></div>` : ''}${(d.tech || d.psych || d.phys || d.social) ? `<div class="grid">${d.tech && d.tech.trim() !== '' ? `<div class="box tech"><h4>Technical</h4><p>${d.tech.replace(/\n/g, '<br/>')}</p></div>` : ''}${d.psych && d.psych.trim() !== '' ? `<div class="box psych"><h4>Psychological</h4><p>${d.psych.replace(/\n/g, '<br/>')}</p></div>` : ''}${d.phys && d.phys.trim() !== '' ? `<div class="box phys"><h4>Physical</h4><p>${d.phys.replace(/\n/g, '<br/>')}</p></div>` : ''}${d.social && d.social.trim() !== '' ? `<div class="box social"><h4>Social</h4><p>${d.social.replace(/\n/g, '<br/>')}</p></div>` : ''}</div>` : ''}</div>`;
          }
          htmlContent += `</body></html>`;
          const printWindow = window.open('', '_blank');
          if (printWindow) { printWindow.document.write(htmlContent); printWindow.document.close(); printWindow.focus(); setTimeout(() => { printWindow.print(); printWindow.close(); }, 500); }
      } else { safeAlert("Download PDF", "Please use the Web Desktop version to download PDF Plans."); }
  };
  const sharePDFAction = () => { safeConfirm("Generate PDF", "Are you ready to Print/Download this session?", exportPDF); };

  const handleAddTag = () => { if (!newTagInput.trim()) return; const trimmed = newTagInput.trim(); const existing = currentTags ? currentTags.split(',').map(t => t.trim()) : []; if (!existing.includes(trimmed)) { existing.push(trimmed); setTagsNotes(existing.join(', ')); } setNewTagInput(''); };
  const removeTag = (tag) => { const updated = currentTags.split(',').map(t => t.trim()).filter(t => t !== tag); setTagsNotes(updated.join(', ')); };

  const renderSubToolBtn = (id, Icon, label, type, isItem) => {
     const isActive = (type ? activeConeType === type && selectedTool === id : selectedTool === id);
     const bg = isActive ? theme.primary : theme.menuBg; 
     const iconColor = isActive ? 'white' : (isItem ? displayColor : theme.text);
     return (
         <TouchableOpacity key={id + (type||'')} onPress={() => handleToolSelect(id, { coneType: type })} style={[isDesktop ? {flexDirection: 'row', width: '48%'} : {width: 55, height: 55, justifyContent: 'center'}, { alignItems: 'center', backgroundColor: bg, padding: 8, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: isDarkMode ? '#334155' : '#bfdbfe' }]}>
             {id === 'ball' ? <Text style={{fontSize: 20, marginRight: isDesktop ? 8 : 0, marginBottom: isDesktop ? 0 : 4}}>⚽</Text> : (Icon && <Icon size={22} color={iconColor} style={{marginRight: isDesktop ? 8 : 0, marginBottom: isDesktop ? 0 : 4}} />)}
             {isDesktop && <Text style={{ color: theme.text, fontWeight: 'bold', fontSize: 12 }}>{label}</Text>}
         </TouchableOpacity>
     );
  };

  const renderPitchContent = (rH, rL, iI = true) => (
    <>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
          <Rect x="0" y="0" width="100%" height="100%" fill="#166534" />
          <Rect x="4%" y="4%" width="92%" height="92%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
          {rL === 0 ? ( <><SvgLine x1="4%" y1="50%" x2="96%" y2="50%" stroke="rgba(255,255,255,0.4)" strokeWidth="2" /><Circle cx="50%" cy="50%" r="15%" stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" /><Rect x="20%" y="4%" width="60%" height="18%" stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" /><Rect x="20%" y="78%" width="60%" height="18%" stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" /></> ) : null}
          {rL === 1 ? ( <><Rect x="20%" y="65%" width="60%" height="31%" stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" /><Path d={`M ${pitchDims.width * 0.35} ${pitchDims.height * 0.65} A ${pitchDims.width * 0.15} ${pitchDims.width * 0.15} 0 0 1 ${pitchDims.width * 0.65} ${pitchDims.height * 0.65}`} stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" /></> ) : null}
          {rL === 2 ? ( <><Rect x="15%" y="55%" width="70%" height="41%" stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" /><Rect x="35%" y="81%" width="30%" height="15%" stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" /><Circle cx="50%" cy="67%" r="3" fill="rgba(255,255,255,0.4)" /><Path d={`M ${pitchDims.width * 0.40} ${pitchDims.height * 0.55} A ${pitchDims.width * 0.10} ${pitchDims.width * 0.10} 0 0 1 ${pitchDims.width * 0.60} ${pitchDims.height * 0.55}`} stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" /></> ) : null}
          {rL === 3 ? ( <><SvgLine x1="4%" y1="50%" x2="96%" y2="50%" stroke="rgba(255,255,255,0.4)" strokeWidth="2" /><Circle cx="50%" cy="50%" r="25%" stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none" /></> ) : null}
        </Svg>
      </View>
      {rH.map(item => <DraggableItem key={item.id} item={item} isLocked={iI ? isLocked : true} activeTool={selectedTool} isSelected={selectedItems.includes(item.id)} onSelect={() => setSelectedItems(prev => prev.includes(item.id) ? prev.filter(i => i !== item.id) : [...prev, item.id])} onDragStart={handleItemDragStart} onDragEnd={handleItemDragEnd} onClone={handleItemClone} pitchDims={pitchDims} onUpdateItemText={(id, txt) => setHistory(prev => prev.map(i => i.id === id ? { ...i, text: txt } : i))} focusedNoteId={focusedNoteId} onFocusNote={() => setFocusedNoteId(item.id)} />)}
      {iI && currentLine ? <DraggableItem item={currentLine} isLocked={false} pitchDims={pitchDims} /> : null}
    </>
  );

  const pitchSelectorLayout = (
      <View style={{flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, paddingHorizontal: 10}}>
        <TouchableOpacity onPress={() => { animateUI(); setPitchLayout(0); setShowPitchSelector(false); }} style={[styles.pitchThumbWrapper, pitchLayout===0 && styles.pitchThumbActive]}><View style={styles.pitchThumbBox}><View style={styles.thumbLineH} /><View style={styles.thumbCircle} /></View><Text style={styles.pitchThumbTxt}>Full</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => { animateUI(); setPitchLayout(1); setShowPitchSelector(false); }} style={[styles.pitchThumbWrapper, pitchLayout===1 && styles.pitchThumbActive]}><View style={styles.pitchThumbBox}><View style={[styles.thumbBox, {bottom:0, height:'30%'}]} /></View><Text style={styles.pitchThumbTxt}>Half</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => { animateUI(); setPitchLayout(2); setShowPitchSelector(false); }} style={[styles.pitchThumbWrapper, pitchLayout===2 && styles.pitchThumbActive]}><View style={styles.pitchThumbBox}><View style={[styles.thumbBox, {left:0, width:'30%', top:'20%', bottom:'20%'}]} /></View><Text style={styles.pitchThumbTxt}>Pen Spot</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => { animateUI(); setPitchLayout(3); setShowPitchSelector(false); }} style={[styles.pitchThumbWrapper, pitchLayout===3 && styles.pitchThumbActive]}><View style={styles.pitchThumbBox}><View style={styles.thumbLineH} /><View style={[styles.thumbCircle, {width:24, height:24, borderRadius:12, marginLeft:-12, marginTop:-12}]} /></View><Text style={styles.pitchThumbTxt}>Center</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => { animateUI(); setPitchLayout(4); setShowPitchSelector(false); }} style={[styles.pitchThumbWrapper, pitchLayout===4 && styles.pitchThumbActive]}><View style={styles.pitchThumbBox}></View><Text style={styles.pitchThumbTxt}>Blank</Text></TouchableOpacity>
      </View>
  );

  if (isCheckingAuth) return <SafeAreaView style={[styles.authWrapper, {backgroundColor: theme.bg, justifyContent:'center'}]}><ActivityIndicator color={theme.primary}/></SafeAreaView>;
  if (!isAuthenticated) return ( <SafeAreaView style={[styles.authWrapper, {backgroundColor: theme.bg}]}><StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"}/><BigLogo size={80} isDarkMode={isDarkMode} /><Text style={[styles.authBrandTitle, {color: theme.text}]}>BETA GATE</Text><View style={[styles.authBox, {backgroundColor: theme.surface, borderColor: theme.border}]}><Text style={[styles.authBoxTitle, {color: theme.text}]}>Authorized Coaches Only</Text>{loginError ? <Text style={styles.authError}>{loginError}</Text> : null}<TextInput style={[styles.authInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text}]} placeholder="Email Address" placeholderTextColor={theme.textMuted} keyboardType="email-address" autoCapitalize="none" value={loginEmail} onChangeText={setLoginEmail} /><TextInput style={[styles.authInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 25}]} placeholder="Password" placeholderTextColor={theme.textMuted} secureTextEntry value={loginPassword} onChangeText={setLoginPassword} /><TouchableOpacity onPress={handleLogin} style={styles.authBtn}><Text style={styles.authBtnTxt}>Log In</Text></TouchableOpacity></View></SafeAreaView> );
  
  if (activeScreen === 'home') {
      const upcoming = schedule.filter(e => {
        if(!e.date) return false; const parts = e.date.split('/'); if(parts.length !== 3) return false;
        const ed = new Date(parts[2], parts[1]-1, parts[0]); return ed >= new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
      }).sort((a,b) => {
        const pA = a.date.split('/'); const dA = new Date(pA[2], pA[1]-1, pA[0]);
        const pB = b.date.split('/'); const dB = new Date(pB[2], pB[1]-1, pB[0]);
        return dA - dB;
      }).slice(0, 3);

      return ( 
          <SafeAreaView style={[styles.authWrapper, {backgroundColor: theme.bg, position: 'relative'}]}>
             <StatusBar hidden={true} translucent={true} />
             <View style={{position: 'absolute', top: 40, right: 20}}><TouchableOpacity onPress={toggleTheme} style={{padding: 10, backgroundColor: theme.surface, borderRadius: 20, borderWidth: 1, borderColor: theme.border}}>{isDarkMode ? <Sun color="#facc15" size={24}/> : <Moon color="#1e3a8a" size={24}/>}</TouchableOpacity></View>
             
             <BigLogo size={80} isDarkMode={isDarkMode} />
             <Text style={[styles.authBrandTitle, {color: theme.text, fontSize: 20}]}>MY SESSION PLANNER</Text>
             <Text style={{fontSize: 12, color: theme.textMuted, marginBottom: 25}}>Professional Session Planner</Text>
             
             <View style={{width: '85%', maxWidth: 350, gap: 12}}>
                <TouchableOpacity onPress={startNewSession} style={[styles.homeBtn, {backgroundColor: theme.surface, borderColor: theme.border}]}><FilePlus color={theme.primary} size={22} /><Text style={[styles.homeBtnTxt, {color: theme.text}]}>New Session</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => setShowAIModal(true)} style={[styles.homeBtn, {backgroundColor: theme.surface, borderColor: theme.border}]}><Bot color="#a855f7" size={22} /><Text style={[styles.homeBtnTxt, {color: theme.text}]}>AI Assistant</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => {animateUI(); setActiveScreen('library');}} style={[styles.homeBtn, {backgroundColor: theme.surface, borderColor: theme.border}]}><Folder color={theme.primary} size={22} /><Text style={[styles.homeBtnTxt, {color: theme.text}]}>Folders & Storage</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => {animateUI(); setActiveScreen('schedule');}} style={[styles.homeBtn, {backgroundColor: theme.surface, borderColor: theme.border}]}><CalendarIcon color={theme.primary} size={22} /><Text style={[styles.homeBtnTxt, {color: theme.text}]}>My Schedule</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => {animateUI(); setActiveScreen('about');}} style={[styles.homeBtn, {backgroundColor: theme.surface, borderColor: theme.border}]}><Info color={theme.primary} size={22} /><Text style={[styles.homeBtnTxt, {color: theme.text}]}>About & Logs</Text></TouchableOpacity>
                
                {upcoming.length > 0 && (
                    <View style={{marginTop: 10, padding: 15, backgroundColor: theme.surface, borderRadius: 24, borderWidth: 1, borderColor: theme.border}}>
                        <Text style={{color: theme.textMuted, fontSize: 12, fontWeight: 'bold', marginBottom: 10, textTransform: 'uppercase'}}>Upcoming Appointments</Text>
                        {upcoming.map((e, i) => (
                            <View key={i} style={{flexDirection: 'row', alignItems: 'center', marginBottom: i===upcoming.length-1?0:8}}>
                                <View style={{width: 8, height: 8, borderRadius: 4, backgroundColor: theme.primary, marginRight: 8}} />
                                <Text style={{color: theme.text, fontSize: 13, flex: 1}} numberOfLines={1}>{e.title}</Text>
                                <Text style={{color: theme.textMuted, fontSize: 11}}>{e.date}</Text>
                            </View>
                        ))}
                    </View>
                )}

                <TouchableOpacity onPress={handleLogout} style={[styles.homeBtn, {marginTop: 10, backgroundColor: isDarkMode ? '#450a0a' : '#fef2f2', borderColor: isDarkMode ? '#7f1d1d' : '#fecaca'}]}><Power color="#ef4444" size={22} /><Text style={[styles.homeBtnTxt, {color: '#ef4444'}]}>Log Out</Text></TouchableOpacity>
             </View>

             <Modal visible={showAIModal} transparent animationType="fade" onRequestClose={() => setShowAIModal(false)}>
                 <View style={styles.floatingInputOverlay}>
                     <View style={[styles.floatingInputBox, {backgroundColor: theme.surface, borderColor: theme.border}]}>
                         <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 15}}><Bot color="#a855f7" size={28}/><Text style={{fontSize: 20, fontWeight: 'bold', color: theme.text, marginLeft: 10}}>AI Assistant</Text></View>
                         <Text style={{color: theme.textMuted, marginBottom: 15}}>Describe the session you want to build. (e.g., "U10 passing and moving" or "Defending drills").</Text>
                         <TextInput style={[styles.floatingInputMultiline, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, minHeight: 100}]} multiline placeholderTextColor={theme.textMuted} placeholder="I need a session for..." value={aiPrompt} onChangeText={setAiPrompt} autoFocus />
                         {isGenerating ? (
                             <View style={{alignItems: 'center', marginTop: 20}}><ActivityIndicator color="#a855f7" size="large"/><Text style={{color: theme.textMuted, marginTop: 10}}>Building your session...</Text></View>
                         ) : (
                             <View style={{flexDirection: 'row', gap: 10, marginTop: 20}}>
                                 <TouchableOpacity style={[styles.saveBtn, {backgroundColor: theme.border, flex: 1}]} onPress={() => setShowAIModal(false)}><Text style={[styles.saveBtnTxt, {color: theme.text}]}>Cancel</Text></TouchableOpacity>
                                 <TouchableOpacity style={[styles.saveBtn, {backgroundColor: '#a855f7', flex: 1}]} onPress={handleGenerateAI}><Text style={styles.saveBtnTxt}>Generate</Text></TouchableOpacity>
                             </View>
                         )}
                     </View>
                 </View>
             </Modal>
          </SafeAreaView> 
      );
  }

  if (activeScreen === 'about') {
      const emailLogs = () => { const logsText = devLogs.map(l => `[${l.time}] ${l.text}`).join('\n\n'); Linking.openURL(`mailto:lukematthew15@outlook.com?subject=Beta Test Feedback v2.0.0&body=${encodeURIComponent(logsText)}`); };
      const deleteLog = async (id) => { const updated = devLogs.filter(l => l.id !== id); setDevLogs(updated); await AsyncStorage.setItem('@dev_logs', JSON.stringify(updated)); };
      return (
         <SafeAreaView style={{flex: 1, backgroundColor: theme.bg}}><View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 15, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 20, backgroundColor: theme.bg}}><View><Text style={{fontSize: 24, fontWeight: 'bold', color: theme.text}}>About</Text></View><View style={{flexDirection: 'row', alignItems: 'center', gap: 15}}><TouchableOpacity onPress={toggleTheme}>{isDarkMode ? <Sun color="#facc15" size={24}/> : <Moon color="#1e3a8a" size={24}/>}</TouchableOpacity><TouchableOpacity onPress={() => setActiveScreen('home')} style={{backgroundColor: theme.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12}}><Text style={{color: 'white', fontWeight: 'bold'}}>Home</Text></TouchableOpacity></View></View><ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always"><View style={{paddingHorizontal: 20, paddingBottom: 20}}><View style={{alignItems: 'center', marginVertical: 20}}><AppLogo size={40} /><Text style={{fontSize: 20, fontWeight: 'bold', color: theme.text, marginTop: 10}}>My Session Planner</Text><Text style={{color: theme.textMuted}}>Version 3.0.0 (Master Beta)</Text><Text style={{color: theme.textMuted, fontSize: 11, textAlign: 'center', marginTop: 10, paddingHorizontal: 20}}>Developed and Powered by <Text style={{fontWeight: 'bold', color: theme.primary}}>L&K Coaching</Text></Text></View><Text style={{fontSize: 14, fontWeight: 'bold', color: theme.text, marginBottom: 10}}>WHAT'S NEW</Text><View style={{backgroundColor: theme.surface, padding: 20, borderRadius: 24, marginBottom: 30, borderWidth: 1, borderColor: theme.border}}><Text style={{color: theme.textMuted, marginBottom: 8}}>• <Text style={{fontWeight: 'bold'}}>AI Assistant:</Text> A built-in local AI that instantly generates professional sessions based on your text prompt.</Text><Text style={{color: theme.textMuted, marginBottom: 8}}>• <Text style={{fontWeight: 'bold'}}>Cloud Shared Library:</Text> Sessions are now saved directly to Firebase! Kieran and Luke can see each other's sessions instantly.</Text><Text style={{color: theme.textMuted, marginBottom: 8}}>• <Text style={{fontWeight: 'bold'}}>Offline Local Saving:</Text> Local means Hard Drive. It does not sync to PC. Private Cloud means cross-device.</Text><Text style={{color: theme.textMuted, marginBottom: 8}}>• <Text style={{fontWeight: 'bold'}}>Folder System:</Text> Full Apple-style folder cards on mobile and sidebars on PC.</Text><Text style={{color: theme.textMuted}}>• <Text style={{fontWeight: 'bold'}}>Smart PDF Exports:</Text> Perfect vector PDFs with 0 UI menus blocking it.</Text></View><Text style={{fontSize: 14, fontWeight: 'bold', color: theme.text, marginBottom: 10}}>DEVELOPER BUG LOGGER</Text><View style={{flexDirection: 'row', gap: 10, marginBottom: 15}}><TextInput style={{flex: 1, backgroundColor: theme.surface, borderRadius: 16, padding: 15, maxHeight: 120, minHeight: 60, fontSize: 14, textAlignVertical: 'top', borderWidth: 1, borderColor: theme.border, color: theme.text}} multiline scrollEnabled={true} disableFullscreenUI={true} placeholder="Enter a bug or feature request..." placeholderTextColor={theme.textMuted} value={newLogInput} onChangeText={setNewLogInput} /><TouchableOpacity onPress={() => addDevLog(newLogInput)} style={{backgroundColor: theme.primary, paddingHorizontal: 20, borderRadius: 16, justifyContent: 'center', elevation: 2}}><Text style={{color:'white', fontWeight:'bold'}}>Add</Text></TouchableOpacity></View>{devLogs.length === 0 ? ( <Text style={{textAlign: 'center', color: theme.textMuted, marginVertical: 20}}>No logs yet.</Text> ) : ( devLogs.map(log => ( <View key={log.id} style={{backgroundColor: theme.surface, padding: 15, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: theme.border, elevation: 1}}><View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5}}><Text style={{fontSize: 10, color: theme.textMuted, fontWeight: 'bold'}}>{log.time}</Text><View style={{flexDirection: 'row', gap: 15}}><TouchableOpacity onPress={() => {setNewLogInput(log.text); deleteLog(log.id);}}><Text style={{fontSize: 12, color: theme.primary, fontWeight: 'bold'}}>Edit</Text></TouchableOpacity><TouchableOpacity onPress={() => deleteLog(log.id)}><Text style={{fontSize: 12, color: theme.danger, fontWeight: 'bold'}}>Delete</Text></TouchableOpacity></View></View><Text style={{color: theme.text, fontSize: 14}}>{log.text}</Text></View> )) )}<TouchableOpacity onPress={emailLogs} style={{backgroundColor: theme.success, padding: 16, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 3, marginTop: 10}}><Text style={{color: 'white', fontWeight: 'bold', marginLeft: 10, fontSize: 16}}>Email Logs to Developer</Text></TouchableOpacity></View></ScrollView></SafeAreaView>
      );
  }

  if (activeScreen === 'library') {
      const activeData = libraryTab === 'shared' ? cloudSessions : (libraryTab === 'private' ? privateSessions : localSessions);
      const dynamicFolders = activeData.map(s => s.folder && s.folder.trim() !== '' ? s.folder.trim() : 'Uncategorized');
      const allFolders = ['All', ...Array.from(new Set([...(customFolders||[]), ...dynamicFolders])).sort()];
      const allTags = Array.from(new Set(activeData.flatMap(s => s.drills?.flatMap(d => d.tags ? d.tags.split(',').map(t=>t.trim()) : []) || []).filter(Boolean))).sort();

      let filteredSessions = activeData;
      if (selectedLibraryFolder !== 'All' && selectedLibraryFolder !== null) filteredSessions = filteredSessions.filter(s => (s.folder || 'Uncategorized') === selectedLibraryFolder || (s.folder==='' && selectedLibraryFolder==='Uncategorized'));
      if (selectedLibraryTag) filteredSessions = filteredSessions.filter(s => s.drills?.some(d => d.tags && d.tags.includes(selectedLibraryTag)));
      if (librarySearch) filteredSessions = filteredSessions.filter(s => s.name.toLowerCase().includes(librarySearch.toLowerCase()));

      return (
         <SafeAreaView style={{flex: 1, backgroundColor: theme.bg}}>
            <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"}/>
            <View style={[styles.libraryHeader, {backgroundColor: theme.surface, borderColor: theme.border, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 20}]}>
               <Text style={{fontSize: 24, fontWeight: 'bold', color: theme.text}}>Storage</Text>
               <View style={{flexDirection: 'row', gap: 15, alignItems: 'center'}}>
                  <TouchableOpacity onPress={toggleTheme}>{isDarkMode ? <Sun color="#facc15" size={20}/> : <Moon color="#1e3a8a" size={20}/>}</TouchableOpacity>
                  <TouchableOpacity onPress={() => setShowNewFolderModal(true)} style={{backgroundColor: theme.bg, padding: 8, borderRadius: 12, borderWidth: 1, borderColor: theme.border}}><FolderPlus color={theme.primary} size={16}/></TouchableOpacity>
                  <TouchableOpacity onPress={() => setActiveScreen('home')} style={{backgroundColor: theme.primary, padding: 8, borderRadius: 12}}><Home color="white" size={16}/></TouchableOpacity>
               </View>
            </View>

            {isDesktop ? (
                <View style={{flexDirection: 'row', flex: 1}}>
                    <View style={{width: 250, backgroundColor: theme.surface, borderRightWidth: 1, borderColor: theme.border, padding: 20}}>
                        <Text style={{fontSize: 12, fontWeight: 'bold', color: theme.textMuted, textTransform: 'uppercase', marginBottom: 10}}>Locations</Text>
                        {['shared','private','local'].map(t => <TouchableOpacity key={t} onPress={() => setLibraryTab(t)} style={[styles.libSidebarBtn, libraryTab === t && {backgroundColor: theme.primary}]}><Text style={{fontSize: 14, fontWeight: libraryTab===t?'bold':'normal', color: libraryTab===t?'white':theme.textMuted}}>{t === 'local' ? 'Offline' : t.charAt(0).toUpperCase() + t.slice(1)}</Text></TouchableOpacity>)}
                        
                        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 10}}>
                           <Text style={{fontSize: 12, fontWeight: 'bold', color: theme.textMuted, textTransform: 'uppercase'}}>Folders</Text>
                           <TouchableOpacity onPress={() => setShowManageFoldersModal(true)}><Edit3 size={14} color={theme.primary}/></TouchableOpacity>
                        </View>
                        {allFolders.map(f => (
                            <View key={f} style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5}}>
                                <TouchableOpacity onPress={() => setSelectedLibraryFolder(f)} style={[styles.libSidebarBtn, {flex: 1, marginBottom: 0}, selectedLibraryFolder === f && {backgroundColor: theme.primary}]}>
                                    <FolderOpen size={16} color={selectedLibraryFolder===f?'white':theme.textMuted} style={{marginRight: 8}}/><Text style={{fontSize: 14, fontWeight: selectedLibraryFolder===f?'bold':'normal', color: selectedLibraryFolder===f?'white':theme.textMuted}}>{f}</Text>
                                </TouchableOpacity>
                                {f !== 'All' && f !== 'Uncategorized' && (
                                    <TouchableOpacity onPress={(e) => {e.stopPropagation(); setFolderActionMenu(f); setFolderEditName(f);}} style={{padding: 8}}>
                                        <MoreHorizontal size={16} color={theme.textMuted} />
                                    </TouchableOpacity>
                                )}
                            </View>
                        ))}
                        
                        {allTags.length > 0 && <><Text style={{fontSize: 12, fontWeight: 'bold', color: theme.textMuted, textTransform: 'uppercase', marginTop: 20, marginBottom: 10}}>Tags</Text>
                        <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 6}}>
                            {allTags.map(t => <TouchableOpacity key={t} onPress={() => setSelectedLibraryTag(selectedLibraryTag === t ? null : t)} style={[{backgroundColor: theme.border, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12}, selectedLibraryTag === t && {backgroundColor: theme.primary}]}><Text style={{fontSize: 11, color: selectedLibraryTag===t?'white':theme.text}}>{t}</Text></TouchableOpacity>)}
                        </View></>}
                    </View>
                    <ScrollView contentContainerStyle={{padding: 20}}>
                        <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 16, paddingHorizontal: 15, borderWidth: 1, borderColor: theme.border, marginBottom: 20}}><Search color={theme.textMuted} size={20} /><TextInput style={{flex: 1, padding: 15, fontSize: 16, color: theme.text}} placeholderTextColor={theme.textMuted} placeholder="Search sessions..." value={librarySearch} onChangeText={setLibrarySearch} /></View>
                        <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 20}}>
                            {filteredSessions.length === 0 ? <Text style={{color: theme.textMuted, marginTop: 40, width: '100%', textAlign: 'center'}}>No sessions found.</Text> : filteredSessions.map(s => (
                                <TouchableOpacity key={s.id} onPress={() => {setLibEditSession({data: s, loc: libraryTab}); setLibEditName(s.name); setLibEditFolder(s.folder||'');}} style={[styles.libraryFolderGridCard, {backgroundColor: theme.surface, borderColor: theme.border, width: 160, aspectRatio: undefined, height: 180}]}>
                                    <FileText color={theme.primary} size={40} style={{marginBottom: 15}}/>
                                    <Text style={[styles.libraryFolderGridTitle, {fontSize: 14, color: theme.text}]} numberOfLines={2}>{s.name}</Text>
                                    <Text style={[styles.libraryFolderGridDate, {fontSize: 11, color: theme.textMuted}]}>{s.date}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>
                </View>
            ) : (
                <View style={{flex: 1}}>
                    <View style={{flexDirection: 'row', marginHorizontal: 20, marginVertical: 15, backgroundColor: theme.surface, borderRadius: 20, padding: 4, borderWidth: 1, borderColor: theme.border}}>
                        {['shared','private','local'].map(t => <TouchableOpacity key={t} onPress={() => {animateUI(); setLibraryTab(t); setSelectedLibraryFolder(null);}} style={[{flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 18}, libraryTab === t && {backgroundColor: theme.primary}]}><Text style={{fontSize: 12, fontWeight: 'bold', color: libraryTab===t ? 'white' : theme.textMuted}}>{t === 'local' ? 'OFFLINE' : t.toUpperCase()}</Text></TouchableOpacity>)}
                    </View>
                    
                    {!selectedLibraryFolder ? (
                        <ScrollView contentContainerStyle={{padding: 20}}>
                           <Text style={{fontSize: 28, fontWeight: 'bold', color: theme.text, marginBottom: 20}}>Folders</Text>
                           {allFolders.map((f, i) => (
                               <TouchableOpacity key={f} onPress={() => {animateUI(); setSelectedLibraryFolder(f);}} style={{backgroundColor: folderColors[i % folderColors.length], borderRadius: 24, padding: 20, height: 120, justifyContent: 'space-between', marginBottom: 15, elevation: 4}}>
                                   <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                                       <Folder size={32} color="white" fill="rgba(255,255,255,0.3)" />
                                       {f !== 'All' && f !== 'Uncategorized' && (
                                           <TouchableOpacity onPress={(e) => {e.stopPropagation(); setFolderActionMenu(f); setFolderEditName(f);}} style={{padding: 5}}><MoreHorizontal size={24} color="white" /></TouchableOpacity>
                                       )}
                                   </View>
                                   <View>
                                       <Text style={{color: 'white', fontSize: 20, fontWeight: 'bold'}}>{f}</Text>
                                       <Text style={{color: 'rgba(255,255,255,0.8)', fontSize: 12}}>{filteredSessions.filter(s => (s.folder||'Uncategorized')===f || (f==='All')).length} Sessions</Text>
                                   </View>
                               </TouchableOpacity>
                           ))}
                        </ScrollView>
                    ) : (
                        <View style={{flex: 1}}>
                           <View style={{paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', alignItems: 'center'}}>
                               <TouchableOpacity onPress={() => {animateUI(); setSelectedLibraryFolder(null);}} style={{flexDirection: 'row', alignItems: 'center'}}>
                                   <ChevronLeft size={28} color={theme.primary} />
                                   <Text style={{color: theme.primary, fontSize: 16, fontWeight: 'bold', marginLeft: 4}}>Folders</Text>
                               </TouchableOpacity>
                           </View>
                           <Text style={{fontSize: 28, fontWeight: 'bold', color: theme.text, paddingHorizontal: 20, marginBottom: 15}}>{selectedLibraryFolder}</Text>
                           <View style={{paddingHorizontal: 20, paddingBottom: 10}}><View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 16, paddingHorizontal: 15, borderWidth: 1, borderColor: theme.border}}><Search color={theme.textMuted} size={20} /><TextInput style={{flex: 1, padding: 10, fontSize: 14, color: theme.text}} placeholderTextColor={theme.textMuted} placeholder="Search..." value={librarySearch} onChangeText={setLibrarySearch} /></View></View>
                           <ScrollView contentContainerStyle={{flexDirection: 'row', flexWrap: 'wrap', gap: 15, padding: 20}}>
                               {filteredSessions.length === 0 ? <Text style={{textAlign: 'center', color: theme.textMuted, width: '100%', marginTop: 20}}>Empty Folder</Text> : filteredSessions.map(s => (
                                   <TouchableOpacity key={s.id} onPress={() => {setLibEditSession({data: s, loc: libraryTab}); setLibEditName(s.name); setLibEditFolder(s.folder||'');}} style={[styles.libraryFolderGridCard, {backgroundColor: theme.surface, borderColor: theme.border, width: '47%'}]}>
                                       <FileText color={theme.primary} size={32} style={{marginBottom: 10}}/>
                                       <Text style={[styles.libraryFolderGridTitle, {color: theme.text}]} numberOfLines={2}>{s.name}</Text>
                                       <Text style={[styles.libraryFolderGridDate, {color: theme.textMuted}]}>{s.date}</Text>
                                   </TouchableOpacity>
                               ))}
                           </ScrollView>
                        </View>
                    )}
                </View>
            )}

            {/* Custom Folders Modal */}
            {showManageFoldersModal && (
                <Modal visible={true} transparent animationType="fade" onRequestClose={() => setShowManageFoldersModal(false)}>
                   <TouchableOpacity style={styles.floatingInputOverlay} activeOpacity={1} onPress={() => setShowManageFoldersModal(false)}>
                      <TouchableOpacity style={[styles.floatingInputBox, {backgroundColor: theme.surface, borderColor: theme.border}]} activeOpacity={1}>
                         <Text style={[styles.floatingInputLabel, {color: theme.text}]}>Manage Folders</Text>
                         <ScrollView style={{maxHeight: 300, marginBottom: 15}}>
                             {(customFolders||[]).map(f => (
                                 <View key={f} style={{flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10}}>
                                     <TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, flex: 1, padding: 8}]} value={folderEditMap[f] !== undefined ? folderEditMap[f] : f} onChangeText={(t) => setFolderEditMap({...folderEditMap, [f]: t})} />
                                     <TouchableOpacity onPress={() => { const updated = (customFolders||[]).filter(x => x !== f); setCustomFolders(updated); AsyncStorage.setItem(`@custom_folders_${userId}`, JSON.stringify(updated)); update(ref(database, `user_data/${userId}/settings`), { customFolders: updated }); }}><Trash2 color={theme.danger} size={20}/></TouchableOpacity>
                                 </View>
                             ))}
                         </ScrollView>
                         <TouchableOpacity style={[styles.saveBtn, {backgroundColor: theme.primary}]} onPress={handleEditFolders}><Text style={styles.saveBtnTxt}>Save Changes</Text></TouchableOpacity>
                      </TouchableOpacity>
                   </TouchableOpacity>
                </Modal>
            )}

            {/* Folder Action Modals */}
            {folderActionMenu && (
                <Modal visible={true} transparent animationType="fade" onRequestClose={() => setFolderActionMenu(null)}>
                   <TouchableOpacity style={styles.floatingInputOverlay} activeOpacity={1} onPress={() => setFolderActionMenu(null)}>
                      <TouchableOpacity style={[styles.floatingInputBox, {backgroundColor: theme.surface, borderColor: theme.border}]} activeOpacity={1}>
                         <Text style={[styles.floatingInputLabel, {color: theme.text}]}>Manage '{folderActionMenu}'</Text>
                         <TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 15}]} placeholderTextColor={theme.textMuted} value={folderEditName} onChangeText={setFolderEditName} />
                         <TouchableOpacity style={[styles.saveBtn, {backgroundColor: theme.primary, marginBottom: 10}]} onPress={() => handleEditFolders(folderActionMenu, folderEditName)}><Text style={styles.saveBtnTxt}>Save Rename</Text></TouchableOpacity>
                         <TouchableOpacity style={[styles.saveBtn, {backgroundColor: theme.danger, marginBottom: 10}]} onPress={() => handleDeleteFolder(folderActionMenu)}><Text style={styles.saveBtnTxt}>Delete Folder</Text></TouchableOpacity>
                         <TouchableOpacity style={[styles.saveBtn, {backgroundColor: theme.border}]} onPress={() => setFolderActionMenu(null)}><Text style={[styles.saveBtnTxt, {color: theme.text}]}>Cancel</Text></TouchableOpacity>
                      </TouchableOpacity>
                   </TouchableOpacity>
                </Modal>
            )}

            {/* Edit Session Modal */}
            {libEditSession && (
                <Modal visible={true} transparent animationType="fade" onRequestClose={() => setLibEditSession(null)}>
                   <TouchableOpacity style={styles.floatingInputOverlay} activeOpacity={1} onPress={() => setLibEditSession(null)}>
                      <TouchableOpacity style={[styles.libraryManagePopup, {backgroundColor: theme.surface, borderColor: theme.border}]} activeOpacity={1}>
                         <View style={{backgroundColor: theme.surface, padding: 20, borderBottomWidth: 1, borderColor: theme.border}}>
                             <Text style={{fontSize: 18, fontWeight: 'bold', color: theme.text, marginBottom: 10}}>Session Details</Text>
                             <TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 10}]} placeholderTextColor={theme.textMuted} placeholder="Session Name" value={libEditName} onChangeText={setLibEditName} />
                             
                             <Text style={{fontSize: 12, color: theme.textMuted, marginBottom: 5}}>Select or Type Folder:</Text>
                             <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 10}}>
                                 {(customFolders||[]).map(f => <TouchableOpacity key={f} onPress={() => setLibEditFolder(f)} style={{backgroundColor: theme.bg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, marginRight: 8, borderWidth: 1, borderColor: libEditFolder===f ? theme.primary : theme.border}}><Text style={{color: libEditFolder===f ? theme.primary : theme.text}}>{f}</Text></TouchableOpacity>)}
                             </ScrollView>
                             <TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text}]} placeholderTextColor={theme.textMuted} placeholder="Custom Folder Name" value={libEditFolder} onChangeText={setLibEditFolder} />
                             
                             <TouchableOpacity onPress={saveLibraryEdit} style={[styles.saveBtn, {marginTop: 15, backgroundColor: theme.primary}]}><Text style={styles.saveBtnTxt}>Update Details</Text></TouchableOpacity>
                         </View>
                         <TouchableOpacity onPress={() => {loadSession(libEditSession.data, libEditSession.loc); setLibEditSession(null);}} style={[styles.manageBtn, {borderColor: theme.border}]}><Check color={theme.success} size={18}/><Text style={[styles.manageBtnTxt, {color: theme.text}]}>Load into Planner</Text></TouchableOpacity>
                         {libEditSession.loc !== 'local' && <TouchableOpacity onPress={() => {copySessionToAction(libEditSession.data, 'local'); setLibEditSession(null);}} style={[styles.manageBtn, {borderColor: theme.border}]}><Power color={theme.primary} size={18}/><Text style={[styles.manageBtnTxt, {color: theme.text}]}>Make Offline Copy</Text></TouchableOpacity>}
                         {libEditSession.loc !== 'private' && <TouchableOpacity onPress={() => {copySessionToAction(libEditSession.data, 'private'); setLibEditSession(null);}} style={[styles.manageBtn, {borderColor: theme.border}]}><Cloud color={theme.primary} size={18}/><Text style={[styles.manageBtnTxt, {color: theme.text}]}>Copy to Private Cloud</Text></TouchableOpacity>}
                         <TouchableOpacity onPress={() => {deleteSessionAction(libEditSession.data, libEditSession.loc); setLibEditSession(null);}} style={[styles.manageBtn, {backgroundColor: 'rgba(239,68,68,0.1)', borderColor: theme.border}]}><Trash2 color="#fca5a5" size={18}/><Text style={[styles.manageBtnTxt, {color: '#fca5a5'}]}>Delete Session</Text></TouchableOpacity>
                         <TouchableOpacity onPress={() => setLibEditSession(null)} style={{padding: 15, alignItems: 'center', backgroundColor: theme.bg, borderTopWidth: 1, borderColor: theme.border, borderBottomLeftRadius: 20, borderBottomRightRadius: 20}}><Text style={{fontWeight: 'bold', color: theme.textMuted}}>Cancel</Text></TouchableOpacity>
                      </TouchableOpacity>
                   </TouchableOpacity>
                </Modal>
            )}

            {showNewFolderModal && (
                <Modal visible={true} transparent animationType="fade" onRequestClose={() => setShowNewFolderModal(false)}>
                   <TouchableOpacity style={styles.floatingInputOverlay} activeOpacity={1} onPress={() => setShowNewFolderModal(false)}>
                      <TouchableOpacity style={[styles.floatingInputBox, {backgroundColor: theme.surface, borderColor: theme.border}]} activeOpacity={1}>
                         <Text style={[styles.floatingInputLabel, {color: theme.text}]}>Create New Folder</Text>
                         <TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text}]} placeholderTextColor={theme.textMuted} placeholder="Folder Name..." value={newFolderName} onChangeText={setNewFolderName} autoFocus />
                         <View style={{flexDirection: 'row', gap: 10, marginTop: 15}}>
                             <TouchableOpacity style={[styles.saveBtn, {backgroundColor: theme.border, flex: 1}]} onPress={() => setShowNewFolderModal(false)}><Text style={[styles.saveBtnTxt, {color: theme.text}]}>Cancel</Text></TouchableOpacity>
                             <TouchableOpacity style={[styles.saveBtn, {backgroundColor: theme.primary, flex: 1}]} onPress={handleCreateFolder}><Text style={styles.saveBtnTxt}>Create</Text></TouchableOpacity>
                         </View>
                      </TouchableOpacity>
                   </TouchableOpacity>
                </Modal>
            )}
         </SafeAreaView>
      );
  }

  if (activeScreen === 'schedule') {
    const DesktopSidebar = () => ( <View style={[styles.dbSidebar, {backgroundColor: theme.surface, borderColor: theme.border}]}><View style={{alignItems: 'center', marginBottom: 40}}><AppLogo size={24} style={{marginBottom: 10}} /><Text style={[styles.dbSidebarBrand, {color: theme.text}]}>MSP</Text></View><View style={{flex: 1, gap: 15}}><TouchableOpacity onPress={() => setActiveScreen('home')} style={styles.dbSidebarNavBtn}><Home size={18} color={theme.textMuted}/><Text style={[styles.dbSidebarNavTxt, {color: theme.textMuted}]}>Home</Text></TouchableOpacity><TouchableOpacity style={[styles.dbSidebarNavBtn, {backgroundColor: isDarkMode ? 'rgba(30,58,138,0.5)' : '#dbeafe'}]}><CalendarIcon size={18} color={theme.primary}/><Text style={[styles.dbSidebarNavTxt, {color: theme.primary}]}>Schedule</Text></TouchableOpacity><TouchableOpacity onPress={() => setActiveScreen('library')} style={styles.dbSidebarNavBtn}><Folder size={18} color={theme.textMuted}/><Text style={[styles.dbSidebarNavTxt, {color: theme.textMuted}]}>Folders</Text></TouchableOpacity><TouchableOpacity onPress={() => setActiveScreen('about')} style={styles.dbSidebarNavBtn}><TerminalSquare size={18} color={theme.textMuted}/><Text style={[styles.dbSidebarNavTxt, {color: theme.textMuted}]}>Dev Logs</Text></TouchableOpacity></View><TouchableOpacity onPress={handleLogout} style={[styles.dbSidebarNavBtn, {marginTop: 'auto'}]}><Power size={18} color={theme.danger}/><Text style={[styles.dbSidebarNavTxt, {color: theme.danger}]}>Log Out</Text></TouchableOpacity></View> );
    const DashboardHeader = () => ( <View style={[styles.dbHeader, {backgroundColor: theme.surface, borderColor: theme.border}]}><View style={styles.dbHeaderTitles}><View><Text style={[styles.dbHeaderLabel, {color: theme.textMuted}]}>{isDesktop ? "MY DASHBOARD" : "SCHEDULE"}</Text><Text style={[styles.dbHeaderDate, {color: theme.text}]}>{new Date().toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'})}</Text></View></View><View style={styles.dbHeaderControls}><TouchableOpacity onPress={toggleTheme} style={{padding: 10}}>{isDarkMode ? <Sun color="#facc15" size={20}/> : <Moon color="#1e3a8a" size={20}/>}</TouchableOpacity>{!isDesktop && <TouchableOpacity onPress={() => setActiveScreen('home')} style={[styles.dbHeaderSaveBtn, {backgroundColor: theme.border, marginRight: 10}]}><Home color={theme.text} size={16} /></TouchableOpacity>}<TouchableOpacity onPress={() => setShowEventModal(true)} style={[styles.dbHeaderSaveBtn, {backgroundColor: theme.primary}]}><Plus color="white" size={16} /><Text style={styles.dbHeaderSaveBtnTxt}>New Event</Text></TouchableOpacity></View></View> );
    const EventCard = ({event}) => ( <View key={event.id} style={[styles.eventPillCard, {backgroundColor: theme.surface, borderColor: theme.border}]}><View style={[styles.eventPillTimeCol, {backgroundColor: isDarkMode ? 'rgba(30,58,138,0.5)' : '#dbeafe'}]}><Text style={[styles.eventPillTimeTxt, {color: isDarkMode ? 'white' : '#1e3a8a'}]}>{event.time || 'TBD'}</Text></View><View style={styles.eventPillContent}><Text style={[styles.eventPillTitle, {color: theme.text}]}>{event.title}</Text><Text style={[styles.eventPillGroup, {color: theme.textMuted}]}>{event.group}</Text>{event.location ? (<TouchableOpacity onPress={() => openMaps(event.location)} style={{flexDirection: 'row', alignItems: 'center', marginTop: 4}}><MapPin size={12} color={theme.textMuted} style={{marginRight: 4}}/><Text style={{fontSize: 12, color: theme.textMuted, textDecorationLine: 'underline'}}>{event.location}</Text></TouchableOpacity>) : null}<View style={{flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 15}}><TouchableOpacity onPress={() => {setNewEvent(event); setShowEventModal(true);}}><Text style={{fontSize: 11, color: theme.primary, fontWeight: 'bold'}}>Edit</Text></TouchableOpacity><TouchableOpacity onPress={() => deleteEvent(event.id)}><Text style={{fontSize: 11, color: theme.danger, fontWeight: 'bold'}}>Delete</Text></TouchableOpacity></View>{event.sessionId && (<TouchableOpacity onPress={() => {let s = localSessions.find(x => x.id === event.sessionId) || privateSessions.find(x => x.id === event.sessionId) || cloudSessions.find(x => x.id === event.sessionId);if (s) loadSession(s, event.sessionLoc); else safeAlert("Not Found", "Session may have been deleted.");}} style={[styles.eventPillAttachment, {backgroundColor: theme.bg, borderColor: theme.border}]}><Folder color={theme.primary} size={14} /><Text style={{marginLeft: 8, color: theme.primary, fontSize: 11, fontWeight: '600', flex: 1}} numberOfLines={1}>Plan: {event.sessionLoc ? event.sessionLoc.toUpperCase() : ''}</Text></TouchableOpacity>)}</View></View> );

    return ( <View style={[styles.dbRoot, {backgroundColor: theme.bg}]}>
      {isDesktop && <DesktopSidebar />}
      <View style={[styles.dbWorkspace, {backgroundColor: theme.bg}]}><DashboardHeader />
        {isDesktop ? (
          <View style={{flex: 1, flexDirection: 'row', padding: 20, gap: 20}}>
              <View style={{width: 280}}>
                  <View style={[styles.dbSection, {backgroundColor: theme.surface, borderColor: theme.border}]}><Text style={[styles.dbSectionLabel, {color: theme.text}]}>Calendar</Text><View style={{marginTop: 15}}>{(() => {const cal = generateCalendarDays(0); return (<View><Text style={{fontSize: 14, fontWeight: 'bold', color: theme.text, textAlign: 'center', marginBottom: 10}}>{cal.monthName} {cal.year}</Text><View style={{flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start', width: '100%'}}>{['S','M','T','W','T','F','S'].map((d, i) => <View key={`h${i}`} style={{width: '14.28%', alignItems: 'center', marginBottom: 10}}><Text style={{fontSize: 11, fontWeight: 'bold', color: theme.textMuted}}>{d}</Text></View>)}{cal.days.map((dObj, i) => {const isSelected = dObj && selectedTimelineDay === `${dObj.day.toString().padStart(2, '0')}/${dObj.month.toString().padStart(2, '0')}/${dObj.year}`;return (<View key={i} style={{width: '14.28%', alignItems: 'center', marginBottom: 5}}>{dObj && <TouchableOpacity onPress={() => setSelectedTimelineDay(`${dObj.day.toString().padStart(2, '0')}/${dObj.month.toString().padStart(2, '0')}/${dObj.year}`)} style={{width: 30, height: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: isSelected ? theme.primary : 'transparent', borderWidth: 1, borderColor: isSelected ? theme.primary : theme.border, borderRadius: 15}}><Text style={{color: isSelected ? 'white' : theme.text, fontSize: 12, fontWeight: isSelected ? 'bold' : 'normal'}}>{dObj.day}</Text></TouchableOpacity>}</View>);})}</View></View>);})()}</View></View>
                  <View style={[styles.dbSection, {backgroundColor: theme.surface, borderColor: theme.border, marginTop: 20}]}>
                      <Text style={[styles.dbSectionLabel, {color: theme.text, marginBottom: 15}]}>Upcoming</Text>
                      {schedule.filter(e => {
                          if(!e.date) return false; const parts = e.date.split('/'); if(parts.length !== 3) return false;
                          const ed = new Date(parts[2], parts[1]-1, parts[0]); return ed >= new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
                      }).sort((a,b) => {
                          const pA = a.date.split('/'); const dA = new Date(pA[2], pA[1]-1, pA[0]);
                          const pB = b.date.split('/'); const dB = new Date(pB[2], pB[1]-1, pB[0]);
                          return dA - dB;
                      }).slice(0, 4).map((e, i) => (
                          <View key={i} style={{flexDirection: 'row', alignItems: 'center', marginBottom: 10}}>
                              <View style={{width: 6, height: 6, borderRadius: 3, backgroundColor: theme.primary, marginRight: 10}} />
                              <View style={{flex: 1}}>
                                  <Text style={{color: theme.text, fontSize: 13, fontWeight: 'bold'}} numberOfLines={1}>{e.title}</Text>
                                  <Text style={{color: theme.textMuted, fontSize: 11}}>{e.date} • {e.time || 'TBD'}</Text>
                              </View>
                          </View>
                      ))}
                  </View>
                  <View style={[styles.dbSection, {backgroundColor: theme.surface, borderColor: theme.border, marginTop: 20, flex: 1}]}><View style={{flexDirection: 'row', gap: 15, marginBottom: 15}}><TouchableOpacity onPress={() => setSchedLeftTab('tasks')}><Text style={[styles.dbSectionLabel, {color: schedLeftTab === 'tasks' ? theme.text : theme.textMuted}]}>Tasks</Text></TouchableOpacity><TouchableOpacity onPress={() => setSchedLeftTab('notes')}><Text style={[styles.dbSectionLabel, {color: schedLeftTab === 'notes' ? theme.text : theme.textMuted}]}>Notes</Text></TouchableOpacity></View>{schedLeftTab === 'tasks' ? (<ScrollView showsVerticalScrollIndicator={false}><TextInput style={{backgroundColor: theme.bg, color: theme.text, borderRadius: 12, padding: 12, fontSize: 13, marginBottom: 15, borderWidth: 1, borderColor: theme.border}} placeholderTextColor={theme.textMuted} placeholder="Add task..." value={newTodoInput} onChangeText={setNewTodoInput} onSubmitEditing={handleAddTodo} />{todos.filter(t => !t.completed).map(todo => (<View key={todo.id} style={{flexDirection: 'row', alignItems: 'center', marginBottom: 10}}><TouchableOpacity onPress={() => toggleTodo(todo.id)}><CircleIcon color={theme.textMuted} size={16} style={{marginRight: 8}}/></TouchableOpacity><Text style={{fontSize: 12, flex: 1, color: theme.text}}>{todo.text}</Text><TouchableOpacity onPress={() => deleteTodo(todo.id)}><Trash2 color={theme.danger} size={14}/></TouchableOpacity></View>))}</ScrollView>) : (<ScrollView showsVerticalScrollIndicator={false}><TextInput style={{backgroundColor: theme.bg, color: theme.text, borderRadius: 12, padding: 12, fontSize: 13, marginBottom: 15, borderWidth: 1, borderColor: theme.border}} placeholderTextColor={theme.textMuted} placeholder="Add note..." value={newSchedNoteInput} onChangeText={setNewSchedNoteInput} onSubmitEditing={handleAddSchedNote} />{schedNotes.map(note => (<View key={note.id} style={{backgroundColor: theme.bg, padding: 10, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: theme.border}}><View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4}}><Text style={{fontSize: 9, color: theme.textMuted, fontWeight: 'bold'}}>{note.date}</Text><TouchableOpacity onPress={() => deleteSchedNote(note.id)}><Trash2 color={theme.danger} size={12}/></TouchableOpacity></View><Text style={{fontSize: 12, color: theme.text}}>{note.text}</Text></View>))}</ScrollView>)}</View>
              </View>
              <View style={{flex: 1}}><View style={[styles.dbSection, {backgroundColor: theme.surface, borderColor: theme.border, flex: 1}]}><View style={styles.dbSectionTitleRow}><Text style={[styles.dbSectionLabel, {color: theme.text}]}>Agenda: {selectedTimelineDay}</Text></View><ScrollView showsVerticalScrollIndicator={false}>{timelineEvents.length === 0 ? ( <Text style={{color: theme.textMuted, textAlign: 'center', marginTop: 40}}>No events scheduled for this day.</Text> ) : ( timelineEvents.map(event => <EventCard key={event.id} event={event} />) )}</ScrollView></View></View>
          </View>
        ) : (
          <View style={{flex: 1, position: 'relative'}}>
              <View style={{backgroundColor: theme.surface, paddingVertical: 15, paddingHorizontal: 10, borderBottomWidth: 1, borderColor: theme.border}}>
                  <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10, marginBottom: 10}}>
                      <TouchableOpacity onPress={() => setShowSevenDayView(!showSevenDayView)} style={{flexDirection: 'row', alignItems: 'center', backgroundColor: theme.bg, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: theme.border}}><CalendarIcon size={14} color={theme.primary} style={{marginRight: 6}}/><Text style={{color: theme.primary, fontSize: 12, fontWeight: 'bold'}}>{showSevenDayView ? "Show Month View" : "Show 7-Day View"}</Text></TouchableOpacity>
                  </View>
                  {!showSevenDayView ? (
                      <View style={{paddingHorizontal: 10}}>{(() => {const cal = generateCalendarDays(0); return (<View><Text style={{fontSize: 14, fontWeight: 'bold', color: theme.text, textAlign: 'center', marginBottom: 10}}>{cal.monthName} {cal.year}</Text><View style={{flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start', width: '100%'}}>{['S','M','T','W','T','F','S'].map((d, i) => <View key={`h${i}`} style={{width: '14.28%', alignItems: 'center', marginBottom: 10}}><Text style={{fontSize: 11, fontWeight: 'bold', color: theme.textMuted}}>{d}</Text></View>)}{cal.days.map((dObj, i) => {const isSelected = dObj && selectedTimelineDay === `${dObj.day.toString().padStart(2, '0')}/${dObj.month.toString().padStart(2, '0')}/${dObj.year}`;return (<View key={i} style={{width: '14.28%', alignItems: 'center', marginBottom: 5}}>{dObj && <TouchableOpacity onPress={() => setSelectedTimelineDay(`${dObj.day.toString().padStart(2, '0')}/${dObj.month.toString().padStart(2, '0')}/${dObj.year}`)} style={{width: 30, height: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: isSelected ? theme.primary : 'transparent', borderWidth: 1, borderColor: isSelected ? theme.primary : theme.border, borderRadius: 15}}><Text style={{color: isSelected ? 'white' : theme.text, fontSize: 12, fontWeight: isSelected ? 'bold' : 'normal'}}>{dObj.day}</Text></TouchableOpacity>}</View>);})}</View></View>);})()}</View>
                  ) : (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dbDayStrip}>{weekStrip.map((day, idx) => ( <TouchableOpacity key={idx} onPress={() => setSelectedTimelineDay(day.dateString)} style={[styles.dbDayBtn, {backgroundColor: theme.bg, borderColor: theme.border}, selectedTimelineDay === day.dateString && {backgroundColor: theme.primary, borderColor: theme.primary}]}><Text style={[styles.dbDayBtnName, {color: theme.textMuted}, selectedTimelineDay === day.dateString && {color: '#bfdbfe'}]}>{day.dayName.charAt(0)}</Text><Text style={[styles.dbDayBtnDay, {color: theme.text}, selectedTimelineDay === day.dateString && {color: 'white'}]}>{day.dayNum}</Text></TouchableOpacity> ))}</ScrollView>
                  )}
              </View>
              <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 120}} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always">
                  {scheduleTab === 'calendar' && (<View><Text style={{fontSize: 14, fontWeight: 'bold', color: theme.textMuted, marginBottom: 15}}>Events for {selectedTimelineDay}</Text>{timelineEvents.length === 0 ? ( <View style={{backgroundColor: isDarkMode ? 'rgba(30,58,138,0.5)' : '#e0e7ff', padding: 30, borderRadius: 24, alignItems: 'center'}}><Text style={{color: isDarkMode ? '#bfdbfe' : '#2563eb', fontWeight: 'bold'}}>No events today</Text><TouchableOpacity onPress={() => setShowEventModal(true)} style={{backgroundColor: theme.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 16, marginTop: 15}}><Text style={{color:'white', fontWeight:'bold'}}>Add Event</Text></TouchableOpacity></View> ) : ( timelineEvents.map(event => <EventCard key={event.id} event={event} />) )}</View>)}
                  {scheduleTab === 'todos' && (<View><Text style={{fontSize: 14, fontWeight: 'bold', color: theme.textMuted, marginBottom: 15}}>My Tasks</Text><View style={{flexDirection: 'row', gap: 10, marginBottom: 15}}><TextInput style={{flex: 1, backgroundColor: theme.surface, color: theme.text, borderRadius: 16, padding: 15, fontSize: 14, borderWidth: 1, borderColor: theme.border}} placeholderTextColor={theme.textMuted} placeholder="Add a new task..." value={newTodoInput} onChangeText={setNewTodoInput} onSubmitEditing={handleAddTodo} /><TouchableOpacity onPress={handleAddTodo} style={{backgroundColor: theme.primary, paddingHorizontal: 20, borderRadius: 16, justifyContent: 'center'}}><Plus color="white" size={20}/></TouchableOpacity></View><View style={styles.dbTasksList}>{todos.filter(t => !t.completed).map(todo => (<View key={todo.id} style={[styles.dbTaskItem, {backgroundColor: theme.surface, borderColor: theme.border}]}><TouchableOpacity style={styles.dbTaskCheck} onPress={() => toggleTodo(todo.id)}><CircleIcon color={theme.textMuted} size={24}/></TouchableOpacity><View style={{flex:1}}><Text style={[styles.dbTaskTitle, {color: theme.text}]}>{todo.text}</Text></View><TouchableOpacity onPress={() => deleteTodo(todo.id)}><Trash2 color={theme.danger} size={18} /></TouchableOpacity></View>))}{todos.filter(t => t.completed).map(todo => (<View key={todo.id} style={[styles.dbTaskItem, {backgroundColor: theme.surface, borderColor: theme.border, opacity: 0.6}]}><TouchableOpacity style={styles.dbTaskCheck} onPress={() => toggleTodo(todo.id)}><CheckCircle2 color={theme.success} size={24}/></TouchableOpacity><View style={{flex:1}}><Text style={[styles.dbTaskTitle, {textDecorationLine: 'line-through', color: theme.textMuted}]}>{todo.text}</Text></View><TouchableOpacity onPress={() => deleteTodo(todo.id)}><Trash2 color={theme.danger} size={18} /></TouchableOpacity></View>))}</View></View>)}
                  {scheduleTab === 'notes' && (<View><Text style={{fontSize: 14, fontWeight: 'bold', color: theme.textMuted, marginBottom: 15}}>Quick Notes</Text><View style={{flexDirection: 'row', gap: 10, marginBottom: 15}}><TextInput style={{flex: 1, backgroundColor: theme.surface, color: theme.text, borderRadius: 16, padding: 15, fontSize: 14, borderWidth: 1, borderColor: theme.border}} placeholderTextColor={theme.textMuted} placeholder="Jot something down..." value={newSchedNoteInput} onChangeText={setNewSchedNoteInput} onSubmitEditing={handleAddSchedNote} /><TouchableOpacity onPress={handleAddSchedNote} style={{backgroundColor: theme.primary, paddingHorizontal: 20, borderRadius: 16, justifyContent: 'center'}}><Plus color="white" size={20}/></TouchableOpacity></View><View style={{gap: 10}}>{schedNotes.map(note => (<View key={note.id} style={{backgroundColor: theme.surface, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: theme.border, elevation: 1}}><View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8}}><Text style={{fontSize: 10, color: theme.textMuted, fontWeight: 'bold'}}>{note.date}</Text><TouchableOpacity onPress={() => deleteSchedNote(note.id)}><Trash2 color={theme.danger} size={14}/></TouchableOpacity></View><Text style={{fontSize: 14, color: theme.text}}>{note.text}</Text></View>))}</View></View>)}
              </ScrollView>
              <View style={[styles.mobileBottomBar, {backgroundColor: isDarkMode ? 'rgba(15,23,42,0.9)' : 'rgba(255,255,255,0.9)', borderColor: theme.border}]}><TouchableOpacity onPress={() => setScheduleTab('calendar')} style={[styles.bottomTabBtn, scheduleTab === 'calendar' && {backgroundColor: theme.surface}]}><CalendarIcon color={scheduleTab === 'calendar' ? theme.text : theme.textMuted} size={22} /></TouchableOpacity><TouchableOpacity onPress={() => setScheduleTab('todos')} style={[styles.bottomTabBtn, scheduleTab === 'todos' && {backgroundColor: theme.surface}]}><ListTodo color={scheduleTab === 'todos' ? theme.text : theme.textMuted} size={22} /></TouchableOpacity><TouchableOpacity onPress={() => setScheduleTab('notes')} style={[styles.bottomTabBtn, scheduleTab === 'notes' && {backgroundColor: theme.surface}]}><StickyNote color={scheduleTab === 'notes' ? theme.text : theme.textMuted} size={22} /></TouchableOpacity></View>
          </View>
        )}
      </View>
      <Modal visible={showEventModal} transparent animationType="fade" onRequestClose={() => setShowEventModal(false)}><TouchableOpacity style={[styles.floatingInputOverlay, {justifyContent: 'center'}]} activeOpacity={1} onPress={() => setShowEventModal(false)}><TouchableOpacity style={[styles.floatingInputBox, {backgroundColor: theme.surface, borderColor: theme.border}]} activeOpacity={1}><Text style={[styles.floatingInputLabel, {color: theme.text}]}>Book New Session</Text><TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 10}]} placeholderTextColor={theme.textMuted} placeholder="Event Title (e.g. Tuesday Training)" value={newEvent.title} onChangeText={t => setNewEvent({...newEvent, title: t})} /><TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 10}]} placeholderTextColor={theme.textMuted} placeholder="Squad / Group (e.g. Girls U10)" value={newEvent.group} onChangeText={t => setNewEvent({...newEvent, group: t})} /><View style={{flexDirection: 'row', gap: 10, marginBottom: 10}}><TouchableOpacity style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, flex: 2, justifyContent: 'center'}]} onPress={() => setShowDatePicker(true)}><Text style={{color: newEvent.date ? theme.text : theme.textMuted}}>{newEvent.date || 'Select Date'}</Text></TouchableOpacity><TouchableOpacity style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, flex: 1, justifyContent: 'center'}]} onPress={() => setShowTimePicker(true)}><Text style={{color: newEvent.time ? theme.text : theme.textMuted}}>{newEvent.time || 'Time'}</Text></TouchableOpacity></View><TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 15}]} placeholderTextColor={theme.textMuted} placeholder="Location (For Maps Link)" value={newEvent.location} onChangeText={t => setNewEvent({...newEvent, location: t})} /><View style={{flexDirection: 'row', gap: 10}}><TouchableOpacity style={[styles.saveBtn, {backgroundColor: theme.border, flex: 1}]} onPress={() => setShowEventModal(false)}><Text style={[styles.saveBtnTxt, {color: theme.text}]}>Cancel</Text></TouchableOpacity><TouchableOpacity style={[styles.saveBtn, {backgroundColor: theme.primary, flex: 1}]} onPress={handleAddEvent}><Text style={styles.saveBtnTxt}>Save Event</Text></TouchableOpacity></View></TouchableOpacity></TouchableOpacity></Modal>
      <Modal visible={showDatePicker} transparent animationType="fade" onRequestClose={() => {setShowDatePicker(false); setPickerMonthOffset(0);}}>{(() => {const cal = generateCalendarDays(pickerMonthOffset); return (<TouchableOpacity style={[styles.floatingInputOverlay, {justifyContent: 'center'}]} activeOpacity={1} onPress={() => {setShowDatePicker(false); setPickerMonthOffset(0);}}><TouchableOpacity style={[styles.floatingInputBox, {padding: 15, backgroundColor: theme.surface, borderColor: theme.border}]} activeOpacity={1}><View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15}}><TouchableOpacity onPress={() => setPickerMonthOffset(prev => prev - 1)} style={{padding: 10}}><ChevronLeft color={theme.text} size={24}/></TouchableOpacity><Text style={{fontSize: 18, fontWeight: 'bold', color: theme.text}}>{cal.monthName} {cal.year}</Text><TouchableOpacity onPress={() => setPickerMonthOffset(prev => prev + 1)} style={{padding: 10}}><ChevronRight color={theme.text} size={24}/></TouchableOpacity></View><View style={{flexDirection: 'row', flexWrap: 'wrap'}}>{['S','M','T','W','T','F','S'].map((d, i) => <View key={`h${i}`} style={{width: '14.28%', alignItems: 'center', marginBottom: 10}}><Text style={{fontWeight: 'bold', color: theme.textMuted}}>{d}</Text></View>)}{cal.days.map((dObj, i) => (<TouchableOpacity key={i} onPress={() => { if(dObj) { setNewEvent({...newEvent, date: `${dObj.day.toString().padStart(2, '0')}/${dObj.month.toString().padStart(2, '0')}/${dObj.year}`}); setShowDatePicker(false); setPickerMonthOffset(0); } }} style={{width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: dObj ? theme.bg : 'transparent', borderWidth: 1, borderColor: theme.border, borderRadius: 8}}><Text style={{color: theme.text, fontWeight: 'bold'}}>{dObj ? dObj.day : ''}</Text></TouchableOpacity>))}</View><TouchableOpacity style={[styles.saveBtn, {backgroundColor: theme.border, marginTop: 15}]} onPress={() => {setShowDatePicker(false); setPickerMonthOffset(0);}}><Text style={[styles.saveBtnTxt, {color: theme.text}]}>Cancel</Text></TouchableOpacity></TouchableOpacity></TouchableOpacity>);})()}</Modal>
      <Modal visible={showTimePicker} transparent animationType="fade" onRequestClose={() => setShowTimePicker(false)}><TouchableOpacity style={[styles.floatingInputOverlay, {justifyContent: 'center'}]} activeOpacity={1} onPress={() => setShowTimePicker(false)}><TouchableOpacity style={[styles.floatingInputBox, {padding: 20, backgroundColor: theme.surface, borderColor: theme.border}]} activeOpacity={1}><Text style={{fontSize: 16, fontWeight: 'bold', color: theme.text, marginBottom: 10}}>Select Time</Text><ScrollView style={{maxHeight: 200, marginBottom: 15}} keyboardShouldPersistTaps="always"><View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center'}}>{TIME_OPTIONS.map(t => (<TouchableOpacity key={t} onPress={() => {setNewEvent({...newEvent, time: t}); setShowTimePicker(false);}} style={{backgroundColor: theme.bg, paddingVertical: 10, paddingHorizontal: 15, borderRadius: 8, borderWidth: 1, borderColor: theme.border}}><Text style={{color: theme.text, fontWeight: '600'}}>{t}</Text></TouchableOpacity>))}</View></ScrollView><TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, marginBottom: 15, textAlign: 'center'}]} placeholderTextColor={theme.textMuted} placeholder="Or type manually (e.g. 18:15)" keyboardType="numeric" onSubmitEditing={(e) => {setNewEvent({...newEvent, time: e.nativeEvent.text}); setShowTimePicker(false);}} /><TouchableOpacity style={[styles.saveBtn, {backgroundColor: theme.border}]} onPress={() => setShowTimePicker(false)}><Text style={[styles.saveBtnTxt, {color: theme.text}]}>Cancel</Text></TouchableOpacity></TouchableOpacity></TouchableOpacity></Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  mainWrapper: { flex: 1, width: '100%', height: '100%', minHeight: Platform.OS === 'web' ? '100vh' : '100%', overflow: 'hidden' }, 
  authWrapper: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  authBrandTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 30, letterSpacing: 2 },
  authBox: { width: '85%', maxWidth: 400, padding: 25, borderRadius: 24, elevation: 10, borderWidth: 1 },
  authBoxTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  authError: { color: '#ef4444', marginBottom: 15, textAlign: 'center', fontSize: 13 },
  authInput: { padding: 15, borderRadius: 16, marginBottom: 15, borderWidth: 1 },
  authBtn: { backgroundColor: '#3b82f6', padding: 16, borderRadius: 16, alignItems: 'center' },
  authBtnTxt: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  homeBtn: { paddingVertical: 18, paddingHorizontal: 20, borderRadius: 24, flexDirection: 'row', alignItems: 'center', borderWidth: 1, elevation: 4 },
  homeBtnTxt: { fontSize: 16, fontWeight: 'bold', marginLeft: 15 },
  desktopWrapper: { flex: 1, padding: 20 },
  winMenuBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 24, borderBottomWidth: 1, elevation: 5, zIndex: 100, marginBottom: 15 },
  winMenuBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, marginRight: 5 },
  winMenuTxt: { fontSize: 13, fontWeight: 'bold', marginLeft: 6 },
  winMenuDivider: { width: 1, height: 20, backgroundColor: 'rgba(148,163,184,0.3)', marginHorizontal: 10 },
  desktopWorkspace: { flex: 1, flexDirection: 'row', gap: 15 },
  desktopPitchContainer: { flex: 2, borderRadius: 24, elevation: 3, borderWidth: 1, zIndex: 10 },
  desktopToolbox: { flexDirection: 'row', alignItems: 'center', padding: 10, borderBottomWidth: 1, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  desktopSubMenu: { position: 'absolute', top: 60, left: 10, padding: 15, borderRadius: 24, elevation: 10, borderWidth: 1, width: 320, flexDirection: 'row', flexWrap: 'wrap', gap: 10, zIndex: 99 },
  desktopNotesContainer: { flex: 1, borderRadius: 24, padding: 15, elevation: 3, borderWidth: 1 },
  desktopTabBtn: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  desktopTabTxt: { fontSize: 12, fontWeight: '600' },
  compactHeader: { flexDirection: 'row', paddingBottom: 5, borderBottomWidth: 1, zIndex: 100, alignItems: 'center', marginBottom: 10 },
  headerTitles: { flex: 1, justifyContent: 'center' },
  brandTitle: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 2 },
  compactDate: { fontSize: 10, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', zIndex: 101 },
  hBtn: { alignItems: 'center', marginLeft: 10, padding: 4, borderRadius: 8 },
  hBtnTxt: { fontSize: 9, fontWeight: 'bold', marginTop: 2 },
  sessionNameBubble: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingVertical: 2, paddingLeft: 10, paddingRight: 4, alignSelf: 'flex-start', borderWidth: 1 },
  sessionNameTxt: { fontSize: 12, fontWeight: 'bold', maxWidth: 100 },
  pencilCircle: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
  drillSelectBubble: { borderRadius: 12, paddingVertical: 4, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderWidth: 1, gap: 5 },
  drillSelectTxt: { fontSize: 12, fontWeight: 'bold' },
  drillNameBubble: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12, borderWidth: 1 },
  drillNameTxt: { fontSize: 11, fontWeight: 'bold', marginLeft: 4 },
  pitch: { backgroundColor: '#166534', overflow: 'hidden', position: 'relative', touchAction: 'none', zIndex: 10, elevation: 2, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  draggable: { position: 'absolute', width: 44, height: 44, marginLeft: -22, marginTop: -22, alignItems: 'center', justifyContent: 'center' },
  toolboxCard: { marginHorizontal: 10, marginTop: 10, borderRadius: 24, elevation: 3, borderWidth: 1, zIndex: 100 },
  tool: { alignItems: 'center', padding: 8, borderRadius: 12, minWidth: 55 },
  toolTxt: { fontSize: 9, marginTop: 3, fontWeight: 'bold' },
  toolActive: { backgroundColor: 'rgba(59,130,246,0.1)', borderWidth: 1, borderColor: 'rgba(59,130,246,0.2)' },
  toolActiveMobile: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
  notesContainer: { paddingHorizontal: 15, marginTop: 10 },
  sectionLabel: { fontSize: 13, fontWeight: 'bold' },
  notesInputFake: { padding: 12, borderRadius: 16, minHeight: 70, borderWidth: 1, overflow: 'hidden', gap: 4 },
  fourCornersWrapper: { paddingHorizontal: 15, paddingBottom: 100, marginTop: 15 },
  cornersGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  cornerBox: { width: '48%', borderRadius: 16, borderWidth: 2, padding: 10, minHeight: 80 },
  cornerTitle: { fontWeight: 'bold', fontSize: 10, marginBottom: 3 },
  cornerInputPreview: { fontSize: 10 },
  floatingInputOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 5000, justifyContent: 'center', alignItems: 'center' },
  floatingInputBox: { padding: 25, borderRadius: 24, width: '90%', maxWidth: 500, elevation: 15, borderWidth: 1 },
  floatingInputLabel: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  floatingInput: { borderWidth: 1, borderRadius: 16, padding: 12 },
  floatingInputMultiline: { borderWidth: 1, borderRadius: 16, padding: 12, minHeight: 120, maxHeight: 250, textAlignVertical: 'top' },
  saveBtn: { padding: 12, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', marginTop: 15 },
  saveBtnTxt: { fontWeight: 'bold', marginLeft: 5, color: 'white' },
  topMenuDropdown: { position: 'absolute', borderRadius: 24, padding: 8, elevation: 15, zIndex: 9999, borderWidth: 1 },
  topMenuBtn: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 12 },
  topMenuTxt: { marginLeft: 10, fontSize: 13, fontWeight: '600' },
  pitchThumbWrapper: { padding: 6, borderRadius: 12, alignItems: 'center', width: 70 },
  pitchThumbActive: { borderWidth: 2, borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)' },
  pitchThumbBox: { width: 25, height: 35, backgroundColor: '#166534', borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)', marginBottom: 4 },
  thumbLineH: { position: 'absolute', left: 0, right: 0, top: '50%', height: 1, backgroundColor: 'rgba(255,255,255,0.6)' },
  thumbCircle: { position: 'absolute', left: '50%', top: '50%', width: 8, height: 8, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)', marginLeft: -4, marginTop: -4 },
  thumbBox: { position: 'absolute', left: '25%', right: '25%', borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)' },
  pitchThumbTxt: { fontSize: 9, fontWeight: 'bold' },
  globalTrashZone: { position: 'absolute', backgroundColor: 'rgba(239,68,68,0.95)', width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', zIndex: 99999, elevation: 20, borderWidth: 2, borderColor: 'white' },
  trashPortrait: { bottom: 30, alignSelf: 'center', left: '50%', marginLeft: -28 },
  trashLandscape: { top: 20, left: 20 },
  noteResizeHandle: { position: 'absolute', bottom: -15, right: -15, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(59, 130, 246, 0.4)', borderWidth: 2, borderColor: 'rgba(59, 130, 246, 0.8)', elevation: 5, alignItems: 'center', justifyContent: 'center' },
  stickyNoteOnPitch: { backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 12, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.5)', elevation: 4, padding: 8, minWidth: 100 },
  stickyNoteInput: { fontWeight: 'bold', textAlign: 'center', padding: 0 },
  colorCircle: { width: 24, height: 24, borderRadius: 12 },
  fsMenuDividerVertical: { width: 1, height: 24, marginHorizontal: 10, backgroundColor: 'rgba(148,163,184,0.3)' },
  dbRoot: { flex: 1, flexDirection: 'row' },
  dbSidebar: { width: 220, borderRightWidth: 1, padding: 20 },
  dbSidebarBrand: { fontSize: 16, fontWeight: 'bold', marginTop: 8 },
  dbSidebarNavBtn: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12 },
  dbSidebarNavTxt: { fontSize: 14, fontWeight: '600', marginLeft: 12 },
  dbWorkspace: { flex: 1 },
  dbHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1 },
  dbHeaderTitles: { flex: 1 },
  dbHeaderLabel: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  dbHeaderDate: { fontSize: 20, fontWeight: 'bold' },
  dbHeaderControls: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  dbHeaderSaveBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  dbHeaderSaveBtnTxt: { color: 'white', fontWeight: 'bold', marginLeft: 6, fontSize: 13 },
  dbSection: { borderRadius: 24, padding: 18, borderWidth: 1, shadowColor: '#000', elevation: 1 },
  dbSectionTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  dbSectionLabel: { fontSize: 16, fontWeight: 'bold' },
  dbDayStrip: { gap: 10, paddingBottom: 5 },
  dbDayBtn: { width: 50, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  dbDayBtnDay: { fontSize: 18, fontWeight: 'bold' },
  dbDayBtnName: { fontSize: 10, fontWeight: 'bold' },
  dbTasksList: { gap: 10 },
  dbTaskItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 16, borderWidth: 1 },
  dbTaskCheck: { marginRight: 12 },
  dbTaskTitle: { fontSize: 14, fontWeight: '600' },
  landscapeToolboxCard: { position: 'absolute', bottom: 20, alignSelf: 'center', minWidth: 320, zIndex: 100 },
  landscapeBubbleBtn: { position: 'absolute', right: 15, bottom: 20, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', elevation: 10, zIndex: 95 },
  closeLandscapeToolbox: { alignItems: 'center', paddingHorizontal: 12 },
  eventPillCard: { flexDirection: 'row', borderRadius: 20, marginBottom: 15, overflow: 'hidden', borderWidth: 1 },
  eventPillTimeCol: { paddingVertical: 15, paddingHorizontal: 12, justifyContent: 'flex-start', alignItems: 'center', width: 65 },
  eventPillTimeTxt: { fontWeight: 'bold', fontSize: 13 },
  eventPillContent: { flex: 1, padding: 15 },
  eventPillTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  eventPillGroup: { fontSize: 13 },
  eventPillAttachment: { flexDirection: 'row', alignItems: 'center', padding: 8, borderRadius: 12, marginTop: 12, borderWidth: 1 },
  mobileActionBar: { position: 'absolute', bottom: 30, alignSelf: 'center', borderRadius: 30, flexDirection: 'row', padding: 6, elevation: 15, gap: 5, borderWidth: 1 },
  mobileSubToolbarCard: { position: 'absolute', bottom: 95, alignSelf: 'center', width: '90%', maxWidth: 400, padding: 15, borderRadius: 24, elevation: 10, borderWidth: 1, zIndex: 101 },
  libraryHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center', borderBottomWidth: 1 },
  libraryFolderGridCard: { borderRadius: 24, padding: 15, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  libraryFolderGridTitle: { fontSize: 11, fontWeight: 'bold', textAlign: 'center', marginTop: 8, height: 26 },
  libraryFolderGridDate: { fontSize: 9, textAlign: 'center' },
  libraryManagePopup: { padding: 15, borderRadius: 24, width: '90%', maxWidth: 400, borderWidth: 1 },
  manageBtn: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 16, borderBottomWidth: 1 },
  manageBtnTxt: { marginLeft: 12, fontWeight: '600' },
  libSidebarBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, marginBottom: 5 },
  globalFsCloseBtn: { position: 'absolute', right: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(239, 68, 68, 0.8)', alignItems: 'center', justifyContent: 'center', elevation: 10, zIndex: 9999 },
  tagPill: { width: 'auto', paddingHorizontal: 12, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1, marginRight: 5, marginBottom: 5 }
});