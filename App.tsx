import React, { useState } from 'react';
import OpticsCanvas from './components/OpticsCanvas';
import Controls from './components/Controls';
import ResultsPanel from './components/ResultsPanel';
import { Microscope } from 'lucide-react';

export default function App() {
  // State
  // Initial values: f=100, Object at 200 (2F), Height 60
  const [focalLength, setFocalLength] = useState<number>(100);
  const [objectDistance, setObjectDistance] = useState<number>(200);
  const [objectHeight, setObjectHeight] = useState<number>(60);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg shadow-blue-900/20 shadow-lg">
                <Microscope className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                凸透镜成像实验
              </h1>
              <p className="text-xs text-slate-500">交互式光学仿真</p>
            </div>
          </div>
          <a 
            href="https://github.com" 
            target="_blank" 
            rel="noreferrer" 
            className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            v1.0.0
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Canvas (Interactive) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="aspect-[16/10] w-full">
            <OpticsCanvas 
              focalLength={focalLength}
              objectDistance={objectDistance}
              objectHeight={objectHeight}
              setObjectDistance={setObjectDistance}
              setObjectHeight={setObjectHeight}
            />
          </div>
          
          {/* Quick Stats Bar for Mobile/Tablet convenience */}
          <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-800 text-sm text-slate-400 hidden lg:block">
            <p>
              <strong className="text-slate-300">物理原理：</strong> 平行于主光轴的光线经过凸透镜折射后通过焦点；通过光心的光线传播方向不变。这两条光线的交点即为像的位置。
            </p>
          </div>
        </div>

        {/* Right Column: Controls & Data */}
        <div className="lg:col-span-4 space-y-6">
          <Controls 
             focalLength={focalLength}
             objectDistance={objectDistance}
             objectHeight={objectHeight}
             setFocalLength={setFocalLength}
             setObjectDistance={setObjectDistance}
             setObjectHeight={setObjectHeight}
          />
          
          <ResultsPanel 
            focalLength={focalLength}
            objectDistance={objectDistance}
            objectHeight={objectHeight}
          />
        </div>

      </main>
    </div>
  );
}