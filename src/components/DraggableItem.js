import React, { useRef, useState, useMemo } from 'react';
import { Animated, PanResponder, View, Platform } from 'react-native';

export default function DraggableItem({ item, isLocked, isEraser, pitchDims, onDragEnd, onDelete, children }) {
  const pan = useRef(new Animated.ValueXY()).current;
  const [isDragging, setIsDragging] = useState(false);

  const panResponder = useMemo(() => 
    PanResponder.create({
      onStartShouldSetPanResponder: (e) => {
          if (isEraser) return true; 
          if (isLocked) return false; // NOTE: SessionPlanner now catches "Rotate" tool clicks
          if (Platform.OS === 'web' && e.nativeEvent?.target?.tagName === 'TEXTAREA') return false;
          return true;
      },
      onStartShouldSetPanResponderCapture: (e) => {
          if (isEraser) return true;
          if (isLocked) return false;
          if (Platform.OS === 'web' && e.nativeEvent?.target?.tagName === 'TEXTAREA') return false;
          return true;
      },
      onMoveShouldSetPanResponder: () => !isLocked && !isEraser,
      onMoveShouldSetPanResponderCapture: () => !isLocked && !isEraser,
      
      onPanResponderGrant: () => {
        if (isEraser) return; 
        setIsDragging(true);
        pan.setOffset({ x: pan.x._value, y: pan.y._value });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (e, gesture) => {
        if (isEraser) {
            if (Math.abs(gesture.dx) < 5 && Math.abs(gesture.dy) < 5) {
                if (onDelete) onDelete(item.id);
            }
            return;
        }

        setIsDragging(false);
        pan.flattenOffset();
        
        if (Math.abs(gesture.dx) > 2 || Math.abs(gesture.dy) > 2) {
            const movedPctX = gesture.dx / pitchDims.width;
            const movedPctY = gesture.dy / pitchDims.height;
            
            onDragEnd({
              ...item,
              x: item.x + movedPctX,
              y: item.y + movedPctY
            });
        }
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderTerminate: () => {
        setIsDragging(false);
        pan.setValue({ x: 0, y: 0 });
      }
    }), 
    [isLocked, isEraser, item, pitchDims, onDelete, onDragEnd] 
  );

  const left = (item.x * pitchDims.width) - 15;
  const top = (item.y * pitchDims.height) - 15;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={{
        position: 'absolute',
        left: left,
        top: top,
        // THE FIX: Added Rotation directly into the transform!
        transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate: `${item.rotation || 0}deg` }],
        zIndex: isDragging ? 999 : 10,
        pointerEvents: (isLocked && !isEraser) ? 'none' : 'auto',
        ...(Platform.OS === 'web' && {
          userSelect: 'none',
          WebkitUserSelect: 'none',
          WebkitUserDrag: 'none',
          touchAction: 'none',
          cursor: isEraser ? 'crosshair' : (isLocked ? 'default' : (isDragging ? 'grabbing' : 'grab'))
        })
      }}
    >
      <View style={{ pointerEvents: (item.type === 'sticky' && !isEraser) ? 'auto' : 'none', opacity: isEraser ? 0.6 : 1 }}>
          {children}
      </View>
    </Animated.View>
  );
}