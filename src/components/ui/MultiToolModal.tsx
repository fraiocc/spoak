"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuickAccessContext } from "../providers/QuickAccessProvider";

interface ToolWindowProps {
  tool: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
  onClose: () => void;
  onUpdate: (updates: { position?: { x: number; y: number }; size?: { width: number; height: number } }) => void;
  onFocus: () => void;
  isActive: boolean;
}

function ToolWindow({ tool, position, size, zIndex, onClose, onUpdate, onFocus, isActive }: ToolWindowProps) {
  const [ToolComponent, setToolComponent] = useState<React.ComponentType | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [snapZone, setSnapZone] = useState<string | null>(null);
  const [savedPosition, setSavedPosition] = useState<{ position: { x: number; y: number }; size: { width: number; height: number } } | null>(null);
  
  const [localPos, setLocalPos] = useState(position);
  const [localSize, setLocalSize] = useState(size);
  const windowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    import(`@/app/tools/${tool}/page`)
      .then((mod) => setToolComponent(() => mod.default))
      .catch(() => setToolComponent(null));
  }, [tool]);

  useEffect(() => {
    if (!isDragging && !isMaximized) setLocalPos(position);
  }, [position, isDragging, isMaximized]);

  useEffect(() => {
    if (!isResizing && !isMaximized) setLocalSize(size);
  }, [size, isResizing, isMaximized]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.window-content, .window-resize, .window-controls')) return;
    setIsDragging(true);
    
    if (isMaximized && savedPosition) {
      setIsMaximized(false);
      setLocalSize(savedPosition.size);
      const newX = e.clientX - (savedPosition.size.width / 2);
      setLocalPos({ x: newX, y: 0 });
      setDragStart({ x: savedPosition.size.width / 2, y: e.clientY });
    } else {
      setDragStart({ x: e.clientX - localPos.x, y: e.clientY - localPos.y });
    }
    onFocus();
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    setResizeStart({ x: e.clientX, y: e.clientY, width: localSize.width, height: localSize.height });
    onFocus();
  };

  const getSnapZone = (x: number, y: number): string | null => {
    const threshold = 15;
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (x <= threshold && y <= threshold) return 'top-left';
    if (x >= w - threshold && y <= threshold) return 'top-right';
    if (x <= threshold && y >= h - threshold) return 'bottom-left';
    if (x >= w - threshold && y >= h - threshold) return 'bottom-right';
    if (x <= threshold) return 'left';
    if (x >= w - threshold) return 'right';
    if (y <= threshold) return 'top';
    return null;
  };

  const applySnapZone = useCallback((zone: string) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    let newPos = { ...localPos };
    let newSize = { ...localSize };

    switch (zone) {
      case 'left':
        newPos = { x: 0, y: 0 }; newSize = { width: w / 2, height: h }; break;
      case 'right':
        newPos = { x: w / 2, y: 0 }; newSize = { width: w / 2, height: h }; break;
      case 'top':
        setIsMaximized(true);
        setSavedPosition({ position: localPos, size: localSize });
        newPos = { x: 0, y: 0 }; newSize = { width: w, height: h }; break;
      case 'top-left':
        newPos = { x: 0, y: 0 }; newSize = { width: w / 2, height: h / 2 }; break;
      case 'top-right':
        newPos = { x: w / 2, y: 0 }; newSize = { width: w / 2, height: h / 2 }; break;
      case 'bottom-left':
        newPos = { x: 0, y: h / 2 }; newSize = { width: w / 2, height: h / 2 }; break;
      case 'bottom-right':
        newPos = { x: w / 2, y: h / 2 }; newSize = { width: w / 2, height: h / 2 }; break;
    }
    
    setLocalPos(newPos);
    setLocalSize(newSize);
    onUpdate({ position: newPos, size: newSize });
  }, [localPos, localSize, onUpdate]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const newX = e.clientX - dragStart.x;
        const newY = e.clientY - dragStart.y;
        const zone = getSnapZone(e.clientX, e.clientY);
        setSnapZone(zone);
        setLocalPos({
          x: Math.max(-localSize.width / 2, Math.min(window.innerWidth - localSize.width / 2, newX)),
          y: Math.max(0, Math.min(window.innerHeight - 50, newY)),
        });
      }
      if (isResizing) {
        const newWidth = Math.max(350, resizeStart.width + (e.clientX - resizeStart.x));
        const newHeight = Math.max(250, resizeStart.height + (e.clientY - resizeStart.y));
        setLocalSize({ width: newWidth, height: newHeight });
      }
    };

    const handleMouseUp = () => {
      if (isDragging) {
        if (snapZone) {
          applySnapZone(snapZone);
        } else {
          onUpdate({ position: localPos, size: localSize });
        }
      } else if (isResizing) {
        onUpdate({ position: localPos, size: localSize });
      }
      setIsDragging(false);
      setIsResizing(false);
      setSnapZone(null);
    };

    if (isDragging || isResizing) {
      document.body.style.userSelect = "none";
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.body.style.userSelect = "";
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, dragStart, resizeStart, localSize, snapZone, localPos, applySnapZone, onUpdate]);

  const toggleMaximize = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (isMaximized) {
      if (savedPosition) {
        setLocalPos(savedPosition.position);
        setLocalSize(savedPosition.size);
        onUpdate(savedPosition);
      }
      setIsMaximized(false);
    } else {
      setSavedPosition({ position: localPos, size: localSize });
      setIsMaximized(true);
      const newPos = { x: 0, y: 0 };
      const newSize = { width: window.innerWidth, height: window.innerHeight };
      setLocalPos(newPos);
      setLocalSize(newSize);
      onUpdate({ position: newPos, size: newSize });
    }
  };

  return (
    <>
      <AnimatePresence>
        {snapZone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2, type: "spring", damping: 25, stiffness: 400 }}
            className="fixed pointer-events-none z-[9998] border border-indigo-500/40 bg-indigo-500/10 rounded-[2.5rem] backdrop-blur-xl shadow-[0_0_50px_rgba(99,102,241,0.2)]"
            style={{
              left: snapZone.includes('right') ? `${window.innerWidth / 2}px` : '0px',
              top: snapZone.includes('bottom') ? `${window.innerHeight / 2}px` : '0px',
              width: snapZone === 'top' 
                ? `${window.innerWidth}px` 
                : snapZone.includes('left') || snapZone.includes('right')
                ? `${window.innerWidth / 2}px` 
                : `${window.innerWidth}px`,
              height: snapZone === 'top' 
                ? `${window.innerHeight}px`
                : snapZone.includes('top-') || snapZone.includes('bottom-')
                ? `${window.innerHeight / 2}px`
                : `${window.innerHeight}px`,
            }}
          />
        )}
      </AnimatePresence>
      
      <motion.div
        ref={windowRef}
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ 
          opacity: 1, 
          scale: 1,
          y: 0 
        }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className={`fixed flex flex-col overflow-hidden transition-all duration-300 ${
          isMaximized ? 'rounded-none border-none' : 'rounded-[2.5rem]'
        } ${
          isActive 
            ? 'bg-[#111115] border border-white/[0.08] shadow-[0_25px_70px_rgba(0,0,0,0.85)] z-[999]' 
            : 'bg-[#0f0f13]/90 border border-white/[0.04] shadow-[0_15px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl opacity-90'
        }`}
        style={{
          left: `${localPos.x}px`,
          top: `${localPos.y}px`,
          width: `${localSize.width}px`,
          height: `${localSize.height}px`,
          zIndex,
        }}
        onMouseDown={onFocus}
      >
        <div
          className="flex items-center justify-between px-6 py-4 bg-[#141418] border-b border-white/[0.04] cursor-move select-none"
          onMouseDown={handleMouseDown}
          onDoubleClick={toggleMaximize}
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 window-controls" onMouseDown={e => e.stopPropagation()}>
              <button
                onClick={onClose}
                aria-label="Close window"
                className="h-3.5 w-3.5 rounded-full bg-rose-500/80 hover:bg-rose-500 transition-colors"
                title="Kapat"
              />
              <button
                onClick={toggleMaximize}
                aria-label="Maximize window"
                className="h-3.5 w-3.5 rounded-full bg-amber-500/80 hover:bg-amber-500 transition-colors"
                title="Büyüt / Küçült"
              />
              <button
                onClick={() => applySnapZone('left')}
                aria-label="Snap window"
                className="h-3.5 w-3.5 rounded-full bg-emerald-500/80 hover:bg-emerald-500 transition-colors"
                title="Sol yana yasla"
              />
            </div>
            <span className="text-xs font-semibold text-zinc-200 capitalize tracking-wide ml-1">
              {tool.replace(/-/g, ' ')}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-[#09090c]/80 window-content">
          {ToolComponent ? (
            <div className="min-h-full">
              <ToolComponent />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full min-h-[300px]">
              <div className="text-xs text-zinc-400 font-medium">Yükleniyor...</div>
            </div>
          )}
        </div>

        {!isMaximized && (
          <div
            className="absolute bottom-0 right-0 w-7 h-7 cursor-se-resize window-resize flex items-end justify-end p-2.5 opacity-40 hover:opacity-100 transition-opacity"
            onMouseDown={handleResizeMouseDown}
          >
            <div className="w-2.5 h-2.5 border-r-2 border-b-2 border-zinc-400 rounded-br-sm" />
          </div>
        )}
      </motion.div>
    </>
  );
}

export function MultiToolModal() {
  const { toolWindows, removeToolWindow, updateToolWindow, bringToFront } = useQuickAccessContext();

  const activeZIndex = Math.max(...toolWindows.map(w => w.zIndex), 0);

  return (
    <AnimatePresence>
      {toolWindows.map((window) => (
        <ToolWindow
          key={window.id}
          tool={window.tool}
          position={window.position}
          size={window.size}
          zIndex={window.zIndex}
          isActive={window.zIndex === activeZIndex}
          onClose={() => removeToolWindow(window.id)}
          onUpdate={(updates) => updateToolWindow(window.id, updates)}
          onFocus={() => bringToFront(window.id)}
        />
      ))}
    </AnimatePresence>
  );
}
