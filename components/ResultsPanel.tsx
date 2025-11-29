import React from 'react';
import { Calculator } from 'lucide-react';
import { ImageType, ImageOrientation, ImageSize } from '../types';

interface ResultsPanelProps {
  focalLength: number;
  objectDistance: number;
  objectHeight: number;
}

const ResultsPanel: React.FC<ResultsPanelProps> = ({ focalLength, objectDistance, objectHeight }) => {
  // Calculations
  // Lens equation: 1/f = 1/v - 1/u (Cartesian convention: light travels left->right)
  // u is negative (left of lens), f is positive (convex).
  // v = (f * u) / (u + f)
  // However, our input objectDistance is positive scalar. So u_coord = -objectDistance.
  
  const u = -objectDistance;
  const f = focalLength;
  
  // v = (f * u) / (u + f)
  // Avoid division by zero if u == -f
  let v = 0;
  if (u + f === 0) {
      v = Infinity;
  } else {
      v = (f * u) / (u + f);
  }

  const m = v === Infinity ? Infinity : v / u;
  const imageHeight = Math.abs(m * objectHeight);
  
  // Determine Properties
  let type = ImageType.REAL;
  let orientation = ImageOrientation.INVERTED;
  
  if (v < 0) {
      type = ImageType.VIRTUAL;
      orientation = ImageOrientation.UPRIGHT;
  } else if (v === Infinity) {
      type = ImageType.REAL; // Technically at infinity
  }

  // Magnification
  const magAbs = Math.abs(m);
  let size = ImageSize.SAME;
  if (magAbs > 1.01) size = ImageSize.MAGNIFIED;
  else if (magAbs < 0.99) size = ImageSize.DIMINISHED;

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl">
       <div className="flex items-center gap-2 mb-4 border-b border-slate-700 pb-2">
        <Calculator className="w-5 h-5 text-emerald-400" />
        <h2 className="text-lg font-semibold text-slate-100">计算结果</h2>
      </div>

      <div className="grid grid-cols-2 gap-4">
          <ResultCard label="像距 (v)" value={v === Infinity ? "∞" : v.toFixed(1)} color="text-amber-400" />
          <ResultCard label="放大倍率 (m)" value={m === Infinity ? "∞" : m.toFixed(2) + "x"} color="text-purple-400" />
          <ResultCard label="像高 (h')" value={v === Infinity ? "∞" : imageHeight.toFixed(1)} color="text-amber-400" />
          <ResultCard label="光焦度 (P)" value={((100/f)).toFixed(2) + " D"} sub="(100/f)" color="text-slate-400" />
      </div>

      <div className="mt-6 space-y-2 bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">成像性质</h3>
        <div className="flex flex-wrap gap-2">
            <Badge text={type} type="type" value={type} />
            <Badge text={orientation} type="orientation" value={orientation} />
            <Badge text={size} type="size" value={size} />
        </div>
      </div>
    </div>
  );
};

const ResultCard = ({ label, value, color, sub }: { label: string, value: string, color: string, sub?: string }) => (
    <div className="bg-slate-700/30 p-3 rounded-lg">
        <div className="text-xs text-slate-400 mb-1">{label}</div>
        <div className={`text-xl font-mono font-bold ${color}`}>
            {value} <span className="text-xs text-slate-500 font-normal">{sub}</span>
        </div>
    </div>
);

const Badge = ({ text, type, value }: { text: string, type: string, value: string }) => {
    let colorClass = "bg-slate-700 text-slate-300";
    
    // Logic uses the translated Enum values now
    if (type === 'type') {
        colorClass = value === ImageType.REAL ? "bg-emerald-900/60 text-emerald-300 border-emerald-700" : "bg-indigo-900/60 text-indigo-300 border-indigo-700";
    }
    if (type === 'orientation') {
         colorClass = value === ImageOrientation.INVERTED ? "bg-orange-900/60 text-orange-300 border-orange-700" : "bg-teal-900/60 text-teal-300 border-teal-700";
    }

    return (
        <span className={`px-2 py-1 rounded text-xs font-semibold border ${colorClass}`}>
            {text}
        </span>
    );
};

export default ResultsPanel;