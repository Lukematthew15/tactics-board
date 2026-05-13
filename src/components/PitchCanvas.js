import React, { forwardRef, useState, useEffect, useRef } from 'react';
import { Stage, Layer, Line as KonvaLine, Image as KonvaImage, Group, Rect } from 'react-konva';

// ⚡ 1. NATIVE SVG COMPILER
const generateSvgUri = (item) => {
    const type = item.type || 'unknown';
    const c = item.color || '#ffffff';
    let svg = '';

    if (type === 'goal') {
        svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30" viewBox="0 0 40 30"><rect x="4" y="6" width="32" height="18" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="1.5" stroke-dasharray="2,2" /><line x1="12" y1="6" x2="12" y2="24" stroke="rgba(255,255,255,0.3)" stroke-width="1" /><line x1="20" y1="6" x2="20" y2="24" stroke="rgba(255,255,255,0.3)" stroke-width="1" /><line x1="28" y1="6" x2="28" y2="24" stroke="rgba(255,255,255,0.3)" stroke-width="1" /><polyline points="4,24 4,6 36,6 36,24" fill="none" stroke="white" stroke-width="3" stroke-linecap="square" /></svg>`;
    } else if (type === 'mini_goal') {
        svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30" viewBox="0 0 40 30"><rect x="8" y="10" width="24" height="10" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="1.5" stroke-dasharray="2,2" /><polyline points="8,20 8,10 32,10 32,20" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="square" /></svg>`;
    } else if (type === 'ball') {
        svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><text x="12" y="18" font-size="16" text-anchor="middle">⚽</text></svg>`;
    } else if (type.startsWith('player')) {
        const skin = "#f5d0b5"; const shorts = "#0f172a"; const boots = "#111111";
        svg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="80" viewBox="0 0 60 80"><path d="M 23 52 L 20 68 L 26 70 L 28 50 Z" fill="${skin}" /><path d="M 37 52 L 40 68 L 34 70 L 32 50 Z" fill="${skin}" /><path d="M 20.5 63 L 20 68 L 26 70 L 25.5 64 Z" fill="#ffffff" /><path d="M 39.5 63 L 40 68 L 34 70 L 34.5 64 Z" fill="#ffffff" /><ellipse cx="23" cy="71" rx="5" ry="2.5" fill="${boots}" /><ellipse cx="37" cy="71" rx="5" ry="2.5" fill="${boots}" /><path d="M 17 28 L 12 42 L 16 44 L 21 32 Z" fill="${skin}" /><path d="M 43 28 L 48 42 L 44 44 L 39 32 Z" fill="${skin}" /><path d="M 23 44 L 37 44 L 39 54 L 31 52 L 30 48 L 29 52 L 21 54 Z" fill="${shorts}" /><path d="M 20 18 Q 30 14 40 18 L 45 24 L 41 30 L 37 26 L 36 44 L 24 44 L 23 26 L 19 30 L 15 24 Z" fill="${c}" /><path d="M 30 15 Q 35 15 40 18 L 45 24 L 41 30 L 37 26 L 36 44 L 30 44 Z" fill="rgba(0,0,0,0.15)" /><circle cx="30" cy="12" r="6" fill="${skin}" /></svg>`;
    } else if (type === 'text') {
        svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40"><text x="60" y="26" font-family="sans-serif" font-weight="900" font-size="20" fill="${c}" text-anchor="middle">${item.text || 'LABEL'}</text></svg>`;
    } else {
        svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><ellipse cx="12" cy="14" rx="11" ry="4.5" fill="${c}" /><path d="M 1 14 L 6 11 L 18 11 L 23 14 Z" fill="${c}" /><ellipse cx="12" cy="11" rx="6" ry="2.5" fill="${c}" /><ellipse cx="12" cy="11" rx="2" ry="0.8" fill="rgba(0,0,0,0.6)" /></svg>`;
    }
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

// ⚡ 2. THE CANVAS ITEM
const CanvasItem = ({ item, w, h, isSelected, onDragEnd, onSelect, isLocked }) => {
    const [imageObj, setImageObj] = useState(null);

    useEffect(() => {
        const img = new window.Image();
        img.src = generateSvgUri(item);
        img.onload = () => setImageObj(img);
    }, [item]);

    const pixelX = (item.x !== undefined ? item.x : 0.5) * w;
    const pixelY = (item.y !== undefined ? item.y : 0.5) * h;
    
    const isGoal = item.type === 'goal' || item.type === 'mini_goal';
    const isPlayer = item.type && item.type.startsWith('player');
    const isText = item.type === 'text';

    const baseSize = isGoal ? 60 : (isPlayer ? 45 : 30);
    const scale = item.scale || 1;
    const renderSize = baseSize * scale;

    let drawW = renderSize;
    let drawH = renderSize;

    if (isGoal) { drawW = renderSize; drawH = renderSize * 0.75; } 
    else if (isPlayer) { drawW = renderSize * 0.75; drawH = renderSize; } 
    else if (isText) { drawW = renderSize * 4; drawH = renderSize * 1.33; }

    return (
        <Group
            x={pixelX}
            y={pixelY}
            rotation={item.rotation || 0}
            draggable={!isLocked}
            onClick={(e) => { e.cancelBubble = true; if(onSelect) onSelect(item.id); }}
            onTap={(e) => { e.cancelBubble = true; if(onSelect) onSelect(item.id); }}
            onDragEnd={(e) => {
                if (isLocked) return;
                const newX = e.target.x() / w;
                const newY = e.target.y() / h;
                if(onDragEnd) onDragEnd({ ...item, x: newX, y: newY });
            }}
        >
            <Rect x={-drawW / 2} y={-drawH / 2} width={drawW} height={drawH} fill="transparent" />

            {isSelected && (
                <Rect x={-drawW / 2 - 5} y={-drawH / 2 - 5} width={drawW + 10} height={drawH + 10} stroke="#facc15" strokeWidth={2} dash={[5, 5]} />
            )}
            
            {imageObj && (
                <KonvaImage image={imageObj} width={drawW} height={drawH} offsetX={drawW / 2} offsetY={drawH / 2} scaleX={item.isFlipped ? -1 : 1} />
            )}
        </Group>
    );
};

// ⚡ 3. THE MAIN PITCH STAGE
const PitchCanvas = forwardRef(({ paths = [], items = [], pitchDims, selectedItemIds = [], onItemSelected, onItemDragEnd, isLocked }, ref) => {
    const containerRef = useRef(null);
    const [size, setSize] = useState({ width: 1000, height: 666 });

    // Auto-Scaler perfectly tracks the container width/height
    useEffect(() => {
        const updateSize = () => {
            if (containerRef.current) {
                const newW = containerRef.current.offsetWidth || 1000;
                const newH = containerRef.current.offsetHeight || 666;
                if (newW > 0 && newH > 0) setSize({ width: newW, height: newH });
            }
        };
        updateSize();
        setTimeout(updateSize, 100); 
        window.addEventListener('resize', updateSize);
        return () => window.removeEventListener('resize', updateSize);
    }, [pitchDims]);

    // ⚡ EXACT MATHEMATICAL SCALING
    // Calculates a uniform scale to guarantee perfect 45-degree angles (no squishing)
    const scale = Math.min(size.width / 1000, size.height / 666);
    
    // Centers the pitch vertically/horizontally to prevent cutoff
    const offsetX = (size.width - (1000 * scale)) / 2;
    const offsetY = (size.height - (666 * scale)) / 2;

    return (
        // ⚡ CRITICAL FIX: `pointerEvents: isLocked ? 'none' : 'auto'` stops this div from stealing your Live Pitch clicks!
        <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 5, overflow: 'hidden', pointerEvents: isLocked ? 'none' : 'auto' }}>
            <Stage width={size.width} height={size.height} ref={ref}>
                <Layer x={offsetX} y={offsetY} scaleX={scale} scaleY={scale}>
                    {paths.map(path => {
                        if (!path.points || path.points.length < 2) return null;
                        const flatPoints = path.points.reduce((acc, p) => { acc.push(p.x * 1000, p.y * 666); return acc; }, []);
                        return (
                            <KonvaLine key={path.id} points={flatPoints} stroke={path.color || '#ffffff'} strokeWidth={path.thickness || 3} dash={path.type === 'draw_dotted' ? [10, 10] : []} lineCap="round" lineJoin="round" />
                        );
                    })}

                    {items.map(item => (
                        <CanvasItem key={item.id} item={item} w={1000} h={666} isSelected={selectedItemIds.includes(item.id)} onSelect={onItemSelected} onDragEnd={onItemDragEnd} isLocked={isLocked} />
                    ))}
                </Layer>
            </Stage>
        </div>
    );
});

export default PitchCanvas;