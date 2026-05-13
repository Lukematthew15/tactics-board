import React, { Suspense, useRef, useEffect, useState } from 'react';
import { View, Image, StyleSheet, Text } from 'react-native';
import Svg, { Path, Ellipse, Circle, G, Line as SvgLine, Rect } from 'react-native-svg';
import * as THREE from 'three';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { OrbitControls, Line, Billboard, Plane, Html, Sky } from '@react-three/drei';

extend({ OrbitControls });

// --- 2.5D SVG ICONS (For Players) ---
const ShirtIcon = ({ color, size }) => (<Svg width={size * 1.5} height={size * 2} viewBox="0 0 60 80" style={{ overflow: 'visible' }}><Path d="M 20 18 Q 30 14 40 18 L 45 24 L 41 30 L 37 26 L 36 44 L 24 44 L 23 26 L 19 30 L 15 24 Z" fill={color} /><Circle cx="30" cy="12" r="6" fill="#f5d0b5" /></Svg>);

// --- TRUE 3D MESH GENERATORS (For Equipment) ---
const GeneratedGoal3D = ({ scale = 1, color }) => {
    // ⚡ RESIZED TO MATCH 2D PITCH PROPORTIONS
    const width = 1.8 * scale;
    const height = 0.6 * scale;
    const depth = 0.8 * scale; 
    const postThickness = 0.03 * scale;

    const PostMaterial = () => <meshStandardMaterial color={color || "#ffffff"} metalness={0.1} roughness={0.8} />;

    return (
        // ⚡ CRITICAL FIX: Rotate the mesh internally by -90 degrees (-Math.PI / 2) on the Y axis
        // This permanently aligns the "Front" of the 3D model with the "Front" of the 2D SVG
        <group position={[0, height / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
            {/* Front Posts & Crossbar */}
            <mesh position={[-width/2, 0, depth/2]} castShadow><cylinderGeometry args={[postThickness, postThickness, height]} /><PostMaterial /></mesh>
            <mesh position={[width/2, 0, depth/2]} castShadow><cylinderGeometry args={[postThickness, postThickness, height]} /><PostMaterial /></mesh>
            <mesh position={[0, height/2, depth/2]} rotation={[0, 0, Math.PI/2]} castShadow><cylinderGeometry args={[postThickness, postThickness, width + postThickness*2]} /><PostMaterial /></mesh>
            
            {/* Back Posts & Crossbar */}
            <mesh position={[-width/2, 0, -depth/2]} castShadow><cylinderGeometry args={[postThickness, postThickness, height]} /><PostMaterial /></mesh>
            <mesh position={[width/2, 0, -depth/2]} castShadow><cylinderGeometry args={[postThickness, postThickness, height]} /><PostMaterial /></mesh>
            <mesh position={[0, height/2, -depth/2]} rotation={[0, 0, Math.PI/2]} castShadow><cylinderGeometry args={[postThickness, postThickness, width + postThickness*2]} /><PostMaterial /></mesh>
            
            {/* Connecting Top & Ground Bars */}
            <mesh position={[-width/2, height/2, 0]} rotation={[Math.PI/2, 0, 0]} castShadow><cylinderGeometry args={[postThickness, postThickness, depth]} /><PostMaterial /></mesh>
            <mesh position={[width/2, height/2, 0]} rotation={[Math.PI/2, 0, 0]} castShadow><cylinderGeometry args={[postThickness, postThickness, depth]} /><PostMaterial /></mesh>
            <mesh position={[-width/2, -height/2 + postThickness/2, 0]} rotation={[Math.PI/2, 0, 0]} castShadow><cylinderGeometry args={[postThickness, postThickness, depth]} /><PostMaterial /></mesh>
            <mesh position={[width/2, -height/2 + postThickness/2, 0]} rotation={[Math.PI/2, 0, 0]} castShadow><cylinderGeometry args={[postThickness, postThickness, depth]} /><PostMaterial /></mesh>

            {/* Tidy Box Netting */}
            <mesh position={[0, 0, -depth/2]} rotation={[0, 0, 0]}>
                <planeGeometry args={[width, height, Math.floor(width*8), Math.floor(height*8)]} />
                <meshBasicMaterial color={color || '#ffffff'} wireframe={true} transparent opacity={0.3} />
            </mesh>
            <mesh position={[0, height/2, 0]} rotation={[-Math.PI/2, 0, 0]}>
                <planeGeometry args={[width, depth, Math.floor(width*8), Math.floor(depth*8)]} />
                <meshBasicMaterial color={color || '#ffffff'} wireframe={true} transparent opacity={0.3} />
            </mesh>
            <mesh position={[-width/2, 0, 0]} rotation={[0, -Math.PI/2, 0]}>
                <planeGeometry args={[depth, height, Math.floor(depth*8), Math.floor(height*8)]} />
                <meshBasicMaterial color={color || '#ffffff'} wireframe={true} transparent opacity={0.3} />
            </mesh>
            <mesh position={[width/2, 0, 0]} rotation={[0, Math.PI/2, 0]}>
                <planeGeometry args={[depth, height, Math.floor(depth*8), Math.floor(height*8)]} />
                <meshBasicMaterial color={color || '#ffffff'} wireframe={true} transparent opacity={0.3} />
            </mesh>
        </group>
    );
};

const GeneratedHurdle3D = ({ scale = 1, color }) => {
    const width = 1.2 * scale;
    const height = 0.5 * scale;
    const postThickness = 0.04 * scale;
    const Material = () => <meshStandardMaterial color={color || "#ffffff"} metalness={0.3} roughness={0.7} />;

    return (
        <group position={[0, height / 2, 0]}>
            <mesh position={[-width/2, 0, 0]} castShadow><cylinderGeometry args={[postThickness, postThickness, height]} /><Material /></mesh>
            <mesh position={[width/2, 0, 0]} castShadow><cylinderGeometry args={[postThickness, postThickness, height]} /><Material /></mesh>
            <mesh position={[0, height/2, 0]} rotation={[0, 0, Math.PI/2]} castShadow><cylinderGeometry args={[postThickness, postThickness, width + postThickness*2]} /><Material /></mesh>
            <mesh position={[-width/2, -height/2 + postThickness/2, 0]} rotation={[Math.PI/2, 0, 0]} castShadow><cylinderGeometry args={[postThickness, postThickness, 0.4*scale]} /><Material /></mesh>
            <mesh position={[width/2, -height/2 + postThickness/2, 0]} rotation={[Math.PI/2, 0, 0]} castShadow><cylinderGeometry args={[postThickness, postThickness, 0.4*scale]} /><Material /></mesh>
        </group>
    );
};

const GeneratedFlatMarker3D = ({ scale = 1, color }) => {
    const radius = 0.25 * scale;
    return (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI/2, 0, 0]} castShadow>
            <circleGeometry args={[radius, 32]} />
            <meshStandardMaterial color={color || "#facc15"} metalness={0.1} roughness={0.8} />
        </mesh>
    );
};

