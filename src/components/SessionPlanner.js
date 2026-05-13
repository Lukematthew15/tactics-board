import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, useWindowDimensions, Platform, TextInput, Modal, ScrollView, Animated, PanResponder, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Home, Save, Printer, Pencil, Bot, MoreHorizontal, Trash2, Box, Palette, Pointer, 
  PenTool, Undo2, ChevronRight, ChevronLeft, Monitor, X, Play, PlayCircle, Eye, 
  EyeOff, Minimize2, FilePlus, Copy, RefreshCw, Layers, Target, Image as ImageIcon, 
  Users, Link, User, FlipHorizontal, Sidebar, Menu, ArrowLeft,
  Activity, Smile, FolderOutput, Zap, ZoomIn, ZoomOut, ArrowRight, Square, Maximize, Type, FileText, Share2
} from 'lucide-react-native';
import Svg, { Polyline, Polygon, Rect, G, Line as SvgLine, Circle, Path, Ellipse, Text as SvgText } from 'react-native-svg';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import PitchCanvas from './PitchCanvas';

import Pitch3D from './Pitch3D';
import PitchBackground from './PitchBackground';
import DraggableItem from './DraggableItem'; 
import AIAssistant from './AIAssistant'; 

import { db } from '../services/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const SVG_W = 1000;
const SVG_H = 666;
const MAX_SEQUENCES = 5;
const extendedColors = ['#ffffff', '#000000', '#ef4444', '#f97316', '#facc15', '#84cc16', '#10b981', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef', '#f43f5e'];

const CORNER_SUGGESTIONS = {
    technical: ['Scanning', 'Body Shape', 'First Touch', 'Passing Accuracy', 'Decision Making', 'Finishing', '1v1 Defending'],
    physical: ['Agility', 'Speed', 'Balance', 'Coordination', 'Strength', 'Endurance', 'Change of Direction'],
    psychological: ['Confidence', 'Focus', 'Resilience', 'Communication', 'Concentration', 'Emotional Control'],
    social: ['Teamwork', 'Leadership', 'Encouragement', 'Listening', 'Supporting Others', 'Respect']
};

// --- BUILT-IN SVG ICONS ---
const FlatConeIcon = ({ color, size }) => ( <Svg width={size} height={size} viewBox="0 0 24 24"><Ellipse cx="12" cy="14" rx="11" ry="4.5" fill={color} /><Path d="M 1 14 L 6 11 L 18 11 L 23 14 Z" fill={color} /><Ellipse cx="12" cy="11" rx="6" ry="2.5" fill={color} /><Ellipse cx="12" cy="11" rx="2" ry="0.8" fill="rgba(0,0,0,0.6)" /></Svg> );
const HurdleIcon = ({ color, size }) => (<Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M4 22 L4 10 L20 10 L20 22" fill="none" stroke={color} strokeWidth="3" /></Svg>);
const LadderIcon = ({ color, size }) => (<Svg width={size} height={size} viewBox="0 0 24 24"><SvgLine x1="7" y1="2" x2="7" y2="22" stroke={color} strokeWidth="2"/><SvgLine x1="17" y1="2" x2="17" y2="22" stroke={color} strokeWidth="2"/><SvgLine x1="7" y1="6" x2="17" y2="6" stroke={color} strokeWidth="2"/><SvgLine x1="7" y1="12" x2="17" y2="12" stroke={color} strokeWidth="2"/><SvgLine x1="7" y1="18" x2="17" y2="18" stroke={color} strokeWidth="2"/></Svg>);
const ShirtIcon = ({ color, size }) => (<Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M7 3 L17 3 L22 9 L18 12 L18 21 L6 21 L6 12 L2 9 Z" fill={color} stroke="rgba(0,0,0,0.2)" strokeWidth="1"/></Svg>);
const PitchIcon = ({ size, color }) => (<Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Rect x="2" y="4" width="20" height="16" rx="2" fill="#166534" stroke={color} strokeWidth="2"/><SvgLine x1="12" y1="4" x2="12" y2="20" stroke={color} strokeWidth="2"/><Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2"/></Svg>);
const GoalIcon = ({ color, size }) => (<Svg width={size} height={size * 0.75} viewBox="0 0 40 30"><Rect x="4" y="6" width="32" height="18" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeDasharray="2,2" /><SvgLine x1="12" y1="6" x2="12" y2="24" stroke="rgba(255,255,255,0.3)" strokeWidth="1" /><SvgLine x1="20" y1="6" x2="20" y2="24" stroke="rgba(255,255,255,0.3)" strokeWidth="1" /><SvgLine x1="28" y1="6" x2="28" y2="24" stroke="rgba(255,255,255,0.3)" strokeWidth="1" /><Polyline points="4,24 4,6 36,6 36,24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="square" /></Svg>);
const MiniGoalIcon = ({ color, size }) => (<Svg width={size} height={size * 0.75} viewBox="0 0 40 30"><Rect x="8" y="10" width="24" height="10" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeDasharray="2,2" /><Polyline points="8,20 8,10 32,10 32,20" fill="none" stroke={color} strokeWidth="3" strokeLinecap="square" /></Svg>);
const RealisticCone3D = ({ color, size }) => (<Svg width={size * 1.2} height={size * 1.5} viewBox="0 0 40 48" style={{ overflow: 'visible' }}><Ellipse cx="20" cy="38" rx="18" ry="6" fill="rgba(0,0,0,0.3)" /><Ellipse cx="20" cy="36" rx="18" ry="6" fill={color} /><Path d="M 2 36 L 12 22 L 28 22 L 38 36 Z" fill={color} /><Path d="M 12 22 L 20 22 L 25 36 L 10 36 Z" fill="rgba(255,255,255,0.15)" /><Ellipse cx="20" cy="22" rx="8" ry="2.5" fill={color} /><Ellipse cx="20" cy="22" rx="3" ry="1" fill="rgba(0,0,0,0.5)" /></Svg>);
const RealisticGoal3D = ({ color, size }) => (<Svg width={size * 1.5} height={size} viewBox="0 0 60 40" style={{ overflow: 'visible' }}><Path d="M 5 35 L 15 5 L 45 5 L 55 35 Z" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.5)" strokeWidth="1" strokeDasharray="2,2" /><Polyline points="5,35 15,5 45,5 55,35" fill="none" stroke="white" strokeWidth="3" strokeLinejoin="round" /><SvgLine x1="15" y1="5" x2="15" y2="35" stroke="white" strokeWidth="2" /><SvgLine x1="45" y1="5" x2="45" y2="35" stroke="white" strokeWidth="2" /><SvgLine x1="5" y1="35" x2="55" y2="35" stroke="white" strokeWidth="3" strokeLinecap="round" /></Svg>);
const RealisticMiniGoal3D = ({ color, size }) => (<Svg width={size * 1.5} height={size} viewBox="0 0 60 40" style={{ overflow: 'visible' }}><Path d="M 10 30 L 20 10 L 40 10 L 50 30 Z" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeDasharray="2,2" /><Polyline points="10,30 20,10 40,10 50,30" fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" /><SvgLine x1="10" y1="30" x2="50" y2="30" stroke={color} strokeWidth="3" strokeLinecap="round" /></Svg>);
const getPlayerTheme = (theme, teamColor) => {
    if (theme === 'Jungle') return { skin: '#78350f', shorts: teamColor, boots: '#78350f' }; // Brown monkeys wearing team-color bibs
    if (theme === 'Space') return { skin: '#f8fafc', shorts: '#f8fafc', boots: '#94a3b8' }; // White astronaut suits with moon boots
    if (theme === 'Pirates') return { skin: '#fca5a5', shorts: '#450a0a', boots: '#111111' }; // Sunburnt skin with brown trousers
    return { skin: '#f5d0b5', shorts: '#0f172a', boots: '#111111' }; // Default Grass
};

const ThemeAccessory = ({ cx, cy, theme }) => {
    if (theme === 'Space') return <Circle cx={cx} cy={cy} r={9} fill="rgba(125,211,252,0.4)" stroke="#f8fafc" strokeWidth={1.5} />;
    if (theme === 'Pirates') return <G><Path d={`M ${cx-6} ${cy-4} L ${cx+6} ${cy-4} L ${cx} ${cy-10} Z`} fill="#b91c1c" /><Circle cx={cx-2} cy={cy-1} r={1.5} fill="black" /><SvgLine x1={cx-6} y1={cy-3} x2={cx+2} y2={cy+1} stroke="black" strokeWidth={1} /></G>;
    if (theme === 'Jungle') {
        return (
            <G>
                {/* Big Monkey Ears */}
                <Circle cx={cx-6} cy={cy-1} r={3.5} fill="#78350f" />
                <Circle cx={cx+6} cy={cy-1} r={3.5} fill="#78350f" />
                <Circle cx={cx-6} cy={cy-1} r={1.5} fill="#fcd34d" />
                <Circle cx={cx+6} cy={cy-1} r={1.5} fill="#fcd34d" />
                {/* Monkey Snout */}
                <Ellipse cx={cx} cy={cy+1.5} rx={4.5} ry={3.5} fill="#fcd34d" />
                <Circle cx={cx-1.5} cy={cy+1} r={0.8} fill="#451a03" />
                <Circle cx={cx+1.5} cy={cy+1} r={0.8} fill="#451a03" />
                {/* Monkey Smile */}
                <Path d={`M ${cx-2} ${cy+3} Q ${cx} ${cy+4.5} ${cx+2} ${cy+3}`} fill="none" stroke="#451a03" strokeWidth={0.8} />
            </G>
        );
    }
    return null;
};

// --- ADVANCED DYNAMIC THEME ENGINE ---
const ThemedCharacter = ({ type, color, size, theme }) => {
    let lLeg="M23 55 L20 70", rLeg="M37 55 L40 70", lArm="M18 40 L12 55", rArm="M42 40 L48 55"; // Stand
    if (type === 'player_run') { lLeg="M23 55 L15 65 L20 75"; rLeg="M37 55 L45 65 L40 75"; lArm="M18 40 L25 50"; rArm="M42 40 L50 30"; }
    if (type === 'player_shoot') { lLeg="M23 55 L23 75"; rLeg="M37 55 L50 60 L55 50"; lArm="M18 40 L10 35"; rArm="M42 40 L50 50"; }
    if (type === 'player_gk') { lLeg="M23 55 L15 70"; rLeg="M37 55 L45 70"; lArm="M18 40 L10 25"; rArm="M42 40 L50 25"; }
    if (type === 'player_tackle') { lLeg="M23 55 L45 70"; rLeg="M37 55 L15 70"; lArm="M18 40 L10 60"; rArm="M42 40 L50 60"; }

    if (theme === 'Jungle') {
        return (
            <Svg width={size*1.5} height={size*2} viewBox="0 0 60 80" style={{ overflow: 'visible' }}>
                <Path d="M 35 50 Q 55 50 50 30" fill="none" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
                <Path d={lLeg} fill="none" stroke="#78350f" strokeWidth="5" strokeLinecap="round" /><Path d={rLeg} fill="none" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
                <Path d={lArm} fill="none" stroke="#78350f" strokeWidth="4" strokeLinecap="round" /><Path d={rArm} fill="none" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
                <Rect x="20" y="35" width="20" height="22" rx="8" fill={color} />
                <Circle cx="18" cy="22" r="6" fill="#78350f" /><Circle cx="42" cy="22" r="6" fill="#78350f" />
                <Circle cx="30" cy="22" r="14" fill="#78350f" /><Ellipse cx="30" cy="26" rx="10" ry="8" fill="#fcd34d" />
                <Circle cx="26" cy="20" r="1.5" fill="#000" /><Circle cx="34" cy="20" r="1.5" fill="#000" />
                <Path d="M 26 28 Q 30 31 34 28" fill="none" stroke="#000" strokeWidth="1" />
            </Svg>
        );
    }
    if (theme === 'Pirates') {
        return (
            <Svg width={size*1.5} height={size*2} viewBox="0 0 60 80" style={{ overflow: 'visible' }}>
                <Path d={lLeg} fill="none" stroke="#450a0a" strokeWidth="6" strokeLinecap="round" /><Path d={rLeg} fill="none" stroke="#450a0a" strokeWidth="6" strokeLinecap="round" />
                <Path d={lArm} fill="none" stroke="#fca5a5" strokeWidth="5" strokeLinecap="round" /><Path d={rArm} fill="none" stroke="#fca5a5" strokeWidth="5" strokeLinecap="round" />
                <Rect x="22" y="33" width="16" height="22" rx="4" fill="#fff" />
                <Rect x="22" y="36" width="16" height="3" fill="#ef4444" />
                <Rect x="22" y="42" width="16" height="3" fill="#ef4444" />
                <Rect x="22" y="48" width="16" height="3" fill="#ef4444" />
                <Path d="M 20 33 L 26 53 L 20 53 Z" fill={color} />
                <Path d="M 40 33 L 34 53 L 40 53 Z" fill={color} />
                <Rect x="21" y="52" width="18" height="4" fill="#111" />
                <Rect x="28" y="51" width="4" height="6" fill="#eab308" />
                <Circle cx="30" cy="24" r="10" fill="#fca5a5" />
                <Circle cx="26" cy="22" r="2.5" fill="#111" />
                <SvgLine x1="18" y1="18" x2="32" y2="25" stroke="#111" strokeWidth="1.5" />
                <Circle cx="34" cy="22" r="1.5" fill="#000" />
                <Path d="M 10 16 Q 30 -5 50 16 Q 30 22 10 16 Z" fill="#111" />
                <Circle cx="30" cy="11" r="2.5" fill="#fff" />
            </Svg>
        );
    }
    if (theme === 'Space') {
        return (
            <Svg width={size*1.5} height={size*2} viewBox="0 0 60 80" style={{ overflow: 'visible' }}>
                <Path d={lLeg} fill="none" stroke="#f8fafc" strokeWidth="7" strokeLinecap="round" /><Path d={rLeg} fill="none" stroke="#f8fafc" strokeWidth="7" strokeLinecap="round" />
                <Path d={lArm} fill="none" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" /><Path d={rArm} fill="none" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" />
                <Path d={lLeg} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeDasharray="4,4" />
                <Path d={rLeg} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeDasharray="4,4" />
                <Rect x="18" y="32" width="24" height="24" rx="6" fill="#f8fafc" /><Rect x="22" y="38" width="16" height="12" rx="3" fill={color} />
                <Circle cx="30" cy="20" r="14" fill="#f8fafc" /><Ellipse cx="30" cy="20" rx="10" ry="7" fill="#38bdf8" />
                <Path d="M 22 20 Q 30 15 38 20" fill="none" stroke="#fff" strokeWidth="1.5" />
            </Svg>
        );
    }
    return null;
}

const PlayerStanding = ({ color, size, theme = 'Grass' }) => {
    if (theme !== 'Grass') return <ThemedCharacter type="player_stand" color={color} size={size} theme={theme} />;
    const skin = "#f5d0b5"; const shorts = "#0f172a"; const boots = "#111111";
    return (<Svg width={size * 1.5} height={size * 2} viewBox="0 0 60 80" style={{ overflow: 'visible' }}><Path d="M 23 52 L 20 68 L 26 70 L 28 50 Z" fill={skin} /><Path d="M 37 52 L 40 68 L 34 70 L 32 50 Z" fill={skin} /><Path d="M 20.5 63 L 20 68 L 26 70 L 25.5 64 Z" fill="#ffffff" /><Path d="M 39.5 63 L 40 68 L 34 70 L 34.5 64 Z" fill="#ffffff" /><Ellipse cx="23" cy="71" rx="5" ry="2.5" fill={boots} /><Ellipse cx="37" cy="71" rx="5" ry="2.5" fill={boots} /><Path d="M 17 28 L 12 42 L 16 44 L 21 32 Z" fill={skin} /><Path d="M 43 28 L 48 42 L 44 44 L 39 32 Z" fill={skin} /><Path d="M 23 44 L 37 44 L 39 54 L 31 52 L 30 48 L 29 52 L 21 54 Z" fill={shorts} /><Path d="M 20 18 Q 30 14 40 18 L 45 24 L 41 30 L 37 26 L 36 44 L 24 44 L 23 26 L 19 30 L 15 24 Z" fill={color} /><Path d="M 30 15 Q 35 15 40 18 L 45 24 L 41 30 L 37 26 L 36 44 L 30 44 Z" fill="rgba(0,0,0,0.15)" /><Circle cx="30" cy="12" r="6" fill={skin} /></Svg>);
};

const PlayerRunning = ({ color, size, theme = 'Grass' }) => {
    if (theme !== 'Grass') return <ThemedCharacter type="player_run" color={color} size={size} theme={theme} />;
    const skin = "#f5d0b5"; const shorts = "#0f172a"; const boots = "#111111";
    return (<Svg width={size * 1.5} height={size * 2} viewBox="0 0 60 80" style={{ overflow: 'visible' }}><Path d="M 38 28 L 46 22 L 50 26 L 42 32 Z" fill={skin} /><Path d="M 30 52 L 38 64 L 42 62 L 36 48 Z" fill={skin} /><Path d="M 35 58 L 38 64 L 42 62 L 39 56 Z" fill="#ffffff" /><Ellipse cx="40" cy="64" rx="5" ry="2.5" fill={boots} rotation="-30" origin="40, 64" /><Path d="M 23 48 L 14 58 L 18 64 L 28 50 Z" fill={skin} /><Path d="M 16 56 L 14 58 L 18 64 L 21 61 Z" fill="#ffffff" /><Ellipse cx="16" cy="62" rx="5" ry="2.5" fill={boots} rotation="20" origin="16, 62" /><Path d="M 23 44 L 33 44 L 36 50 L 30 52 L 28 48 L 20 50 Z" fill={shorts} /><Path d="M 24 18 Q 32 15 38 19 L 45 25 L 40 30 L 36 28 L 33 44 L 23 44 L 23 28 L 17 30 L 15 22 Z" fill={color} /><Path d="M 31 16 Q 35 16 38 19 L 45 25 L 40 30 L 36 28 L 33 44 L 28 44 Z" fill="rgba(0,0,0,0.15)" /><Path d="M 17 30 L 10 38 L 14 42 L 21 34 Z" fill={skin} /><Circle cx="33" cy="12" r="6" fill={skin} /></Svg>);
};

const PlayerShooting = ({ color, size, theme = 'Grass' }) => {
    if (theme !== 'Grass') return <ThemedCharacter type="player_shoot" color={color} size={size} theme={theme} />;
    const skin = "#f5d0b5"; const shorts = "#0f172a"; const boots = "#111111";
    return (<Svg width={size * 1.8} height={size * 2} viewBox="0 0 70 80" style={{ overflow: 'visible' }}><Path d="M 24 24 L 8 18 L 10 14 L 28 20 Z" fill={skin} /><Path d="M 44 26 L 54 32 L 50 38 L 40 32 Z" fill={skin} /><Path d="M 28 48 L 22 66 L 28 68 L 34 50 Z" fill={skin} /><Path d="M 23.5 60 L 22 66 L 28 68 L 29.5 62 Z" fill="#ffffff" /><Ellipse cx="25" cy="69" rx="5" ry="2.5" fill={boots} /><Path d="M 38 46 Q 50 40 60 28 L 54 24 Q 46 36 34 42 Z" fill={skin} /><Path d="M 48.5 36 L 60 28 L 54 24 L 43.5 31 Z" fill="#ffffff" /><Ellipse cx="58" cy="25" rx="5" ry="2.5" fill={boots} rotation="-45" origin="58, 25" /><Path d="M 26 44 L 40 42 L 44 50 L 36 50 L 32 46 L 24 52 Z" fill={shorts} /><Path d="M 26 20 Q 36 16 44 22 L 48 28 L 44 32 L 38 30 L 36 44 L 26 44 L 26 30 L 20 28 L 18 22 Z" fill={color} /><Path d="M 34 18 Q 39 18 44 22 L 48 28 L 44 32 L 38 30 L 36 44 L 31 44 Z" fill="rgba(0,0,0,0.15)" /><Circle cx="35" cy="13" r="6" fill={skin} /></Svg>);
};

const PlayerGK = ({ color, size, theme = 'Grass' }) => {
    if (theme !== 'Grass') return <ThemedCharacter type="player_gk" color={color} size={size} theme={theme} />;
    const skin = "#f5d0b5"; const shorts = "#0f172a"; const boots = "#111111";
    return (<Svg width={size * 1.5} height={size * 2} viewBox="0 0 60 80" style={{ overflow: 'visible' }}><Path d="M 23 52 L 16 66 L 22 68 L 28 50 Z" fill={skin} /><Path d="M 37 52 L 44 66 L 38 68 L 32 50 Z" fill={skin} /><Path d="M 18 61 L 16 66 L 22 68 L 24 63 Z" fill="#ffffff" /><Path d="M 42 61 L 44 66 L 38 68 L 36 63 Z" fill="#ffffff" /><Ellipse cx="19" cy="68" rx="5" ry="2.5" fill={boots} /><Ellipse cx="41" cy="68" rx="5" ry="2.5" fill={boots} /><Path d="M 18 28 L 10 40 L 14 44 L 22 34 Z" fill={skin} /><Path d="M 42 28 L 50 40 L 46 44 L 38 34 Z" fill={skin} /><Circle cx="12" cy="42" r="4.5" fill="#ea580c" /><Circle cx="48" cy="42" r="4.5" fill="#ea580c" /><Path d="M 23 44 L 37 44 L 41 54 L 33 52 L 30 48 L 27 52 L 19 54 Z" fill={shorts} /><Path d="M 20 18 Q 30 14 40 18 L 45 24 L 41 30 L 37 26 L 36 44 L 24 44 L 23 26 L 19 30 L 15 24 Z" fill={color} /><Path d="M 30 15 Q 35 15 40 18 L 45 24 L 41 30 L 37 26 L 36 44 L 30 44 Z" fill="rgba(0,0,0,0.15)" /><Circle cx="30" cy="12" r="6" fill={skin} /></Svg>);
};

const PlayerTackle = ({ color, size, theme = 'Grass' }) => {
    if (theme !== 'Grass') return <ThemedCharacter type="player_tackle" color={color} size={size} theme={theme} />;
    const skin = "#f5d0b5"; const shorts = "#0f172a"; const boots = "#111111";
    return (<Svg width={size * 1.8} height={size * 2} viewBox="0 0 70 80" style={{ overflow: 'visible' }}><Path d="M 22 34 L 12 44 L 16 48 L 26 38 Z" fill={skin} /><Path d="M 48 34 L 58 44 L 54 48 L 44 38 Z" fill={skin} /><Path d="M 28 54 L 18 68 L 24 70 L 32 54 Z" fill={skin} /><Path d="M 42 54 L 52 68 L 46 70 L 38 54 Z" fill={skin} /><Path d="M 21 63 L 18 68 L 24 70 L 27 65 Z" fill="#ffffff" /><Path d="M 49 63 L 52 68 L 46 70 L 43 65 Z" fill="#ffffff" /><Ellipse cx="21" cy="70" rx="5" ry="2.5" fill={boots} rotation="15" origin="21, 70" /><Ellipse cx="49" cy="70" rx="5" ry="2.5" fill={boots} rotation="-15" origin="49, 70" /><Path d="M 30 46 L 40 46 L 46 56 L 38 56 L 35 50 L 32 56 L 24 56 Z" fill={shorts} /><Path d="M 24 22 Q 35 18 46 22 L 52 28 L 48 34 L 42 30 L 38 46 L 32 46 L 28 30 L 22 34 L 18 28 Z" fill={color} /><Path d="M 35 19 Q 41 19 46 22 L 52 28 L 48 34 L 42 30 L 38 46 L 35 46 Z" fill="rgba(0,0,0,0.15)" /><Circle cx="35" cy="14" r="6" fill={skin} /></Svg>);
};

// Layout-aware Theme Lines with Custom Background Aesthetics
const ThemeLines = ({ themeColor, isDashed, layoutType, pitchTheme }) => {
    // CRITICAL SVG FIX: Spreading conditionally prevents passing 'undefined' into strokeDasharray, which causes infinite loops!
    const dashProps = isDashed ? { strokeDasharray: "15,10" } : {};
    
    return (
        <Svg width="100%" height="100%" viewBox="0 0 1000 666" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
            {/* AESTHETIC BACKGROUNDS */}
            {pitchTheme === 'Space' && (
                <G fill="#ffffff" opacity="0.4">
                    <Circle cx="150" cy="100" r="3" /> <Circle cx="850" cy="200" r="2" /> <Circle cx="300" cy="500" r="4" />
                    <Circle cx="900" cy="550" r="2" /> <Circle cx="500" cy="150" r="1.5" /> <Circle cx="150" cy="600" r="3" />
                    <Circle cx="700" cy="80" r="2.5" /> <Circle cx="400" cy="300" r="2" /> <Circle cx="600" cy="500" r="3" />
                </G>
            )}
            {pitchTheme === 'Pirates' && (
                <G opacity="0.25">
                    <Path d="M 800 500 L 880 580 M 880 500 L 800 580" stroke="#78350f" strokeWidth="12" strokeLinecap="round" />
                    <Path d="M 150 150 Q 250 350 450 200 T 750 450" fill="none" stroke="#78350f" strokeWidth="6" {...(isDashed ? { strokeDasharray: "15,15" } : {})} />
                    <Circle cx="150" cy="500" r="40" fill="none" stroke="#78350f" strokeWidth="4" />
                    <Path d="M 150 440 L 160 500 L 150 560 L 140 500 Z" fill="#78350f" />
                    <Path d="M 90 500 L 150 490 L 210 500 L 150 510 Z" fill="#78350f" />
                </G>
            )}
            {pitchTheme === 'Jungle' && (
                <G stroke="#4d7c0f" strokeWidth="16" fill="none" strokeLinecap="round" opacity="0.5">
                    <Path d="M -20 -20 Q 100 150 -20 300 T -20 700" />
                    <Path d="M 1020 -20 Q 900 150 1020 350 T 1020 700" />
                    <Path d="M -20 -20 Q 250 80 500 -20 T 1020 -20" />
                    <Path d="M -20 680 Q 300 600 500 680 T 1020 680" />
                </G>
            )}

            <Rect x="40" y="40" width="920" height="586" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
            
            {(layoutType === 0 || layoutType === undefined) && (
                <G>
                    <SvgLine x1="500" y1="40" x2="500" y2="626" stroke={themeColor} strokeWidth="4" {...dashProps} />
                    <Circle cx="500" cy="333" r="100" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
                    <Circle cx="500" cy="333" r="5" fill={themeColor} />
                    <Rect x="40" y="183" width="160" height="300" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
                    <Rect x="40" y="258" width="50" height="150" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
                    <Rect x="800" y="183" width="160" height="300" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
                    <Rect x="910" y="258" width="50" height="150" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
                </G>
            )}

            {layoutType === 1 && (
                <G>
                    <SvgLine x1="40" y1="333" x2="960" y2="333" stroke={themeColor} strokeWidth="4" {...dashProps} />
                    <Rect x="350" y="40" width="300" height="150" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
                    <Circle cx="500" cy="333" r="100" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
                </G>
            )}

            {layoutType === 2 && (
                <G>
                    <SvgLine x1="500" y1="40" x2="500" y2="626" stroke={themeColor} strokeWidth="4" {...dashProps} />
                    <Rect x="40" y="183" width="160" height="300" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
                    <Rect x="40" y="258" width="50" height="150" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
                </G>
            )}

            {layoutType === 3 && (
                <G>
                    <SvgLine x1="500" y1="40" x2="500" y2="626" stroke={themeColor} strokeWidth="4" {...dashProps} />
                    <Rect x="800" y="183" width="160" height="300" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
                    <Rect x="910" y="258" width="50" height="150" fill="none" stroke={themeColor} strokeWidth="4" {...dashProps} />
                </G>
            )}
        </Svg>
    );
};

export default function SessionPlanner({ theme, isDarkMode, toggleTheme, onNavigate, sessionId, initialAIOpen = false, currentUser, pendingAiDrill, clearPendingAiDrill, isOnline = true, onFullscreenChange }) {
  const { width, height } = useWindowDimensions();
  let isDesktop = width > 1024; // Changed to 'let' so we can override it for printing
  const plannerRef = useRef(null);
  const canvasStageRef = useRef(null); // ⚡ NEW: Reference to export the canvas

  // CRITICAL FIX: Moved SubMenuWrapper INSIDE SessionPlanner so it can correctly access the 'theme' prop!
  const SubMenuWrapper = ({ children, isColor, isDesktop = true }) => {
      return (
          <View style={[isDesktop ? { width: 220, borderRadius: 12, borderWidth: 1, overflow: 'hidden', elevation: 10, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4 } : styles.inlineSubMenu, { backgroundColor: theme.surface, borderColor: theme.border }, isColor && isDesktop && { width: 180 }]}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: isDesktop ? 15 : 10, gap: isDesktop ? 15 : 10, justifyContent: 'center' }}>
                  {children}
              </View>
          </View>
      );
  };

  // pitchLayout state removed (now handled per-phase below)

  const [is3D, setIs3D] = useState(false);
  const [is3DDrawingMode, setIs3DDrawingMode] = useState(false);
  const [drawnPaths3D, setDrawnPaths3D] = useState([]); // THE FIX: Ephemeral state for 3D presentation drawing
  const [pitchRotation, setPitchRotation] = useState(0);
  const [isPitchRotatingMode, setIsPitchRotatingMode] = useState(false);
  const [isZoomPanMode, setIsZoomPanMode] = useState(false);
  const [isFlattenedForExport, setIsFlattenedForExport] = useState(false); // THE FIX: State to protect screenshots
  const [pitchPan, setPitchPan] = useState({ x: 0, y: 0 });
  const [clear3DTrigger, setClear3DTrigger] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [userItemScale, setUserItemScale] = useState(1); // NEW: User's custom scale preference
  
  const [pitchTheme, setPitchTheme] = useState('Grass'); 
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const themesList = ['Grass', 'Space', 'Pirates', 'Jungle'];

  const [selectedTool, setSelectedTool] = useState('select');
  const [selectedColor, setSelectedColor] = useState('#ffffff');
  const [activeConeType, setActiveConeType] = useState('flat');
  const [lineThickness, setLineThickness] = useState(2); 
  const [textStyle, setTextStyle] = useState('solid'); 
  
  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [selectionBox, setSelectionBox] = useState(null);
  const [isEditMenuMinimized, setIsEditMenuMinimized] = useState(false);

  const [activeSequence, setActiveSequence] = useState(1);
  const [showAnimLines, setShowAnimLines] = useState(false);

  const [printMode, setPrintMode] = useState(false); 
  if (printMode) isDesktop = true; // <--- TRICKS THE APP INTO FULL DESKTOP LAYOUT FOR THE PDF
  const [isAIOpen, setIsAIOpen] = useState(initialAIOpen);
  const [aiItemContext, setAiItemContext] = useState(null); // NEW: Context wand memory
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [mobileSubMenu, setMobileSubMenu] = useState(null);
  
  const [showMobileNotesModal, setShowMobileNotesModal] = useState(false);
  
  const [isDraggingItem, setIsDraggingItem] = useState(false);
  const [draggingPath, setDraggingPath] = useState(null);

const [isAppFullscreen, setIsAppFullscreen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState('normal'); 
  const [sidebarTab, setSidebarTab] = useState('details'); 
  const [rightSidebarTab, setRightSidebarTab] = useState('notes'); // <-- THIS FIXES THE CRASH
  const [showExitModal, setShowExitModal] = useState(false);
  const [mobileEdit, setMobileEdit] = useState({ visible: false, key: '', title: '', text: '', isGlobal: false });
  
  const [isPresenting, setIsPresenting] = useState(false);
  const [presPhaseIndex, setPresPhaseIndex] = useState(0);
  const [showPresNotes, setShowPresNotes] = useState(false);
  const [timerSecs, setTimerSecs] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const phaseOrder = ['warmup', 'technical', 'tactical', 'game'];

  const [isPlayingAnimation, setIsPlayingAnimation] = useState(false);
  const [animSpeed, setAnimSpeed] = useState(1); 
  const cycleAnimSpeed = () => { setAnimSpeed(prev => prev === 1 ? 2 : (prev === 2 ? 0.5 : 1)); };

  const [showChaosModal, setShowChaosModal] = useState(false);
  const [chaosCount, setChaosCount] = useState('12');

  // --- RESTORED MISSING STATES ---
  const [presentationStep, setPresentationStep] = useState(0);
  const stepAnim = useRef(new Animated.Value(0)).current;
  const [currentPath, setCurrentPath] = useState(null);
  // -------------------------------

  const [globalNotes, setGlobalNotes] = useState({ technical: '', physical: '', psychological: '', social: '', reflection: '', duration: '1 hr', players: '', age: '', medical: '', ability: 'Various' });
  const [sessionTitle, setSessionTitle] = useState('Untitled Session');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(sessionId); 

  // Default to layout 4 (Clean green pitch with white border)
  const createEmptyPhase = () => ({ items: [], paths: [], notes: { instructions: '', coachingPoints: '' }, pitchLayout: 4 });
  
  const [phases, setPhases] = useState({ 
      warmup: { name: 'Arrival Activity', ...createEmptyPhase() }, 
      technical: { name: 'Warm Up', ...createEmptyPhase() }, 
      tactical: { name: 'Main Body', ...createEmptyPhase() }, 
      game: { name: 'Conditioned Game', ...createEmptyPhase() } 
  });
  
  const [activePhase, setActivePhase] = useState('document');
  const [history, setHistory] = useState({ past: [], future: [] });
  const [phaseImages, setPhaseImages] = useState({}); // Stores the exact screen grabs!
  
  // ⚡ HIGH-DEF SCREEN GRABS FOR DOCUMENT VIEW (Bypasses CSS Matrix Bugs!)
  const captureCurrentPhase = async () => {
      if (Platform.OS !== 'web' || activePhase === 'document') return;
      try {
          const element = document.getElementById('pitch-export-area');
          if (element) {
              // Temporarily reset pan/zoom for a clean, centered capture
              const oldZoom = zoomLevel;
              const oldPan = pitchPan;
              setZoomLevel(1);
              setPitchPan({ x: 0, y: 0 });
              
              await new Promise(res => setTimeout(res, 50)); // Allow render
              
              const canvas = await html2canvas(element, { 
                  scale: 2, 
                  useCORS: true, 
                  backgroundColor: window.getComputedStyle(element).backgroundColor,
                  logging: false
              });
              
              setPhaseImages(prev => ({ ...prev, [activePhase]: canvas.toDataURL('image/jpeg', 0.9) }));
              
              // Restore user's pan/zoom
              setZoomLevel(oldZoom);
              setPitchPan(oldPan);
          }
      } catch (e) { console.error("Capture Error:", e); }
  };

  const handlePhaseSwitch = async (newPhase) => { 
      await captureCurrentPhase();
      setActivePhase(newPhase); 
  };
  
  const generateDocument = async () => { 
      await captureCurrentPhase();
      handlePhaseSwitch('document'); 
  };

  // CRITICAL FIX: We must use 'useMemo' here so React doesn't generate a brand new empty array '[]' 
  // 60 times a second when the Document view is active, which triggers the infinite stack size error!
  const activeItems = useMemo(() => activePhase === 'document' ? [] : (phases[activePhase]?.items || []), [activePhase, phases]);
  const activePaths = useMemo(() => activePhase === 'document' ? [] : (phases[activePhase]?.paths || []), [activePhase, phases]);

  // Dynamically get the pitch layout for whichever phase you are currently viewing
  const pitchLayout = activePhase === 'document' ? 4 : (phases[activePhase]?.pitchLayout !== undefined ? phases[activePhase].pitchLayout : 4);
  
  // This updates the pitch layout ONLY for the drill you are currently editing
  const cyclePitchLayout = () => {
      if (activePhase === 'document') return;
      pushHistory();
      setPhases(prev => {
          const currentLayout = prev[activePhase]?.pitchLayout !== undefined ? prev[activePhase].pitchLayout : 4;
          return {
              ...prev,
              [activePhase]: { ...prev[activePhase], pitchLayout: (currentLayout + 1) % 5 }
          };
      });
  };

  const copyToNextPhase = () => {
      const currentIndex = phaseOrder.indexOf(activePhase);
      if (currentIndex < 0 || currentIndex >= phaseOrder.length - 1) {
          alert("You are on the last phase! Cannot duplicate forward.");
          return;
      }
      const nextPhase = phaseOrder[currentIndex + 1];
      if (window.confirm(`Copy all players and equipment from ${phases[activePhase].name} to ${phases[nextPhase].name}? This will overwrite the pitch for the next drill.`)) {
          pushHistory();
          setPhases(prev => ({
              ...prev,
              [nextPhase]: {
                  ...prev[nextPhase],
                  // Create fresh IDs so the new items don't tangle with the old ones
                  items: JSON.parse(JSON.stringify(prev[activePhase].items || [])).map(item => ({...item, id: `dup_${Date.now()}_${Math.random()}`})),
                  paths: JSON.parse(JSON.stringify(prev[activePhase].paths || [])).map(path => ({...path, id: `dup_${Date.now()}_${Math.random()}`})),
                  pitchLayout: prev[activePhase].pitchLayout
              }
          }));
          handlePhaseSwitch(nextPhase);
      }
  };

  const [pitchDims, setPitchDims] = useState({ width: 1000, height: 666 });
  const [isInitialized, setIsInitialized] = useState(false);

  

  const coachName = currentUser?.username || (currentUser?.email ? currentUser.email.split('@')[0] : 'Coach');
  const dateString = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

 // Default position centered on screen
  const editMenuPan = useRef(new Animated.ValueXY({ x: 300, y: 300 })).current;
  const panValue = useRef({ x: 300, y: 300 });

  useEffect(() => {
      const listenerId = editMenuPan.addListener((value) => { panValue.current = value; });
      return () => { editMenuPan.removeListener(listenerId); };
  }, [editMenuPan]);

const panResponder = useRef(
      PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onStartShouldSetPanResponderCapture: () => false,
          onMoveShouldSetPanResponder: () => true,
          onMoveShouldSetPanResponderCapture: () => false,
          onPanResponderGrant: () => {
              editMenuPan.setOffset({ x: panValue.current.x, y: panValue.current.y });
              editMenuPan.setValue({ x: 0, y: 0 });
          },
          onPanResponderMove: Animated.event([null, { dx: editMenuPan.x, dy: editMenuPan.y }], { useNativeDriver: false }),
          onPanResponderRelease: () => {
              editMenuPan.flattenOffset();
          }
      })
  ).current;

  useEffect(() => {
      // Load User Item Scale Preference globally
      AsyncStorage.getItem('@user_item_scale').then(val => { if (val) setUserItemScale(parseFloat(val)); }).catch(()=>{});

      let loaded = false;
      if (Platform.OS === 'web') {
          const webDraft = window.localStorage.getItem('@draft_session');
          if (webDraft && !sessionId) {
              const d = JSON.parse(webDraft);
              setPhases(d.phases); setGlobalNotes(d.globalNotes || { technical: '', physical: '', psychological: '', social: '', reflection: '', duration: '1 hr', players: '', age: '', medical: '', ability: 'Various' }); setSessionTitle(d.title); setCurrentSessionId(d.id);
              setIsInitialized(true); loaded = true;
          }
      }
      if (!loaded) loadSession();
  }, []);

  useEffect(() => {
      if (isInitialized) {
          const draftData = { id: currentSessionId || 'draft', title: sessionTitle, phases: phases, globalNotes: { ...globalNotes, pitchTheme }, isDraft: true };
          if (Platform.OS === 'web') window.localStorage.setItem('@draft_session', JSON.stringify(draftData));
          AsyncStorage.setItem('@draft_session', JSON.stringify(draftData)).catch(()=>{});
      }
  }, [phases, globalNotes, sessionTitle, currentSessionId, isInitialized]);

  const handleExitAction = async (action) => {
      if (action === 'save') { await handleSave(); onNavigate('home'); }
      else if (action === 'discard') { 
          await AsyncStorage.removeItem('@draft_session'); 
          if (Platform.OS === 'web') window.localStorage.removeItem('@draft_session'); 
          onNavigate('home'); 
      }
      else if (action === 'minimize') { onNavigate('home'); } 
  };

  const handleStartNew = () => {
      if (window.confirm("Start a blank session? Unsaved changes will be lost.")) {
          pushHistory();
          setPhaseImages({}); // CRITICAL FIX: Wipes out the old screen grabs!
          setPhases({ warmup: { name: 'Arrival Activity', ...createEmptyPhase() }, technical: { name: 'Warm Up', ...createEmptyPhase() }, tactical: { name: 'Main Body', ...createEmptyPhase() }, game: { name: 'Conditioned Game', ...createEmptyPhase() } });
          setGlobalNotes({ technical: '', physical: '', psychological: '', social: '', reflection: '', duration: '1 hr', players: '', age: '', medical: '', ability: 'Various' });
          setSessionTitle('Untitled Session');
          setCurrentSessionId(Date.now().toString());
          setActivePhase('document');
          AsyncStorage.removeItem('@draft_session').catch(()=>{}); 
          if (Platform.OS === 'web') window.localStorage.removeItem('@draft_session');
      }
  }

  useEffect(() => {
      let interval = null;
      if (isTimerRunning) interval = setInterval(() => setTimerSecs(s => s + 1), 1000);
      else clearInterval(interval);
      return () => clearInterval(interval);
  }, [isTimerRunning]);

  useEffect(() => {
      const handleFsChange = () => { 
          const isFs = !!document.fullscreenElement || !!document.webkitFullscreenElement;
          setIsAppFullscreen(isFs); 
          if (onFullscreenChange) onFullscreenChange(isFs);
      };
      if (Platform.OS === 'web') { document.addEventListener('fullscreenchange', handleFsChange); return () => document.removeEventListener('fullscreenchange', handleFsChange); }
  }, []);

  const handleSetViewMode = async () => {
      const isEnteringFullscreen = !isAppFullscreen;
      if (Platform.OS === 'web') {
          const elem = document.documentElement; 
          
          if (!document.fullscreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement) {
              if (elem.requestFullscreen) { await elem.requestFullscreen().catch(e => console.log(e)); } 
              else if (elem.webkitRequestFullscreen) { elem.webkitRequestFullscreen(); } 
              else if (elem.msRequestFullscreen) { elem.msRequestFullscreen(); }
              
              if (!isDesktop) {
                  try { if (window.screen && window.screen.orientation && window.screen.orientation.lock) { await window.screen.orientation.lock('landscape'); } } catch(e) {}
              }
          } else {
              if (document.exitFullscreen) { await document.exitFullscreen().catch(e => console.log(e)); } 
              else if (document.webkitExitFullscreen) { document.webkitExitFullscreen(); } 
              else if (document.msExitFullscreen) { document.msExitFullscreen(); }
              
              if (!isDesktop) {
                  try { if (window.screen && window.screen.orientation && window.screen.orientation.unlock) { window.screen.orientation.unlock(); } } catch(e) {}
              }
          }
      }
      
      setIsAppFullscreen(isEnteringFullscreen);
      if (onFullscreenChange) onFullscreenChange(isEnteringFullscreen);
      
      if (isEnteringFullscreen) {
          setSidebarMode('hidden');
          if (activePhase === 'document') setActivePhase('warmup');
      } else {
          setSidebarMode('normal');
      }
  };

const toggle3D = () => {
      setIs3D(prev => !prev);
      setIs3DDrawingMode(false); 
      setIsPitchRotatingMode(false);
      setPitchRotation(0); // CRITICAL FIX: Synchronizes the 2D and 3D perspectives
      setSelectedTool('select'); 
  };

  const formatTime = (s) => { const m = Math.floor(s/60); const sec = s%60; return `${m.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`; };
  // --- RESTORED MISSING FUNCTIONS ---
  const startPresentation = () => {
      setIsPresenting(true);
      setPresPhaseIndex(0);
      setActivePhase(phaseOrder[0]);
      setPresentationStep(0);
      setTimerSecs(0);
      setIsTimerRunning(true);
      setSidebarMode('hidden');
  };

  const nextSlide = () => {
      if (presPhaseIndex < phaseOrder.length - 1) {
          const nextIdx = presPhaseIndex + 1;
          setPresPhaseIndex(nextIdx);
          setActivePhase(phaseOrder[nextIdx]);
          setPresentationStep(0);
      }
  };

  const prevSlide = () => {
      if (presPhaseIndex > 0) {
          const prevIdx = presPhaseIndex - 1;
          setPresPhaseIndex(prevIdx);
          setActivePhase(phaseOrder[prevIdx]);
          setPresentationStep(0);
      }
  };

  const applyChaos = () => {
      alert(`Session adapted for ${chaosCount} players!`);
      setShowChaosModal(false);
  };
  // ----------------------------------

  

  // UPGRADED PDF GENERATOR: Fixed squishing, true light-theme background, and theme handling
  const handleExportPDF = async () => {
      if (Platform.OS !== 'web') return;
      setPrintMode(true); 
      let toggledTheme = false;
      
      try {
          // Safely handle dark mode toggle
              if (isDarkMode && toggleTheme) {
                  toggleTheme(false); // Explicitly force Light Mode
                  toggledTheme = true;
              }
          
          // CRITICAL: Always wait for React to finish rendering the PrintMode layout to the DOM!
          // Skipping this when already in light mode caused flexboxes to squish and overlap.
          await new Promise(resolve => setTimeout(resolve, 1200)); 

          const page1 = document.getElementById('pdf-page-1');
          const page2 = document.getElementById('pdf-page-2');
          if (!page1 || !page2) {
              alert("Document layout error."); 
              return;
          }

          // Temporarily force the pages to a desktop width so flexboxes don't collapse
          const originalWidth1 = page1.style.width;
          const originalWidth2 = page2.style.width;
          page1.style.width = '1000px';
          page2.style.width = '1000px';

          // Read the actual computed light-theme color of the page
          const bgColor = window.getComputedStyle(page1).backgroundColor || '#ffffff';

          const canvasOpts = { scale: 2, useCORS: true, backgroundColor: bgColor, logging: false };
          const canvas1 = await html2canvas(page1, canvasOpts);
          const canvas2 = await html2canvas(page2, canvasOpts);

          // Restore original widths immediately after capture
          page1.style.width = originalWidth1;
          page2.style.width = originalWidth2;

          const pdf = new jsPDF('p', 'mm', 'a4');
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pageHeight = pdf.internal.pageSize.getHeight();
          
          // Helper to set the exact background color for the PDF pages
          const applyPdfBackground = () => {
              const rgbMatch = bgColor.match(/\d+/g);
              if (rgbMatch && rgbMatch.length >= 3) {
                  pdf.setFillColor(parseInt(rgbMatch[0]), parseInt(rgbMatch[1]), parseInt(rgbMatch[2]));
              } else {
                  pdf.setFillColor(255, 255, 255);
              }
              pdf.rect(0, 0, pdfWidth, pageHeight, 'F'); 
          };

          const margin = 12; 
          const renderWidth = pdfWidth - (margin * 2);

          // Page 1: Header + Warmup + Technical
          const imgHeight1 = (canvas1.height * renderWidth) / canvas1.width;
          applyPdfBackground(); // Paint Page 1 background
          pdf.addImage(canvas1.toDataURL('image/jpeg', 0.95), 'JPEG', margin, margin, renderWidth, imgHeight1);

          // Page 2: Tactical + Game + Corners + Feedback
          pdf.addPage();
          const imgHeight2 = (canvas2.height * renderWidth) / canvas2.width;
          applyPdfBackground(); // CRITICAL FIX: jsPDF wipes memory on new pages. Paint Page 2 background!
          pdf.addImage(canvas2.toDataURL('image/jpeg', 0.95), 'JPEG', margin, margin, renderWidth, imgHeight2);

          const safeTitle = sessionTitle ? sessionTitle.replace(/[^a-zA-Z0-9]/g, '_') : 'Session_Plan';
          pdf.save(`${safeTitle}.pdf`);

      } catch (error) {
          console.error("PDF Error:", error);
          alert("Failed to generate PDF.");
      } finally {
              setPrintMode(false);
              if (toggledTheme && toggleTheme) {
                  setTimeout(() => { toggleTheme(true); }, 500); // Explicitly force back to Dark Mode
              }
          }
  };

const handleShareDocument = async () => {
      if (Platform.OS !== 'web') return;
      setPrintMode(true); 
      let toggledTheme = false;
      
      try {
          // Force light mode so the PDF is clean
          if (isDarkMode && toggleTheme) {
              toggleTheme(false); 
              toggledTheme = true;
          }
          
          await new Promise(resolve => setTimeout(resolve, 1200)); 

          const page1 = document.getElementById('pdf-page-1');
          const page2 = document.getElementById('pdf-page-2');
          if (!page1 || !page2) {
              alert("Document layout error."); 
              return;
          }

          // Temporarily force desktop width to prevent mobile flexbox squishing
          const originalWidth1 = page1.style.width;
          const originalWidth2 = page2.style.width;
          page1.style.width = '1000px';
          page2.style.width = '1000px';

          const bgColor = window.getComputedStyle(page1).backgroundColor || '#ffffff';
          const canvasOpts = { scale: 2, useCORS: true, backgroundColor: bgColor, logging: false };
          const canvas1 = await html2canvas(page1, canvasOpts);
          const canvas2 = await html2canvas(page2, canvasOpts);

          // Restore widths
          page1.style.width = originalWidth1;
          page2.style.width = originalWidth2;

          const pdf = new jsPDF('p', 'mm', 'a4');
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pageHeight = pdf.internal.pageSize.getHeight();
          
          const applyPdfBackground = () => {
              const rgbMatch = bgColor.match(/\d+/g);
              if (rgbMatch && rgbMatch.length >= 3) {
                  pdf.setFillColor(parseInt(rgbMatch[0]), parseInt(rgbMatch[1]), parseInt(rgbMatch[2]));
              } else {
                  pdf.setFillColor(255, 255, 255);
              }
              pdf.rect(0, 0, pdfWidth, pageHeight, 'F'); 
          };

          const margin = 12; 
          const renderWidth = pdfWidth - (margin * 2);

          // Compile Page 1
          const imgHeight1 = (canvas1.height * renderWidth) / canvas1.width;
          applyPdfBackground();
          pdf.addImage(canvas1.toDataURL('image/jpeg', 0.95), 'JPEG', margin, margin, renderWidth, imgHeight1);

          // Compile Page 2
          pdf.addPage();
          const imgHeight2 = (canvas2.height * renderWidth) / canvas2.width;
          applyPdfBackground();
          pdf.addImage(canvas2.toDataURL('image/jpeg', 0.95), 'JPEG', margin, margin, renderWidth, imgHeight2);

          // Generate Blob instead of downloading
          const pdfBlob = pdf.output('blob');
          const safeTitle = sessionTitle ? sessionTitle.replace(/[^a-zA-Z0-9]/g, '_') : 'Session_Plan';
          const fileName = `${safeTitle}.pdf`;

          const file = new File([pdfBlob], fileName, { type: 'application/pdf' });
          
          // Trigger Native Share Sheet
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
              await navigator.share({
                  files: [file],
                  title: sessionTitle || 'Session Plan',
                  text: 'Check out this session plan!'
              });
          } else {
              // Fallback for unsupported devices (downloads directly)
              pdf.save(fileName);
              alert("Native share not fully supported on this device. The PDF has been downloaded instead.");
          }

   } catch (error) {
          console.error("Share Error:", error);
          alert("Failed to share document.");
      } finally {
          setPrintMode(false);
          if (toggledTheme && toggleTheme) {
              setTimeout(() => { toggleTheme(true); }, 500); // Force back to Dark Mode
          }
      }
  };

  // ⚡ HIDDEN-PITCH HIGH-RES JPG EXPORT
  const exportToJPEG = async () => {
      if (Platform.OS !== 'web') return;
      try {
          const isPitch = activePhase !== 'document';
          // If we are exporting a pitch, target the pristine hidden pitch instead of the live view.
          const elementId = isPitch ? 'hidden-export-pitch' : 'session-document-root';
          const element = document.getElementById(elementId);
          
          if (!element) return;
          
          const canvas = await html2canvas(element, { 
              scale: 2.5, 
              useCORS: true, 
              backgroundColor: window.getComputedStyle(element).backgroundColor 
          });
          
          const link = document.createElement('a');
          link.download = `${sessionTitle || 'Session_Plan'}.jpg`;
          link.href = canvas.toDataURL('image/jpeg', 0.95);
          link.click();
      } catch (e) {
          console.error("Export Error:", e);
      }
  };

  const pushHistory = () => setHistory(prev => ({ past: [...prev.past, phases], future: [] }));
   const handleUndo = () => { if (history.past.length === 0) return; setHistory(prev => ({ past: prev.past.slice(0, -1), future: [phases, ...prev.future] })); setPhases(history.past[history.past.length - 1]); };
  
  const updateGlobalNote = (key, text, append = false) => {
      setGlobalNotes(prev => {
          const newText = append ? (prev[key] ? `${prev[key]}, ${text}` : text) : text;
          return { ...prev, [key] : newText };
      });
  };

  const updateNote = useCallback((key, text, targetPhase = null) => {
      const phaseToUpdate = targetPhase || activePhase;
      if (['technical', 'physical', 'psychological', 'social'].includes(key)) {
          updateGlobalNote(key, text);
          setPhases(prev => { const u = JSON.parse(JSON.stringify(prev)); ['warmup', 'technical', 'tactical', 'game'].forEach(p => { u[p].notes[key] = text; }); return u; });
      } else { setPhases(prev => ({ ...prev, [phaseToUpdate]: { ...prev[phaseToUpdate], notes: { ...prev[phaseToUpdate].notes, [key]: text } } })); }
  }, [activePhase]);
  
  const updateItems = (updater) => {
      setPhaseImages(prev => { const next = {...prev}; delete next[activePhase]; return next; });
      setPhases(prev => { const pData = prev[activePhase] || createEmptyPhase(); return { ...prev, [activePhase]: { ...pData, items: typeof updater === 'function' ? updater(pData.items || []) : updater } }; });
  };
  const updatePaths = (updater) => {
      setPhaseImages(prev => { const next = {...prev}; delete next[activePhase]; return next; });
      setPhases(prev => { const pData = prev[activePhase] || createEmptyPhase(); return { ...prev, [activePhase]: { ...pData, paths: typeof updater === 'function' ? updater(pData.paths || []) : updater } }; });
  };

  const handleColorSelect = (c) => { setSelectedColor(c); if (selectedItemIds.length > 0) { pushHistory(); updateItems(prev => prev.map(i => selectedItemIds.includes(i.id) ? { ...i, color: c } : i)); updatePaths(prev => prev.map(p => selectedItemIds.includes(p.id) ? { ...p, color: c } : p)); } };
  const handleSelectionDelete = () => { pushHistory(); updateItems(prev => prev.filter(i => !selectedItemIds.includes(i.id))); updatePaths(prev => prev.filter(p => !selectedItemIds.includes(p.id))); setSelectedItemIds([]); setSelectionBox(null); };
  
  const handleSelectionClone = () => { 
      pushHistory(); 
      updateItems(prev => { const newItems = [...prev]; selectedItemIds.forEach(id => { const item = prev.find(i => i.id === id); if (item) { newItems.push({ ...item, id: `clone_${Date.now()}_${Math.random()}`, x: item.x + 0.05, y: item.y + 0.05 }); } }); return newItems; }); 
      updatePaths(prev => { const newPaths = [...prev]; selectedItemIds.forEach(id => { const path = prev.find(p => p.id === id); if (path) { 
          if(path.points) newPaths.push({ ...path, id: `clone_${Date.now()}_${Math.random()}`, points: path.points.map(pt => ({x: pt.x + 0.05, y: pt.y + 0.05})) });
          else newPaths.push({ ...path, id: `clone_${Date.now()}_${Math.random()}`, startX: path.startX + 0.05, startY: path.startY + 0.05, endX: path.endX + 0.05, endY: path.endY + 0.05 }); 
      }}); return newPaths; });
      setSelectedItemIds([]); 
  };
  
  const handleAbsoluteResize = (scaleVal) => {
      setPhaseImages(prev => { const next = {...prev}; delete next[activePhase]; return next; });
      setPhases(prev => {
          const u = JSON.parse(JSON.stringify(prev));
          if (u[activePhase]) {
              u[activePhase].items = u[activePhase].items.map(i => selectedItemIds.includes(i.id) ? { ...i, scale: scaleVal } : i);
              u[activePhase].paths = u[activePhase].paths.map(p => selectedItemIds.includes(p.id) ? { ...p, scale: scaleVal } : p);
          }
          return u;
      });
  };

  const handleChangeStance = (newStance) => { 
      pushHistory(); 
      updateItems(prev => prev.map(i => {
          if (selectedItemIds.includes(i.id)) {
              const updatedTimeline = { ...(i.stanceTimeline || { 1: i.type }) };
              updatedTimeline[activeSequence] = newStance;
              return { ...i, type: activeSequence === 1 ? newStance : i.type, stanceTimeline: updatedTimeline };
          }
          return i;
      })); 
  };

const handleFlipItem = () => { pushHistory(); updateItems(prev => prev.map(i => selectedItemIds.includes(i.id) ? { ...i, isFlipped: !i.isFlipped } : i)); };
// ⚡ 8-DIRECTION ROTATION RESTORED (45 Degree Increments)
  const handleRotateItem = () => { 
      const now = Date.now();
      if (now - lastToggleTime.current < 250) return;
      lastToggleTime.current = now;

      pushHistory(); 
      updateItems(prev => prev.map(i => {
          if (!selectedItemIds.includes(i.id)) return i;
          const currentRot = i.rotation || 0;
          const snappedRot = Math.round(currentRot / 45) * 45;
          return { ...i, rotation: (snappedRot + 45) % 360 };
      })); 
  };

  const getActiveScale = () => { if (selectedItemIds.length === 0) return 1; const item = activeItems.find(i => i.id === selectedItemIds[0]); if (item) return item.scale || 1; const path = activePaths.find(p => p.id === selectedItemIds[0]); if (path) return path.scale || 1; return 1; };
   const trajectoriesMap = useMemo(() => {
      if (activePhase === 'document') return {}; const traj = {}; activeItems.forEach(item => { traj[item.id] = [{ x: item.x, y: item.y }]; });
      for (let seq = 1; seq <= MAX_SEQUENCES; seq++) {
          const seqArrows = activePaths.filter(p => ['draw_anim', 'draw_arrow', 'draw_dotted', 'draw_pen', 'draw_chain', 'target_node'].includes(p.type) && (p.sequence === seq || (!p.sequence && seq === 1))); let claimedPaths = [];
          activeItems.forEach(item => {
              const prevPos = traj[item.id][seq - 1]; let matchingArrow = null;
              if (item.type.startsWith('player') || item.type === 'ball') { 
                  matchingArrow = seqArrows.find(a => a.attachedItems && a.attachedItems.includes(item.id));
                  if (!matchingArrow) {
                      let closestDist = 0.15; let closestArrow = null;
                      seqArrows.forEach(a => {
                          if (a.attachedItems && a.attachedItems.length > 0) return;
                          if (item.type.startsWith('player') && claimedPaths.includes(a.id)) return;
                          const sX = a.points ? a.points[0].x : a.startX; const sY = a.points ? a.points[0].y : a.startY; 
                          const dist = Math.sqrt(Math.pow(sX - prevPos.x, 2) + Math.pow(sY - prevPos.y, 2)); if (dist < closestDist) { closestDist = dist; closestArrow = a; }
                      });
                      if (closestArrow) { matchingArrow = closestArrow; if (item.type.startsWith('player')) claimedPaths.push(closestArrow.id); }
                  }
              }
              if (matchingArrow) { 
                  if (matchingArrow.type === 'target_node') {
                      traj[item.id].push({ x: matchingArrow.endX, y: matchingArrow.endY });
                  } else {
                      const sX = matchingArrow.points ? matchingArrow.points[0].x : matchingArrow.startX; const sY = matchingArrow.points ? matchingArrow.points[0].y : matchingArrow.startY; 
                      const eX = matchingArrow.points ? matchingArrow.points[matchingArrow.points.length - 1].x : matchingArrow.endX; const eY = matchingArrow.points ? matchingArrow.points[matchingArrow.points.length - 1].y : matchingArrow.endY; 
                      const dx = eX - sX; const dy = eY - sY; 
                      traj[item.id].push({ x: prevPos.x + dx, y: prevPos.y + dy }); 
                  }
              } else { traj[item.id].push({ ...prevPos }); }
          });
      }
      return traj;
  }, [activeItems, activePaths, activePhase]);

const triggerAnimation = async () => {
      if (isPlayingAnimation) return;
      // THE FIX: Include target_node in max sequence calculation!
      let maxSeq = 1; activePaths.forEach(p => { if (['draw_anim', 'draw_arrow', 'draw_dotted', 'draw_pen', 'draw_chain', 'target_node'].includes(p.type) && p.sequence > maxSeq) { maxSeq = p.sequence; } });
      setIsPlayingAnimation(true); 
      setActiveSequence(1);
      
      const baseDuration = 1000; 
      const actualDuration = baseDuration / animSpeed;

      for (let i = 1; i <= maxSeq; i++) { 
          stepAnim.setValue(0);
          setPresentationStep(i); 
          await new Promise(resolve => setTimeout(resolve, 50)); 
          await new Promise(resolve => { Animated.timing(stepAnim, { toValue: 1, duration: actualDuration, useNativeDriver: false }).start(resolve); }); 
          await new Promise(res => setTimeout(res, 150)); 
      }
      setTimeout(() => { setIsPlayingAnimation(false); setPresentationStep(0); stepAnim.setValue(0); }, 600);
  };

  const handleApplyAISession = (aiData) => {
      if (!aiData) return;

      // NEW: "Add" Request Handling (Drops items onto your current pitch WITHOUT changing tabs!)
      if (aiData.addItems || aiData.addPaths) {
          setPhases(prev => {
              const u = JSON.parse(JSON.stringify(prev));
              const currentPhaseItems = u[activePhase]?.items || [];
              const currentPhasePaths = u[activePhase]?.paths || [];
              
              if (aiData.addItems && Array.isArray(aiData.addItems)) {
                  aiData.addItems.forEach((newItem, i) => {
                      currentPhaseItems.push({ id: `ai_add_${Date.now()}_${i}`, type: newItem.type || 'cone', color: newItem.color || '#facc15', x: newItem.x || 0.5, y: newItem.y || 0.5, rotation: newItem.rotation || 0, scale: newItem.scale || 1, isFlipped: newItem.isFlipped || false });
                  });
              }

              if (aiData.addPaths && Array.isArray(aiData.addPaths)) {
                  aiData.addPaths.forEach((newPath, i) => {
                      currentPhasePaths.push({ id: `ai_addpath_${Date.now()}_${i}`, type: newPath.type || 'draw_box', color: newPath.color || '#ef4444', thickness: newPath.thickness || 3, startX: newPath.startX || 0.1, startY: newPath.startY || 0.1, endX: newPath.endX || 0.3, endY: newPath.endY || 0.3, sequence: newPath.sequence || 1 });
                  });
              }
              
              if (u[activePhase]) {
                  u[activePhase].items = currentPhaseItems;
                  u[activePhase].paths = currentPhasePaths;
              }
              return u;
          });
          pushHistory();
          return;
      }

      // Target Edit Handling (Magically moves selected items AND paths!)
      if (aiData.editItems || aiData.editPaths) {
          setPhases(prev => {
              const u = JSON.parse(JSON.stringify(prev));
              const currentPhaseItems = u[activePhase]?.items || [];
              const currentPhasePaths = u[activePhase]?.paths || [];
              
              if (aiData.editItems && Array.isArray(aiData.editItems)) {
                  aiData.editItems.forEach(editedItem => {
                      const idx = currentPhaseItems.findIndex(i => i.id === editedItem.id);
                      if (idx > -1) {
                          currentPhaseItems[idx] = { ...currentPhaseItems[idx], ...editedItem };
                      } else {
                          currentPhaseItems.push({ id: editedItem.id || `ai_${Date.now()}_${Math.random()}`, type: editedItem.type || 'cone', color: editedItem.color || '#facc15', x: editedItem.x || 0.5, y: editedItem.y || 0.5, rotation: editedItem.rotation || 0, scale: editedItem.scale || 1 });
                      }
                  });
              }

              if (aiData.editPaths && Array.isArray(aiData.editPaths)) {
                  aiData.editPaths.forEach(editedPath => {
                      const idx = currentPhasePaths.findIndex(p => p.id === editedPath.id);
                      if (idx > -1) {
                          currentPhasePaths[idx] = { ...currentPhasePaths[idx], ...editedPath };
                      }
                  });
              }
              
              if (u[activePhase]) {
                  u[activePhase].items = currentPhaseItems;
                  u[activePhase].paths = currentPhasePaths;
              }
              return u;
          });
          pushHistory();
          return;
      }

      setPhaseImages({}); // CRITICAL FIX: Wipes old grabs before AI drops in new pitches
      if (aiData.sessionTitle) setSessionTitle(aiData.sessionTitle);

      const getItems = (phaseName) => aiData.visuals?.[phaseName] || (Array.isArray(aiData.visuals) ? aiData.visuals : aiData.items) || [];
      const getPaths = (phaseName) => aiData.paths?.[phaseName] || (Array.isArray(aiData.paths) ? aiData.paths : []) || [];

      const mapVisuals = (arr) => Array.isArray(arr) ? arr.map((v, i) => ({ id: `ai_${Date.now()}_${i}`, type: v.type || 'cone', color: v.color || '#facc15', x: v.x || 0.5, y: v.y || 0.5, rotation: v.rotation || 0 })) : [];
      const mapPaths = (arr) => Array.isArray(arr) ? arr.map((p, i) => ({ id: `ai_path_${Date.now()}_${i}`, type: p.type || 'draw_anim', color: p.color || '#a855f7', thickness: p.thickness || 3, startX: p.startX, startY: p.startY, endX: p.endX, endY: p.endY, sequence: p.sequence || (i%3)+1 })) : [];

      setPhases(prev => {
          const u = JSON.parse(JSON.stringify(prev));
          u.warmup.name = 'Arrival Activity'; u.technical.name = 'Warm Up'; u.tactical.name = 'Main Body'; u.game.name = 'Conditioned Game';
          
          if (aiData.warmupText) u.warmup.notes.instructions = aiData.warmupText;
          if (aiData.technicalText) u.technical.notes.instructions = aiData.technicalText;
          if (aiData.tacticalText) u.tactical.notes.instructions = aiData.tacticalText;
          if (aiData.gameText) u.game.notes.instructions = aiData.gameText;
          
          if (aiData.fourCorners) { ['warmup', 'technical', 'tactical', 'game'].forEach(p => { u[p].notes.technical = aiData.fourCorners.technical || ''; u[p].notes.physical = aiData.fourCorners.physical || ''; u[p].notes.psychological = aiData.fourCorners.psychological || ''; u[p].notes.social = aiData.fourCorners.social || ''; }); }

          // NEW: Properly checks if ANY items or paths exist before updating
          const hasAnyVisuals = ['warmup', 'technical', 'tactical', 'game'].some(p => getItems(p).length > 0 || getPaths(p).length > 0);

          if (hasAnyVisuals) {
              u.warmup.items = mapVisuals(getItems('warmup')); u.technical.items = mapVisuals(getItems('technical')); u.tactical.items = mapVisuals(getItems('tactical')); u.game.items = mapVisuals(getItems('game'));
              u.warmup.paths = mapPaths(getPaths('warmup')); u.technical.paths = mapPaths(getPaths('technical')); u.tactical.paths = mapPaths(getPaths('tactical')); u.game.paths = mapPaths(getPaths('game'));
          }
          return u;
      });

      if (aiData.fourCorners) { setGlobalNotes(prev => ({ ...prev, technical: aiData.fourCorners.technical || '', physical: aiData.fourCorners.physical || '', psychological: aiData.fourCorners.psychological || '', social: aiData.fourCorners.social || '' })); }
      pushHistory(); setActivePhase('document');
  };

  const handleSave = async () => {
      const newId = currentSessionId || Date.now().toString(); 
      const sessionData = { id: newId, title: sessionTitle, lastModified: new Date().toISOString(), phases: phases, globalNotes: { ...globalNotes, pitchTheme } };
      try {
          await AsyncStorage.setItem(`@session_${newId}`, JSON.stringify(sessionData));
          if (!currentUser) { alert('Session saved locally to your device! (Log in to sync to Cloud)'); setShowMoreMenu(false); return; }
          if (isOnline) { try { await setDoc(doc(db, 'users', currentUser.uid, 'sessions', newId), sessionData); alert('Session saved to Cloud & Device!'); } catch (cloudError) { alert('Saved locally! Will sync to Cloud when connection returns.'); } } 
          else { alert('Saved locally! You are currently offline.'); }
          setCurrentSessionId(newId); setShowMoreMenu(false);
          AsyncStorage.removeItem('@draft_session').catch(()=>{}); 
          if (Platform.OS === 'web') window.localStorage.removeItem('@draft_session');
      } catch (error) { alert('Failed to save session.'); }
  };

  const loadSession = async () => {
      setPhaseImages({}); // CRITICAL FIX: Ensure images clear when loading a saved session
      if (sessionId === 'ai_generate') { setCurrentSessionId(Date.now().toString()); setIsInitialized(true); } 
      else if (sessionId) {
          try { 
              let parsedData = null;
              const localData = await AsyncStorage.getItem(`@session_${sessionId}`); 
              if (localData) { parsedData = JSON.parse(localData); } 
              else if (currentUser && isOnline) { const docRef = doc(db, 'users', currentUser.uid, 'sessions', sessionId); const docSnap = await getDoc(docRef); if (docSnap.exists()) parsedData = docSnap.data(); }

              if (parsedData) {
                  setSessionTitle(parsedData.title || 'Untitled Session');
                  if (parsedData.globalNotes) { 
                      setGlobalNotes({ ...{ duration: '1 hr', players: '', age: '', medical: '', ability: 'Various' }, ...parsedData.globalNotes});
                      if (parsedData.globalNotes.pitchTheme) setPitchTheme(parsedData.globalNotes.pitchTheme);
                  }
                  const loadedPhases = parsedData.phases || {};
                  setPhases({
                      warmup: { ...createEmptyPhase(), name: 'Arrival Activity', ...loadedPhases.warmup }, technical: { ...createEmptyPhase(), name: 'Warm Up', ...loadedPhases.technical },
                      tactical: { ...createEmptyPhase(), name: 'Main Body', ...loadedPhases.tactical }, game: { ...createEmptyPhase(), name: 'Conditioned Game', ...loadedPhases.game }
                  });
              }
          } catch (e) { console.log("Load error", e); }
          finally { setIsInitialized(true); }
      } else {
          try {
              let parsedData = null;
              if (Platform.OS === 'web') { const webDraft = window.localStorage.getItem('@draft_session'); if (webDraft) parsedData = JSON.parse(webDraft); }
              if (!parsedData) { const asyncDraft = await AsyncStorage.getItem('@draft_session'); if (asyncDraft) parsedData = JSON.parse(asyncDraft); }
              if (parsedData) { setSessionTitle(parsedData.title || 'Untitled Session'); if (parsedData.globalNotes) { setGlobalNotes({ ...{ duration: '1 hr', players: '', age: '', medical: '', ability: 'Various' }, ...parsedData.globalNotes}); if (parsedData.globalNotes.pitchTheme) setPitchTheme(parsedData.globalNotes.pitchTheme); } if (parsedData.phases) setPhases(parsedData.phases); if (parsedData.id && parsedData.id !== 'draft') setCurrentSessionId(parsedData.id); }
          } catch(e) {}
          finally { setIsInitialized(true); }
      }
  };

  const lastToggleTime = useRef(0);
  const toggleSelection = useCallback((id) => {
      if (selectedTool !== 'select') return;
      const now = Date.now(); if (now - lastToggleTime.current < 100) return; lastToggleTime.current = now;
      setSelectedItemIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  }, [selectedTool]);

  const getAccurateTouchCoords = (e) => {
      let lx = e.nativeEvent.offsetX !== undefined ? e.nativeEvent.offsetX : e.nativeEvent.locationX;
      let ly = e.nativeEvent.offsetY !== undefined ? e.nativeEvent.offsetY : e.nativeEvent.locationY;
      const safeW = (pitchDims && pitchDims.width) ? pitchDims.width : 1000;
      const safeH = (pitchDims && pitchDims.height) ? pitchDims.height : 666;
      let pctX = lx / safeW;
      let pctY = ly / safeH;
      return { pctX: Math.max(0, Math.min(1, pctX || 0.5)), pctY: Math.max(0, Math.min(1, pctY || 0.5)) };
  };

  const isPointNearPath = (px, py, path, hr = 0.04) => {
      if (path.sequence > activeSequence) return false;
      if (path.type === 'draw_box' || path.type === 'spotlight') {
          const minX = Math.min(path.startX, path.endX); const maxX = Math.max(path.startX, path.endX); const minY = Math.min(path.startY, path.endY); const maxY = Math.max(path.startY, path.endY);
          if (path.type === 'spotlight') return (px >= minX && px <= maxX && py >= minY && py <= maxY);
          return (Math.abs(px - minX) < hr && py >= minY - hr && py <= maxY + hr) || (Math.abs(px - maxX) < hr && py >= minY - hr && py <= maxY + hr) || (Math.abs(py - minY) < hr && px >= minX - hr && px <= maxX + hr) || (Math.abs(py - maxY) < hr && px >= minX - hr && px <= maxX + hr);
      }
      if (path.startX !== undefined) { 
          const x1 = path.startX; const y1 = path.startY; const x2 = path.endX; const y2 = path.endY;
          const l2 = Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2);
          if (l2 === 0) return Math.pow(px - x1, 2) + Math.pow(py - y1, 2) <= hr * hr;
          let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
          t = Math.max(0, Math.min(1, t));
          const dist2 = Math.pow(px - (x1 + t * (x2 - x1)), 2) + Math.pow(py - (y1 + t * (y2 - y1)), 2);
          return dist2 <= hr * hr;
      }
      if (path.points) return path.points.some(pt => Math.abs(pt.x - px) < hr && Math.abs(pt.y - py) < hr);
      return false;
  };

  const handlePitchTouchStart = (e) => {
      setMobileSubMenu(null); 
      if (isPresenting) return; 

      if (isZoomPanMode) {
          const currentX = e.nativeEvent.pageX !== undefined ? e.nativeEvent.pageX : e.nativeEvent.locationX;
          const currentY = e.nativeEvent.pageY !== undefined ? e.nativeEvent.pageY : e.nativeEvent.locationY;
          setDraggingPath({ isPanningPitch: true, startX: currentX, startY: currentY, initialPanX: pitchPan.x, initialPanY: pitchPan.y });
          return;
      }
      
     if (isPitchRotatingMode) {
          const currentX = e.nativeEvent.pageX !== undefined ? e.nativeEvent.pageX : e.nativeEvent.locationX;
          setDraggingPath({ isRotatingPitch: true, startX: currentX, initialRotation: pitchRotation });
          return;
      }

      if (is3D && !is3DDrawingMode) return; 
      if (selectedTool === null || isPlayingAnimation) return;
      
      // CRITICAL FIX: The CSS rotation corrupts the mouse coordinate math.
      // We must block drawing while the pitch is spun to prevent saving skewed data to the Phantom Pitch/3D View.
      if (pitchRotation !== 0) {
          alert("Please snap the pitch rotation back to 0° (using the reset icon in the zoom controls) to draw or place items.");
          setSelectedTool('select');
          return;
      }

      const { pctX, pctY } = getAccurateTouchCoords(e);
      
      if (selectedTool === 'target_node' && selectedItemIds.length > 0) {
          pushHistory();
          const newPaths = [];
          selectedItemIds.forEach(id => {
              const baseItm = activeItems.find(i => i.id === id);
              if (baseItm) {
                  newPaths.push({
                      id: `target_${Date.now()}_${Math.random()}`, type: 'target_node', 
                      color: baseItm.color || selectedColor, thickness: 3, 
                      startX: pctX, startY: pctY, endX: pctX, endY: pctY, 
                      sequence: activeSequence, attachedItems: [id]
                  });
             }
          });
          updatePaths(prev => [...prev, ...newPaths]);
          setActiveSequence(currentSeq => currentSeq < MAX_SEQUENCES ? currentSeq + 1 : currentSeq);
          setSelectedTool('select'); 
          return;
      } else if (selectedTool === 'target_node') {
          return; // CRITICAL FIX: Stops the phantom "TEXT" item from dropping into the 3D view!
      }
if (selectedTool === 'select') {
          const pIdx = activePaths.findIndex(p => {
              let checkX = pctX; let checkY = pctY;
              return isPointNearPath(checkX, checkY, p, 0.04);
          }); 
          if (pIdx > -1) { 
              pushHistory(); const pId = activePaths[pIdx].id; const wasSelected = selectedItemIds.includes(pId);
              setDraggingPath({ id: pId, lastX: pctX, lastY: pctY, initialX: pctX, initialY: pctY, wasSelected }); 
              if (!wasSelected) setSelectedItemIds(prev => [...prev, pId]);
              return; 
          }
          setSelectionBox({ startX: pctX, startY: pctY, endX: pctX, endY: pctY }); return;
      }

      pushHistory(); 
     if (selectedTool === 'draw_text') {
          updateItems(prev => [...prev, { id: Date.now().toString(), type: 'text', text: 'Label', textStyle: textStyle, color: selectedColor, x: pctX, y: pctY, rotation: 0, scale: 1 }]);
          setSelectedTool('select'); 
      }
      else if (selectedTool === 'draw_pen' || selectedTool === 'draw_chain') setCurrentPath({ id: Date.now().toString(), type: selectedTool, color: selectedColor, thickness: lineThickness, points: [{ x: pctX, y: pctY }], sequence: activeSequence, scale: 1, rotation: 0, attachedItems: selectedItemIds.length > 0 ? [...selectedItemIds] : undefined });
      else if (selectedTool.startsWith('draw_') || selectedTool === 'spotlight') setCurrentPath({ id: Date.now().toString(), type: selectedTool, color: selectedColor, thickness: lineThickness, startX: pctX, startY: pctY, endX: pctX, endY: pctY, sequence: activeSequence, scale: 1, rotation: 0, attachedItems: selectedItemIds.length > 0 ? [...selectedItemIds] : undefined });
      else if (selectedTool === 'target_node') return; // CRITICAL FIX: Stops the phantom "TEXT" bug in 3D!
      else updateItems(prev => [...prev, { id: Date.now().toString(), type: selectedTool, coneType: activeConeType, color: selectedColor, x: pctX, y: pctY, rotation: 0, isFlipped: false, scale: 1 }]);
  };

  const handlePitchTouchMove = (e) => {
      if (draggingPath?.isPanningPitch) {
          const currentX = e.nativeEvent.pageX !== undefined ? e.nativeEvent.pageX : e.nativeEvent.locationX;
          const currentY = e.nativeEvent.pageY !== undefined ? e.nativeEvent.pageY : e.nativeEvent.locationY;
          setPitchPan({ x: draggingPath.initialPanX + (currentX - draggingPath.startX), y: draggingPath.initialPanY + (currentY - draggingPath.startY) });
          return;
      }

      if (draggingPath?.isRotatingPitch) {
          const currentX = e.nativeEvent.pageX !== undefined ? e.nativeEvent.pageX : e.nativeEvent.locationX;
          const dx = currentX - draggingPath.startX;
          setPitchRotation(draggingPath.initialRotation + dx * 0.5);
          return;
      }

      if (isPlayingAnimation || (is3D && !is3DDrawingMode)) return; 
      const { pctX, pctY } = getAccurateTouchCoords(e);

      if (selectionBox) { setSelectionBox(prev => ({ ...prev, endX: pctX, endY: pctY })); return; }

      if (draggingPath) {
          const dx = pctX - draggingPath.lastX; const dy = pctY - draggingPath.lastY;
          updatePaths(paths => paths.map(p => {
              if (p.id === draggingPath.id) {
                  if (p.points) return { ...p, points: p.points.map(pt => ({ x: pt.x + dx, y: pt.y + dy })) };
                  return { ...p, startX: p.startX + dx, startY: p.startY + dy, endX: p.endX + dx, endY: p.endY + dy };
              }
              return p;
          }));
          setDraggingPath({ id: draggingPath.id, lastX: pctX, lastY: pctY }); return;
      }

      setCurrentPath(prev => {
          if (!prev) return null;
          if (prev.type === 'draw_pen' || prev.type === 'draw_chain') return { ...prev, points: [...prev.points, { x: pctX, y: pctY }] };
          else return { ...prev, endX: pctX, endY: pctY };
      });
  };

  const handlePitchTouchEnd = () => {
      if (draggingPath?.isPanningPitch) {
          setDraggingPath(null);
          return;
      }

      if (draggingPath?.isRotatingPitch) {
          setDraggingPath(null);
          setIsPitchRotatingMode(false); 
          return;
      }

      if (is3D && !is3DDrawingMode) return;
      if (selectionBox) {
          const minX = Math.min(selectionBox.startX, selectionBox.endX); const maxX = Math.max(selectionBox.startX, selectionBox.endX); const minY = Math.min(selectionBox.startY, selectionBox.endY); const maxY = Math.max(selectionBox.startY, selectionBox.endY);
          if (Math.abs(maxX - minX) < 0.01 && Math.abs(maxY - minY) < 0.01) { setSelectedItemIds([]); } 
          else {
              const pad = 0.05;
              const newlySelectedItems = activeItems.filter(item => { const checkPos = (activeSequence > 1 && trajectoriesMap[item.id]) ? trajectoriesMap[item.id][activeSequence - 1] : item; return checkPos.x >= (minX - pad) && checkPos.x <= (maxX + pad) && checkPos.y >= (minY - pad) && checkPos.y <= (maxY + pad); }).map(i => i.id);
              const newlySelectedPaths = activePaths.filter(p => { const px = p.points ? p.points[0].x : (p.startX !== undefined ? p.startX : 0); const py = p.points ? p.points[0].y : (p.startY !== undefined ? p.startY : 0); return px >= (minX - pad) && px <= (maxX + pad) && py >= (minY - pad) && py <= (maxY + pad); }).map(p => p.id);
              setSelectedItemIds(prev => [...new Set([...prev, ...newlySelectedItems, ...newlySelectedPaths])]);
          }
          setSelectionBox(null); return;
      }

      if (draggingPath) { 
          if (Math.abs(draggingPath.lastX - draggingPath.initialX) < 0.02 && Math.abs(draggingPath.lastY - draggingPath.initialY) < 0.02) { if (draggingPath.wasSelected) { setSelectedItemIds(prev => prev.filter(id => id !== draggingPath.id)); } }
          setDraggingPath(null); return; 
      }

      setCurrentPath(prev => {
          if (prev && (( (prev.type === 'draw_pen' || prev.type === 'draw_chain') && prev.points && prev.points.length >= 2) || (!['draw_pen', 'draw_chain'].includes(prev.type) && prev.endX !== undefined))) { 
              if (is3DDrawingMode) {
                  // THE FIX: Save to ephemeral 3D state, leaving the 2D pitch completely untouched
                  setDrawnPaths3D(paths => [...paths, prev]);
              } else {
                  updatePaths(paths => [...paths, prev]); 
                  if (prev.type === 'draw_anim') {
                      setActiveSequence(currentSeq => currentSeq < MAX_SEQUENCES ? currentSeq + 1 : currentSeq);
                  }
              }
          }
          return null;
      });
  };

  const handleItemDragEnd = (updatedItem) => {
      setIsDraggingItem(false); const oldItem = activeItems.find(i => i.id === updatedItem.id);
      if (selectedTool === 'select' && oldItem) { const dx = Math.abs(updatedItem.x - oldItem.x); const dy = Math.abs(updatedItem.y - oldItem.y); if (dx < 0.005 && dy < 0.005) { toggleSelection(updatedItem.id); return; } }
      
      pushHistory();
      const cx = ['draw_pen', 'draw_anim', 'draw_chain'].includes(updatedItem.type) ? updatedItem.points[0].x : (updatedItem.startX || updatedItem.x);
      const cy = ['draw_pen', 'draw_anim', 'draw_chain'].includes(updatedItem.type) ? updatedItem.points[0].y : (updatedItem.startY || updatedItem.y);
      const isOffPitch = cx < -0.1 || cx > 1.1 || cy < -0.1 || cy > 1.1;

      if (isOffPitch) { 
          if (selectedItemIds.includes(updatedItem.id) && selectedItemIds.length > 1) { updateItems(prev => prev.filter(i => !selectedItemIds.includes(i.id))); updatePaths(prev => prev.filter(p => !selectedItemIds.includes(p.id))); setSelectedItemIds([]); } 
          else { if (updatedItem.type && (updatedItem.type.startsWith('draw_') || updatedItem.type === 'spotlight')) updatePaths(prev => prev.filter(i => i.id !== updatedItem.id)); else updateItems(prev => prev.filter(i => i.id !== updatedItem.id)); }
      } 
      else { 
          if (updatedItem.type && (updatedItem.type.startsWith('draw_') || updatedItem.type === 'spotlight')) { updatePaths(prev => prev.map(i => i.id === updatedItem.id ? updatedItem : i)); } 
          else {
              if (selectedItemIds.includes(updatedItem.id) && selectedItemIds.length > 1 && oldItem) { const dx = updatedItem.x - oldItem.x; const dy = updatedItem.y - oldItem.y; updateItems(prev => prev.map(i => { if (selectedItemIds.includes(i.id)) { if (i.id === updatedItem.id) return updatedItem; return { ...i, x: i.x + dx, y: i.y + dy }; } return i; })); } 
              else { updateItems(prev => prev.map(i => i.id === updatedItem.id ? updatedItem : i)); }
          }
      }
  };

  const handleItemClone = (orig) => { pushHistory(); updateItems(prev => [...prev, { ...orig, id: Date.now().toString(), x: (orig.x || 0) + 0.05, y: (orig.y || 0) + 0.05 }]); setSelectedTool('select'); };

  const getPathCenter = (p) => {
      if (p.points && p.points.length > 0) { let sx = 0, sy = 0; p.points.forEach(pt => { sx += (pt.x || 0); sy += (pt.y || 0); }); return { cx: (sx / p.points.length) * SVG_W, cy: (sy / p.points.length) * SVG_H }; }
      const sx = p.startX !== undefined ? p.startX : (p.x1 || 0);
      const sy = p.startY !== undefined ? p.startY : (p.y1 || 0);
      const ex = p.endX !== undefined ? p.endX : (p.x2 || 0);
      const ey = p.endY !== undefined ? p.endY : (p.y2 || 0);
      return { cx: ((sx + ex) / 2) * SVG_W, cy: ((sy + ey) / 2) * SVG_H };
  };

  const renderPathSVG = (pathObj) => {
      if (!pathObj || (pathObj.points?.length < 2 && pathObj.endX === undefined && pathObj.x1 === undefined)) return null;
      const showAll = printMode || activePhase === 'document';
      if (pathObj.type === 'draw_anim') { if (showAll || isPlayingAnimation || !showAnimLines) return null; } 
      else { if (!showAll && !isPlayingAnimation && pathObj.sequence > activeSequence) return null; }

      const start = pathObj.points ? pathObj.points[0] : null; 
      const end = pathObj.points ? pathObj.points[pathObj.points.length - 1] : null;
      
      const rawSX = start ? (start.x || 0) : (pathObj.startX !== undefined ? pathObj.startX : (pathObj.x1 || 0));
      const rawSY = start ? (start.y || 0) : (pathObj.startY !== undefined ? pathObj.startY : (pathObj.y1 || 0));
      const rawEX = end ? (end.x || 0) : (pathObj.endX !== undefined ? pathObj.endX : (pathObj.x2 || 0));
      const rawEY = end ? (end.y || 0) : (pathObj.endY !== undefined ? pathObj.endY : (pathObj.y2 || 0));

      const sx = rawSX * SVG_W; const sy = rawSY * SVG_H;
      const ex = rawEX * SVG_W; const ey = rawEY * SVG_H;

      // --- CRITICAL INFINITE LOOP FIX ---
      // THE FIX: Explicitly bypass target nodes so they don't get swallowed by the 0x0 size protector!
      if (!pathObj.points && Math.abs(ex - sx) < 1 && Math.abs(ey - sy) < 1 && pathObj.type !== 'spotlight' && pathObj.type !== 'target_node') {
          return null; 
      }
      if (pathObj.points && pathObj.points.length > 0) {
          let maxDist = 0;
          for (let i = 1; i < pathObj.points.length; i++) {
              maxDist = Math.max(maxDist, Math.abs(pathObj.points[i].x - pathObj.points[0].x), Math.abs(pathObj.points[i].y - pathObj.points[0].y));
          }
          if (maxDist < 0.005) return null; 
      }
      // ----------------------------------

      const pts = pathObj.points ? pathObj.points.map(p => `${(p.x || 0) * SVG_W},${(p.y || 0) * SVG_H}`) : [];
      
      let baseLineRatio = 1;
      if (activePhase !== 'document' && pitchDims && pitchDims.width) {
          baseLineRatio = pitchDims.width / 1000;
      }
      const pathDynamicScale = baseLineRatio < 0.9 ? baseLineRatio * Math.max(0.6, baseLineRatio) : baseLineRatio;
      
      const thick = Math.max(1, (pathObj.thickness || pathObj.strokeWidth || 2) * pathDynamicScale); 
      // THE FIX: Halved the size of the 2D arrowheads so they aren't massive!
      const headLength = 4 + thick * 0.5; 
      const isSelected = selectedItemIds.includes(pathObj.id);
     const hlColor = 'rgba(250, 204, 21, 0.5)';
      
      // CRITICAL FIX: Calculate the true average center of all points.
      // This stops paths from swinging out of place and perfectly syncs the origin with Pitch3D!
      const { cx, cy } = getPathCenter(pathObj);

      const rot = pathObj.rotation || 0;
      const pathScale = pathObj.scale || 1;
      const dashProps = (pathObj.dashed === true || pathObj.dashed === "true") ? { strokeDasharray: "15,10" } : {};
      
      let renderedPath = null;

      if (pathObj.type === 'draw_anim') { 
          const isLine = !pathObj.points || pathObj.points.length < 2;
          const midX = isLine ? (sx + ex) / 2 : (pathObj.points[Math.floor(pathObj.points.length / 2)].x || 0) * SVG_W;
          const midY = isLine ? (sy + ey) / 2 : (pathObj.points[Math.floor(pathObj.points.length / 2)].y || 0) * SVG_H;
          renderedPath = (
              <G>
                  {isLine ? <SvgLine x1={sx} y1={sy} x2={ex} y2={ey} stroke="#a855f7" strokeWidth={3} strokeDasharray="8,8" strokeLinecap="round" /> : <Polyline points={pts.join(' ')} fill="none" stroke="#a855f7" strokeWidth={3} strokeDasharray="8,8" strokeLinecap="round" />}
                  <Circle cx={midX} cy={midY} r={12} fill="#a855f7" />
                  <SvgText x={midX} y={midY + 4} fill="white" fontSize="12" fontWeight="bold" textAnchor="middle">{pathObj.sequence}</SvgText>
              </G>
          ); 
      } else if (pathObj.type === 'target_node') {
          // THE FIX: Explicit rendering logic for the 2D node
          renderedPath = (
              <G>
                  {isSelected && <Circle cx={sx} cy={sy} r={18} fill="none" stroke={hlColor} strokeWidth={6} />}
                  <SvgLine x1={sx - 10} y1={sy - 10} x2={ex + 10} y2={ey + 10} stroke={pathObj.color} strokeWidth={4} strokeLinecap="round" />
                  <SvgLine x1={sx + 10} y1={sy - 10} x2={ex - 10} y2={ey + 10} stroke={pathObj.color} strokeWidth={4} strokeLinecap="round" />
                  <Circle cx={ex + 12} cy={ey - 12} r={8} fill={pathObj.color} />
                  <SvgText x={ex + 12} y={ey - 9} fill={['#ffffff', '#facc15'].includes(pathObj.color) ? 'black' : 'white'} fontSize="10" fontWeight="bold" textAnchor="middle">{pathObj.sequence}</SvgText>
              </G>
          );
      } 
      else if (pathObj.type === 'line' || pathObj.type === 'arrow') {
          renderedPath = ( <G>{isSelected && <SvgLine x1={sx} y1={sy} x2={ex} y2={ey} stroke={hlColor} strokeWidth={thick + 8} />}</G> );
          renderedPath = ( <G>{renderedPath}<SvgLine x1={sx} y1={sy} x2={ex} y2={ey} stroke={pathObj.color} strokeWidth={thick} {...dashProps} /></G> );
          if (pathObj.type === 'arrow') {
              const angle = Math.atan2(ey - sy, ex - sx); 
              const h1x = ex - headLength * Math.cos(angle - Math.PI / 6); const h1y = ey - headLength * Math.sin(angle - Math.PI / 6); 
              const h2x = ex - headLength * Math.cos(angle + Math.PI / 6); const h2y = ey - headLength * Math.sin(angle + Math.PI / 6);
              renderedPath = ( <G>{renderedPath}<Polygon points={`${ex},${ey} ${h1x},${h1y} ${h2x},${h2y}`} fill={pathObj.color} /></G> );
          }
      }
      else if (pathObj.type === 'draw_pen') { renderedPath = ( <G>{isSelected && <Polyline points={pts.join(' ')} fill="none" stroke={hlColor} strokeWidth={thick + 8} strokeLinecap="round" />}</G> ); renderedPath = ( <G>{renderedPath}<Polyline points={pts.join(' ')} fill="none" stroke={pathObj.color} strokeWidth={thick} strokeLinecap="round" /></G> ); } 
      else if (pathObj.type === 'draw_chain') { renderedPath = ( <G>{isSelected && <Polyline points={pts.join(' ')} fill="none" stroke={hlColor} strokeWidth={thick + 8} strokeLinecap="round" />}</G> ); renderedPath = ( <G>{renderedPath}<Polyline points={pts.join(' ')} fill="none" stroke={pathObj.color} strokeWidth={thick + 2} strokeDasharray="15,10" strokeLinecap="round" /></G> ); }
      else if (pathObj.type === 'draw_dotted') { renderedPath = ( <G>{isSelected && <SvgLine x1={sx} y1={sy} x2={ex} y2={ey} stroke={hlColor} strokeWidth={thick + 8} />}</G> ); renderedPath = ( <G>{renderedPath}<SvgLine x1={sx} y1={sy} x2={ex} y2={ey} stroke={pathObj.color} strokeWidth={thick} strokeDasharray="8,8" /></G> ); } 
      else if (pathObj.type === 'draw_arrow') {
          const angle = Math.atan2(ey - sy, ex - sx); 
          const h1x = ex - headLength * Math.cos(angle - Math.PI / 6); const h1y = ey - headLength * Math.sin(angle - Math.PI / 6); 
          const h2x = ex - headLength * Math.cos(angle + Math.PI / 6); const h2y = ey - headLength * Math.sin(angle + Math.PI / 6);
          renderedPath = ( <G>{isSelected && <SvgLine x1={sx} y1={sy} x2={ex} y2={ey} stroke={hlColor} strokeWidth={thick + 8} />}</G> );
          renderedPath = ( <G>{renderedPath}<SvgLine x1={sx} y1={sy} x2={ex} y2={ey} stroke={pathObj.color} strokeWidth={thick} /><Polygon points={`${ex},${ey} ${h1x},${h1y} ${h2x},${h2y}`} fill={pathObj.color} /></G> );
     } else if (pathObj.type === 'draw_box') {
          const minX = Math.min(sx, ex); const maxX = Math.max(sx, ex); const minY = Math.min(sy, ey); const maxY = Math.max(sy, ey);
          const rWidth = Math.max(1, maxX - minX); // Force >= 1
          const rHeight = Math.max(1, maxY - minY); // Force >= 1
          const renderCornerCone = (px, py) => (
              <Svg x={px - 10} y={py - 10} width={20} height={20} viewBox="0 0 24 24" style={{ overflow: 'visible' }}>
                  <Ellipse cx="12" cy="14" rx="11" ry="4.5" fill={pathObj.color} /><Path d="M 1 14 L 6 11 L 18 11 L 23 14 Z" fill={pathObj.color} /><Ellipse cx="12" cy="11" rx="6" ry="2.5" fill={pathObj.color} /><Ellipse cx="12" cy="11" rx="2" ry="0.8" fill="rgba(0,0,0,0.6)" />
              </Svg>
          );
          renderedPath = ( <G>{isSelected && <Rect x={minX} y={minY} width={rWidth} height={rHeight} fill="none" stroke={hlColor} strokeWidth={thick + 8} />}</G> );
          renderedPath = ( <G>{renderedPath}<Rect x={minX} y={minY} width={rWidth} height={rHeight} fill="none" stroke={pathObj.color} strokeWidth={thick} strokeDasharray="15,10" />{renderCornerCone(minX, minY)}{renderCornerCone(maxX, minY)}{renderCornerCone(minX, maxY)}{renderCornerCone(maxX, maxY)}</G> ); } else if (pathObj.type === 'spotlight') {
          const radius = Math.max(10, Math.sqrt(Math.pow(ex-sx, 2) + Math.pow(ey-sy, 2)));
          renderedPath = ( <G>{isSelected && <Circle cx={sx} cy={sy} r={radius + 8} fill="none" stroke={hlColor} strokeWidth={8} />}</G> );
          renderedPath = ( <G>{renderedPath}<Circle cx={sx} cy={sy} r={radius} fill={pathObj.color} fillOpacity={0.3} stroke={pathObj.color} strokeWidth={2} strokeDasharray="5,5" /></G> );
      }

      // THE FIX: MATRIX DECOUPLING FOR DRAWN PATHS
      // Following your exact architecture from Pitch3D:
      // Outer Group: Translation (handled inherently by the points/cx/cy coordinates)
      // Middle Group: Rotation
      // Inner Group: Scaling and Flipping
      return (
          <G key={pathObj.id}>
              {/* Middle Group: Handles Rotation around the exact center */}
              <G transform={`rotate(${rot}, ${cx}, ${cy})`}>
                  {/* Inner Group: Handles Scaling around the exact center */}
                  <G transform={`translate(${cx}, ${cy}) scale(${pathScale}) translate(${-cx}, ${-cy})`}>
                      {selectedTool === 'select' && (
                          pathObj.points && pathObj.points.length > 0 
                              ? <Polyline points={pts.join(' ')} fill="none" stroke="transparent" strokeWidth={15} onPress={() => toggleSelection(pathObj.id)} />
                              : <SvgLine x1={sx} y1={sy} x2={ex} y2={ey} stroke="transparent" strokeWidth={15} onPress={() => toggleSelection(pathObj.id)} />
                      )}
                      <G pointerEvents="none">{renderedPath}</G>
                  </G>
              </G>
          </G>
      );
  };

  const renderAnimatedItems = (itemsList, isHiddenExport = false) => itemsList.map(item => {
      // BULLETPROOF MATH: If we are rendering the hidden export pitch, force 1000x666.
      const safePitchW = isHiddenExport ? 1000 : ((pitchDims && pitchDims.width) ? pitchDims.width : 1000);
      const safePitchH = isHiddenExport ? 666 : ((pitchDims && pitchDims.height) ? pitchDims.height : 666);

      let renderX = (item.x !== undefined ? item.x : 0.5) * safePitchW; 
      const itemScale = item.scale || 1; 
      let textYOffset = 0; if (item.type === 'text' && (!item.textStyle || item.textStyle === 'floating')) textYOffset = -25 * itemScale;
      let renderY = ((item.y !== undefined ? item.y : 0.5) * safePitchH) + textYOffset; 

      let isAnimatedNode = false;
      let animTranslateX = 0;
      let animTranslateY = 0;

      // 1. SEQUENCE VIEWER: Set the base anchor to the sequence start
      if (!isPlayingAnimation && activeSequence > 1 && trajectoriesMap && trajectoriesMap[item.id]) { 
          const seqPos = trajectoriesMap[item.id][activeSequence - 1]; 
          if (seqPos) { 
              renderX = seqPos.x * safePitchW; 
              renderY = (seqPos.y * safePitchH) + textYOffset; 
          } 
      }

      // 2. ANIMATION ENGINE: Anchor at P1, move to P2
      if (isPlayingAnimation && trajectoriesMap && trajectoriesMap[item.id]) {
          const p1 = trajectoriesMap[item.id][presentationStep - 1]; 
          const p2 = trajectoriesMap[item.id][presentationStep];
          if (p1 && p2) {
              // Lock the outer DraggableItem at the starting point (p1)
              renderX = p1.x * safePitchW; 
              renderY = (p1.y * safePitchH) + textYOffset;

              // Slide the INNER Animated.View the distance of the delta!
              const dx = (p2.x - p1.x) * safePitchW;
              const dy = (p2.y - p1.y) * safePitchH;
              animTranslateX = stepAnim.interpolate({ inputRange: [0, 1], outputRange: [0, dx] });
              animTranslateY = stepAnim.interpolate({ inputRange: [0, 1], outputRange: [0, dy] });
              isAnimatedNode = true;
          }
      }

      let currentStance = item.type;
      if (item.stanceTimeline) {
          const targetSeq = isPlayingAnimation ? presentationStep : activeSequence; let highestSeq = 0;
          for (let seqStr in item.stanceTimeline) { let seq = parseInt(seqStr); if (seq <= targetSeq && seq > highestSeq) { highestSeq = seq; currentStance = item.stanceTimeline[seqStr]; } }
      }

      let icon = null;
      if (currentStance === 'player_stand') { icon = <PlayerStanding color={item.color} size={24} theme={pitchTheme} />; }
      else if (currentStance === 'player_run') { icon = <PlayerRunning color={item.color} size={24} theme={pitchTheme} />; }
      else if (currentStance === 'player_shoot') { icon = <PlayerShooting color={item.color} size={24} theme={pitchTheme} />; }
      else if (currentStance === 'player_gk') { icon = <PlayerGK color={item.color} size={24} theme={pitchTheme} />; }
      else if (currentStance === 'player_tackle') { icon = <PlayerTackle color={item.color} size={24} theme={pitchTheme} />; }
      else if (currentStance === 'player') { icon = <ShirtIcon color={item.color} size={24} />; }
      else if (currentStance === 'text') {
          const style = item.textStyle || 'floating'; const isSky = style === 'floating'; const isFlat = style === 'flat'; const isDarkColor = ['#ffffff', '#facc15'].includes(item.color); const textColor = isFlat ? item.color : (isDarkColor && !isSky ? 'black' : 'white');
          icon = (
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ backgroundColor: isFlat ? 'transparent' : item.color, paddingHorizontal: isFlat ? 0 : 12, paddingVertical: isFlat ? 0 : 6, borderRadius: 8, borderWidth: isSky ? 2 : (isFlat ? 0 : 1), borderColor: isSky ? 'white' : 'rgba(0,0,0,0.2)' }}>
                      <Text style={{ color: textColor, fontWeight: '900', fontSize: isFlat ? 20 : 14, textTransform: 'uppercase' }}>{item.text || 'LABEL'}</Text>
                  </View>
                  {isSky && ( <View style={{ width: 2, height: 15, backgroundColor: 'rgba(0,0,0,0.5)', marginTop: 2 }} /> )}
              </View>
          );
      }
      else if (item.type === 'ball') {
          if (pitchTheme === 'Space') icon = <Text style={{fontSize: 18}}>🪐</Text>; else if (pitchTheme === 'Pirates') icon = <Text style={{fontSize: 18}}>💣</Text>; else if (pitchTheme === 'Jungle') icon = <Text style={{fontSize: 18}}>🥥</Text>; else icon = <Text style={{ fontSize: 18, userSelect: 'none' }}>⚽</Text>;
      }
     else if (item.type === 'cone' && item.coneType !== 'circle') {
          if (pitchTheme === 'Space') icon = <Text style={{fontSize: 22}}>☄️</Text>; else if (pitchTheme === 'Pirates') icon = <Text style={{fontSize: 22}}>🪙</Text>; else if (pitchTheme === 'Jungle') icon = <Text style={{fontSize: 22}}>🌴</Text>; else icon = <FlatConeIcon color={item.color} size={20} />;
      }
      else if(item.type === 'cone' && item.coneType === 'circle') icon = <Svg width={20} height={20} viewBox="0 0 16 16"><Circle cx="8" cy="8" r="6" fill={item.color}/></Svg>;
      else if(item.type === 'hurdle') icon = <HurdleIcon color={item.color} size={26} />;
      else if(item.type === 'ladder') icon = <LadderIcon color={item.color} size={26} />;
      else if(item.type === 'goal') icon = <GoalIcon color={item.color} size={40} />;
      else if(item.type === 'mini_goal') icon = <MiniGoalIcon color={item.color} size={30} />;

      const isAnatomicalPlayer = ['player_stand', 'player_run', 'player_shoot', 'player_gk', 'player_tackle'].includes(item.type) || (item.type === 'player' && is3D);
      const is3DItem = is3D && (isAnatomicalPlayer || item.type === 'cone' || item.type === 'goal' || item.type === 'mini_goal' || item.type === 'ball' || item.type === 'ladder' || item.type === 'hurdle');
      
     

      // THE FIX: KILL THE ILLUSION
      // Stripping fake 3D shadows and web3DStyle so the 2D blueprint stays perfectly flat and mathematically true!
      const shadowStyle = {}; 

      let baseRatio = (pitchDims && pitchDims.width ? pitchDims.width : 1000) / 1000;
      const dynamicScale = (baseRatio < 0.9 ? Math.min(1.25, baseRatio * 1.6) : baseRatio) * 0.9;
      const finalScale = (itemScale || 1) * dynamicScale * userItemScale;
      
      const web3DStyle = {};
      const isLockedDueToSequence = activeSequence > 1 && (item.type.startsWith('player') || item.type === 'ball');
      const isLinkedToSelectedPath = selectedItemIds.length === 1 && activePaths.find(p => p.id === selectedItemIds[0])?.attachedItems?.includes(item.id);
      
      // CRITICAL FIX: Lock all items if pitchRotation !== 0. 
      // If we don't, the PanResponder dx/dy vectors will permanently corrupt the item coordinates!
      const shouldLock = selectedTool !== 'select' || isLockedDueToSequence || is3D || isPitchRotatingMode || isPlayingAnimation || pitchRotation !== 0;

     return (
  <View key={`${item.id}`} style={{position: 'absolute', top: 0, left: 0, width: '100%', height: '100%'}} pointerEvents="box-none">
     <DraggableItem item={{...item, x: renderX / (pitchDims.width || 1000), y: (renderY - textYOffset) / (pitchDims.height || 666)}} is3D={is3D} pitchDims={pitchDims} isLocked={shouldLock} activeTool={selectedTool} isEraser={false} onDragStart={() => setIsDraggingItem(true)} onDragEnd={handleItemDragEnd} onClone={handleItemClone}>
        <Animated.View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, width: 0, height: 0, transform: [{translateX: animTranslateX}, {translateY: animTranslateY}], zIndex: isAnimatedNode ? 100 : 10, overflow: 'visible' }}>
            {/* 1. Fixed Anchor Point (No Rotation) */}
            <View style={{ position: 'absolute', left: -20, top: -20 + textYOffset, width: 40, height: 40, justifyContent: 'center', alignItems: 'center', overflow: 'visible' }}>
               <TouchableOpacity delayPressIn={100} activeOpacity={0.9} onPress={() => toggleSelection(item.id)} style={{ width: 40, height: 40, pointerEvents: ['select', 'anim_target'].includes(selectedTool) ? 'auto' : 'none', justifyContent: 'center', alignItems: 'center', overflow: 'visible' }}>
    {/* ⚡ Added aspectRatio: 1 to block Flexbox from squishing 45-degree angles! */}
    <View style={{ width: 40, height: 40, aspectRatio: 1, justifyContent: 'center', alignItems: 'center', overflow: 'visible', transform: [{ scale: finalScale }, ...(item.isFlipped ? [{ scaleX: -1 }] : [])] }}>
        <View style={[
            { width: 40, height: 40, aspectRatio: 1, justifyContent: 'center', alignItems: 'center', overflow: 'visible', transform: [{ rotateZ: `${item.rotation || 0}deg` }] },
            shadowStyle, web3DStyle,
                (!isAnimatedNode && selectedItemIds.includes(item.id)) && { borderWidth: 2 / finalScale, borderColor: '#facc15', borderStyle: 'dashed', borderRadius: 8 / finalScale, padding: 2 / finalScale, backgroundColor: 'rgba(250, 204, 21, 0.2)' },
                (!isAnimatedNode && isLinkedToSelectedPath) && { borderWidth: 2 / finalScale, borderColor: '#10b981', borderStyle: 'dashed', borderRadius: 8 / finalScale, padding: 2 / finalScale, backgroundColor: 'rgba(16, 185, 129, 0.3)' }
            ]}>
                {icon}
        </View>
    </View>
</TouchableOpacity>
            </View>
        </Animated.View>
     </DraggableItem>
  </View>
);
  });

