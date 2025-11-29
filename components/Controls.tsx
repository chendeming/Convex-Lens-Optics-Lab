import React from 'react';
import { Settings2, Info } from 'lucide-react';

interface ControlsProps {
  focalLength: number;
  objectDistance: number;
  objectHeight: number;
  setFocalLength: (val: number) => void;
  setObjectDistance: (val: number) => void;
  setObjectHeight: (val: number) => void;
}

const Controls: React.FC<ControlsProps> = ({
  focalLength,
  objectDistance,
  objectHeight,
  setFocalLength,
  setObjectDistance,
  setObjectHeight,
}) => {
  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl space-y-6">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-700 pb-2">
        <Settings2 className="w-5 h-5 text-sky-400" />
        <h2 className="text-lg font-semibold text-slate-100">参数设置</h2>
      </div>

      {/* Focal Length Slider */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <label className="text-slate-300">焦距 (f)</label>
          <span className="font-mono text-sky-400">{focalLength}</span>
        </div>
        <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 w-10 text-right">50</span>
            <input
              type="range"
              min="50"
              max="200"
              value={focalLength}
              onChange={(e) => setFocalLength(Number(e.target.value))}
              className="w-full appearance-none cursor-pointer text-sky-500 bg-transparent focus:outline-none"
            />
            <span className="text-xs text-slate-500 w-10">200</span>
        </div>
      </div>

      {/* Object Distance Slider */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <label className="text-slate-300">物距 (u)</label>
          <span className="font-mono text-blue-400">{objectDistance}</span>
        </div>
        <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 w-10 text-right">透镜</span>
            <input
              type="range"
              min="10"
              max="450"
              value={objectDistance}
              onChange={(e) => setObjectDistance(Number(e.target.value))}
              className="w-full appearance-none cursor-pointer text-blue-500 bg-transparent focus:outline-none"
            />
            <span className="text-xs text-slate-500 w-10">远</span>
        </div>
      </div>

      {/* Object Height Slider */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <label className="text-slate-300">物体高度 (h)</label>
          <span className="font-mono text-blue-400">{objectHeight}</span>
        </div>
        <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 w-10 text-right">20</span>
            <input
              type="range"
              min="20"
              max="120"
              value={objectHeight}
              onChange={(e) => setObjectHeight(Number(e.target.value))}
              className="w-full appearance-none cursor-pointer text-blue-500 bg-transparent focus:outline-none"
            />
            <span className="text-xs text-slate-500 w-10">120</span>
        </div>
      </div>

      <div className="pt-4 mt-4 border-t border-slate-700">
        <div className="flex gap-2 text-xs text-slate-400 bg-slate-900/50 p-3 rounded">
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p>
                直接拖动图中的<span className="text-blue-400 font-bold">蓝色箭头</span>或使用滑块进行调整。
            </p>
        </div>
      </div>
    </div>
  );
};

export default Controls;