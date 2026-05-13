import React, { useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { 
  Edit3, Undo2, Redo2, MousePointer2, Minus, 
  ArrowUpRight, Square, CornerUpRight, ChevronDown, 
  Package, StickyNote, Trash2, Eraser, RotateCw 
} from 'lucide-react-native';
// IMPORT SVG FOR OUR CUSTOM PITCH ICON
import Svg, { Rect, Line as SvgLine, Circle } from 'react-native-svg';

import { FlatConeIcon, HurdleIcon, LadderIcon, ShirtIcon } from './icons/EquipmentIcons';

// --- NEW: CUSTOM FOOTBALL PITCH ICON ---
const PitchIcon = ({ color, size }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Rect x="2" y="4" width="20" height="16" rx="2" ry="2" />
    <SvgLine x1="12" y1="4" x2="12" y2="20" />
    <Circle cx="12" cy="12" r="3" />
  </Svg>
);

export default function Toolbox({ 
    theme, selectedTool, setSelectedTool, selectedColor, setSelectedColor, 
    onClearPitch, onUndo, onRedo, canUndo, canRedo, onToggleLayout 
}) {
  const [activeMenu, setActiveMenu] = useState(null);
  const COLORS = ['#ffffff', '#ef4444', '#3b82f6', '#facc15', '#10b981', '#a855f7', '#111827'];

  const handleSelect = (id) => {
    setSelectedTool(selectedTool === id ? null : id);
    setActiveMenu(null); 
  };

  const ToolBtn = ({ id, icon, label }) => {
    const isActive = selectedTool === id;
    return (
      <TouchableOpacity onPress={() => handleSelect(id)} style={[styles.toolBtn, { borderColor: theme.border }, isActive ? { backgroundColor: theme.primary } : { backgroundColor: theme.surface }]}>
        {icon(isActive ? 'white' : theme.text)}
        <Text style={[styles.toolLabel, { color: isActive ? 'white' : theme.text }]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.toolbox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.toolbarContent}>
        
        <ToolBtn id="move" icon={(c) => <MousePointer2 color={c} size={18} />} label="Move" />
        <ToolBtn id="eraser" icon={(c) => <Eraser color={c} size={18} />} label="Eraser" />
        <ToolBtn id="rotate" icon={(c) => <RotateCw color={c} size={18} />} label="Rotate" />
        <ToolBtn id="sticky" icon={(c) => <StickyNote color={c} size={18} />} label="Note" />
        
        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.dropdownContainer}>
            <TouchableOpacity onPress={() => setActiveMenu(activeMenu === 'equipment' ? null : 'equipment')} style={[styles.categoryBtn, { borderColor: theme.border, backgroundColor: activeMenu === 'equipment' ? theme.primary : theme.surface }]}>
                <Package color={activeMenu === 'equipment' ? 'white' : theme.text} size={18} />
                <Text style={[styles.categoryLabel, { color: activeMenu === 'equipment' ? 'white' : theme.text }]}>Equipment</Text>
                <ChevronDown color={activeMenu === 'equipment' ? 'white' : theme.text} size={16} />
            </TouchableOpacity>
            {activeMenu === 'equipment' && (
                <View style={[styles.dropdownMenu, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <ToolBtn id="player" icon={(c) => <ShirtIcon color={c} size={18} />} label="Player" />
                    <ToolBtn id="ball" icon={(c) => <Text style={{fontSize: 18}}>⚽</Text>} label="Ball" />
                    <ToolBtn id="cone" icon={(c) => <FlatConeIcon color={c} size={22} />} label="Disc Cone" />
                    <ToolBtn id="hurdle" icon={(c) => <HurdleIcon color={c} size={22} />} label="Hurdle" />
                    <ToolBtn id="ladder" icon={(c) => <LadderIcon color={c} size={22} />} label="Ladder" />
                </View>
            )}
        </View>

        <View style={styles.dropdownContainer}>
            <TouchableOpacity onPress={() => setActiveMenu(activeMenu === 'draw' ? null : 'draw')} style={[styles.categoryBtn, { borderColor: theme.border, backgroundColor: activeMenu === 'draw' ? theme.primary : theme.surface }]}>
                <Edit3 color={activeMenu === 'draw' ? 'white' : theme.text} size={18} />
                <Text style={[styles.categoryLabel, { color: activeMenu === 'draw' ? 'white' : theme.text }]}>Draw Lines</Text>
                <ChevronDown color={activeMenu === 'draw' ? 'white' : theme.text} size={16} />
            </TouchableOpacity>
            {activeMenu === 'draw' && (
                <View style={[styles.dropdownMenu, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <ToolBtn id="draw_pen" icon={(c) => <Edit3 color={c} size={18} />} label="Pen (Freehand)" />
                    <ToolBtn id="draw_dotted" icon={(c) => <Minus color={c} size={18} />} label="Dotted Line" />
                    <ToolBtn id="draw_arrow" icon={(c) => <ArrowUpRight color={c} size={18} />} label="Straight Arrow" />
                    <ToolBtn id="draw_curve" icon={(c) => <CornerUpRight color={c} size={18} />} label="Curved Arrow" />
                    <ToolBtn id="draw_box" icon={(c) => <Square color={c} size={18} />} label="Zone Box" />
                </View>
            )}
        </View>

        {/* USE THE NEW PITCH ICON HERE */}
        <TouchableOpacity onPress={onToggleLayout} style={[styles.categoryBtn, { borderColor: theme.border, backgroundColor: theme.surface, marginLeft: 5 }]}>
            <PitchIcon color={theme.text} size={18} />
        </TouchableOpacity>

        <TouchableOpacity onPress={onClearPitch} style={[styles.categoryBtn, { borderColor: theme.danger, backgroundColor: 'transparent', marginLeft: 5 }]}>
            <Trash2 color={theme.danger} size={16} />
        </TouchableOpacity>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.colorPalette}>
            {COLORS.map(c => (
                <TouchableOpacity 
                    key={c} onPress={() => setSelectedColor(c)}
                    style={[styles.colorSwatch, { backgroundColor: c }, selectedColor === c && { borderColor: theme.text, borderWidth: 2 } ]}
                />
            ))}
        </View>

        <View style={{flex: 1}} />
        <TouchableOpacity onPress={onUndo} disabled={!canUndo} style={[styles.actionBtn, { borderColor: theme.border, opacity: canUndo ? 1 : 0.4 }]}><Undo2 color={theme.text} size={18} /></TouchableOpacity>
        <TouchableOpacity onPress={onRedo} disabled={!canRedo} style={[styles.actionBtn, { borderColor: theme.border, opacity: canRedo ? 1 : 0.4 }]}><Redo2 color={theme.text} size={18} /></TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  toolbox: { padding: 10, borderRadius: 16, borderWidth: 1, marginBottom: 15, zIndex: 50 }, 
  toolbarContent: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, zIndex: 50 },
  toolBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1, gap: 6 },
  toolLabel: { fontSize: 12, fontWeight: 'bold' },
  categoryBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, gap: 6 },
  categoryLabel: { fontSize: 13, fontWeight: 'bold' },
  dropdownContainer: { position: 'relative', zIndex: 100 },
  dropdownMenu: { position: 'absolute', top: 45, left: 0, padding: 10, borderRadius: 16, borderWidth: 1, gap: 8, minWidth: 160, zIndex: 999, elevation: 5 },
  actionBtn: { padding: 8, borderRadius: 12, borderWidth: 1 },
  divider: { width: 1, height: 24, marginHorizontal: 5 },
  colorPalette: { flexDirection: 'row', gap: 6, marginLeft: 5 },
  colorSwatch: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(0,0,0,0.2)' }
});