const renderLeftToolBar = () => (
      <View style={{flex: 1, width: 65, backgroundColor: theme.surface, borderRightWidth: 1, borderColor: theme.border, alignItems: 'center', paddingTop: 10, zIndex: 10, flexShrink: 0}}>
          <ScrollView style={{flex: 1, width: '100%'}} showsVerticalScrollIndicator={false} contentContainerStyle={{alignItems: 'center', paddingBottom: 15, gap: 2}}>
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => setMobileSubMenu(mobileSubMenu === 'items' ? null : 'items')}><Box color={['ball','cone','hurdle','ladder','goal', 'mini_goal'].includes(selectedTool) ? theme.primary : theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: ['ball','cone','hurdle','ladder','goal', 'mini_goal'].includes(selectedTool) ? theme.primary : theme.textMuted, marginTop: 2}}>Items</Text></TouchableOpacity>
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => setMobileSubMenu(mobileSubMenu === 'players' ? null : 'players')}><User color={['player','player_stand','player_run','player_shoot','player_gk','player_tackle'].includes(selectedTool) ? theme.highlight : theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: ['player','player_stand','player_run','player_shoot','player_gk','player_tackle'].includes(selectedTool) ? theme.highlight : theme.textMuted, marginTop: 2}}>Players</Text></TouchableOpacity>
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => setMobileSubMenu(mobileSubMenu === 'draw' ? null : 'draw')}><PenTool color={selectedTool?.startsWith('draw') || selectedTool === 'spotlight' ? theme.primary : theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: selectedTool?.startsWith('draw') || selectedTool === 'spotlight' ? theme.primary : theme.textMuted, marginTop: 2}}>Draw</Text></TouchableOpacity>
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => setMobileSubMenu(mobileSubMenu === 'text' ? null : 'text')}><Type color={selectedTool === 'draw_text' ? theme.primary : theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: selectedTool === 'draw_text' ? theme.primary : theme.textMuted, marginTop: 2}}>Text</Text></TouchableOpacity>
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => setMobileSubMenu(mobileSubMenu === 'colors' ? null : 'colors')}><Palette color={theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: theme.textMuted, marginTop: 2}}>Color</Text></TouchableOpacity>
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => { setSelectedTool('select'); setMobileSubMenu(null); }}><Pointer color={selectedTool === 'select' ? theme.primary : theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: selectedTool === 'select' ? theme.primary : theme.textMuted, marginTop: 2}}>Select</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'target_node' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('target_node'); setMobileSubMenu(null);}}><Target color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Animate</Text></TouchableOpacity>
              <View style={{height: 1, backgroundColor: theme.border, width: 30, alignSelf: 'center', marginVertical: 4}}/>
              
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => setZoomLevel(p => Math.min(3, p + 0.2))}><ZoomIn color={theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: theme.textMuted, marginTop: 2}}>Zoom In</Text></TouchableOpacity>
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => setZoomLevel(p => Math.max(0.5, p - 0.2))}><ZoomOut color={theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: theme.textMuted, marginTop: 2}}>Zoom Out</Text></TouchableOpacity>
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => { setIsPitchRotatingMode(!isPitchRotatingMode); setIs3DDrawingMode(false); }}><RefreshCw color={isPitchRotatingMode ? theme.primary : theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: isPitchRotatingMode ? theme.primary : theme.textMuted, marginTop: 2}}>Rotate</Text></TouchableOpacity>

              <View style={{height: 1, backgroundColor: theme.border, width: 30, alignSelf: 'center', marginVertical: 4}}/>
              
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={triggerAnimation}><Play color={isPlayingAnimation ? theme.success : theme.textMuted} size={20} fill={isPlayingAnimation ? theme.success : "none"}/><Text style={{fontSize: 8, fontWeight: 'bold', color: theme.textMuted, marginTop: 2}}>Play</Text></TouchableOpacity>
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={cycleAnimSpeed}><Zap color={animSpeed !== 1 ? theme.highlight : theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: animSpeed !== 1 ? theme.highlight : theme.textMuted, marginTop: 2}}>{animSpeed}x</Text></TouchableOpacity>
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => setShowAnimLines(!showAnimLines)}>{showAnimLines ? <Eye color={theme.textMuted} size={20} /> : <EyeOff color={theme.primary} size={20} />}<Text style={{fontSize: 8, fontWeight: 'bold', color: showAnimLines ? theme.textMuted : theme.primary, marginTop: 2}}>Lines</Text></TouchableOpacity>
              
              <View style={{height: 1, backgroundColor: theme.border, width: 30, alignSelf: 'center', marginVertical: 4}}/>
              
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={handleUndo}><Undo2 color={theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: theme.textMuted, marginTop: 2}}>Undo</Text></TouchableOpacity>
              <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => { pushHistory(); updateItems([]); updatePaths([]); setSelectedItemIds([]); }}><Text style={{color: theme.textMuted, fontSize: 9, fontWeight: 'bold'}}>CLEAR</Text></TouchableOpacity>
              
              {isAppFullscreen && isDesktop && (
                  <>
                      <View style={{height: 1, backgroundColor: theme.border, width: 30, alignSelf: 'center', marginVertical: 4}}/>
                      <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={cyclePitchLayout}><PitchIcon color={theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: theme.textMuted, marginTop: 2}}>Layout</Text></TouchableOpacity>
                      <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={() => setIsAIOpen(true)}><Bot color="#a855f7" size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: '#a855f7', marginTop: 2}}>AI</Text></TouchableOpacity>
                      <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={toggle3D}><Box color={is3D ? theme.highlight : theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: is3D ? theme.highlight : theme.textMuted, marginTop: 2}}>3D</Text></TouchableOpacity>
                      <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={exportToJPEG}><ImageIcon color={theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: theme.textMuted, marginTop: 2}}>Image</Text></TouchableOpacity>
                      <TouchableOpacity style={{alignItems: 'center', padding: 4}} onPress={handleSave}><Save color={theme.textMuted} size={20}/><Text style={{fontSize: 8, fontWeight: 'bold', color: theme.textMuted, marginTop: 2}}>Save</Text></TouchableOpacity>
                  </>
              )}
          </ScrollView>
          {isAppFullscreen && (
              <TouchableOpacity style={{alignItems: 'center', padding: 8, marginBottom: 10}} onPress={handleSetViewMode}>
                  <Minimize2 color={theme.danger} size={20} />
                  <Text style={{fontSize: 8, fontWeight: 'bold', color: theme.danger, marginTop: 2, textAlign: 'center'}}>Exit Full</Text>
              </TouchableOpacity>
          )}
      </View>
  );

  const renderPitchContainer = () => {
      const pitchBgColor = pitchTheme === 'Space' ? '#334155' : pitchTheme === 'Pirates' ? '#fde047' : pitchTheme === 'Jungle' ? '#064e3b' : '#166534';
      // CRITICAL FIX: Removing maxHeight prevents flexbox from squishing the container height!
      const pitchStyle = { width: '100%', maxWidth: 1000, aspectRatio: 1000 / 666, alignSelf: 'center' };
      return (
          <View style={{flex: 1, backgroundColor: theme.bg, overflow: 'hidden', padding: isAppFullscreen || !isDesktop ? 0 : 15, alignItems: 'center', justifyContent: 'center'}}>
              {activePhase !== 'document' && !isPresenting && (
                  <TouchableOpacity onPress={() => handlePhaseSwitch('document')} style={{position: 'absolute', top: 15, left: 15, backgroundColor: theme.primary, width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', zIndex: 100, elevation: 5, shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.3, shadowRadius: 4 }}>
                      <ArrowLeft color="white" size={24} />
                  </TouchableOpacity>
              )}

              {is3D ? (
                  <View style={[pitchStyle, { borderRadius: isDesktop && !isAppFullscreen ? 12 : 0, overflow: 'hidden' }]} onLayout={(e) => { if(e && e.nativeEvent && e.nativeEvent.layout) setPitchDims({ width: e.nativeEvent.layout.width || 1000, height: e.nativeEvent.layout.height || 666 }); }}>
                    <Pitch3D 
                        items={activeItems.map(item => ({ ...item, rotation: item.rotation || 0 }))} 
                        isPlaying={isPlayingAnimation} 
                        animSpeed={animSpeed}
                        pitchTheme={pitchTheme} 
                        trajectoriesMap={trajectoriesMap} 
                        presentationStep={presentationStep || 0}
                        drawnPaths={(currentPath && is3DDrawingMode ? [...activePaths, ...drawnPaths3D, currentPath] : [...activePaths, ...drawnPaths3D]).map(path => ({ ...path, rotation: path.rotation || 0 }))} 
                        viewArea={pitchLayout === 1 ? 'half' : pitchLayout === 2 ? 'left-half' : pitchLayout === 3 ? 'right-half' : pitchLayout === 4 ? 'blank' : 'full'}
                    />

                    {/* THE FIX: Intercepts touches so you can draw without spinning the 3D camera! */}
                    {is3DDrawingMode && (
                        <View 
                            style={[StyleSheet.absoluteFill, {zIndex: 6}]}
                            onStartShouldSetResponder={() => true}
                            onResponderGrant={handlePitchTouchStart}
                            onResponderMove={handlePitchTouchMove}
                            onResponderRelease={handlePitchTouchEnd}
                            pointerEvents="auto"
                        />
                    )}
                    
                    <View style={{position: 'absolute', bottom: 20, right: 20, flexDirection: 'row', gap: 15, zIndex: 9999}}>
                        {is3DDrawingMode && (
                            <TouchableOpacity onPress={() => setDrawnPaths3D([])} style={{backgroundColor: theme.danger, padding: 15, borderRadius: 30, elevation: 5, shadowColor: '#000', shadowOffset:{width:0, height:4}, shadowOpacity:0.3, shadowRadius:4}}>
                                <Trash2 color="white" size={24} />
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity onPress={() => {
                            const newState = !is3DDrawingMode;
                            setIs3DDrawingMode(newState);
                            if (newState) setSelectedTool('draw_pen'); 
                        }} style={{backgroundColor: is3DDrawingMode ? theme.primary : theme.surface, padding: 15, borderRadius: 30, elevation: 5, shadowColor: '#000', shadowOffset:{width:0, height:4}, shadowOpacity:0.3, shadowRadius:4}}>
                            <PenTool color={is3DDrawingMode ? 'white' : theme.text} size={24} />
                        </TouchableOpacity>
                    </View>
                  </View>
              ) : (
                  // THE FIX: Move onLayout to an invisible, non-rotating wrapper to protect pitchDims math!
                  <View style={[pitchStyle, { overflow: 'hidden', borderRadius: isDesktop && !isAppFullscreen ? 12 : 0 }]} onLayout={(e) => { if(e && e.nativeEvent && e.nativeEvent.layout) setPitchDims({ width: e.nativeEvent.layout.width || 1000, height: e.nativeEvent.layout.height || 666 }); }}>
                      {/* THE FIX: Pitch instantly flattens via React State to guarantee perfect screenshots */}
                      <View id="pitch-export-area" style={[{ width: '100%', height: '100%', backgroundColor: pitchBgColor, transform: [{ translateX: isFlattenedForExport ? 0 : pitchPan.x }, { translateY: isFlattenedForExport ? 0 : pitchPan.y }, { scale: isFlattenedForExport ? 1 : (1 * zoomLevel) }, { rotateZ: isFlattenedForExport ? '0deg' : `${pitchRotation}deg` }], userSelect: 'none', WebkitUserSelect: 'none' }]}>
                          
                          {/* STUNNING HD BACKGROUNDS LOADED FROM ASSETS */}
                          {pitchTheme === 'Space' && <Image source={require('../../assets/space-bg.jpg')} draggable={false} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.25 }]} />}
                          {pitchTheme === 'Pirates' && <Image source={require('../../assets/pirate-bg.jpg')} draggable={false} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.3 }]} />}
                          {pitchTheme === 'Jungle' && <Image source={require('../../assets/jungle-bg.jpg')} draggable={false} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.25 }]} />}

                          {/* 30% DARK TINT OVERLAY FOR CONTRAST ON ALL CUSTOM THEMES */}
                          {pitchTheme !== 'Grass' && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 1 }]} pointerEvents="none" />}

                          {pitchTheme === 'Grass' && pitchLayout !== 4 && <PitchBackground layoutType={pitchLayout} pitchDims={pitchDims} />}
                          {pitchTheme === 'Grass' && pitchLayout === 4 && (
                              <Svg width="100%" height="100%" viewBox={`0 0 ${SVG_W} ${SVG_H}`} preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
                                  <Rect x="40" y="40" width={SVG_W - 80} height={SVG_H - 80} fill="none" stroke="white" strokeWidth="4" />
                              </Svg>
                          )}
                          {pitchTheme === 'Space' && <ThemeLines themeColor="#a855f7" isDashed={false} layoutType={pitchLayout} pitchTheme={pitchTheme} />}
                          {pitchTheme === 'Pirates' && <ThemeLines themeColor="#78350f" isDashed={true} layoutType={pitchLayout} pitchTheme={pitchTheme} />}
                          {pitchTheme === 'Jungle' && <ThemeLines themeColor="#84cc16" isDashed={false} layoutType={pitchLayout} pitchTheme={pitchTheme} />}
                          
                          