const GeneratedDomeCone3D = ({ scale = 1, color }) => {
    const rBottom = 0.25 * scale;
    const rTop = 0.08 * scale; 
    const h = 0.12 * scale; 
    return (
        <group position={[0, h/2, 0]}>
            <mesh castShadow>
                <cylinderGeometry args={[rTop, rBottom, h, 32]} />
                <meshStandardMaterial color={color || "#facc15"} metalness={0.1} roughness={0.8} />
            </mesh>
            <mesh position={[0, h/2 + 0.001, 0]} rotation={[-Math.PI/2, 0, 0]}>
                <circleGeometry args={[rTop * 0.8, 16]} />
                <meshBasicMaterial color="#111111" />
            </mesh>
        </group>
    );
};

const GeneratedLadder3D = ({ scale = 1, color }) => {
    const length = 4 * scale;
    const width = 0.8 * scale;
    const thickness = 0.04 * scale;
    const Material = () => <meshStandardMaterial color={color || "#ffffff"} />;
    
    const rungs = [];
    for(let i=0; i<=5; i++) {
        const z = -length/2 + (i/5) * length;
        rungs.push(<mesh key={i} position={[0, 0, z]} castShadow><boxGeometry args={[width, thickness, thickness]} /><Material /></mesh>);
    }

    return (
        <group position={[0, thickness/2, 0]}>
            <mesh position={[-width/2, 0, 0]} castShadow><boxGeometry args={[thickness, thickness, length]} /><Material /></mesh>
            <mesh position={[width/2, 0, 0]} castShadow><boxGeometry args={[thickness, thickness, length]} /><Material /></mesh>
            {rungs}
        </group>
    );
};

