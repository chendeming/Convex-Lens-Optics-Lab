import React, { useRef, useState, useEffect } from 'react';

interface OpticsCanvasProps {
  focalLength: number;
  objectDistance: number;
  objectHeight: number;
  setObjectDistance: (d: number) => void;
  setObjectHeight: (h: number) => void;
}

const OpticsCanvas: React.FC<OpticsCanvasProps> = ({
  focalLength,
  objectDistance,
  objectHeight,
  setObjectDistance,
  setObjectHeight,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  
  // Interaction Modes: 'position' (horizontal move) or 'height' (vertical resize)
  const [dragMode, setDragMode] = useState<'none' | 'position' | 'height'>('none');
  const [hoverMode, setHoverMode] = useState<'none' | 'position' | 'height'>('none');

  // SVG Coordinate System:
  // Center (0,0) is the optical center of the lens.
  // ViewBox: -450 -250 900 500
  // Y is DOWN positive in SVG standard.
  
  const axisY = 0;
  
  // Object Coordinates
  // Object is to the left (-x)
  const objX = -objectDistance; 
  // Object stands "up", so in SVG Y, the tip is at -height
  const objTipY = -objectHeight;
  const objBaseY = axisY;

  // Image Calculations
  // 1/f = 1/v - 1/u (u is negative)
  const u_calc = -objectDistance;
  const f_calc = focalLength;
  
  let v_calc = 0;
  let isInfinity = false;

  if (Math.abs(u_calc + f_calc) < 0.1) {
      isInfinity = true;
      v_calc = 10000; 
  } else {
      v_calc = (f_calc * u_calc) / (u_calc + f_calc);
  }

  const m = isInfinity ? 0 : v_calc / u_calc;
  
  // Image Tip Y
  const imgTipY = -(m * objectHeight);
  const imgBaseY = axisY;

  // Lens Shape (Biconvex)
  const lensHeight = 250;
  const lensWidth = 30;

  // Interaction Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!svgRef.current) return;
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svgRef.current.getScreenCTM()?.inverse());
    
    // Hit Testing
    // 1. Check Tip (Height Control)
    const distToTip = Math.sqrt(Math.pow(svgP.x - objX, 2) + Math.pow(svgP.y - objTipY, 2));
    if (distToTip < 20) { // Radius for tip
        setDragMode('height');
        return;
    }

    // 2. Check Stem (Position Control)
    // Stem is a line from (objX, 0) to (objX, objTipY)
    const distX = Math.abs(svgP.x - objX);
    // Add buffer to Y range
    const minY = Math.min(0, objTipY) - 10;
    const maxY = Math.max(0, objTipY) + 10;
    
    if (distX < 25 && svgP.y >= minY && svgP.y <= maxY) {
        setDragMode('position');
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
      if (!svgRef.current) return;
      
      const pt = svgRef.current.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const svgP = pt.matrixTransform(svgRef.current.getScreenCTM()?.inverse());
      
      if (dragMode !== 'none') {
        // DRAGGING LOGIC
        if (dragMode === 'position') {
            // Only update Distance (X)
            let distVal = -svgP.x;

            // Snapping Logic (Only for position)
            const snapThreshold = 15; 
            if (Math.abs(distVal - focalLength) < snapThreshold) {
                distVal = focalLength;
            } else if (Math.abs(distVal - (2 * focalLength)) < snapThreshold) {
                distVal = 2 * focalLength;
            }

            const newDist = Math.max(10, Math.min(450, distVal));
            setObjectDistance(Math.round(newDist));
        } else if (dragMode === 'height') {
            // Only update Height (Y)
            const heightVal = -svgP.y;
            const newHeight = Math.max(20, Math.min(120, heightVal));
            setObjectHeight(Math.round(newHeight));
        }
      } else {
        // HOVER LOGIC (Update cursor and highlight)
        const distToTip = Math.sqrt(Math.pow(svgP.x - objX, 2) + Math.pow(svgP.y - objTipY, 2));
        if (distToTip < 20) {
            setHoverMode('height');
            return;
        }

        const distX = Math.abs(svgP.x - objX);
        const minY = Math.min(0, objTipY) - 10;
        const maxY = Math.max(0, objTipY) + 10;
        
        if (distX < 25 && svgP.y >= minY && svgP.y <= maxY) {
            setHoverMode('position');
        } else {
            setHoverMode('none');
        }
      }
  };

  const handleMouseUp = () => {
      setDragMode('none');
  };
  
  useEffect(() => {
      const handleGlobalMouseUp = () => setDragMode('none');
      window.addEventListener('mouseup', handleGlobalMouseUp);
      return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  // Determine Cursor Style
  const getCursorStyle = () => {
      if (dragMode === 'height' || (dragMode === 'none' && hoverMode === 'height')) return 'ns-resize'; // Up-Down
      if (dragMode === 'position' || (dragMode === 'none' && hoverMode === 'position')) return 'ew-resize'; // Left-Right
      return 'default';
  };

  return (
    <div className="w-full h-full bg-slate-900 rounded-xl overflow-hidden border border-slate-700 shadow-inner relative select-none">
      <svg
        ref={svgRef}
        viewBox="-450 -250 900 500"
        style={{ cursor: getCursorStyle() }}
        className="w-full h-full touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* Grid / Background elements */}
        <line x1="-450" y1="0" x2="450" y2="0" stroke="#334155" strokeWidth="2" />
        <line x1="0" y1="-250" x2="0" y2="250" stroke="#334155" strokeWidth="1" strokeDasharray="5,5" />
        
        {/* Focal Points */}
        <FocalPoint x={-focalLength} label="F" color="#f472b6" />
        <FocalPoint x={focalLength} label="F" color="#f472b6" />
        <FocalPoint x={-focalLength * 2} label="2F" color="#fb7185" />
        <FocalPoint x={focalLength * 2} label="2F" color="#fb7185" />

        {/* The Lens */}
        <path
          d={`M 0,${-lensHeight/2} Q ${lensWidth},0 0,${lensHeight/2} Q ${-lensWidth},0 0,${-lensHeight/2} Z`}
          fill="rgba(148, 163, 184, 0.1)"
          stroke="#94a3b8"
          strokeWidth="2"
        />

        {/* Object Arrow */}
        <Arrow 
            x={objX} 
            y={objTipY} 
            baseY={objBaseY} 
            color="#3b82f6" 
            label="物体" 
            isStemHovered={hoverMode === 'position' || dragMode === 'position'}
        />

        {/* Rays */}
        <g strokeWidth="2" fill="none" className="opacity-80 pointer-events-none">
            {/* Ray 1: Parallel Incident -> Through Focus */}
            {/* 1. Virtual Extension (Dashed) - Render behind */}
            {!isInfinity && v_calc < 0 && (
                <line 
                    x1={v_calc} 
                    y1={imgTipY} 
                    x2={0} 
                    y2={objTipY} 
                    stroke="#fcd34d" 
                    strokeDasharray="5,5" 
                    opacity="0.5" 
                />
            )}
            
            {/* 2. Incident (Solid) */}
            <line x1={objX} y1={objTipY} x2={0} y2={objTipY} stroke="#fcd34d" />
            
            {/* 3. Refracted (Solid) - Always passes through F (focalLength, 0) */}
            <line 
                x1={0} 
                y1={objTipY} 
                x2={450} 
                y2={objTipY - (objTipY * 450 / focalLength)} 
                stroke="#fcd34d" 
            />

            {/* Ray 2: Through Optical Center */}
            {/* 1. Virtual Extension (Dashed) - From Image to Object */}
            {!isInfinity && v_calc < 0 && (
                 <line 
                    x1={v_calc} 
                    y1={imgTipY} 
                    x2={objX} 
                    y2={objTipY} 
                    stroke="#34d399" 
                    strokeDasharray="5,5" 
                    opacity="0.5" 
                 />
            )}
            
            {/* 2. Physical Ray (Solid) - Object -> Lens Center -> Right */}
            {/* Correct calculation for positive x: y = (yObj/xObj) * x */}
            <line 
                x1={objX} 
                y1={objTipY} 
                x2={450} 
                y2={450 * (objTipY / objX)} 
                stroke="#34d399" 
            />
        </g>

        {/* Image Arrow */}
        {!isInfinity && (
            <Arrow 
                x={v_calc} 
                y={imgTipY} 
                baseY={imgBaseY} 
                color={v_calc < 0 ? "#f97316" : "#fbbf24"} // Orange for virtual, Amber for real
                label="像"
                dashed={v_calc < 0}
            />
        )}

        {/* Resize Handle (Tip) */}
        {/* Only visible/highlighted when hovering tip or dragging height */}
        <circle 
            cx={objX} 
            cy={objTipY} 
            r={8}
            fill={hoverMode === 'height' || dragMode === 'height' ? "white" : "transparent"}
            stroke={hoverMode === 'height' || dragMode === 'height' ? "#3b82f6" : "transparent"}
            strokeWidth="2"
            className="transition-colors duration-200"
        />

      </svg>
      
      {/* Overlay Instructions */}
      <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur px-3 py-1 rounded border border-slate-700 text-xs text-slate-400 pointer-events-none">
          拖动<strong>箭身</strong>移动位置，拖动<strong>箭头</strong>调整大小。
      </div>
    </div>
  );
};

// Sub-components

const FocalPoint = ({ x, label, color }: { x: number, label: string, color: string }) => (
    <g transform={`translate(${x}, 0)`}>
        <circle r="3" fill={color} />
        <text y="15" textAnchor="middle" fill={color} fontSize="12" fontWeight="bold">{label}</text>
        <line y1="-5" y2="5" stroke={color} strokeWidth="1" />
    </g>
);

const Arrow = ({ x, y, baseY, color, label, dashed, isStemHovered }: { 
    x: number, y: number, baseY: number, color: string, label?: string, dashed?: boolean, isStemHovered?: boolean
}) => {
    return (
        <g>
            {/* Highlight Glow for Stem */}
            <line 
                x1={x} y1={baseY} x2={x} y2={y} 
                stroke={color} 
                strokeWidth={isStemHovered ? "6" : "0"} 
                strokeOpacity="0.3"
                className="transition-all duration-200"
            />
            {/* Main Arrow Shaft */}
            <line x1={x} y1={baseY} x2={x} y2={y} stroke={color} strokeWidth="3" strokeDasharray={dashed ? "5,5" : ""} />
            {/* Arrow Head */}
            <path d={`M ${x-5},${y + (y < baseY ? 5 : -5)} L ${x},${y} L ${x+5},${y + (y < baseY ? 5 : -5)}`} stroke={color} strokeWidth="3" fill="none" />
            
            {label && (
                <text x={x} y={y < baseY ? y - 10 : y + 20} textAnchor="middle" fill={color} fontSize="14" fontWeight="bold">
                    {label}
                </text>
            )}
        </g>
    );
}

export default OpticsCanvas;