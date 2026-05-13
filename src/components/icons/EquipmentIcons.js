import React from 'react';
import Svg, { Path, Ellipse, Rect, Line as SvgLine } from 'react-native-svg';

export const ShirtIcon = ({color="#ef4444", size=30, style}) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style}>
        <Path d="M15.5 2.5C14 3.2 12.5 3.5 12 3.5c-.5 0-2-.3-3.5-1L6 5l-2 5 3.5 1.5V22h9V11.5L20 10l-2-5-2.5-2.5z" fill={color} stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
    </Svg>
);

export const FlatConeIcon = ({color="#facc15", size=24, style}) => (
    <Svg width={size} height={size*0.55} viewBox="0 0 26 14" style={style}>
        <Path d="M 9,3 L 2,10 C 2,14 24,14 24,10 L 17,3 C 17,1 9,1 9,3 Z" fill={color}/>
        <Ellipse cx="13" cy="2.5" rx="3.5" ry="1.5" fill="#166534"/> 
        <Path d="M 2,10 C 2,14 24,14 24,10 C 24,11.5 2,11.5 2,10 Z" fill="rgba(0,0,0,0.15)"/> 
    </Svg>
);

export const HurdleIcon = ({color="#ccff00", size=26, style}) => (
    <Svg width={size} height={size*0.8} viewBox="0 0 30 20" style={style}>
        <Path d="M 4,18 L 4,6 C 4,4 6,4 8,4 L 22,4 C 24,4 26,4 26,6 L 26,18" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        <Rect x="2" y="16" width="4" height="3" fill="#111" rx="1"/>
        <Rect x="24" y="16" width="4" height="3" fill="#111" rx="1"/>
    </Svg>
);

export const LadderIcon = ({color="#ccff00", size=26, style}) => (
    <Svg width={size} height={size*1.5} viewBox="0 0 20 40" style={style}>
        <SvgLine x1="5" y1="2" x2="5" y2="38" stroke="#111" strokeWidth="2"/>
        <SvgLine x1="15" y1="2" x2="15" y2="38" stroke="#111" strokeWidth="2"/>
        {[6,11,16,21,26,31,36].map(y=><SvgLine key={y} x1="5" y1={y} x2="15" y2={y} stroke={color} strokeWidth="2.5"/>)}
    </Svg>
);