import React from 'react';
import { Layers, BrainCircuit, PaintBucket, Share2 } from 'lucide-react';

export default function TechPage() {
  const techs = [
    { icon: Layers, title: "Next.js 14", desc: "React foundational framework. Utilizes server-side routing and edge-rendered interfaces to serve the dashboard instantly while allowing isolated client-side machine learning state components.", color: "border-slate-500/30 shadow-[0_0_20px_rgba(100,116,139,0.2)]", iconColor: "text-slate-400" },
    { icon: BrainCircuit, title: "TensorFlow.js (WebGL)", desc: "Executing rigorous Machine Learning bounding-box inferences natively inside the browser. It hooks directly into the local GPU via WebGL bindings to achieve 60FPS tracking.", color: "border-orange-500/30 shadow-[0_0_20px_rgba(249,115,22,0.2)]", iconColor: "text-orange-400" },
    { icon: PaintBucket, title: "Tailwind CSS v4", desc: "Utility-first layout engine driving the UI. Optimized specifically to run heavy 3D matrix math, frosted glass, and hardware-accelerated animations completely without causing thread lag.", color: "border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.2)]", iconColor: "text-cyan-400" },
    { icon: Share2, title: "Web API Protocols", desc: "Leverages `navigator.mediaDevices` for raw HD camera streams and custom Mailto/Clipboard APIs to programmatically route data payloads specifically to WhatsApp and Gmail natively.", color: "border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)]", iconColor: "text-emerald-400" }
  ];

  return (
    <div className="w-full max-w-5xl px-6 mx-auto mt-24">
      <div className="mb-12 text-center md:text-left box-float">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4 text-3d">
          Core Technologies
        </h1>
        <p className="text-lg text-slate-300 font-bold tracking-widest uppercase">The software foundation powering the optical system.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 box-float">
        {techs.map((tech, i) => (
          <div 
            key={i} 
            className={`glass-card p-8 md:p-10 ${tech.color} card-3d-hover group animate-waterfall relative overflow-hidden`}
            style={{ animationDelay: `${i * 150}ms` }}
          >
            <div className={`absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none`} />
            <tech.icon className={`w-12 h-12 mb-6 ${tech.iconColor} transform group-hover:scale-110 transition-transform duration-500 drop-shadow-lg relative z-10`} />
            <h3 className="text-2xl font-bold text-white mb-3 tracking-wide drop-shadow-md relative z-10">{tech.title}</h3>
            <p className="text-slate-300 text-sm leading-relaxed font-medium relative z-10">{tech.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