<View 
                              style={[StyleSheet.absoluteFill, {zIndex: 6}]}
                              onStartShouldSetResponder={() => true}
                              onResponderGrant={handlePitchTouchStart}
                              onResponderMove={handlePitchTouchMove}
                              onResponderRelease={handlePitchTouchEnd}
                              pointerEvents="auto"
                          />

                          {/* ⚡ PURE CANVAS LAYER: Now acts purely as your ultra-fast path background */}
                          <View style={[StyleSheet.absoluteFill, {zIndex: 5}]} pointerEvents="none">
                              {Platform.OS === 'web' && (
                                  <PitchCanvas 
                                      ref={canvasStageRef}
                                      paths={currentPath && !is3DDrawingMode ? [...activePaths, currentPath] : activePaths}
                                      items={[]}  // LIVE PITCH ITEMS ARE HANDLED BY DOM
                                      pitchDims={pitchDims}
                                  />
                              )}
                          </View>

                          {/* ⚡ RESTORED DOM LAYER: Returns perfect hitboxes and interaction to the Live Pitch! */}
                          <View style={[StyleSheet.absoluteFill, {zIndex: 10}]} pointerEvents="box-none">
                              {renderAnimatedItems(activeItems, false)}
                          </View>
                          
                          {selectionBox && ( <View style={{ position: 'absolute', left: Math.min(selectionBox.startX, selectionBox.endX) * ((pitchDims && pitchDims.width) ? pitchDims.width : 1000), top: Math.min(selectionBox.startY, selectionBox.endY) * ((pitchDims && pitchDims.height) ? pitchDims.height : 666), width: Math.abs(selectionBox.startX - selectionBox.endX) * ((pitchDims && pitchDims.width) ? pitchDims.width : 1000), height: Math.abs(selectionBox.startY - selectionBox.endY) * ((pitchDims && pitchDims.height) ? pitchDims.height : 666), borderWidth: 1, borderColor: '#facc15', backgroundColor: 'rgba(250, 204, 21, 0.2)', zIndex: 999, borderStyle: 'dashed' }} pointerEvents="none" /> )}
                          
                      </View> 
                  </View>
              )}
          </View>
      );
  };

  const editMenuPanResponder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: Animated.event([null, { dx: editMenuPan.x, dy: editMenuPan.y }], { useNativeDriver: false }),
      onPanResponderRelease: () => { editMenuPan.flattenOffset(); }
  });

 return (
      <View id="session-planner-root" ref={plannerRef} style={[{flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: theme.bg}, isAppFullscreen && {position: Platform.OS === 'web' ? 'fixed' : 'absolute', top: 0, left: 0, right: 0, bottom: 0, margin: 0, padding: 0, width: '100vw', height: '100vh', zIndex: 999999999}]}>
          
        {!isAppFullscreen && (
              <View style={[styles.header, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  <View style={[styles.headerLeft, { flex: 1, overflow: 'hidden', paddingRight: 10 }]}>
                      <TouchableOpacity onPress={() => setShowExitModal(true)} style={{padding: 4, marginRight: 10}}><Home color={theme.text} size={24} /></TouchableOpacity>
                      
                      {/* CLUB LOGO BADGE */}
                      <Image source={require('../../assets/club-logo.png')} style={{width: 32, height: 32, marginRight: 12, resizeMode: 'contain'}} />

                      {!is3D && (
                          <View style={[styles.titleContainer, {flex: 1, overflow: 'hidden', maxWidth: isDesktop ? 400 : 250}]}>
                              <Text style={[styles.brandText, { color: theme.textMuted }]} numberOfLines={1}>COACH OS PLANNER</Text>
                              {isEditingTitle ? (
                                  <TextInput value={sessionTitle} onChangeText={setSessionTitle} onBlur={() => setIsEditingTitle(false)} autoFocus={false} style={[styles.sessionTitle, { color: theme.text, borderBottomWidth: 1, borderBottomColor: theme.text, padding: 0, margin: 0, minWidth: 60, maxWidth: '100%', outlineStyle: 'none' }]} />
                              ) : (
                                  <TouchableOpacity onPress={() => setIsEditingTitle(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, overflow: 'hidden' }}>
                                      <Text style={[styles.sessionTitle, { color: theme.text, flexShrink: 1 }]} numberOfLines={1}>{sessionTitle}</Text>
                                      <Pencil color={theme.textMuted} size={14} style={{flexShrink: 0}} />
                                  </TouchableOpacity>
                              )}
                          </View>
                      )}
                  </View>
                  
                  {isDesktop ? (
                      <View style={{flexDirection: 'row', gap: 5, alignItems: 'center'}}>
                          <TouchableOpacity style={styles.ribbonBtn} onPress={handleStartNew}><FilePlus color={theme.primary} size={22} /><Text style={[styles.ribbonText, {color: theme.primary}]}>New</Text></TouchableOpacity>
                          <View style={{width: 1, height: 30, backgroundColor: theme.border, marginHorizontal: 10}} />
                          <TouchableOpacity style={styles.ribbonBtn} onPress={handleSave}><Save color={isDarkMode?"#ffffff":theme.text} size={22} /><Text style={[styles.ribbonText, {color: isDarkMode?"#ffffff":theme.text}]}>Save</Text></TouchableOpacity>
                          <TouchableOpacity style={styles.ribbonBtn} onPress={exportToJPEG}><ImageIcon color={isDarkMode?"#ffffff":theme.text} size={22} /><Text style={[styles.ribbonText, {color: isDarkMode?"#ffffff":theme.text}]}>Export JPG</Text></TouchableOpacity>
                          <View style={{width: 1, height: 30, backgroundColor: theme.border, marginHorizontal: 10}} />
                          <TouchableOpacity style={styles.ribbonBtn} onPress={startPresentation}><PlayCircle color={isDarkMode?"#ffffff":theme.text} size={22} /><Text style={[styles.ribbonText, {color: isDarkMode?"#ffffff":theme.text}]}>Present</Text></TouchableOpacity>
                          {activePhase !== 'document' && <TouchableOpacity style={styles.ribbonBtn} onPress={toggle3D}><Box color={is3D ? theme.highlight : (isDarkMode?"#ffffff":theme.text)} size={22} /><Text style={[styles.ribbonText, {color: is3D ? theme.highlight : (isDarkMode?"#ffffff":theme.text)}]}>3D View</Text></TouchableOpacity>}
                          
                          {activePhase !== 'document' && (
                              <TouchableOpacity style={styles.ribbonBtn} onPress={() => setShowThemeMenu(!showThemeMenu)}><Palette color={isDarkMode?"#ffffff":theme.text} size={22} /><Text style={[styles.ribbonText, {color: isDarkMode?"#ffffff":theme.text}]}>Theme ▾</Text></TouchableOpacity>
                          )}

                          {activePhase !== 'document' && <TouchableOpacity style={styles.ribbonBtn} onPress={cyclePitchLayout}><PitchIcon color={isDarkMode?"#ffffff":theme.text} size={22} /><Text style={[styles.ribbonText, {color: isDarkMode?"#ffffff":theme.text}]}>Layout</Text></TouchableOpacity>}
                          {activePhase !== 'document' && <TouchableOpacity style={styles.ribbonBtn} onPress={copyToNextPhase}><Copy color={isDarkMode?"#ffffff":theme.text} size={22} /><Text style={[styles.ribbonText, {color: isDarkMode?"#ffffff":theme.text}]}>Duplicate</Text></TouchableOpacity>}
                          <TouchableOpacity style={styles.ribbonBtn} onPress={() => setIsAIOpen(true)}><Bot color="#a855f7" size={22} /><Text style={[styles.ribbonText, {color: '#a855f7'}]}>AI Assist</Text></TouchableOpacity>
                          <TouchableOpacity style={styles.ribbonBtn} onPress={handleSetViewMode}><Maximize color={isDarkMode?"#ffffff":theme.text} size={22} /><Text style={[styles.ribbonText, {color: isDarkMode?"#ffffff":theme.text}]}>Fullscreen</Text></TouchableOpacity>
                      </View>
                  ) : (
                      <View style={{flexDirection: 'row', alignItems: 'center'}}>
                          <TouchableOpacity style={styles.topIconBtn} onPress={() => setIsAIOpen(true)}><Bot color="#a855f7" size={20} /></TouchableOpacity>
                          <TouchableOpacity style={styles.topIconBtn} onPress={(e) => { e.stopPropagation(); setShowMoreMenu(true); }}><MoreHorizontal color={theme.text} size={22} /></TouchableOpacity>
                      </View>
                  )}

                  {/* THEME DROPDOWN MOVED OUTSIDE DESKTOP CHECK SO IT WORKS ON MOBILE TOO */}
                  {showThemeMenu && (
                      <View style={{position: 'absolute', top: 60, right: isDesktop ? 250 : 50, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 12, padding: 5, zIndex: 9999}}>
                          {themesList.map(t => <TouchableOpacity key={t} onPress={() => {setPitchTheme(t); setShowThemeMenu(false);}} style={{paddingVertical: 10, paddingHorizontal: 15, backgroundColor: pitchTheme===t ? theme.primary : 'transparent', borderRadius: 8}}><Text style={{color: pitchTheme===t ? 'white' : theme.text, fontWeight: 'bold'}}>{t}</Text></TouchableOpacity>)}
                      </View>
                  )}
                  
                  {showMoreMenu && !isDesktop && (
                      <View style={[styles.solidDropdown, { backgroundColor: theme.surface, borderColor: theme.border, position: 'absolute', top: 60, right: 10, zIndex: 9999, elevation: 9999 }]}>
                          <TouchableOpacity style={styles.moreMenuItem} onPress={() => { handleStartNew(); setShowMoreMenu(false); }}><FilePlus color={theme.primary} size={18}/><Text style={{color: theme.primary, fontWeight: 'bold'}}>New Session</Text></TouchableOpacity>
                          <TouchableOpacity style={styles.moreMenuItem} onPress={() => { startPresentation(); setShowMoreMenu(false); }}><PlayCircle color={theme.text} size={18}/><Text style={{color: theme.text, fontWeight: 'bold'}}>Present Session</Text></TouchableOpacity>
                          <TouchableOpacity style={styles.moreMenuItem} onPress={() => { handleSetViewMode(); setShowMoreMenu(false); }}><Monitor color={theme.text} size={18}/><Text style={{color: theme.text, fontWeight: 'bold'}}>Fullscreen Pitch</Text></TouchableOpacity>
                          {activePhase !== 'document' && <TouchableOpacity style={styles.moreMenuItem} onPress={() => { copyToNextPhase(); setShowMoreMenu(false); }}><Copy color={theme.text} size={18}/><Text style={{color: theme.text, fontWeight: 'bold'}}>Duplicate to Next Drill</Text></TouchableOpacity>}
                          
                          <TouchableOpacity style={styles.moreMenuItem} onPress={() => { setShowMobileNotesModal(true); setShowMoreMenu(false); }}><FileText color={theme.primary} size={18}/><Text style={{color: theme.primary, fontWeight: 'bold'}}>Activity Notes</Text></TouchableOpacity>
                          {activePhase !== 'document' && <TouchableOpacity style={styles.moreMenuItem} onPress={exportToJPEG}><ImageIcon color={theme.text} size={18}/><Text style={{color: theme.text, fontWeight: 'bold'}}>Save Image (JPG)</Text></TouchableOpacity>}
                          <TouchableOpacity style={styles.moreMenuItem} onPress={() => { handleSave(); setShowMoreMenu(false); }}><Save color={theme.text} size={18}/><Text style={{color: theme.text, fontWeight: 'bold'}}>Save Session</Text></TouchableOpacity>
                      </View>
                  )}
              </View>
          )}

          {showMoreMenu && !isDesktop && ( <TouchableOpacity style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90}} onPress={() => setShowMoreMenu(false)} activeOpacity={1} /> )}
          {showThemeMenu && isDesktop && ( <TouchableOpacity style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90}} onPress={() => setShowThemeMenu(false)} activeOpacity={1} /> )}

          {/* PHASE TABS - HIDE COMPLETELY IN FULLSCREEN */}
          {!isAppFullscreen && (
              <View style={{paddingHorizontal: 15, paddingVertical: 10, backgroundColor: theme.surface, borderBottomWidth: 1, borderColor: theme.border, flexShrink: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{flex: 1}}>
                      <TouchableOpacity style={{paddingVertical: 8, paddingHorizontal: 18, borderRadius: 16, backgroundColor: activePhase === 'document' ? theme.primary : theme.bg, marginRight: 15, borderWidth: 1, borderColor: activePhase === 'document' ? theme.primary : theme.border, flexDirection: 'row', alignItems: 'center', gap: 5}} onPress={generateDocument}>
                          <FileText color={activePhase === 'document' ? 'white' : theme.text} size={16} />
                          <Text style={{color: activePhase === 'document' ? 'white' : theme.text, fontWeight: 'bold', fontSize: 14}}>Session Document</Text>
                      </TouchableOpacity>
                      {['warmup', 'technical', 'tactical', 'game'].map(key => {
                          const displayName = key === 'warmup' ? 'Arrival Activity' : key === 'technical' ? 'Warm Up' : key === 'tactical' ? 'Main Body' : 'Conditioned Game';
                          return (
                              <TouchableOpacity key={key} onPress={() => setActivePhase(key)} style={{paddingVertical: 8, paddingHorizontal: 18, borderRadius: 16, backgroundColor: activePhase === key ? theme.primary : theme.bg, marginRight: 10, borderWidth: 1, borderColor: activePhase === key ? theme.primary : theme.border}}>
                                  <Text style={{color: activePhase === key ? 'white' : theme.text, fontWeight: 'bold', fontSize: 14}}>{displayName}</Text>
                              </TouchableOpacity>
                          );
                      })}
                  </ScrollView>
                  
                  {isDesktop && activePhase !== 'document' && !isPresenting && (
                      <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, marginLeft: 15, borderLeftWidth: 1, borderColor: theme.border, paddingLeft: 15}}>
                          <Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted, textTransform: 'uppercase'}}>Sequence</Text>
                          
                          <View style={{flexDirection: 'row', backgroundColor: theme.bg, borderRadius: 8, borderWidth: 1, borderColor: theme.border, overflow: 'hidden'}}>
                              {[1,2,3,4,5].map(s => (
                                  <TouchableOpacity key={s} onPress={() => setActiveSequence(s)} style={{padding: 8, backgroundColor: activeSequence === s ? theme.primary : 'transparent', paddingHorizontal: 12, justifyContent: 'center'}}>
                                      <Text style={{color: activeSequence === s ? 'white' : theme.textMuted, fontWeight: 'bold', fontSize: 12}}>{s}</Text>
                                  </TouchableOpacity>
                              ))}
                          </View>
                      </View>
                  )}
              </View>
          )}

        <View style={{flex: 1, flexDirection: isDesktop ? 'row' : 'column'}}>
             {/* DESKTOP SIDEBAR ALWAYS VISIBLE IN FULLSCREEN OR REGULAR DESKTOP (ONLY WHEN EDITING PITCH) */}
              {isDesktop && !isPresenting && activePhase !== 'document' && (
                  <View style={{ zIndex: 10, height: '100%', flexDirection: 'row' }}>
                      {renderLeftToolBar()}
                      
                      {/* RESTORED DESKTOP FLOATING SUBMENUS */}
                      {mobileSubMenu && mobileSubMenu !== 'fs_menu' && (
                          <View style={{ position: 'absolute', left: 80, top: 15, zIndex: 9999999 }}>
                              {mobileSubMenu === 'items' && (
                                  <SubMenuWrapper isDesktop={true}>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('cone'); setActiveConeType('flat'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'cone' && activeConeType === 'flat' && {borderColor: theme.primary}]}><FlatConeIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Cone</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('cone'); setActiveConeType('circle'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'cone' && activeConeType === 'circle' && {borderColor: theme.primary}]}><Svg width={24} height={24} viewBox="0 0 24 24"><Circle cx="12" cy="12" r="10" fill={selectedColor}/></Svg></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Disc</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('ball'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'ball' && {borderColor: theme.primary}]}><Text style={{fontSize: 22}}>⚽</Text></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Ball</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('hurdle'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'hurdle' && {borderColor: theme.primary}]}><HurdleIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Hurdle</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('ladder'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'ladder' && {borderColor: theme.primary}]}><LadderIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Ladder</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('goal'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'goal' && {borderColor: theme.primary}]}><GoalIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Goal</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('mini_goal'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'mini_goal' && {borderColor: theme.primary}]}><MiniGoalIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Mini</Text></TouchableOpacity>
                                  </SubMenuWrapper>
                              )}
                              {mobileSubMenu === 'players' && (
                                  <SubMenuWrapper isDesktop={true}>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player_stand'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player_stand' && {borderColor: theme.highlight}]}><PlayerStanding color={selectedColor} size={20} theme={pitchTheme} /></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Stand</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player_run'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player_run' && {borderColor: theme.highlight}]}><PlayerRunning color={selectedColor} size={20} theme={pitchTheme} /></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Run</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player_shoot'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player_shoot' && {borderColor: theme.highlight}]}><PlayerShooting color={selectedColor} size={20} theme={pitchTheme} /></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Shoot</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player_gk'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player_gk' && {borderColor: theme.highlight}]}><PlayerGK color={selectedColor} size={20} theme={pitchTheme} /></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>GK</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player_tackle'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player_tackle' && {borderColor: theme.highlight}]}><PlayerTackle color={selectedColor} size={20} theme={pitchTheme} /></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Tackle</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player' && {borderColor: theme.highlight}]}><ShirtIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Flat</Text></TouchableOpacity>
                                  </SubMenuWrapper>
                              )}
                              {mobileSubMenu === 'draw' && (
                                  <SubMenuWrapper isDesktop={true}>
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'draw_arrow' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('draw_arrow'); setMobileSubMenu(null);}}><ArrowRight color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Arrow</Text></TouchableOpacity>
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'draw_dotted' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('draw_dotted'); setMobileSubMenu(null);}}><MoreHorizontal color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Dotted</Text></TouchableOpacity>
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'draw_pen' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('draw_pen'); setMobileSubMenu(null);}}><PenTool color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Pen</Text></TouchableOpacity>
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'draw_box' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('draw_box'); setMobileSubMenu(null);}}><Square color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Area</Text></TouchableOpacity>
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'draw_chain' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('draw_chain'); setMobileSubMenu(null);}}><Link color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Chain</Text></TouchableOpacity>
                                    <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'spotlight' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('spotlight'); setMobileSubMenu(null);}}><Target color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Spot</Text></TouchableOpacity>