const GeneratedBall3D = ({ scale = 1, color }) => {
    return (
        <mesh position={[0, 0.2 * scale, 0]} castShadow>
            <sphereGeometry args={[0.2 * scale, 16, 16]} />
            <meshStandardMaterial color={color || "#ffffff"} roughness={0.4} />
        </mesh>
    );
};

// --- ADVANCED DYNAMIC THEME ENGINE ---
const ThemedCharacter = ({ type, color, size, theme }) => {
    let lLeg="M23 55 L20 70", rLeg="M37 55 L40 70", lArm="M18 40 L12 55", rArm="M42 40 L48 55"; 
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

// --- PHYSICS ENGINE: Animate Items & Resolve Rotations ---
const BillboardItem = ({ item, pitchTheme, trajectoriesMap, isPlaying, animSpeed = 1, presentationStep }) => {
    const { type, color, isFlipped, scale = 1, rotation = 0 } = item;
    const currentStance = type;
    const groupRef = useRef();
    
    // Calculate base position coordinates
    const baseX = (item.x || 0.5) * 20 - 10;
    const baseZ = (item.y || 0.5) * 13.32 - 6.66;
    
    const currentPosRef = useRef({ x: baseX, z: baseZ });
    const startPosRef = useRef({ x: baseX, z: baseZ });
    const targetPosRef = useRef({ x: baseX, z: baseZ });
    
    const [isAnimating, setIsAnimating] = useState(false);
    const animationProgress = useRef(0);

    // SINGLE Unified Effect to rule out race conditions and overwrites
    useEffect(() => {
        if (!isPlaying) {
            // Scrubbing or Initial View
            let targetX = baseX;
            let targetZ = baseZ;
            
            if (trajectoriesMap && trajectoriesMap[item.id]) {
                const seqPos = trajectoriesMap[item.id][presentationStep > 0 ? presentationStep : 0];
                if (seqPos) {
                    targetX = seqPos.x * 20 - 10;
                    targetZ = seqPos.y * 13.32 - 6.66;
                }
            }
            
            startPosRef.current = { x: targetX, z: targetZ };
            targetPosRef.current = { x: targetX, z: targetZ };
            currentPosRef.current = { x: targetX, z: targetZ };
            
            if (groupRef.current) {
                groupRef.current.position.x = targetX;
                groupRef.current.position.z = targetZ;
            }
            setIsAnimating(false);
            animationProgress.current = 0;
        } else {
            // Active Animation Playback View
            if (trajectoriesMap && trajectoriesMap[item.id] && presentationStep > 0) {
                const startSeq = Math.max(0, presentationStep - 1);
                const targetSeq = presentationStep;

                const startP = trajectoriesMap[item.id][startSeq];
                const endP = trajectoriesMap[item.id][targetSeq];

                if (startP && endP) {
                    startPosRef.current = { x: startP.x * 20 - 10, z: startP.y * 13.32 - 6.66 };
                    targetPosRef.current = { x: endP.x * 20 - 10, z: endP.y * 13.32 - 6.66 };
                    
                    if (groupRef.current) {
                        groupRef.current.position.x = startPosRef.current.x;
                        groupRef.current.position.z = startPosRef.current.z;
                    }
                    currentPosRef.current = { x: startPosRef.current.x, z: startPosRef.current.z };
                    
                    animationProgress.current = 0;
                    setIsAnimating(true);
                }
            }
        }
    }, [isPlaying, presentationStep, trajectoriesMap, item.id, baseX, baseZ]);

    useFrame((state, delta) => {
        if (!groupRef.current) return;

        if (isAnimating) {
            // Clamp delta to a max of 0.1s to prevent teleporting if the browser hangs briefly
            const safeDelta = Math.min(delta, 0.1);
            const duration = 1.0 / animSpeed;
            animationProgress.current += safeDelta / duration;
            
            if (animationProgress.current >= 1) {
                animationProgress.current = 1;
                setIsAnimating(false);
            }
            
            const newX = THREE.MathUtils.lerp(startPosRef.current.x, targetPosRef.current.x, animationProgress.current);
            const newZ = THREE.MathUtils.lerp(startPosRef.current.z, targetPosRef.current.z, animationProgress.current);
            
            groupRef.current.position.x = newX;
            groupRef.current.position.z = newZ;
            currentPosRef.current = { x: newX, z: newZ };
        }
    });

    // ⚡ YOUR IDEA: Treat Goals and Mini-Goals as flat 2.5D Billboards instead of True 3D Models!
    const is3DModel = ['hurdle', 'cone', 'ladder'].includes(currentStance);
    const isFlatText = currentStance === 'text';
    const isBillboard = currentStance.startsWith('player') || currentStance === 'ball' || currentStance === 'goal' || currentStance === 'mini_goal';
    
// ⚡ 3D ROTATION MATH ALIGNMENT ⚡
    // The 2D SVG opens Down (+Y at 0 degrees). The 3D model also opens Down (+Z at 0 degrees).
    // They are already aligned! We just invert the angle because 3D rotates counter-clockwise.
    const angle2D = parseFloat(rotation) || 0;
    const modelRotY = -angle2D * (Math.PI / 180);

    if (is3DModel) {
        // We handle mirroring correctly with negative X scale
        return (
            <group ref={groupRef} position={[currentPosRef.current.x, 0, currentPosRef.current.z]}>
                <group rotation={[0, modelRotY, 0]}>
                    <group scale={[isFlipped ? -scale : scale, scale, scale]}>
                        {currentStance === 'goal' && <GeneratedGoal3D color={color} />}
                        {currentStance === 'mini_goal' && <GeneratedGoal3D scale={0.6} color={color} />}
                        {currentStance === 'hurdle' && <GeneratedHurdle3D color={color} />}
                        {currentStance === 'cone' && item.coneType === 'circle' && <GeneratedFlatMarker3D color={color} />}
                        {currentStance === 'cone' && item.coneType !== 'circle' && <GeneratedDomeCone3D color={color} />}
                        {currentStance === 'ladder' && <GeneratedLadder3D color={color} />}
                    </group>
                </group>
            </group>
        );
    }

    if (isBillboard) {
        let iconSize = type.startsWith('player') ? 30 : 12; 
        let yOffset = type.startsWith('player') ? 0.6 * scale : 0.15 * scale;

       const CharacterWrapper = () => {
            if (pitchTheme !== 'Grass' && currentStance && currentStance.startsWith('player')) {
                return <ThemedCharacter type={currentStance} color={color} size={iconSize} theme={pitchTheme} />;
            }
            if (currentStance === 'player_stand') return <PlayerStanding color={color} size={iconSize} theme={pitchTheme} />;
            if (currentStance === 'player_run') return <PlayerRunning color={color} size={iconSize} theme={pitchTheme} />;
            if (currentStance === 'player_shoot') return <PlayerShooting color={color} size={iconSize} theme={pitchTheme} />;
            if (currentStance === 'player_gk') return <PlayerGK color={color} size={iconSize} theme={pitchTheme} />;
            if (currentStance === 'player_tackle') return <PlayerTackle color={color} size={iconSize} theme={pitchTheme} />;
            if (currentStance === 'player') return <PlayerStanding color={color} size={iconSize} theme={pitchTheme} />;
            if (currentStance === 'ball') return <Text style={{fontSize: iconSize}}>⚽</Text>;
            
            // ⚡ YOUR IDEA: Render the flat SVGs for the goals!
            if (currentStance === 'goal') return <GoalIcon color={color} size={60} />;
            if (currentStance === 'mini_goal') return <MiniGoalIcon color={color} size={40} />;
            
            return null;
        }

        return (
            <group ref={groupRef} position={[currentPosRef.current.x, 0, currentPosRef.current.z]}>
       <Billboard follow={true}>
                    <Html center transform sprite position={[0, yOffset, 0]} zIndexRange={[100, 0]}>
                        <div style={{ transform: `rotate(${angle2D}deg)`, transformOrigin: 'center center', pointerEvents: 'none', filter: 'drop-shadow(0px 8px 4px rgba(0,0,0,0.5))' }}>
                            <div style={{ transform: `scaleX(${isFlipped ? -1 : 1}) scale(${scale})`, transformOrigin: 'center center' }}>
                                <CharacterWrapper />
                            </div>
                        </div>
                    </Html>
                </Billboard>
            </group>
        );
    }

    const final3DRotation = [-Math.PI / 2, 0, modelRotY];

    return (
        <group ref={groupRef} position={[currentPosRef.current.x, 0, currentPosRef.current.z]}>
            <group rotation={final3DRotation}>
                <Html center transform position={[0, 0.02, 0]} zIndexRange={[100, 0]}>
                    <div style={{ transform: `scaleX(${isFlipped ? -1 : 1}) scale(${scale})`, transformOrigin: 'center center', pointerEvents: 'none' }}>
                        <Text style={{color: color, fontWeight: 'bold', fontSize: 20}}>{item.text || 'TEXT'}</Text>
                    </div>
                </Html>
            </group>
        </group>
    );
};

const PitchLines = ({ themeColor, viewArea, pitchTheme }) => {
    const isDashed = pitchTheme === 'Pirates';
    const dashProps = isDashed ? { dashed: true, dashSize: 0.4, gapSize: 0.4 } : {};
    
    const circlePoints = [];
    for(let i=0; i<=64; i++) {
        const angle = (i / 64) * Math.PI * 2;
        circlePoints.push([Math.cos(angle) * 1.9, 0.01, Math.sin(angle) * 1.9]);
    }

    return (
        <group>
            <Line points={[[-9.5, 0.01, -6.3], [9.5, 0.01, -6.3], [9.5, 0.01, 6.3], [-9.5, 0.01, 6.3], [-9.5, 0.01, -6.3]]} color={themeColor} lineWidth={3} {...dashProps} />

            {viewArea !== 'blank' && (
                <>
                    {(viewArea === 'full' || viewArea === 'left-half' || viewArea === 'right-half') && (
                        <Line points={[[0, 0.01, -6.3], [0, 0.01, 6.3]]} color={themeColor} lineWidth={3} {...dashProps} />
                    )}
                    {viewArea === 'half' && (
                        <Line points={[[-9.5, 0.01, 0], [9.5, 0.01, 0]]} color={themeColor} lineWidth={3} {...dashProps} />
                    )}
                    {(viewArea === 'full' || viewArea === 'half') && (
                        <Line points={circlePoints} color={themeColor} lineWidth={3} {...dashProps} />
                    )}
                    {(viewArea === 'full' || viewArea === 'left-half') && (
                        <Line points={[[-9.5, 0.01, -3], [-6.0, 0.01, -3], [-6.0, 0.01, 3], [-9.5, 0.01, 3]]} color={themeColor} lineWidth={3} {...dashProps} />
                    )}
                    {(viewArea === 'full' || viewArea === 'right-half') && (
                        <Line points={[[9.5, 0.01, -3], [6.0, 0.01, -3], [6.0, 0.01, 3], [9.5, 0.01, 3]]} color={themeColor} lineWidth={3} {...dashProps} />
                    )}
                </>
            )}
        </group>
    );
}

// --- ENGINE FOR DRAWN LINES AND ARROWS IN 3D ---
const DrawnPaths3D = ({ drawnPaths }) => {
    if (!drawnPaths || drawnPaths.length === 0) return null;
    return (
        <group>
            {drawnPaths.map((path, idx) => {
                let cx = 0, cz = 0;
                if (path.points && path.points.length > 0) {
                    cx = (path.points.reduce((sum, p) => sum + p.x, 0) / path.points.length - 0.5) * 20;
                    cz = (path.points.reduce((sum, p) => sum + p.y, 0) / path.points.length - 0.5) * 13.32;
                } else if (path.startX !== undefined) {
                    cx = ((path.startX + path.endX) / 2 - 0.5) * 20;
                    cz = ((path.startY + path.endY) / 2 - 0.5) * 13.32;
                }

   // ⚡ 3D ROTATION MATH ALIGNMENT FOR PATHS ⚡
                const angle2D = parseFloat(path.rotation) || 0;
                const rotY = -angle2D * (Math.PI / 180);
                const scale = path.scale || 1;
                const toLocal = (x, y) => [(x - 0.5) * 20 - cx, 0.02, (y - 0.5) * 13.32 - cz];
                let content = null;

                if (path.points && path.points.length > 1) {
                    const localPts = path.points.map(p => toLocal(p.x, p.y));
                    content = <Line points={localPts} color={path.color || '#ffffff'} lineWidth={path.thickness || 2} dashed={path.type === 'draw_dotted'} dashSize={0.5} gapSize={0.5} />;
                } else if (path.startX !== undefined && path.endX !== undefined) {
                    const lStart = toLocal(path.startX, path.startY);
                    const lEnd = toLocal(path.endX, path.endY);

                    if (path.type === 'target_node') {
                        const xSize = 0.3;
                        content = (
                            <group>
                                <Line points={[[lStart[0]-xSize, 0.02, lStart[2]-xSize], [lStart[0]+xSize, 0.02, lStart[2]+xSize]]} color={path.color || '#ffffff'} lineWidth={4} />
                                <Line points={[[lStart[0]+xSize, 0.02, lStart[2]-xSize], [lStart[0]-xSize, 0.02, lStart[2]+xSize]]} color={path.color || '#ffffff'} lineWidth={4} />
                                <Html position={[lStart[0]+xSize + 0.2, 0.05, lStart[2]-xSize - 0.2]} center zIndexRange={[100,0]}>
                                    <div style={{width: 20, height: 20, borderRadius: 10, backgroundColor: path.color || '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: ['#ffffff', '#facc15'].includes(path.color) ? 'black' : 'white', fontSize: 12, fontWeight: 'bold', border: '2px solid rgba(0,0,0,0.2)'}}>
                                        {path.sequence}
                                    </div>
                                </Html>
                            </group>
                        );
                    } else if (path.type === 'draw_box') {
                        const minX = Math.min(lStart[0], lEnd[0]); const maxX = Math.max(lStart[0], lEnd[0]);
                        const minZ = Math.min(lStart[2], lEnd[2]); const maxZ = Math.max(lStart[2], lEnd[2]);
                        const corners = [[minX, minZ], [maxX, minZ], [minX, maxZ], [maxX, maxZ]];
                        content = (
                            <group>
                                <Line points={[[minX, 0.02, minZ], [maxX, 0.02, minZ], [maxX, 0.02, maxZ], [minX, 0.02, maxZ], [minX, 0.02, minZ]]} color={path.color || '#ffffff'} lineWidth={path.thickness || 2} dashed={true} dashSize={0.5} gapSize={0.5} />
                                {corners.map((c, cIdx) => (
                                    <group key={`cone-${cIdx}`} position={[c[0], 0, c[1]]}>
                                        <GeneratedDomeCone3D color={path.color || '#facc15'} />
                                    </group>
                                ))}
                            </group>
                        );
                    } else if (path.type === 'draw_arrow' || path.type === 'draw_anim') {
                        const angle = Math.atan2(lEnd[2] - lStart[2], lEnd[0] - lStart[0]);
                        const headLen = 0.4; 
                        const h1 = [lEnd[0] - headLen * Math.cos(angle - Math.PI / 6), 0.02, lEnd[2] - headLen * Math.sin(angle - Math.PI / 6)];
                        const h2 = [lEnd[0] - headLen * Math.cos(angle + Math.PI / 6), 0.02, lEnd[2] - headLen * Math.sin(angle + Math.PI / 6)];
                        content = (
                            <group>
                                <Line points={[lStart, lEnd]} color={path.color || '#ffffff'} lineWidth={path.thickness || 2} dashed={path.type === 'draw_anim'} dashSize={0.5} gapSize={0.5} />
                                <Line points={[h1, lEnd, h2]} color={path.color || '#ffffff'} lineWidth={path.thickness || 2} />
                            </group>
                        );
                    } else if (path.type === 'spotlight') {
                        const radius = Math.max(0.5, Math.sqrt(Math.pow(lEnd[0]-lStart[0], 2) + Math.pow(lEnd[2]-lStart[2], 2)));
                        const circlePts = [];
                        for(let i=0; i<=32; i++) {
                            const a = (i/32) * Math.PI * 2;
                            circlePts.push([lStart[0] + Math.cos(a)*radius, 0.02, lStart[2] + Math.sin(a)*radius]);
                        }
                        content = (
                            <group>
                                <Line points={circlePts} color={path.color || '#ffffff'} lineWidth={path.thickness || 2} dashed={true} dashSize={0.2} gapSize={0.2} />
                                <mesh position={[lStart[0], 0.01, lStart[2]]} rotation={[-Math.PI/2, 0, 0]}>
                                    <circleGeometry args={[radius, 32]} />
                                    <meshBasicMaterial color={path.color || '#ffffff'} transparent opacity={0.3} />
                                </mesh>
                            </group>
                        );
                    } else {
                        content = <Line points={[lStart, lEnd]} color={path.color || '#ffffff'} lineWidth={path.thickness || 2} dashed={path.type === 'draw_dotted'} dashSize={0.5} gapSize={0.5} />;
                    }
                }

                if (!content) return null;

                return (
                    <group key={path.id || idx} position={[cx, 0, cz]}>
                        <group rotation={[0, rotY, 0]}>
                            <group scale={[scale, 1, scale]}>
                                {content}
                            </group>
                        </group>
                    </group>
                );
            })}
        </group>
    );
};

// --- 3D ENVIRONMENT SCENERY ---
const ThemeEnvironment3D = ({ pitchTheme }) => {
    if (pitchTheme === 'Space') {
        return (
            <group>
                <mesh position={[-15, 8, -20]}><sphereGeometry args={[4, 32, 32]} /><meshStandardMaterial color="#e2e8f0" roughness={0.9} /></mesh>
                {Array.from({ length: 25 }).map((_, i) => (
                    <mesh key={i} position={[(Math.random() - 0.5) * 60, 5 + Math.random() * 15, -15 - Math.random() * 20]}>
                        <sphereGeometry args={[0.15, 8, 8]} /><meshBasicMaterial color="#ffffff" />
                    </mesh>
                ))}
            </group>
        );
    }
    if (pitchTheme === 'Grass') {
    const AutoFadeGroup = ({ children, pos, rot, scale }) => {
            const groupRef = useRef();
            useFrame(({ camera }) => {
                if (!groupRef.current) return;
                
                const dist = camera.position.distanceTo(groupRef.current.position);
                // ⚡ Fades if the camera gets too close OR goes behind the stand!
                const isBehind = (pos[2] < 0 && camera.position.z < pos[2] + 4) || (pos[2] > 0 && camera.position.z > pos[2] - 4);
                const targetOpacity = (dist < 14 || isBehind) ? 0.15 : 1;
                
                groupRef.current.traverse((child) => {
                    if (child.isMesh && child.material) {
                        child.material.transparent = true;
                        child.material.opacity += (targetOpacity - child.material.opacity) * 0.1;
                    }
                });
            });
            return <group ref={groupRef} position={pos} rotation={rot} scale={scale}>{children}</group>;
        };

        const FloodLight = ({ pos, rot }) => (
            <AutoFadeGroup pos={pos} rot={rot}>
                <mesh position={[0, 4, 0]} castShadow><cylinderGeometry args={[0.1, 0.15, 8]} /><meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} /></mesh>
                <mesh position={[0, 8, 0.2]} rotation={[-0.2, 0, 0]}><boxGeometry args={[1.5, 0.8, 0.2]} /><meshStandardMaterial color="#334155" /></mesh>
                <mesh position={[0, 8, 0.31]} rotation={[-0.2, 0, 0]}><planeGeometry args={[1.3, 0.6]} /><meshBasicMaterial color="#ffffff" /></mesh>
            </AutoFadeGroup>
        );
        
        const Stand = ({ pos, rot }) => (
            <AutoFadeGroup pos={pos} rot={rot}>
                <mesh position={[0, 0.5, -2]} castShadow><boxGeometry args={[12, 1, 1]} /><meshStandardMaterial color="#475569" /></mesh>
                <mesh position={[0, 1.5, -3]} castShadow><boxGeometry args={[12, 1, 1]} /><meshStandardMaterial color="#475569" /></mesh>
                <mesh position={[0, 2.5, -4]} castShadow><boxGeometry args={[12, 1, 1]} /><meshStandardMaterial color="#475569" /></mesh>
            </AutoFadeGroup>
        );
        
        const SimpleTree = ({ pos, scale }) => (
            <AutoFadeGroup pos={pos} scale={[scale, scale, scale]}>
                <mesh position={[0, 1, 0]} castShadow><cylinderGeometry args={[0.2, 0.3, 2]} /><meshStandardMaterial color="#451a03" /></mesh>
                <mesh position={[0, 2.5, 0]} castShadow><sphereGeometry args={[1.2, 8, 8]} /><meshStandardMaterial color="#15803d" /></mesh>
            </AutoFadeGroup>
        );

        return (
            <group>
                <Sky distance={45000} sunPosition={[0, 20, -50]} turbidity={0.1} rayleigh={0.3} mieCoefficient={0.001} />
                
                <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                    <planeGeometry args={[500, 500]} />
                    <meshStandardMaterial color="#15803d" roughness={1} />
                </mesh>
                
                <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                    <planeGeometry args={[26, 18]} />
                    <meshStandardMaterial color="#d2b48c" roughness={1} />
                </mesh>

                {Array.from({ length: 14 }).map((_, i) => (
                    <mesh key={`stripe-${i}`} position={[0, 0.005, -6.66 + (i * 0.95) + 0.475]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                        <planeGeometry args={[20, 0.95]} />
                        <meshStandardMaterial color={i % 2 === 0 ? "#4ade80" : "#22c55e"} roughness={0.8} />
                    </mesh>
                ))}

                <FloodLight pos={[-12, 0, -8.5]} rot={[0, Math.PI / 4, 0]} />
                <FloodLight pos={[12, 0, -8.5]} rot={[0, -Math.PI / 4, 0]} />
                <FloodLight pos={[-12, 0, 8.5]} rot={[0, Math.PI * 0.75, 0]} />
                <FloodLight pos={[12, 0, 8.5]} rot={[0, -Math.PI * 0.75, 0]} />

                <Stand pos={[0, 0, -11]} rot={[0, 0, 0]} />
                <Stand pos={[0, 0, 11]} rot={[0, Math.PI, 0]} />

                <SimpleTree pos={[-14, 0, -5]} scale={1.5} />
                <SimpleTree pos={[-15, 0, 2]} scale={1.2} />
                <SimpleTree pos={[14, 0, -4]} scale={1.8} />
                <SimpleTree pos={[15, 0, 3]} scale={1.4} />
            </group>
        );
    }
    return null;
};

export default function Pitch3D({ items, isPlaying, animSpeed, pitchTheme, trajectoriesMap, presentationStep, drawnPaths, viewArea }) {
    const pitchColor = pitchTheme === 'Space' ? '#0f172a' : pitchTheme === 'Pirates' ? '#a16207' : pitchTheme === 'Jungle' ? '#022c22' : '#14532d';

    return (
        <View style={{ flex: 1, backgroundColor: pitchColor, position: 'relative' }}>
            {/* Background images omitted for brevity... */}

            {/* CRITICAL FIX: Camera raised to [0, 18, 5] for a top-down tactical view that kills the isometric illusion! */}
         {/* ⚡ CRITICAL FIX: Camera moved to [0, 18, 0.1] to force a true top-down view, eliminating perspective distortion on angles! */}
         <Canvas gl={{ alpha: true }} shadows camera={{ position: [0, 18, 0.1], fov: 45 }} style={{ flex: 1, position: 'absolute', width: '100%', height: '100%', backgroundColor: 'transparent' }}>
                <ambientLight intensity={0.8} />
                <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
                
                <OrbitControls makeDefault enablePan={true} maxPolarAngle={Math.PI / 2 - 0.1} minDistance={2} maxDistance={30} target={[0, 0, 0]} />

                <Plane 
                    args={[20, 13.32]} 
                    rotation={[-Math.PI / 2, 0, 0]} 
                    receiveShadow
                >
                    <meshStandardMaterial color={pitchColor} transparent={pitchTheme !== 'Grass'} opacity={pitchTheme === 'Grass' ? 1 : 0.85} />
                </Plane>
                
                {/* Remaining components... */}
                <ThemeEnvironment3D pitchTheme={pitchTheme} />
                <PitchLines pitchTheme={pitchTheme} themeColor={pitchTheme === 'Grass' ? '#ffffff' : (pitchTheme === 'Space' ? '#a855f7' : pitchTheme === 'Pirates' ? '#78350f' : '#84cc16')} viewArea={viewArea || 'full'} />
                <DrawnPaths3D drawnPaths={drawnPaths} />

                <Suspense fallback={null}>
                    {items.map(item => (
                        <BillboardItem key={item.id} item={item} pitchTheme={pitchTheme} trajectoriesMap={trajectoriesMap} isPlaying={isPlaying} animSpeed={animSpeed} presentationStep={presentationStep || 0} />
                    ))}
                </Suspense>
            </Canvas>
        </View>
    );
}