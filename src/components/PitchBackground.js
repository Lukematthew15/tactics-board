import React from 'react';
import Svg, { Rect, Line, Circle } from 'react-native-svg';

export default function PitchBackground({ layoutType, pitchDims }) {
  // Layout 3 is the new PLAIN PITCH with no lines!
  if (layoutType === 3) {
      return (
          <Svg width="100%" height="100%">
              <Rect x="0" y="0" width="100%" height="100%" fill="#166534" />
          </Svg>
      );
  }

  // Penalty Box Layout (Layout 2)
  if (layoutType === 2) {
    return (
      <Svg width="100%" height="100%">
        <Rect x="0" y="0" width="100%" height="100%" fill="#166534" />
        <Rect x="5%" y="5%" width="90%" height="90%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <Rect x="20%" y="5%" width="60%" height="35%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <Rect x="35%" y="5%" width="30%" height="12%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <Circle cx="50%" cy="25%" r="1" fill="rgba(255,255,255,0.4)" />
      </Svg>
    );
  }

  // Half Pitch Layout (Layout 1)
  if (layoutType === 1) {
    return (
      <Svg width="100%" height="100%">
        <Rect x="0" y="0" width="100%" height="100%" fill="#166534" />
        <Rect x="5%" y="5%" width="90%" height="90%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <Line x1="5%" y1="95%" x2="95%" y2="95%" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <Circle cx="50%" cy="95%" r="15%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <Rect x="20%" y="5%" width="60%" height="25%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <Rect x="35%" y="5%" width="30%" height="8%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <Circle cx="50%" cy="20%" r="1" fill="rgba(255,255,255,0.4)" />
      </Svg>
    );
  }

  // Default Full Pitch (Layout 0)
  return (
    <Svg width="100%" height="100%">
      <Rect x="0" y="0" width="100%" height="100%" fill="#166534" />
      <Rect x="5%" y="5%" width="90%" height="90%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      <Line x1="5%" y1="50%" x2="95%" y2="50%" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      <Circle cx="50%" cy="50%" r="12%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      <Circle cx="50%" cy="50%" r="1" fill="rgba(255,255,255,0.4)" />
      <Rect x="20%" y="5%" width="60%" height="18%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      <Rect x="35%" y="5%" width="30%" height="6%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      <Circle cx="50%" cy="15%" r="1" fill="rgba(255,255,255,0.4)" />
      <Rect x="20%" y="77%" width="60%" height="18%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      <Rect x="35%" y="89%" width="30%" height="6%" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
      <Circle cx="50%" cy="85%" r="1" fill="rgba(255,255,255,0.4)" />
    </Svg>
  );
}