<TouchableOpacity style={[styles.subToolBtn, selectedTool === 'target_node' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('target_node'); setMobileSubMenu(null);}}><PlayCircle color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Animate</Text></TouchableOpacity>
<View style={{flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 10, borderLeftWidth: 1, borderColor: theme.border}}>
  <TouchableOpacity onPress={() => setLineThickness(2)} style={{width: 24, height: 24, borderRadius: 12, borderWidth: lineThickness===2?2:0, borderColor: theme.primary, alignItems:'center', justifyContent:'center'}}><View style={{width: 4, height: 4, borderRadius: 2, backgroundColor: theme.text}}/></TouchableOpacity>
                                          <TouchableOpacity onPress={() => setLineThickness(4)} style={{width: 24, height: 24, borderRadius: 12, borderWidth: lineThickness===4?2:0, borderColor: theme.primary, alignItems:'center', justifyContent:'center'}}><View style={{width: 8, height: 8, borderRadius: 4, backgroundColor: theme.text}}/></TouchableOpacity>
                                          <TouchableOpacity onPress={() => setLineThickness(6)} style={{width: 24, height: 24, borderRadius: 12, borderWidth: lineThickness===6?2:0, borderColor: theme.primary, alignItems:'center', justifyContent:'center'}}><View style={{width: 12, height: 12, borderRadius: 6, backgroundColor: theme.text}}/></TouchableOpacity>
                                      </View>
                                  </SubMenuWrapper>
                              )}
                              {mobileSubMenu === 'text' && (
                                  <SubMenuWrapper isDesktop={true}>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('draw_text'); setTextStyle('floating'); setMobileSubMenu(null);}}>
                                          <View style={[styles.subToolBtn, selectedTool === 'draw_text' && textStyle === 'floating' && {borderColor: theme.primary}]}><Type color={theme.text} size={20}/></View>
                                          <Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Sky Note</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('draw_text'); setTextStyle('flat'); setMobileSubMenu(null);}}>
                                          <View style={[styles.subToolBtn, selectedTool === 'draw_text' && textStyle === 'flat' && {borderColor: theme.primary}]}><Type color={theme.textMuted} size={20} strokeWidth={1} /></View>
                                          <Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Grass</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('draw_text'); setTextStyle('solid'); setMobileSubMenu(null);}}>
                                          <View style={[styles.subToolBtn, selectedTool === 'draw_text' && textStyle === 'solid' && {borderColor: theme.primary}]}><View style={{backgroundColor: theme.text, padding: 2, borderRadius: 4}}><Type color={theme.bg} size={14}/></View></View>
                                          <Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Solid</Text>
                                      </TouchableOpacity>
                                  </SubMenuWrapper>
                              )}
                              {mobileSubMenu === 'colors' && (
                                  <SubMenuWrapper isDesktop={true} isColor={true}>
                                      {extendedColors.map(c => (
                                          <TouchableOpacity key={c} onPress={() => { handleColorSelect(c); setMobileSubMenu(null); }} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c, borderWidth: selectedColor === c ? 3 : 1, borderColor: selectedColor === c ? theme.primary : 'rgba(0,0,0,0.1)', elevation: 2 }} />
                                      ))}
                                  </SubMenuWrapper>
                              )}
                          </View>
                      )}
                  </View>
              )}

              {/* DOCUMENT OR PITCH VIEW */}
              {activePhase === 'document' && !isPresenting ? (
                  <ScrollView style={{flex: 1, backgroundColor: theme.bg}} contentContainerStyle={{padding: isDesktop ? 30 : 15, paddingBottom: 50}}>
                      <View id="session-document-root" style={{maxWidth: 1000, width: '100%', alignSelf: 'center', backgroundColor: theme.surface, borderRadius: 12, borderWidth: 1, borderColor: theme.border, padding: isDesktop ? 40 : 15, shadowColor: '#000', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5}}>
                          
                          {/* EXPORT BUTTONS */}
                          {!printMode && (
                              <View data-html2canvas-ignore="true" style={{flexDirection: 'row', gap: 10, marginBottom: 20}}>
                                  <TouchableOpacity onPress={handleExportPDF} style={{flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: theme.danger, paddingHorizontal: 15, paddingVertical: 12, borderRadius: 8, gap: 8, elevation: 3, justifyContent: 'center'}}>
                                      <Printer color="white" size={18} /><Text style={{color: 'white', fontWeight: 'bold'}}>Export to PDF (2 Pages)</Text>
                                  </TouchableOpacity>
                                 <TouchableOpacity onPress={handleShareDocument} style={{flex: 1, backgroundColor: theme.primary, paddingVertical: 12, borderRadius: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10}}>
                                      <Share2 color="white" size={18} />
                                      <Text style={{color: 'white', fontWeight: 'bold'}}>Share Document</Text>
                                  </TouchableOpacity>
                              </View>
                          )}

                          {/* PAGE 1: Header + Warmup + Technical */}
                          <View id="pdf-page-1" style={{ backgroundColor: theme.surface, paddingBottom: 20 }}>
                              <View style={{flexDirection: isDesktop ? 'row' : 'column', justifyContent: 'space-between', alignItems: isDesktop ? 'flex-start' : 'center', borderBottomWidth: 3, borderColor: theme.border, paddingBottom: 20, marginBottom: 30}}>
                                  <View style={{flex: 1, width: '100%'}}>
                                      <Text style={{fontSize: 28, fontWeight: '900', color: theme.text, textTransform: 'uppercase', textAlign: isDesktop ? 'left' : 'center'}}>STFPSC Session Plan</Text>
                                      <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 15, marginTop: 15}}>
                                          <View><Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted}}>Coach</Text><TextInput value={globalNotes.coach || coachName} onChangeText={t => updateGlobalNote('coach', t)} style={{fontSize: 14, color: theme.text, borderBottomWidth: 1, borderColor: theme.border, minWidth: 120, outlineStyle: 'none'}}/></View>
                                          <View><Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted}}>Date</Text><TextInput value={globalNotes.date || dateString} onChangeText={t => updateGlobalNote('date', t)} style={{fontSize: 14, color: theme.text, borderBottomWidth: 1, borderColor: theme.border, minWidth: 120, outlineStyle: 'none'}}/></View>
                                          <View><Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted}}>Duration</Text><TextInput value={globalNotes.duration || '1 hr'} onChangeText={t => updateGlobalNote('duration', t)} style={{fontSize: 14, color: theme.text, borderBottomWidth: 1, borderColor: theme.border, minWidth: 80, outlineStyle: 'none'}}/></View>
                                      </View>
                                      <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 15, marginTop: 10}}>
                                          <View><Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted}}>Players</Text><TextInput value={globalNotes.players || ''} onChangeText={t => updateGlobalNote('players', t)} style={{fontSize: 14, color: theme.text, borderBottomWidth: 1, borderColor: theme.border, minWidth: 60, outlineStyle: 'none'}}/></View>
                                          <View><Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted}}>Age</Text><TextInput value={globalNotes.age || ''} onChangeText={t => updateGlobalNote('age', t)} style={{fontSize: 14, color: theme.text, borderBottomWidth: 1, borderColor: theme.border, minWidth: 60, outlineStyle: 'none'}}/></View>
                                          <View><Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted}}>Ability</Text><TextInput value={globalNotes.ability || 'Various'} onChangeText={t => updateGlobalNote('ability', t)} style={{fontSize: 14, color: theme.text, borderBottomWidth: 1, borderColor: theme.border, minWidth: 80, outlineStyle: 'none'}}/></View>
                                      </View>
                                      <View style={{marginTop: 10}}><Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted}}>Medical Info</Text><TextInput value={globalNotes.medical || ''} onChangeText={t => updateGlobalNote('medical', t)} style={{fontSize: 14, color: theme.danger, borderBottomWidth: 1, borderColor: theme.border, width: '100%', outlineStyle: 'none', fontWeight: 'bold'}}/></View>
                                      <View style={{marginTop: 10}}><Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted}}>Session Topic</Text><TextInput value={sessionTitle} onChangeText={setSessionTitle} style={{fontSize: 18, color: theme.primary, borderBottomWidth: 1, borderColor: theme.border, width: '100%', outlineStyle: 'none', fontWeight: 'bold'}}/></View>
                                  </View>
                                  {isDesktop && <Image source={require('../../assets/club-logo.png')} style={{width: 80, height: 80, resizeMode: 'contain', marginLeft: 20}} />}
                              </View>

                            {/* PHASE ROWS 1 & 2 */}
                              {['warmup', 'technical'].map(phaseKey => {
                                  const rawPhase = phases[phaseKey] || {};
                                  const phase = { ...rawPhase, pitchLayout: rawPhase.pitchLayout !== undefined ? rawPhase.pitchLayout : 4, paths: rawPhase.paths || [], items: rawPhase.items || [], notes: rawPhase.notes || { instructions: '', coachingPoints: '' } };
                                  const pitchBgColor = pitchTheme === 'Space' ? '#334155' : pitchTheme === 'Pirates' ? '#fde047' : pitchTheme === 'Jungle' ? '#064e3b' : '#166534';
                                  
                                  return (
                                      <View key={phaseKey} style={{flexDirection: (isDesktop || printMode) ? 'row' : 'column', borderWidth: 2, borderColor: theme.border, marginBottom: 20, borderRadius: 8, overflow: 'hidden'}}>
                                <View style={{width: (isDesktop || printMode) ? '50%' : '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.bg, padding: (isDesktop || printMode) ? 15 : 0, borderRightWidth: (isDesktop || printMode) ? 1 : 0, borderColor: theme.border}}>
                                              <View style={{width: '100%', maxWidth: 1000, aspectRatio: 1000 / 666, backgroundColor: pitchBgColor, borderRadius: (isDesktop || printMode) ? 8 : 0, overflow: 'hidden', borderWidth: (isDesktop || printMode) ? 1 : 0, borderColor: theme.border}}>
                                                  <TouchableOpacity activeOpacity={0.9} onPress={() => handlePhaseSwitch(phaseKey)} style={{width: '100%', height: '100%', position: 'relative', overflow: 'hidden', justifyContent: 'center', alignItems: 'center'}}>
                                                      
                                                      <View style={{width: '100%', height: '100%', position: 'absolute'}}>
                                                          {/* HD BACKGROUNDS */}
                                                          {pitchTheme === 'Space' && <Image source={require('../../assets/space-bg.jpg')} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.25 }]} />}
                                                          {pitchTheme === 'Pirates' && <Image source={require('../../assets/pirate-bg.jpg')} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.3 }]} />}
                                                          {pitchTheme === 'Jungle' && <Image source={require('../../assets/jungle-bg.jpg')} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.25 }]} />}
                                                          {pitchTheme !== 'Grass' && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 1 }]} pointerEvents="none" />}

                                                          {pitchTheme === 'Grass' && phase.pitchLayout !== 4 && <PitchBackground layoutType={phase.pitchLayout} pitchDims={{width: 1000, height: 666}} theme={pitchTheme} />}
                                                          {pitchTheme === 'Grass' && phase.pitchLayout === 4 && (<Svg width="100%" height="100%" viewBox={`0 0 1000 666`} preserveAspectRatio="none" style={StyleSheet.absoluteFill}><Rect x="40" y="40" width={1000 - 80} height={666 - 80} fill="none" stroke="white" strokeWidth="4" /></Svg>)}

                                                          {pitchTheme === 'Space' && <ThemeLines themeColor="#a855f7" isDashed={false} layoutType={phase.pitchLayout} pitchTheme={pitchTheme} />}
                                                          {pitchTheme === 'Pirates' && <ThemeLines themeColor="#78350f" isDashed={true} layoutType={phase.pitchLayout} pitchTheme={pitchTheme} />}
                                                          {pitchTheme === 'Jungle' && <ThemeLines themeColor="#84cc16" isDashed={false} layoutType={phase.pitchLayout} pitchTheme={pitchTheme} />}
{/* ⚡ RESTORED DOM DOCUMENT: 100% identical to Live Pitch layout. PDF Export uses html2canvas to take a print screen! */}
                                                          <Svg width="100%" height="100%" viewBox={`0 0 1000 666`} preserveAspectRatio="none" style={[StyleSheet.absoluteFill, {zIndex: 5}]} pointerEvents="none">
                                                              {phase.paths?.map(path => renderPathSVG(path))}
                                                          </Svg>
                                                          
                                                          <View style={[StyleSheet.absoluteFill, {zIndex: 10}]} pointerEvents="none">
                                                              {renderAnimatedItems(phase.items || [], false)}
                                                          </View>
                                                      </View>
                                                  </TouchableOpacity>
                                              </View> {/* CLOSES Pitch Wrapper */}
                                      </View> {/* CLOSES Left Column */}
                                      
                                      <View style={{width: (isDesktop || printMode) ? '50%' : '100%', backgroundColor: theme.bg, padding: 15}}>
                                          <Text style={{fontWeight: 'bold', color: theme.text, textTransform: 'uppercase'}}>{phase.name || phaseKey}</Text>
                                              
                                              <Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted, marginTop: 10, marginBottom: 5}}>INSTRUCTIONS</Text>
                                              {printMode ? <Text style={{color: theme.text, fontSize: 13}}>{phase.notes.instructions}</Text> : (
                                                  <View style={{position: 'relative', minHeight: 60, width: '100%', backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 8, borderWidth: 1, borderColor: theme.border}}>
                                                      <Text style={{color: theme.text, fontSize: 13, padding: 10, opacity: 0, width: '100%'}}>{phase.notes.instructions ? phase.notes.instructions + '\n' : 'Enter instructions...\n'}</Text>
                                                      <TextInput multiline value={phase.notes.instructions} onChangeText={(t) => updateNote('instructions', t, phaseKey)} style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, color: theme.text, fontSize: 13, padding: 10, outlineStyle: 'none'}} placeholder="Enter instructions..." placeholderTextColor={theme.textMuted} />
                                                  </View>
                                              )}
                                              
                                              <Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted, marginTop: 10, marginBottom: 5}}>COACHING POINTS</Text>
                                              {printMode ? <Text style={{color: theme.text, fontSize: 13}}>{phase.notes.coachingPoints}</Text> : (
                                                  <View style={{position: 'relative', minHeight: 60, width: '100%', backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 8, borderWidth: 1, borderColor: theme.border}}>
                                                      <Text style={{color: theme.text, fontSize: 13, padding: 10, opacity: 0, width: '100%'}}>{phase.notes.coachingPoints ? phase.notes.coachingPoints + '\n' : 'Enter coaching points...\n'}</Text>
                                                      <TextInput multiline value={phase.notes.coachingPoints} onChangeText={(t) => updateNote('coachingPoints', t, phaseKey)} style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, color: theme.text, fontSize: 13, padding: 10, outlineStyle: 'none'}} placeholder="Enter coaching points..." placeholderTextColor={theme.textMuted} />
                                                  </View>
                                              )}
                                          </View>
                                      </View>
                                  );
                              })}
                          </View>
                          
                          {/* PAGE 2: Tactical + Game + Corners + Feedback */}
                          <View id="pdf-page-2" style={{ backgroundColor: theme.surface }}>
                             {['tactical', 'game'].map(phaseKey => {
                                  const rawPhase = phases[phaseKey] || {};
                                  const phase = { ...rawPhase, pitchLayout: rawPhase.pitchLayout !== undefined ? rawPhase.pitchLayout : 4, paths: rawPhase.paths || [], items: rawPhase.items || [], notes: rawPhase.notes || { instructions: '', coachingPoints: '' } };
                                  const pitchBgColor = pitchTheme === 'Space' ? '#334155' : pitchTheme === 'Pirates' ? '#fde047' : pitchTheme === 'Jungle' ? '#064e3b' : '#166534';
                                  
                                  return (
                                      <View key={phaseKey} style={{flexDirection: (isDesktop || printMode) ? 'row' : 'column', borderWidth: 2, borderColor: theme.border, marginBottom: 20, borderRadius: 8, overflow: 'hidden'}}>
                                     <View style={{width: (isDesktop || printMode) ? '50%' : '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.bg, padding: (isDesktop || printMode) ? 15 : 0, borderRightWidth: (isDesktop || printMode) ? 1 : 0, borderColor: theme.border}}>
                                              <View style={{width: '100%', maxWidth: 1000, aspectRatio: 1000 / 666, backgroundColor: pitchBgColor, borderRadius: (isDesktop || printMode) ? 8 : 0, overflow: 'hidden', borderWidth: (isDesktop || printMode) ? 1 : 0, borderColor: theme.border}}>
                                                  <TouchableOpacity activeOpacity={0.9} onPress={() => handlePhaseSwitch(phaseKey)} style={{width: '100%', height: '100%', position: 'relative', overflow: 'hidden', justifyContent: 'center', alignItems: 'center'}}>
                                                      
                                                      <View style={{width: '100%', height: '100%', position: 'absolute'}}>
                                                          {/* HD BACKGROUNDS */}
                                                          {pitchTheme === 'Space' && <Image source={require('../../assets/space-bg.jpg')} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.25 }]} />}
                                                          {pitchTheme === 'Pirates' && <Image source={require('../../assets/pirate-bg.jpg')} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.3 }]} />}
                                                          {pitchTheme === 'Jungle' && <Image source={require('../../assets/jungle-bg.jpg')} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.25 }]} />}
                                                          {pitchTheme !== 'Grass' && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 1 }]} pointerEvents="none" />}

                                                          {pitchTheme === 'Grass' && phase.pitchLayout !== 4 && <PitchBackground layoutType={phase.pitchLayout} pitchDims={{width: 1000, height: 666}} theme={pitchTheme} />}
                                                          {pitchTheme === 'Grass' && phase.pitchLayout === 4 && (<Svg width="100%" height="100%" viewBox={`0 0 1000 666`} preserveAspectRatio="none" style={StyleSheet.absoluteFill}><Rect x="40" y="40" width={1000 - 80} height={666 - 80} fill="none" stroke="white" strokeWidth="4" /></Svg>)}

                                                          {pitchTheme === 'Space' && <ThemeLines themeColor="#a855f7" isDashed={false} layoutType={phase.pitchLayout} pitchTheme={pitchTheme} />}
                                                          {pitchTheme === 'Pirates' && <ThemeLines themeColor="#78350f" isDashed={true} layoutType={phase.pitchLayout} pitchTheme={pitchTheme} />}
                                                          {pitchTheme === 'Jungle' && <ThemeLines themeColor="#84cc16" isDashed={false} layoutType={phase.pitchLayout} pitchTheme={pitchTheme} />}

                                                         {/* ⚡ RESTORED DOM DOCUMENT: 100% identical to Live Pitch layout. PDF Export uses html2canvas to take a print screen! */}
                                                          <Svg width="100%" height="100%" viewBox={`0 0 1000 666`} preserveAspectRatio="none" style={[StyleSheet.absoluteFill, {zIndex: 5}]} pointerEvents="none">
                                                              {phase.paths?.map(path => renderPathSVG(path))}
                                                          </Svg>
                                                          
                                                          <View style={[StyleSheet.absoluteFill, {zIndex: 10}]} pointerEvents="none">
                                                              {renderAnimatedItems(phase.items || [], false)}
                                                          </View>
                                                      </View>
                                                  </TouchableOpacity>
                                              </View> {/* CLOSES Pitch Wrapper */}
                                      </View> {/* CLOSES Left Column */}
                                      
                                      <View style={{width: (isDesktop || printMode) ? '50%' : '100%', backgroundColor: theme.bg, padding: 15}}>
                                          <Text style={{fontWeight: 'bold', color: theme.text, textTransform: 'uppercase'}}>{phase.name || phaseKey}</Text>
                                              <Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted, marginTop: 10}}>INSTRUCTIONS</Text>
                                              <Text style={{color: theme.text, fontSize: 13}}>{phase.notes.instructions}</Text>
                                              <Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted, marginTop: 10}}>COACHING POINTS</Text>
                                              <Text style={{color: theme.text, fontSize: 13}}>{phase.notes.coachingPoints}</Text>
                                          </View>
                                      </View>
                                  );
                              })}

                              {/* 4 CORNERS & FEEDBACK */}
                              <View style={{borderWidth: 2, borderColor: theme.border, borderRadius: 8, padding: 15, marginBottom: 20}}>
                                  <Text style={{fontWeight: 'bold', color: theme.text, borderBottomWidth: 1, borderBottomColor: theme.border, paddingBottom: 5, marginBottom: 10}}>4 CORNERS</Text>
                                  <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
                                      <View style={{width: '50%', marginBottom: 15, paddingRight: 10}}>
                                          <Text style={{fontSize: 10, color: '#3b82f6', fontWeight: 'bold', marginBottom: 5}}>TECHNICAL</Text>
                                          {printMode ? <Text style={{color: theme.text, fontSize: 12}}>{globalNotes.technical}</Text> : (
                                              <View style={{position: 'relative', minHeight: 45, width: '100%', backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 8, borderWidth: 1, borderColor: theme.border}}>
                                                  <Text style={{color: theme.text, fontSize: 12, padding: 8, opacity: 0, width: '100%'}}>{globalNotes.technical ? globalNotes.technical + '\n' : 'Add notes...\n'}</Text>
                                                  <TextInput multiline value={globalNotes.technical} onChangeText={t => updateGlobalNote('technical', t)} style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, color: theme.text, fontSize: 12, padding: 8, outlineStyle: 'none'}} placeholder="Add notes..." placeholderTextColor={theme.textMuted} />
                                              </View>
                                          )}
                                      </View>
                                      
                                      <View style={{width: '50%', marginBottom: 15}}>
                                          <Text style={{fontSize: 10, color: '#f59e0b', fontWeight: 'bold', marginBottom: 5}}>PHYSICAL</Text>
                                          {printMode ? <Text style={{color: theme.text, fontSize: 12}}>{globalNotes.physical}</Text> : (
                                              <View style={{position: 'relative', minHeight: 45, width: '100%', backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 8, borderWidth: 1, borderColor: theme.border}}>
                                                  <Text style={{color: theme.text, fontSize: 12, padding: 8, opacity: 0, width: '100%'}}>{globalNotes.physical ? globalNotes.physical + '\n' : 'Add notes...\n'}</Text>
                                                  <TextInput multiline value={globalNotes.physical} onChangeText={t => updateGlobalNote('physical', t)} style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, color: theme.text, fontSize: 12, padding: 8, outlineStyle: 'none'}} placeholder="Add notes..." placeholderTextColor={theme.textMuted} />
                                              </View>
                                          )}
                                      </View>
                                      
                                      <View style={{width: '50%', paddingRight: 10}}>
                                          <Text style={{fontSize: 10, color: '#a855f7', fontWeight: 'bold', marginBottom: 5}}>PSYCHOLOGICAL</Text>
                                          {printMode ? <Text style={{color: theme.text, fontSize: 12}}>{globalNotes.psychological}</Text> : (
                                              <View style={{position: 'relative', minHeight: 45, width: '100%', backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 8, borderWidth: 1, borderColor: theme.border}}>
                                                  <Text style={{color: theme.text, fontSize: 12, padding: 8, opacity: 0, width: '100%'}}>{globalNotes.psychological ? globalNotes.psychological + '\n' : 'Add notes...\n'}</Text>
                                                  <TextInput multiline value={globalNotes.psychological} onChangeText={t => updateGlobalNote('psychological', t)} style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, color: theme.text, fontSize: 12, padding: 8, outlineStyle: 'none'}} placeholder="Add notes..." placeholderTextColor={theme.textMuted} />
                                              </View>
                                          )}
                                      </View>
                                      
                                      <View style={{width: '50%'}}>
                                          <Text style={{fontSize: 10, color: '#10b981', fontWeight: 'bold', marginBottom: 5}}>SOCIAL</Text>
                                          {printMode ? <Text style={{color: theme.text, fontSize: 12}}>{globalNotes.social}</Text> : (
                                              <View style={{position: 'relative', minHeight: 45, width: '100%', backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 8, borderWidth: 1, borderColor: theme.border}}>
                                                  <Text style={{color: theme.text, fontSize: 12, padding: 8, opacity: 0, width: '100%'}}>{globalNotes.social ? globalNotes.social + '\n' : 'Add notes...\n'}</Text>
                                                  <TextInput multiline value={globalNotes.social} onChangeText={t => updateGlobalNote('social', t)} style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, color: theme.text, fontSize: 12, padding: 8, outlineStyle: 'none'}} placeholder="Add notes..." placeholderTextColor={theme.textMuted} />
                                              </View>
                                          )}
                                      </View>
                                  </View>
                              </View>
                              
                              <View style={{borderWidth: 2, borderColor: theme.border, borderRadius: 8, padding: 15}}>
                                  <Text style={{fontWeight: 'bold', color: theme.text, borderBottomWidth: 1, borderBottomColor: theme.border, paddingBottom: 5, marginBottom: 10}}>FEEDBACK</Text>
                                  {printMode ? <Text style={{color: theme.text, fontSize: 12}}>{globalNotes.reflection}</Text> : (
                                      <View style={{position: 'relative', minHeight: 60, width: '100%', backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 8, borderWidth: 1, borderColor: theme.border}}>
                                          <Text style={{color: theme.text, fontSize: 12, padding: 10, opacity: 0, width: '100%'}}>{globalNotes.reflection ? globalNotes.reflection + '\n' : 'Session reflection...\n'}</Text>
                                          <TextInput multiline value={globalNotes.reflection} onChangeText={t => updateGlobalNote('reflection', t)} style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, color: theme.text, fontSize: 12, padding: 10, outlineStyle: 'none'}} placeholder="Session reflection..." placeholderTextColor={theme.textMuted} />
                                      </View>
                                  )}
                              </View>
                          </View>
                      </View>
                  </ScrollView>
              ) : (
                  <>
                  <View style={{ flex: 1, flexDirection: 'column', zIndex: 1, backgroundColor: theme.bg }}>
                      {renderPitchContainer()}

                     {/* RESTORED CLASSIC MOBILE/TABLET HORIZONTAL TOOLBAR */}
                      {!isDesktop && !isAppFullscreen && !isPresenting && activePhase !== 'document' && (
                          <View style={{flexShrink: 0, zIndex: 999}}>
                              
                              {/* NEW SLIDE-UP TAB HANDLE FOR NOTES (UP-SCALED) */}
                              <TouchableOpacity
                                  activeOpacity={0.9}
                                  onPress={() => setShowMobileNotesModal(true)}
                                  style={{
                                      backgroundColor: theme.surface,
                                      borderTopLeftRadius: 24,
                                      borderTopRightRadius: 24,
                                      borderTopWidth: 1,
                                      borderLeftWidth: 1,
                                      borderRightWidth: 1,
                                      borderColor: theme.border,
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      paddingVertical: 15,
                                      borderBottomWidth: 0,
                                      elevation: 5,
                                      shadowColor: '#000',
                                      shadowOffset: {width: 0, height: -2},
                                      shadowOpacity: 0.1,
                                      shadowRadius: 3
                                  }}
                              >
                                  <View style={{width: 48, height: 6, borderRadius: 3, backgroundColor: theme.textMuted, opacity: 0.5, marginBottom: 8}} />
                                  <Text style={{color: theme.text, fontSize: 13, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1}}>Activity Notes</Text>
                              </TouchableOpacity>

                              <View style={{backgroundColor: theme.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.border}}>
                                  
                                  {/* ROW 1: ANIMATION SEQUENCE */}
                                  <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingTop: 12, paddingBottom: 6}}>
                                      <Text style={{fontSize: 12, fontWeight: 'bold', color: theme.textMuted, textTransform: 'uppercase'}}>Sequence</Text>
                                      
                                      <View style={{flexDirection: 'row', flex: 1, marginLeft: 15, backgroundColor: theme.bg, borderRadius: 8, borderWidth: 1, borderColor: theme.border, overflow: 'hidden'}}>
                                          {[1,2,3,4,5].map(s => (
                                              <TouchableOpacity key={s} onPress={() => setActiveSequence(s)} style={{flex: 1, paddingVertical: 8, alignItems: 'center', backgroundColor: activeSequence === s ? theme.primary : 'transparent', borderRightWidth: s !== 5 ? 1 : 0, borderColor: theme.border}}>
                                                  <Text style={{color: activeSequence === s ? 'white' : theme.textMuted, fontWeight: 'bold', fontSize: 12}}>{s}</Text>
                                              </TouchableOpacity>
                                          ))}
                                      </View>
                                  </View>

                                  {/* ROW 2: ACTION, VIEW & ZOOM TOOLS */}
                                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: 15, paddingTop: 10, paddingBottom: 10, gap: 12, alignItems: 'flex-start'}}>

                                      {/* Compact Zoom Controls */}
                                      <View style={{flexDirection: 'row', backgroundColor: theme.bg, borderRadius: 8, borderWidth: 1, borderColor: theme.border, overflow: 'hidden', height: 36}}>
                                          <TouchableOpacity onPress={() => setZoomLevel(p => Math.max(0.5, p - 0.2))} style={{width: 36, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderColor: theme.border}}><ZoomOut color={theme.text} size={14}/></TouchableOpacity>
                                          <TouchableOpacity onPress={() => {setZoomLevel(1); setPitchPan({x:0, y:0}); setPitchRotation(0);}} style={{width: 36, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderColor: theme.border}}><RefreshCw color={theme.textMuted} size={14}/></TouchableOpacity>
                                          <TouchableOpacity onPress={() => setZoomLevel(p => Math.min(4, p + 0.2))} style={{width: 36, alignItems: 'center', justifyContent: 'center'}}><ZoomIn color={theme.text} size={14}/></TouchableOpacity>
                                      </View>

                                      <View style={{width: 1, height: 36, backgroundColor: theme.border, marginHorizontal: 2}} />

                                      <TouchableOpacity style={{alignItems: 'center'}} onPress={handleUndo}>
                                          <View style={{width: 36, height: 36, backgroundColor: theme.bg, borderRadius: 8, borderWidth: 1, borderColor: theme.border, alignItems: 'center', justifyContent: 'center'}}>
                                              <Undo2 color={theme.text} size={16}/>
                                          </View>
                                          <Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4}}>Undo</Text>
                                      </TouchableOpacity>

                                      <TouchableOpacity style={{alignItems: 'center'}} onPress={() => { pushHistory(); updateItems([]); updatePaths([]); setSelectedItemIds([]); }}>
                                          <View style={{width: 36, height: 36, backgroundColor: theme.danger + '10', borderRadius: 8, borderWidth: 1, borderColor: theme.danger, alignItems: 'center', justifyContent: 'center'}}>
                                              <Trash2 color={theme.danger} size={16}/>
                                          </View>
                                          <Text style={{fontSize: 9, fontWeight: 'bold', color: theme.danger, marginTop: 4}}>Clear</Text>
                                      </TouchableOpacity>

                                      <View style={{width: 1, height: 36, backgroundColor: theme.border, marginHorizontal: 2}} />

                                      <TouchableOpacity style={{alignItems: 'center'}} onPress={toggle3D}>
                                          <View style={{width: 36, height: 36, backgroundColor: is3D ? theme.highlight + '20' : theme.bg, borderRadius: 8, borderWidth: 1, borderColor: is3D ? theme.highlight : theme.border, alignItems: 'center', justifyContent: 'center'}}>
                                              <Box color={is3D ? theme.highlight : theme.text} size={16}/>
                                          </View>
                                          <Text style={{fontSize: 9, fontWeight: 'bold', color: is3D ? theme.highlight : theme.textMuted, marginTop: 4}}>3D View</Text>
                                      </TouchableOpacity>

                                      {/* Changed Theme Icon to Layers */}
                                      <TouchableOpacity style={{alignItems: 'center'}} onPress={() => setShowThemeMenu(!showThemeMenu)}>
                                          <View style={{width: 36, height: 36, backgroundColor: theme.bg, borderRadius: 8, borderWidth: 1, borderColor: theme.border, alignItems: 'center', justifyContent: 'center'}}>
                                              <Layers color={theme.text} size={16}/>
                                          </View>
                                          <Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4}}>Theme</Text>
                                      </TouchableOpacity>

                                      <TouchableOpacity style={{alignItems: 'center'}} onPress={cyclePitchLayout}>
                                          <View style={{width: 36, height: 36, backgroundColor: theme.bg, borderRadius: 8, borderWidth: 1, borderColor: theme.border, alignItems: 'center', justifyContent: 'center'}}>
                                              <PitchIcon color={theme.text} size={16}/>
                                          </View>
                                          <Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4}}>Layout</Text>
                                      </TouchableOpacity>

                                  </ScrollView>

                                  {/* ROW 3: MAIN APP DOCK */}
                                  <View style={{flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 12, paddingHorizontal: 5, borderTopWidth: 1, borderColor: theme.border}}>
                                      <TouchableOpacity style={{alignItems: 'center', flex: 1}} onPress={() => setMobileSubMenu(mobileSubMenu === 'items' ? null : 'items')}>
                                          <Box color={['ball','cone','hurdle','ladder','goal', 'mini_goal'].includes(selectedTool) ? theme.primary : theme.textMuted} size={28}/>
                                          <Text style={{fontSize: 10, fontWeight: 'bold', color: ['ball','cone','hurdle','ladder','goal', 'mini_goal'].includes(selectedTool) ? theme.primary : theme.textMuted, marginTop: 6}}>Items</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', flex: 1}} onPress={() => setMobileSubMenu(mobileSubMenu === 'players' ? null : 'players')}>
                                          <User color={['player','player_stand','player_run','player_shoot','player_gk','player_tackle'].includes(selectedTool) ? theme.highlight : theme.textMuted} size={28}/>
                                          <Text style={{fontSize: 10, fontWeight: 'bold', color: ['player','player_stand','player_run','player_shoot','player_gk','player_tackle'].includes(selectedTool) ? theme.highlight : theme.textMuted, marginTop: 6}}>Players</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', flex: 1}} onPress={() => setMobileSubMenu(mobileSubMenu === 'draw' ? null : 'draw')}>
                                          <PenTool color={selectedTool?.startsWith('draw') || selectedTool === 'spotlight' ? theme.primary : theme.textMuted} size={28}/>
                                          <Text style={{fontSize: 10, fontWeight: 'bold', color: selectedTool?.startsWith('draw') || selectedTool === 'spotlight' ? theme.primary : theme.textMuted, marginTop: 6}}>Draw</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', flex: 1}} onPress={() => setMobileSubMenu(mobileSubMenu === 'text' ? null : 'text')}>
                                          <Type color={selectedTool === 'draw_text' ? theme.primary : theme.textMuted} size={28}/>
                                          <Text style={{fontSize: 10, fontWeight: 'bold', color: selectedTool === 'draw_text' ? theme.primary : theme.textMuted, marginTop: 6}}>Text</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', flex: 1}} onPress={() => setMobileSubMenu(mobileSubMenu === 'colors' ? null : 'colors')}>
                                          <Palette color={theme.textMuted} size={28}/>
                                          <Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted, marginTop: 6}}>Color</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', flex: 1}} onPress={() => { setSelectedTool('select'); setMobileSubMenu(null); }}>
                                          <Pointer color={selectedTool === 'select' ? theme.primary : theme.textMuted} size={28}/>
                                          <Text style={{fontSize: 10, fontWeight: 'bold', color: selectedTool === 'select' ? theme.primary : theme.textMuted, marginTop: 6}}>Select</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', flex: 1}} onPress={() => { setSelectedTool('target_node'); setMobileSubMenu(null); }}>
                                          <Target color={selectedTool === 'target_node' ? theme.primary : theme.textMuted} size={28}/>
                                          <Text style={{fontSize: 10, fontWeight: 'bold', color: selectedTool === 'target_node' ? theme.primary : theme.textMuted, marginTop: 6}}>Animate</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', flex: 1}} onPress={triggerAnimation}>
                                          <Play color={isPlayingAnimation ? theme.success : theme.textMuted} size={28} fill={isPlayingAnimation ? theme.success : "none"}/>
                                          <Text style={{fontSize: 10, fontWeight: 'bold', color: theme.textMuted, marginTop: 6}}>Play</Text>
                                      </TouchableOpacity>
                                  </View>
                              </View>
                          </View>
                      )}

                      {/* MOBILE INLINE SUBMENU (Handles both normal and fullscreen modes) */}
                      {!isDesktop && mobileSubMenu && mobileSubMenu !== 'fs_menu' && !isPresenting && activePhase !== 'document' && (
                          <View style={[
                              isAppFullscreen 
                                  ? {position: 'absolute', bottom: 90, right: 20, width: 300, backgroundColor: theme.surface, borderRadius: 20, borderWidth: 1, borderColor: theme.border, zIndex: 9999999, elevation: 15, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 10, padding: 15} 
                                  : {backgroundColor: theme.surface, borderBottomWidth: 1, borderColor: theme.border, paddingVertical: 15, paddingHorizontal: 15, zIndex: 9999999, elevation: 15, shadowColor: '#000', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.2, shadowRadius: 5}
                          ]}>
                              {isAppFullscreen && (
                                  <TouchableOpacity onPress={() => setMobileSubMenu('fs_menu')} style={{marginBottom: 15, flexDirection: 'row', alignItems: 'center', gap: 5, paddingBottom: 10, borderBottomWidth: 1, borderColor: theme.border}}>
                                      <ArrowLeft color={theme.text} size={16} /><Text style={{color: theme.text, fontWeight: 'bold', fontSize: 12}}>Back to Menu</Text>
                                  </TouchableOpacity>
                              )}
                              {mobileSubMenu === 'items' && (
                                  <SubMenuWrapper isDesktop={false}>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('cone'); setActiveConeType('flat'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'cone' && activeConeType === 'flat' && {borderColor: theme.primary}]}><FlatConeIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Cone</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('cone'); setActiveConeType('circle'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'cone' && activeConeType === 'circle' && {borderColor: theme.primary}]}><Svg width={24} height={24} viewBox="0 0 24 24"><Circle cx="12" cy="12" r="10" fill={selectedColor}/></Svg></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Disc</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('ball'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'ball' && {borderColor: theme.primary}]}><Text style={{fontSize: 22}}>⚽</Text></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Ball</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('hurdle'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'hurdle' && {borderColor: theme.primary}]}><HurdleIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Hurdle</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('ladder'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'ladder' && {borderColor: theme.primary}]}><LadderIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Ladder</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('goal'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'goal' && {borderColor: theme.primary}]}><GoalIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Goal</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('mini_goal'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'mini_goal' && {borderColor: theme.primary}]}><MiniGoalIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Mini</Text></TouchableOpacity>
                                  </SubMenuWrapper>
                              )}
                              {mobileSubMenu === 'players' && (
                                  <SubMenuWrapper isDesktop={false}>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player_stand'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player_stand' && {borderColor: theme.highlight}]}><PlayerStanding color={selectedColor} size={20} theme={pitchTheme} /></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Stand</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player_run'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player_run' && {borderColor: theme.highlight}]}><PlayerRunning color={selectedColor} size={20} theme={pitchTheme} /></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Run</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player_shoot'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player_shoot' && {borderColor: theme.highlight}]}><PlayerShooting color={selectedColor} size={20} theme={pitchTheme} /></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Shoot</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player_gk'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player_gk' && {borderColor: theme.highlight}]}><PlayerGK color={selectedColor} size={20} theme={pitchTheme} /></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>GK</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player_tackle'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player_tackle' && {borderColor: theme.highlight}]}><PlayerTackle color={selectedColor} size={20} theme={pitchTheme} /></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Tackle</Text></TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('player'); setMobileSubMenu(null);}}><View style={[styles.subToolBtn, selectedTool === 'player' && {borderColor: theme.highlight}]}><ShirtIcon color={selectedColor} size={24}/></View><Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Flat</Text></TouchableOpacity>
                                  </SubMenuWrapper>
                              )}
                              {mobileSubMenu === 'draw' && (
                                  <SubMenuWrapper isDesktop={false}>
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'draw_arrow' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('draw_arrow'); setMobileSubMenu(null);}}><ArrowRight color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Arrow</Text></TouchableOpacity>
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'draw_dotted' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('draw_dotted'); setMobileSubMenu(null);}}><MoreHorizontal color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Dotted</Text></TouchableOpacity>
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'draw_pen' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('draw_pen'); setMobileSubMenu(null);}}><PenTool color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Pen</Text></TouchableOpacity>
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'draw_box' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('draw_box'); setMobileSubMenu(null);}}><Square color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Area</Text></TouchableOpacity>
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'draw_chain' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('draw_chain'); setMobileSubMenu(null);}}><Link color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Chain</Text></TouchableOpacity>
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'spotlight' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('spotlight'); setMobileSubMenu(null);}}><Target color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Spot</Text></TouchableOpacity>
                                      
                                      {/* THE FIX: Added Mobile Animate Tool */}
                                      <TouchableOpacity style={[styles.subToolBtn, selectedTool === 'target_node' && {borderColor: theme.primary}]} onPress={() => {setSelectedTool('target_node'); setMobileSubMenu(null);}}><PlayCircle color={theme.text} size={16}/><Text style={{color: theme.text, fontSize: 8, fontWeight: 'bold'}}>Animate</Text></TouchableOpacity>
                                      
                                      <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 10, borderLeftWidth: 1, borderColor: theme.border}}>
                                          <TouchableOpacity onPress={() => setLineThickness(2)} style={{width: 24, height: 24, borderRadius: 12, borderWidth: lineThickness===2?2:0, borderColor: theme.primary, alignItems:'center', justifyContent:'center'}}><View style={{width: 4, height: 4, borderRadius: 2, backgroundColor: theme.text}}/></TouchableOpacity>
                                          <TouchableOpacity onPress={() => setLineThickness(4)} style={{width: 24, height: 24, borderRadius: 12, borderWidth: lineThickness===4?2:0, borderColor: theme.primary, alignItems:'center', justifyContent:'center'}}><View style={{width: 8, height: 8, borderRadius: 4, backgroundColor: theme.text}}/></TouchableOpacity>
                                          <TouchableOpacity onPress={() => setLineThickness(6)} style={{width: 24, height: 24, borderRadius: 12, borderWidth: lineThickness===6?2:0, borderColor: theme.primary, alignItems:'center', justifyContent:'center'}}><View style={{width: 12, height: 12, borderRadius: 6, backgroundColor: theme.text}}/></TouchableOpacity>
                                      </View>
                                  </SubMenuWrapper>
                              )}
                              {mobileSubMenu === 'text' && (
                                  <SubMenuWrapper isDesktop={false}>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('draw_text'); setTextStyle('floating'); setMobileSubMenu(null);}}>
                                          <View style={[styles.subToolBtn, selectedTool === 'draw_text' && textStyle === 'floating' && {borderColor: theme.primary}]}><Type color={theme.text} size={20}/></View>
                                          <Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Sky Note</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('draw_text'); setTextStyle('flat'); setMobileSubMenu(null);}}>
                                          <View style={[styles.subToolBtn, selectedTool === 'draw_text' && textStyle === 'flat' && {borderColor: theme.primary}]}><Type color={theme.textMuted} size={20} strokeWidth={1} /></View>
                                          <Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Grass</Text>
                                      </TouchableOpacity>
                                      <TouchableOpacity style={{alignItems: 'center', width: 50}} onPress={() => {setSelectedTool('draw_text'); setTextStyle('solid'); setMobileSubMenu(null);}}>
                                          <View style={[styles.subToolBtn, selectedTool === 'draw_text' && textStyle === 'solid' && {borderColor: theme.primary}]}><View style={{backgroundColor: theme.text, padding: 2, borderRadius: 4}}><Type color={theme.bg} size={14}/></View></View>
                                          <Text style={{fontSize: 9, fontWeight: 'bold', color: theme.textMuted, marginTop: 4, textAlign: 'center'}}>Solid</Text>
                                      </TouchableOpacity>
                                  </SubMenuWrapper>
                              )}
                              {mobileSubMenu === 'colors' && (
                                  <SubMenuWrapper isDesktop={false} isColor={true}>
                                      {extendedColors.map(c => (
                                          <TouchableOpacity key={c} onPress={() => { handleColorSelect(c); setMobileSubMenu(null); }} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c, borderWidth: selectedColor === c ? 3 : 1, borderColor: selectedColor === c ? theme.primary : 'rgba(0,0,0,0.1)', elevation: 2 }} />
                                      ))}
                                  </SubMenuWrapper>
                              )}
                          </View>
                      )}

                      {isPresenting && (
                          <View style={{position: 'absolute', bottom: 20, alignSelf: 'center', zIndex: 9999, alignItems: 'center'}}>
                              
                              <View style={{flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: 30, paddingHorizontal: 20, paddingVertical: 10, gap: 20, alignItems: 'center', elevation: 5, marginBottom: 15}}>
                                  <TouchableOpacity onPress={toggle3D} style={{alignItems: 'center'}}>
                                      <Box color={is3D ? theme.highlight : "white"} size={22} />
                                      <Text style={{color: 'white', fontSize: 9, marginTop: 4, fontWeight: 'bold'}}>3D View</Text>
                                  </TouchableOpacity>
                                  <View style={{width: 1, height: 20, backgroundColor: 'rgba(255,255,255,0.3)'}}/>
                                  <TouchableOpacity onPress={() => setIsPitchRotatingMode(!isPitchRotatingMode)} style={{alignItems: 'center'}}>
                                      <RefreshCw color={isPitchRotatingMode ? theme.highlight : "white"} size={22} />
                                      <Text style={{color: 'white', fontSize: 9, marginTop: 4, fontWeight: 'bold'}}>{isPitchRotatingMode ? 'Dragging...' : 'Rotate'}</Text>
                                  </TouchableOpacity>
                              </View>

                              <View style={{flexDirection: 'row', backgroundColor: theme.primary, paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginBottom: 10, gap: 15, alignItems: 'center', elevation: 5}}>
                                  <TouchableOpacity onPress={() => setIsTimerRunning(!isTimerRunning)}><Text style={{color: 'white', fontWeight: 'bold', fontSize: 16, fontVariant: ['tabular-nums']}}>{formatTime(timerSecs)}</Text></TouchableOpacity>
                                  <TouchableOpacity onPress={() => setTimerSecs(0)}><RefreshCw color="white" size={14} /></TouchableOpacity>
                                  <View style={{width: 1, height: 15, backgroundColor: 'rgba(255,255,255,0.3)'}}/>
                                  <TouchableOpacity onPress={() => alert('Whistle feature coming soon!')} style={{flexDirection: 'row', alignItems: 'center', gap: 5}}><Text style={{fontSize: 16}}>😗</Text><Text style={{color: 'white', fontWeight: 'bold', fontSize: 12}}>Whistle</Text></TouchableOpacity>
                              </View>
                              
                              <View style={{flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: 30, paddingHorizontal: 15, paddingVertical: 10, gap: 15, alignItems: 'center', elevation: 5}}>
                                  <TouchableOpacity onPress={prevSlide}><ChevronLeft color="white" size={24} /></TouchableOpacity>
                                  <TouchableOpacity onPress={() => {setPresentationStep(0); triggerAnimation();}}><Play color={theme.success} size={24} fill={isPlayingAnimation ? theme.success : "none"}/></TouchableOpacity>
                                  <TouchableOpacity onPress={() => setShowPresNotes(!showPresNotes)}><Layers color={showPresNotes ? theme.primary : "white"} size={20} /></TouchableOpacity>
                                  <TouchableOpacity onPress={() => { setIsPresenting(false); handleSetViewMode(); setSidebarMode('normal'); }}><Minimize2 color={theme.danger} size={20} /></TouchableOpacity>
                                  <TouchableOpacity onPress={nextSlide}><ChevronRight color="white" size={24} /></TouchableOpacity>
                              </View>
                          </View>
                      )}
                  </View>

              {/* DESKTOP RIGHT SIDEBAR (HIDES IN FULLSCREEN) */}
              {isDesktop && sidebarMode !== 'hidden' && !isAppFullscreen && !isPresenting && activePhase !== 'document' && (
                  <View style={{ width: 420, borderLeftWidth: 1, backgroundColor: theme.bg, borderLeftColor: theme.border, height: '100%', flexDirection: 'column' }}>
                      
                      <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, alignItems: 'center' }}>
                          <TouchableOpacity onPress={() => setRightSidebarTab('notes')} style={{ flex: 1, paddingVertical: 15, alignItems: 'center', borderBottomWidth: 3, borderColor: rightSidebarTab === 'notes' ? theme.primary : 'transparent' }}>
                              <Text style={{ fontWeight: 'bold', fontSize: 13, color: rightSidebarTab === 'notes' ? theme.primary : theme.textMuted }}>Activity Notes</Text>
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => setRightSidebarTab('corners')} style={{ flex: 1, paddingVertical: 15, alignItems: 'center', borderBottomWidth: 3, borderColor: rightSidebarTab === 'corners' ? theme.primary : 'transparent' }}>
                              <Text style={{ fontWeight: 'bold', fontSize: 13, color: rightSidebarTab === 'corners' ? theme.primary : theme.textMuted }}>Four Corners</Text>
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => setSidebarMode('hidden')} style={{ padding: 15 }}>
                              <ChevronRight color={theme.textMuted} size={24} />
                          </TouchableOpacity>
                      </View>

                      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
                          {rightSidebarTab === 'notes' && (
                              <View>
                                  <Text style={{ fontSize: 14, fontWeight: '900', marginBottom: 10, color: theme.text, textTransform: 'uppercase', letterSpacing: 1 }}>Instructions / Rules</Text>
                                  <TextInput 
                                      style={{ borderWidth: 1, borderRadius: 16, padding: 15, fontSize: 14, minHeight: 250, textAlignVertical: 'top', color: theme.text, borderColor: theme.border, backgroundColor: theme.surface, outlineStyle: 'none', marginBottom: 25 }}
                                      placeholder="Setup, duration, transitions..."
                                      placeholderTextColor={theme.textMuted}
                                      value={phases[activePhase]?.notes?.instructions || ''}
                                      onChangeText={(t) => updateNote('instructions', t)}
                                      multiline scrollEnabled={false}
                                  />

                                  <Text style={{ fontSize: 14, fontWeight: '900', marginBottom: 10, color: theme.text, textTransform: 'uppercase', letterSpacing: 1 }}>Key Coaching Points</Text>
                                  <TextInput 
                                      style={{ borderWidth: 1, borderRadius: 16, padding: 15, fontSize: 14, minHeight: 250, textAlignVertical: 'top', color: theme.text, borderColor: theme.border, backgroundColor: theme.surface, outlineStyle: 'none' }}
                                      placeholder="Questions to ask, mechanics to watch for..."
                                      placeholderTextColor={theme.textMuted}
                                      value={phases[activePhase]?.notes?.coachingPoints || ''}
                                      onChangeText={(t) => updateNote('coachingPoints', t)}
                                      multiline scrollEnabled={false}
                                  />
                              </View>
                          )}

                          {rightSidebarTab === 'corners' && (
                              <View style={{ gap: 15 }}>
                                  <View style={{ borderLeftWidth: 4, borderColor: '#3b82f6', backgroundColor: theme.surface, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderTopColor: theme.border, borderRightColor: theme.border, borderBottomColor: theme.border }}>
                                      <View style={{ backgroundColor: '#3b82f6' + '20', padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                          <Target color="#3b82f6" size={16} />
                                          <Text style={{ color: '#3b82f6', fontWeight: 'bold', fontSize: 12, textTransform: 'uppercase' }}>Technical / Tactical</Text>
                                      </View>
                                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 10, paddingTop: 10, backgroundColor: theme.surface }}>
                                          {CORNER_SUGGESTIONS.technical.map(word => (
                                              <TouchableOpacity key={word} onPress={() => updateGlobalNote('technical', word, true)} style={{ backgroundColor: theme.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, marginRight: 8, borderWidth: 1, borderColor: theme.border }}>
                                                  <Text style={{ fontSize: 10, color: theme.textMuted }}>+ {word}</Text>
                                              </TouchableOpacity>
                                          ))}
                                      </ScrollView>
                                      <TextInput style={{ padding: 12, fontSize: 13, minHeight: 90, textAlignVertical: 'top', color: theme.text, outlineStyle: 'none' }} placeholder="E.g., Body shape, scanning..." placeholderTextColor={theme.textMuted} value={globalNotes.technical} onChangeText={(t) => updateGlobalNote('technical', t)} multiline />
                                  </View>

                                  <View style={{ borderLeftWidth: 4, borderColor: '#f59e0b', backgroundColor: theme.surface, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderTopColor: theme.border, borderRightColor: theme.border, borderBottomColor: theme.border }}>
                                      <View style={{ backgroundColor: '#f59e0b' + '20', padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                          <Activity color="#f59e0b" size={16} />
                                          <Text style={{ color: '#f59e0b', fontWeight: 'bold', fontSize: 12, textTransform: 'uppercase' }}>Physical</Text>
                                      </View>
                                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 10, paddingTop: 10, backgroundColor: theme.surface }}>
                                          {CORNER_SUGGESTIONS.physical.map(word => (
                                              <TouchableOpacity key={word} onPress={() => updateGlobalNote('physical', word, true)} style={{ backgroundColor: theme.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, marginRight: 8, borderWidth: 1, borderColor: theme.border }}>
                                                  <Text style={{ fontSize: 10, color: theme.textMuted }}>+ {word}</Text>
                                              </TouchableOpacity>
                                          ))}
                                      </ScrollView>
                                      <TextInput style={{ padding: 12, fontSize: 13, minHeight: 90, textAlignVertical: 'top', color: theme.text, outlineStyle: 'none' }} placeholder="E.g., Agility, speed..." placeholderTextColor={theme.textMuted} value={globalNotes.physical} onChangeText={(t) => updateGlobalNote('physical', t)} multiline />
                                  </View>

                                  <View style={{ borderLeftWidth: 4, borderColor: '#a855f7', backgroundColor: theme.surface, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderTopColor: theme.border, borderRightColor: theme.border, borderBottomColor: theme.border }}>
                                      <View style={{ backgroundColor: '#a855f7' + '20', padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                          <Smile color="#a855f7" size={16} />
                                          <Text style={{ color: '#a855f7', fontWeight: 'bold', fontSize: 12, textTransform: 'uppercase' }}>Psychological</Text>
                                      </View>
                                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 10, paddingTop: 10, backgroundColor: theme.surface }}>
                                          {CORNER_SUGGESTIONS.psychological.map(word => (
                                              <TouchableOpacity key={word} onPress={() => updateGlobalNote('psychological', word, true)} style={{ backgroundColor: theme.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, marginRight: 8, borderWidth: 1, borderColor: theme.border }}>
                                                  <Text style={{ fontSize: 10, color: theme.textMuted }}>+ {word}</Text>
                                              </TouchableOpacity>
                                          ))}
                                      </ScrollView>
                                      <TextInput style={{ padding: 12, fontSize: 13, minHeight: 90, textAlignVertical: 'top', color: theme.text, outlineStyle: 'none' }} placeholder="E.g., Confidence, focus..." placeholderTextColor={theme.textMuted} value={globalNotes.psychological} onChangeText={(t) => updateGlobalNote('psychological', t)} multiline />
                                  </View>

                                  <View style={{ borderLeftWidth: 4, borderColor: '#10b981', backgroundColor: theme.surface, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderTopColor: theme.border, borderRightColor: theme.border, borderBottomColor: theme.border }}>
                                      <View style={{ backgroundColor: '#10b981' + '20', padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                          <Users color="#10b981" size={16} />
                                          <Text style={{ color: '#10b981', fontWeight: 'bold', fontSize: 12, textTransform: 'uppercase' }}>Social</Text>
                                      </View>
                                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 10, paddingTop: 10, backgroundColor: theme.surface }}>
                                          {CORNER_SUGGESTIONS.social.map(word => (
                                              <TouchableOpacity key={word} onPress={() => updateGlobalNote('social', word, true)} style={{ backgroundColor: theme.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, marginRight: 8, borderWidth: 1, borderColor: theme.border }}>
                                                  <Text style={{ fontSize: 10, color: theme.textMuted }}>+ {word}</Text>
                                              </TouchableOpacity>
                                          ))}
                                      </ScrollView>
                                      <TextInput style={{ padding: 12, fontSize: 13, minHeight: 90, textAlignVertical: 'top', color: theme.text, outlineStyle: 'none' }} placeholder="E.g., Communication..." placeholderTextColor={theme.textMuted} value={globalNotes.social} onChangeText={(t) => updateGlobalNote('social', t)} multiline />
                                  </View>
                              </View>
                          )}
                      </ScrollView>
                  </View>
              )}

              {/* DESKTOP PANEL TOGGLE */}
              {isDesktop && !isPresenting && sidebarMode === 'hidden' && !isAppFullscreen && activePhase !== 'document' && (
                  <TouchableOpacity onPress={() => setSidebarMode('normal')} style={{position: 'absolute', top: 15, right: 15, backgroundColor: theme.surface, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: theme.border, elevation: 5, zIndex: 100}}>
                      <Menu color={theme.textMuted} size={24} />
                  </TouchableOpacity>
              )}
              </>
          )}
      </View>

    {/* DRAGGABLE ITEM SELECT MENU */}
      {selectedItemIds.length > 0 && selectedTool === 'select' && !isPlayingAnimation && !isPresenting && !is3D && !isPitchRotatingMode && activePhase !== 'document' && (
          <Animated.View {...panResponder.panHandlers} style={[{ position: 'absolute', zIndex: 100000 }, editMenuPan.getLayout()]}>
                  <View style={{backgroundColor: theme.surface, padding: isEditMenuMinimized ? 8 : (isDesktop ? 15 : 10), paddingTop: 5, borderRadius: 20, borderWidth: 1, borderColor: theme.border, elevation: 15, shadowColor: '#000', shadowOffset:{width:0, height:6}, shadowOpacity: 0.4, shadowRadius: 8, width: isEditMenuMinimized ? 'auto' : (isDesktop ? 360 : 300), pointerEvents: 'auto'}}>
                      
                      <View style={{ width: '100%', height: 25, alignItems: 'center', justifyContent: 'center', cursor: 'move', marginBottom: 5 }}>
                          <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: theme.border }} />
                      </View>

                      {isEditMenuMinimized ? (
                          <TouchableOpacity onPress={() => setIsEditMenuMinimized(false)} style={{flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10}}>
                              <Text style={{color: theme.text, fontWeight: 'bold', fontSize: 13}}>Edit Item ({selectedItemIds.length})</Text>
                              <Maximize size={16} color={theme.primary} />
                          </TouchableOpacity>
                      ) : (
                          <>
                              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                                  <View style={{flexDirection: 'row', gap: isDesktop ? 10 : 5}}>
                                      <TouchableOpacity onPress={handleSelectionClone} style={{padding: 5, backgroundColor: theme.bg, borderRadius: 8, borderWidth: 1, borderColor: theme.border}}><Copy color={theme.text} size={16}/></TouchableOpacity>
                                      <TouchableOpacity onPress={() => {
                                          const selectedItemsData = activeItems.filter(i => selectedItemIds.includes(i.id));
                                          const selectedPathsData = activePaths.filter(p => selectedItemIds.includes(p.id));
                                          setAiItemContext({ phase: activePhase, items: selectedItemsData, paths: selectedPathsData });
                                          setIsAIOpen(true);
                                      }} style={{padding: 5, backgroundColor: theme.bg, borderRadius: 8, borderWidth: 1, borderColor: '#a855f7', flexDirection: 'row', alignItems: 'center', gap: 4}}>
                                          <Bot color="#a855f7" size={16}/>
                                          {isDesktop && <Text style={{fontSize: 10, fontWeight: 'bold', color: '#a855f7'}}>AI Edit</Text>}
                                      </TouchableOpacity>

                                     {/* SMART VISIO-STYLE LINK TOOL: Shows up if you highlight ANY path */}
                                      {selectedItemIds.some(id => activePaths.some(p => p.id === id)) && (
                                          <>
                                              <TouchableOpacity onPress={() => {
                                                  pushHistory();
                                                  const pathId = selectedItemIds.find(id => activePaths.some(p => p.id === id));
                                                  const targetPath = activePaths.find(p => p.id === pathId);
                                                  
                                                  let itemsToLink = selectedItemIds.filter(id => activeItems.some(i => i.id === id));
                                                  
                                                  // Auto-find closest item if they only highlighted the arrow!
                                                  if (itemsToLink.length === 0 && targetPath) {
                                                      const startX = targetPath.points ? targetPath.points[0].x : targetPath.startX;
                                                      const startY = targetPath.points ? targetPath.points[0].y : targetPath.startY;
                                                      let closestItem = null;
                                                      let minDist = 0.15; 
                                                      activeItems.forEach(item => {
                                                          const dist = Math.sqrt(Math.pow(item.x - startX, 2) + Math.pow(item.y - startY, 2));
                                                          if (dist < minDist) { minDist = dist; closestItem = item.id; }
                                                      });
                                                      if (closestItem) itemsToLink = [closestItem];
                                                  }

                                                  if (itemsToLink.length > 0) {
                                                      updatePaths(prev => prev.map(p => p.id === pathId ? { ...p, attachedItems: itemsToLink, sequence: activeSequence } : p));
                                                      setSelectedItemIds([]);
                                                      alert(`Linked! When you hit Play (or switch to Sequence ${activeSequence < 5 ? activeSequence + 1 : 5}), these items will move to the end of the line.`);
                                                  } else {
                                                      alert('No player/ball found! Place an item near the start of the arrow to link them.');
                                                  }
                                              }} style={{padding: 5, backgroundColor: theme.primary + '20', borderRadius: 8, borderWidth: 1, borderColor: theme.primary, flexDirection: 'row', alignItems: 'center', gap: 4}}>
                                                  <Link color={theme.primary} size={16}/>
                                                  {isDesktop && <Text style={{fontSize: 10, fontWeight: 'bold', color: theme.primary}}>Link</Text>}
                                              </TouchableOpacity>
                                              
                                              {/* NEW: UNLINK BUTTON */}
                                              {selectedItemIds.length === 1 && activePaths.find(p => p.id === selectedItemIds[0])?.attachedItems?.length > 0 && (
                                                  <TouchableOpacity onPress={() => {
                                                      pushHistory();
                                                      updatePaths(prev => prev.map(p => p.id === selectedItemIds[0] ? { ...p, attachedItems: [] } : p));
                                                      alert('Unlinked! Items will no longer follow this path.');
                                                  }} style={{padding: 5, backgroundColor: '#f59e0b' + '20', borderRadius: 8, borderWidth: 1, borderColor: '#f59e0b', flexDirection: 'row', alignItems: 'center', gap: 4}}>
                                                      <X color="#f59e0b" size={16}/>
                                                      {isDesktop && <Text style={{fontSize: 10, fontWeight: 'bold', color: '#f59e0b'}}>Unlink</Text>}
                                                  </TouchableOpacity>
                                              )}
                                          </>
                                      )}

                                      <TouchableOpacity onPress={handleSelectionDelete} style={{padding: 5, backgroundColor: theme.danger + '20', borderRadius: 8, borderWidth: 1, borderColor: theme.danger}}><Trash2 color={theme.danger} size={16}/></TouchableOpacity>
                                  </View>
                                  <TouchableOpacity onPress={() => setIsEditMenuMinimized(true)} style={{padding: 5}}><Minimize2 color={theme.textMuted} size={16}/></TouchableOpacity>
                                  <TouchableOpacity onPress={() => setSelectedItemIds([])} style={{padding: 5}}><X color={theme.textMuted} size={18}/></TouchableOpacity>
                              </View>
                              
                              {selectedItemIds.length === 1 && activeItems.find(i => i.id === selectedItemIds[0])?.type === 'text' && (
                                  <View style={{marginBottom: 10}}>
                                      <TextInput
                                          style={{backgroundColor: theme.bg, color: theme.text, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: theme.border, outlineStyle: 'none', marginBottom: 10}}
                                          value={activeItems.find(i => i.id === selectedItemIds[0])?.text || ''}
                                          onChangeText={(txt) => updateItems(prev => prev.map(i => i.id === selectedItemIds[0] ? {...i, text: txt} : i))}
                                          placeholder="Enter text..."
                                          placeholderTextColor={theme.textMuted}
                                      />
                                      <View style={{flexDirection: 'row', justifyContent: 'space-evenly', borderTopWidth: 1, borderColor: theme.border, paddingTop: 10}}>
                                          <TouchableOpacity onPress={() => updateItems(prev => prev.map(i => i.id === selectedItemIds[0] ? {...i, textStyle: 'floating'} : i))} style={{alignItems: 'center'}}>
                                              <Type color={activeItems.find(i => i.id === selectedItemIds[0])?.textStyle === 'floating' || !activeItems.find(i => i.id === selectedItemIds[0])?.textStyle ? theme.primary : theme.textMuted} size={18} />
                                              <Text style={{fontSize: 9, color: activeItems.find(i => i.id === selectedItemIds[0])?.textStyle === 'floating' || !activeItems.find(i => i.id === selectedItemIds[0])?.textStyle ? theme.primary : theme.textMuted, marginTop: 4}}>Sky Note</Text>
                                          </TouchableOpacity>
                                          <TouchableOpacity onPress={() => updateItems(prev => prev.map(i => i.id === selectedItemIds[0] ? {...i, textStyle: 'solid'} : i))} style={{alignItems: 'center'}}>
                                              <View style={{backgroundColor: activeItems.find(i => i.id === selectedItemIds[0])?.textStyle === 'solid' ? theme.primary : theme.textMuted, padding: 2, borderRadius: 4}}><Type color={theme.bg} size={14} /></View>
                                              <Text style={{fontSize: 9, color: activeItems.find(i => i.id === selectedItemIds[0])?.textStyle === 'solid' ? theme.primary : theme.textMuted, marginTop: 4}}>Solid</Text>
                                          </TouchableOpacity>
                                          <TouchableOpacity onPress={() => updateItems(prev => prev.map(i => i.id === selectedItemIds[0] ? {...i, textStyle: 'flat'} : i))} style={{alignItems: 'center'}}>
                                              <Type color={activeItems.find(i => i.id === selectedItemIds[0])?.textStyle === 'flat' ? theme.primary : theme.textMuted} size={18} strokeWidth={1} />
                                              <Text style={{fontSize: 9, color: activeItems.find(i => i.id === selectedItemIds[0])?.textStyle === 'flat' ? theme.primary : theme.textMuted, marginTop: 4}}>Grass</Text>
                                          </TouchableOpacity>
                                      </View>
                                  </View>
                              )}

                              <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10}}>
                                  <View style={{alignItems: 'center'}}>
                                      <Text style={{fontSize: 8, fontWeight: 'bold', color: theme.textMuted, marginBottom: 5}}>SIZE</Text>
                                      {Platform.OS === 'web' && <input type="range" min="0.5" max="3" step="0.1" value={getActiveScale()} onInput={(e) => handleAbsoluteResize(parseFloat(e.target.value))} onChange={(e) => handleAbsoluteResize(parseFloat(e.target.value))} style={{ width: isDesktop ? 80 : 60, accentColor: theme.primary }} />}
                                  </View>
                                  
                                 <View style={{flexDirection: 'row', gap: 15, alignItems: 'flex-end'}}>
                                          <TouchableOpacity onPress={handleRotateItem} style={{alignItems: 'center'}}>
                                              {/* ⚡ THE FIX: Visually displays the current degree of rotation next to the button! */}
                                              <Text style={{fontSize: 8, fontWeight: 'bold', color: theme.textMuted, marginBottom: 5}}>
                                                  ROTATE {selectedItemIds.length === 1 ? `(${activeItems.find(i => i.id === selectedItemIds[0])?.rotation || 0}°)` : ''}
                                              </Text>
                                              <View style={{backgroundColor: theme.bg, padding: 5, borderRadius: 8, borderWidth: 1, borderColor: theme.border}}><RefreshCw color={theme.text} size={14}/></View>
                                          </TouchableOpacity>
                                          <TouchableOpacity onPress={handleFlipItem} style={{alignItems: 'center'}}>
                                              <Text style={{fontSize: 8, fontWeight: 'bold', color: theme.textMuted, marginBottom: 5}}>MIRROR</Text>
                                              <View style={{backgroundColor: theme.bg, padding: 5, borderRadius: 8, borderWidth: 1, borderColor: theme.border}}><FlipHorizontal color={theme.text} size={14}/></View>
                                          </TouchableOpacity>
                                      </View>
                              </View>

                              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{alignItems: 'center', gap: 6, paddingBottom: 5}}>
                                  {extendedColors.map(c => ( <TouchableOpacity key={c} onPress={() => handleColorSelect(c)} style={{width: 20, height: 20, borderRadius: 10, backgroundColor: c, borderWidth: 2, borderColor: selectedColor === c || selectedItemIds.every(id => activeItems.find(i=>i.id===id)?.color === c) ? theme.primary : 'rgba(0,0,0,0.2)'}} /> ))}
                              </ScrollView>

                              {selectedItemIds.length === 1 && activeItems.find(i => i.id === selectedItemIds[0])?.type.startsWith('player') && (
                                  <View style={{flexDirection: 'row', justifyContent: 'space-evenly', marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderColor: theme.border}}>
                                      <TouchableOpacity onPress={() => handleChangeStance('player_stand')} style={{alignItems: 'center'}}><PlayerStanding color={selectedColor} size={20} theme={pitchTheme} /><Text style={{fontSize: 8, color: theme.textMuted, marginTop: 4}}>Stand</Text></TouchableOpacity>
                                      <TouchableOpacity onPress={() => handleChangeStance('player_run')} style={{alignItems: 'center'}}><PlayerRunning color={selectedColor} size={20} theme={pitchTheme} /><Text style={{fontSize: 8, color: theme.textMuted, marginTop: 4}}>Run</Text></TouchableOpacity>
                                      <TouchableOpacity onPress={() => handleChangeStance('player_shoot')} style={{alignItems: 'center'}}><PlayerShooting color={selectedColor} size={20} theme={pitchTheme} /><Text style={{fontSize: 8, color: theme.textMuted, marginTop: 4}}>Shoot</Text></TouchableOpacity>
                                      <TouchableOpacity onPress={() => handleChangeStance('player_gk')} style={{alignItems: 'center'}}><PlayerGK color={selectedColor} size={20} theme={pitchTheme} /><Text style={{fontSize: 8, color: theme.textMuted, marginTop: 4}}>GK</Text></TouchableOpacity>
                                      <TouchableOpacity onPress={() => handleChangeStance('player_tackle')} style={{alignItems: 'center'}}><PlayerTackle color={selectedColor} size={20} theme={pitchTheme} /><Text style={{fontSize: 8, color: theme.textMuted, marginTop: 4}}>Tackle</Text></TouchableOpacity>
                                      <TouchableOpacity onPress={() => handleChangeStance('player')} style={{alignItems: 'center'}}><ShirtIcon color={selectedColor} size={20}/><Text style={{fontSize: 8, color: theme.textMuted, marginTop: 4}}>Flat</Text></TouchableOpacity>
                                  </View>
                              )}
                          </>
                      )}
                  </View>
          </Animated.View>
      )}
      
      {/* MOBILE NOTES MODAL */}
      <Modal visible={showMobileNotesModal} animationType="slide" transparent={false} onRequestClose={() => setShowMobileNotesModal(false)}>
          <View style={{flex: 1, backgroundColor: theme.bg, paddingTop: Platform.OS === 'ios' ? 40 : 20}}>
              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderColor: theme.border, backgroundColor: theme.surface}}>
                  <Text style={{color: theme.text, fontSize: 18, fontWeight: 'bold'}}>{phases[activePhase]?.name || 'Summary'} Notes</Text>
                  <TouchableOpacity onPress={() => setShowMobileNotesModal(false)} style={{backgroundColor: theme.primary, paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8}}>
                      <Text style={{color: 'white', fontWeight: 'bold'}}>Done</Text>
                  </TouchableOpacity>
              </View>
              
              <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, flexShrink: 0 }}>
                  <TouchableOpacity onPress={() => setSidebarTab('details')} style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 3, borderColor: sidebarTab === 'details' ? theme.primary : 'transparent' }}>
                      <Text style={{ fontWeight: 'bold', fontSize: 12, color: sidebarTab === 'details' ? theme.primary : theme.textMuted }}>Activity Details</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setSidebarTab('corners')} style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 3, borderColor: sidebarTab === 'corners' ? theme.primary : 'transparent' }}>
                      <Text style={{ fontWeight: 'bold', fontSize: 12, color: sidebarTab === 'corners' ? theme.primary : theme.textMuted }}>Four Corners</Text>
                  </TouchableOpacity>
              </View>
              
              <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 15, paddingBottom: 50, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
                  {sidebarTab === 'details' && (
                      <View style={{flex: 1, display: 'flex', flexDirection: 'column'}}>
                          <Text style={{ fontSize: 12, fontWeight: 'bold', color: theme.textMuted, marginBottom: 8, textTransform: 'uppercase' }}>Instructions / Rules</Text>
                          <TouchableOpacity style={{flex: 1}} onPress={() => setMobileEdit({visible: true, key: 'instructions', title: 'Instructions / Rules', text: phases[activePhase]?.notes?.instructions || '', isGlobal: false})}>
                              <View pointerEvents="none" style={{flex: 1}}><TextInput multiline value={phases[activePhase]?.notes?.instructions || ''} style={{ flex: 1, backgroundColor: theme.surface, color: theme.text, minHeight: 150, borderRadius: 12, padding: 15, borderWidth: 1, borderColor: theme.border, textAlignVertical: 'top', outlineStyle: 'none', marginBottom: 15 }} placeholder="Tap to edit..." placeholderTextColor={theme.textMuted} /></View>
                          </TouchableOpacity>

                          <Text style={{ fontSize: 12, fontWeight: 'bold', color: theme.textMuted, marginBottom: 8, textTransform: 'uppercase' }}>Key Coaching Points</Text>
                          <TouchableOpacity style={{flex: 1}} onPress={() => setMobileEdit({visible: true, key: 'coachingPoints', title: 'Key Coaching Points', text: phases[activePhase]?.notes?.coachingPoints || '', isGlobal: false})}>
                              <View pointerEvents="none" style={{flex: 1}}><TextInput multiline value={phases[activePhase]?.notes?.coachingPoints || ''} style={{ flex: 1, backgroundColor: theme.surface, color: theme.text, minHeight: 150, borderRadius: 12, padding: 15, borderWidth: 1, borderColor: theme.border, textAlignVertical: 'top', outlineStyle: 'none' }} placeholder="Tap to edit..." placeholderTextColor={theme.textMuted} /></View>
                          </TouchableOpacity>
                      </View>
                  )}

                  {sidebarTab === 'corners' && (
                      <View style={{flex: 1, display: 'flex', flexDirection: 'column', marginTop: 5}}>
                          <TouchableOpacity onPress={() => setMobileEdit({visible: true, key: 'technical', title: 'Technical / Tactical Focus', text: globalNotes.technical, isGlobal: true})} style={{marginBottom: 15, borderLeftWidth: 4, borderColor: '#3b82f6', paddingLeft: 15, backgroundColor: theme.surface, paddingVertical: 15, paddingRight: 10, borderRadius: 12, borderWidth: 1, borderTopColor: theme.border, borderRightColor: theme.border, borderBottomColor: theme.border}}>
                              <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5}}><Target color="#3b82f6" size={16} /><Text style={{color: '#3b82f6', fontWeight: 'bold', fontSize: 12}}>Technical / Tactical Focus</Text></View>
                              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                                  {CORNER_SUGGESTIONS.technical.map(word => (
                                      <TouchableOpacity key={word} onPress={(e) => { e.stopPropagation(); updateGlobalNote('technical', word, true); }} style={{ backgroundColor: theme.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, marginRight: 8, borderWidth: 1, borderColor: theme.border }}>
                                          <Text style={{ fontSize: 10, color: theme.textMuted }}>+ {word}</Text>
                                      </TouchableOpacity>
                                  ))}
                              </ScrollView>
                              <View pointerEvents="none" style={{flex: 1}}><TextInput multiline value={globalNotes.technical} style={{flex: 1, color: theme.text, fontSize: 14, outlineStyle: 'none'}} placeholder="Tap to edit..." placeholderTextColor={theme.textMuted} /></View>
                          </TouchableOpacity>

                          <TouchableOpacity onPress={() => setMobileEdit({visible: true, key: 'physical', title: 'Physical Focus', text: globalNotes.physical, isGlobal: true})} style={{marginBottom: 15, borderLeftWidth: 4, borderColor: '#f59e0b', paddingLeft: 15, backgroundColor: theme.surface, paddingVertical: 15, paddingRight: 10, borderRadius: 12, borderWidth: 1, borderTopColor: theme.border, borderRightColor: theme.border, borderBottomColor: theme.border}}>
                              <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5}}><Activity color="#f59e0b" size={16} /><Text style={{color: '#f59e0b', fontWeight: 'bold', fontSize: 12}}>Physical Focus</Text></View>
                              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                                  {CORNER_SUGGESTIONS.physical.map(word => (
                                      <TouchableOpacity key={word} onPress={(e) => { e.stopPropagation(); updateGlobalNote('physical', word, true); }} style={{ backgroundColor: theme.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, marginRight: 8, borderWidth: 1, borderColor: theme.border }}>
                                          <Text style={{ fontSize: 10, color: theme.textMuted }}>+ {word}</Text>
                                      </TouchableOpacity>
                                  ))}
                              </ScrollView>
                              <View pointerEvents="none" style={{flex: 1}}><TextInput multiline value={globalNotes.physical} style={{flex: 1, color: theme.text, fontSize: 14, outlineStyle: 'none'}} placeholder="Tap to edit..." placeholderTextColor={theme.textMuted} /></View>
                          </TouchableOpacity>

                          <TouchableOpacity onPress={() => setMobileEdit({visible: true, key: 'psychological', title: 'Psychological Focus', text: globalNotes.psychological, isGlobal: true})} style={{marginBottom: 15, borderLeftWidth: 4, borderColor: '#a855f7', paddingLeft: 15, backgroundColor: theme.surface, paddingVertical: 15, paddingRight: 10, borderRadius: 12, borderWidth: 1, borderTopColor: theme.border, borderRightColor: theme.border, borderBottomColor: theme.border}}>
                              <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5}}><Smile color="#a855f7" size={16} /><Text style={{color: '#a855f7', fontWeight: 'bold', fontSize: 12}}>Psychological Focus</Text></View>
                              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                                  {CORNER_SUGGESTIONS.psychological.map(word => (
                                      <TouchableOpacity key={word} onPress={(e) => { e.stopPropagation(); updateGlobalNote('psychological', word, true); }} style={{ backgroundColor: theme.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, marginRight: 8, borderWidth: 1, borderColor: theme.border }}>
                                          <Text style={{ fontSize: 10, color: theme.textMuted }}>+ {word}</Text>
                                      </TouchableOpacity>
                                  ))}
                              </ScrollView>
                              <View pointerEvents="none" style={{flex: 1}}><TextInput multiline value={globalNotes.psychological} style={{flex: 1, color: theme.text, fontSize: 14, outlineStyle: 'none'}} placeholder="Tap to edit..." placeholderTextColor={theme.textMuted} /></View>
                          </TouchableOpacity>

                          <TouchableOpacity onPress={() => setMobileEdit({visible: true, key: 'social', title: 'Social Focus', text: globalNotes.social, isGlobal: true})} style={{marginBottom: 15, borderLeftWidth: 4, borderColor: '#10b981', paddingLeft: 15, backgroundColor: theme.surface, paddingVertical: 15, paddingRight: 10, borderRadius: 12, borderWidth: 1, borderTopColor: theme.border, borderRightColor: theme.border, borderBottomColor: theme.border}}>
                              <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5}}><Users color="#10b981" size={16} /><Text style={{color: '#10b981', fontWeight: 'bold', fontSize: 12}}>Social Focus</Text></View>
                              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 10, paddingTop: 10, backgroundColor: theme.surface }}>
                                  {CORNER_SUGGESTIONS.social.map(word => (
                                      <TouchableOpacity key={word} onPress={(e) => { e.stopPropagation(); updateGlobalNote('social', word, true); }} style={{ backgroundColor: theme.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, marginRight: 8, borderWidth: 1, borderColor: theme.border }}>
                                          <Text style={{ fontSize: 10, color: theme.textMuted }}>+ {word}</Text>
                                      </TouchableOpacity>
                                  ))}
                              </ScrollView>
                              <View pointerEvents="none" style={{flex: 1}}><TextInput multiline value={globalNotes.social} style={{flex: 1, color: theme.text, fontSize: 14, outlineStyle: 'none'}} placeholder="Tap to edit..." placeholderTextColor={theme.textMuted} /></View>
                          </TouchableOpacity>
                      </View>
                  )}
              </ScrollView>
          </View>
      </Modal>

      {/* EDIT MODAL FOR MOBILE (Text input layer) */}
      <Modal visible={mobileEdit.visible} animationType="slide" transparent={false}>
          <View style={{flex: 1, backgroundColor: theme.bg, paddingTop: Platform.OS === 'ios' ? 40 : 20, paddingHorizontal: 20}}>
              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
                  <Text style={{color: theme.text, fontSize: 18, fontWeight: 'bold'}}>{mobileEdit.title}</Text>
                  <TouchableOpacity onPress={() => setMobileEdit({...mobileEdit, visible: false})} style={{backgroundColor: theme.primary, paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8}}><Text style={{color: 'white', fontWeight: 'bold'}}>Done</Text></TouchableOpacity>
              </View>
              
              {/* Show Quick Select in Mobile Edit Modal for Global Notes */}
              {mobileEdit.isGlobal && CORNER_SUGGESTIONS[mobileEdit.key] && (
                  <View style={{ height: 40, marginBottom: 15 }}>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', gap: 10 }}>
                          {CORNER_SUGGESTIONS[mobileEdit.key].map(word => (
                              <TouchableOpacity key={word} onPress={() => {
                                  const currentText = mobileEdit.text ? mobileEdit.text + ', ' : '';
                                  const newText = currentText + word;
                                  setMobileEdit({...mobileEdit, text: newText});
                                  updateGlobalNote(mobileEdit.key, newText);
                              }} style={{ backgroundColor: theme.surface, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: theme.border, alignSelf: 'flex-start' }}>
                                  <Text style={{ fontSize: 11, color: theme.text, fontWeight: 'bold' }}>+ {word}</Text>
                              </TouchableOpacity>
                          ))}
                      </ScrollView>
                  </View>
              )}

              <View style={{flex: 1, paddingBottom: 30}}>
                  <TextInput 
                      style={{flex: 1, width: '100%', height: '100%', minHeight: 300, backgroundColor: theme.surface, color: theme.text, fontSize: 16, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: theme.border, textAlignVertical: 'top', outlineStyle: 'none'}} 
                      multiline autoFocus 
                      value={mobileEdit.text} 
                      onChangeText={(t) => {
                          setMobileEdit({...mobileEdit, text: t});
                          if (mobileEdit.isGlobal) { updateGlobalNote(mobileEdit.key, t); } 
                          else { updateNote(mobileEdit.key, t, activePhase); }
                      }} 
                  />
              </View>
          </View>
      </Modal>

      {/* FULLSCREEN MOBILE BOTTOM-RIGHT FAB */}
      {isAppFullscreen && !isDesktop && !isPresenting && activePhase !== 'document' && (
          <TouchableOpacity 
              style={{position: 'absolute', bottom: 20, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center', zIndex: 999999, elevation: 10, shadowColor: '#000', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, shadowRadius: 4}}
              onPress={() => setMobileSubMenu(mobileSubMenu === 'fs_menu' ? null : 'fs_menu')}
          >
              {mobileSubMenu === 'fs_menu' ? <X color="white" size={28} /> : <PenTool color="white" size={28} />}
          </TouchableOpacity>
      )}

      {/* THE MAIN MENU DOCK */}
      {isAppFullscreen && !isDesktop && mobileSubMenu === 'fs_menu' && !isPresenting && activePhase !== 'document' && (
          <View style={{position: 'absolute', bottom: 90, right: 20, width: 300, backgroundColor: theme.surface, borderRadius: 20, borderWidth: 1, borderColor: theme.border, zIndex: 9999999, elevation: 15, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 10, padding: 15}}>
              <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 15, borderBottomWidth: 1, borderColor: theme.border, marginBottom: 15}}>
                  <TouchableOpacity style={{alignItems: 'center'}} onPress={handleUndo}><Undo2 color={theme.text} size={20}/><Text style={{color: theme.text, fontSize: 9, marginTop: 4}}>Undo</Text></TouchableOpacity>
                  <TouchableOpacity style={{alignItems: 'center'}} onPress={() => { pushHistory(); updateItems([]); updatePaths([]); setSelectedItemIds([]); }}><Trash2 color="#ef4444" size={20}/><Text style={{color: "#ef4444", fontSize: 9, marginTop: 4}}>Clear</Text></TouchableOpacity>
                  <TouchableOpacity style={{alignItems: 'center'}} onPress={() => { toggle3D(); setMobileSubMenu(null); }}><Monitor color={is3D ? theme.highlight : theme.text} size={20}/><Text style={{color: is3D ? theme.highlight : theme.text, fontSize: 9, marginTop: 4}}>3D View</Text></TouchableOpacity>
                  <TouchableOpacity style={{alignItems: 'center'}} onPress={() => { setIsAIOpen(true); setMobileSubMenu(null); }}><Bot color="#a855f7" size={20}/><Text style={{color: '#a855f7', fontSize: 9, marginTop: 4}}>AI</Text></TouchableOpacity>
                  <TouchableOpacity style={{alignItems: 'center'}} onPress={() => { triggerAnimation(); setMobileSubMenu(null); }}><Play color={theme.success} size={20}/><Text style={{color: theme.success, fontSize: 9, marginTop: 4}}>Play</Text></TouchableOpacity>
              </View>
              <View style={{flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10}}>
                  <TouchableOpacity style={{alignItems: 'center', backgroundColor: theme.bg, padding: 10, borderRadius: 12, flex: 1, marginHorizontal: 5}} onPress={() => setMobileSubMenu('items')}><Box color={theme.primary} size={22}/><Text style={{color: theme.text, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Items</Text></TouchableOpacity>
                  <TouchableOpacity style={{alignItems: 'center', backgroundColor: theme.bg, padding: 10, borderRadius: 12, flex: 1, marginHorizontal: 5}} onPress={() => setMobileSubMenu('players')}><User color={theme.highlight} size={22}/><Text style={{color: theme.text, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Players</Text></TouchableOpacity>
                  <TouchableOpacity style={{alignItems: 'center', backgroundColor: theme.bg, padding: 10, borderRadius: 12, flex: 1, marginHorizontal: 5}} onPress={() => setMobileSubMenu('draw')}><PenTool color={theme.primary} size={22}/><Text style={{color: theme.text, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Draw</Text></TouchableOpacity>
              </View>
              <View style={{flexDirection: 'row', justifyContent: 'space-around'}}>
                  <TouchableOpacity style={{alignItems: 'center', backgroundColor: theme.bg, padding: 10, borderRadius: 12, flex: 1, marginHorizontal: 5}} onPress={() => { setSelectedTool('draw_text'); setMobileSubMenu(null); }}><Type color={theme.primary} size={22}/><Text style={{color: theme.text, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Text</Text></TouchableOpacity>
                  <TouchableOpacity style={{alignItems: 'center', backgroundColor: theme.bg, padding: 10, borderRadius: 12, flex: 1, marginHorizontal: 5}} onPress={() => setMobileSubMenu('colors')}><Palette color={theme.primary} size={22}/><Text style={{color: theme.text, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Colors</Text></TouchableOpacity>
                  <TouchableOpacity style={{alignItems: 'center', backgroundColor: selectedTool === 'select' ? theme.primary + '20' : theme.bg, padding: 10, borderRadius: 12, flex: 1, marginHorizontal: 5}} onPress={() => { setSelectedTool('select'); setMobileSubMenu(null); }}><Pointer color={selectedTool === 'select' ? theme.primary : theme.text} size={22}/><Text style={{color: selectedTool === 'select' ? theme.primary : theme.text, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Select</Text></TouchableOpacity>
                  <TouchableOpacity style={{alignItems: 'center', backgroundColor: selectedTool === 'target_node' ? theme.primary + '20' : theme.bg, padding: 10, borderRadius: 12, flex: 1, marginHorizontal: 5}} onPress={() => { setSelectedTool('target_node'); setMobileSubMenu(null); }}><Target color={selectedTool === 'target_node' ? theme.primary : theme.text} size={22}/><Text style={{color: selectedTool === 'target_node' ? theme.primary : theme.text, fontSize: 10, fontWeight: 'bold', marginTop: 4}}>Animate</Text></TouchableOpacity>
              </View>
              <TouchableOpacity onPress={handleSetViewMode} style={{marginTop: 15, borderTopWidth: 1, borderColor: theme.border, paddingTop: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8}}>
                  <Minimize2 color={theme.danger} size={20}/>
                  <Text style={{color: theme.danger, fontWeight: 'bold'}}>Exit Fullscreen</Text>
              </TouchableOpacity>
          </View>
      )}

      {/* ⚡ THE BULLETPROOF HIDDEN EXPORT PITCH ⚡ */}
      {/* This pitch lives off-screen. It never rotates, pans, or zooms. It provides a pure, uncontaminated source of truth for all screenshots. */}
      <View style={{ position: 'absolute', top: -9999, left: -9999, width: 1000, height: 666, overflow: 'hidden', zIndex: -100 }}>
          <View id="hidden-export-pitch" style={{ width: 1000, height: 666, backgroundColor: pitchTheme === 'Space' ? '#334155' : pitchTheme === 'Pirates' ? '#fde047' : pitchTheme === 'Jungle' ? '#064e3b' : '#166534' }}>
              {pitchTheme === 'Space' && <Image source={require('../../assets/space-bg.jpg')} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.25 }]} />}
              {pitchTheme === 'Pirates' && <Image source={require('../../assets/pirate-bg.jpg')} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.3 }]} />}
              {pitchTheme === 'Jungle' && <Image source={require('../../assets/jungle-bg.jpg')} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', resizeMode: 'stretch', opacity: 0.25 }]} />}
              {pitchTheme !== 'Grass' && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 1 }]} pointerEvents="none" />}

              {pitchTheme === 'Grass' && pitchLayout !== 4 && <PitchBackground layoutType={pitchLayout} pitchDims={{width: 1000, height: 666}} />}
              {pitchTheme === 'Grass' && pitchLayout === 4 && (
                  <Svg width="100%" height="100%" viewBox={`0 0 1000 666`} preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
                      <Rect x="40" y="40" width={1000 - 80} height={666 - 80} fill="none" stroke="white" strokeWidth="4" />
                  </Svg>
              )}
              {pitchTheme === 'Space' && <ThemeLines themeColor="#a855f7" isDashed={false} layoutType={pitchLayout} pitchTheme={pitchTheme} />}
              {pitchTheme === 'Pirates' && <ThemeLines themeColor="#78350f" isDashed={true} layoutType={pitchLayout} pitchTheme={pitchTheme} />}
              {pitchTheme === 'Jungle' && <ThemeLines themeColor="#84cc16" isDashed={false} layoutType={pitchLayout} pitchTheme={pitchTheme} />}
              
              {/* ⚡ PURE CANVAS EXPORT: Flawless flat 2D capture! */}
              <View pointerEvents="none" style={[StyleSheet.absoluteFill, {zIndex: 6, overflow: 'hidden'}]}>
                  {Platform.OS === 'web' && (
                      <PitchCanvas 
                          paths={activePaths || []}
                          items={activeItems || []}
                          pitchDims={{width: 1000, height: 666}}
                          isLocked={true}
                      />
                  )}
              </View>
          </View>
      </View>

      {/* AI ASSISTANT MODAL */}
      <View style={{ display: isAIOpen ? 'flex' : 'none', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center', paddingTop: 40, zIndex: 10000000, elevation: 10000000 }} pointerEvents={isAIOpen ? 'auto' : 'none'}>
          <View style={{ width: '95%', maxWidth: 800, height: '90%', backgroundColor: theme.surface, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: theme.border }}>
              <AIAssistant theme={theme} onClose={() => setIsAIOpen(false)} onApplySession={handleApplyAISession} standalone={false} aiContext={aiItemContext} />
          </View>
      </View>

      <Modal visible={showChaosModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
              <View style={[styles.modalContent, {backgroundColor: theme.surface, borderColor: theme.border}]}>
                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 15}}>
                      <Users color={theme.highlight} size={24} />
                      <Text style={[styles.modalTitle, {color: theme.text}]}>Scale Practice (Chaos)</Text>
                  </View>
                  <Text style={{color: theme.textMuted, fontSize: 12, marginBottom: 20}}>Short on numbers? Enter the amount of players present and Coach OS will automatically strip excess players and adapt the notes.</Text>
                  <TextInput style={[styles.floatingInput, {backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, fontSize: 24, textAlign: 'center', fontWeight: 'bold'}]} placeholderTextColor={theme.textMuted} value={chaosCount} onChangeText={setChaosCount} keyboardType="numeric" autoFocus={false} />
                  <View style={{flexDirection: 'row', gap: 10, marginTop: 10}}>
                      <TouchableOpacity style={[styles.actionBtn, {flex: 1, justifyContent: 'center', borderColor: theme.border}]} onPress={() => setShowChaosModal(false)}><Text style={{color: theme.text, fontWeight: 'bold', textAlign: 'center'}}>Cancel</Text></TouchableOpacity>
                      <TouchableOpacity style={[styles.actionBtn, {flex: 1, justifyContent: 'center', backgroundColor: theme.highlight, borderColor: theme.highlight}]} onPress={applyChaos}><Text style={{color: 'white', fontWeight: 'bold', textAlign: 'center'}}>Adapt Session</Text></TouchableOpacity>
                  </View>
              </View>
          </View>
      </Modal>

     <Modal visible={showExitModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
              <View style={[styles.modalContent, {backgroundColor: theme.surface, borderColor: theme.border}]}>
                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20}}>
                      <FolderOutput color={theme.primary} size={24} />
                      <Text style={[styles.modalTitle, {color: theme.text}]}>Close Session Planner</Text>
                  </View>
                  <Text style={{color: theme.textMuted, fontSize: 13, marginBottom: 25}}>You have a session active. Would you like to save it, discard your changes, or keep it running in the background?</Text>
                  <View style={{flexDirection: 'column', gap: 10}}>
                      <TouchableOpacity style={[styles.actionBtn, {backgroundColor: theme.success, borderColor: theme.success, paddingVertical: 12}]} onPress={() => { setShowExitModal(false); handleExitAction('save'); }}>
                          <Text style={{color: 'white', fontWeight: 'bold', textAlign: 'center'}}>Save & Close</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.actionBtn, {backgroundColor: 'transparent', borderColor: theme.border, paddingVertical: 12}]} onPress={() => { setShowExitModal(false); handleExitAction('minimize'); }}>
                          <Text style={{color: theme.text, fontWeight: 'bold', textAlign: 'center'}}>Minimize (Keep Working Later)</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.actionBtn, {backgroundColor: 'transparent', borderColor: theme.danger, paddingVertical: 12}]} onPress={() => { setShowExitModal(false); handleExitAction('discard'); }}>
                          <Text style={{color: theme.danger, fontWeight: 'bold', textAlign: 'center'}}>Discard & Close</Text>
                      </TouchableOpacity>
                  </View>
                  <TouchableOpacity onPress={() => setShowExitModal(false)} style={{position: 'absolute', top: 15, right: 15}}><X color={theme.textMuted} size={20}/></TouchableOpacity>
              </View>
          </View>
      </Modal>

  </View>
);
}

const styles = StyleSheet.create({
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