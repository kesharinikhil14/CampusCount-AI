import React from 'react';

export default function AboutPage() {
  return (
    <div className="w-full max-w-5xl px-6 mx-auto mt-24">
      <div className="mb-12 text-center md:text-left box-float">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4 text-3d">
          Project Overview
        </h1>
        <p className="text-lg text-slate-300 font-bold tracking-widest uppercase">Understanding the core edge-tracking principles of this capstone system.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 box-float">
        <div className="glass-card p-8 md:p-10 card-3d-hover animate-waterfall relative overflow-hidden group" style={{ animationDelay: '100ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <h2 className="text-2xl font-bold text-white mb-4 tracking-tight uppercase border-b border-cyan-500/30 pb-3 drop-shadow-md">The Objective</h2>
          <p className="text-slate-300 leading-relaxed font-medium mb-4 relative z-10">
            Traditional classroom attendance is brutally slow, draining highly valuable teaching time while being heavily prone to human error and proxy attendance. This architecture computes classroom density and verifies exact numeric counts instantaneously.
          </p>
          <p className="text-slate-300 leading-relaxed font-medium relative z-10">
            CampusCount AI isolates the environment through an autonomous optical sentry. It enables professors to secure headcounts with pure mathematical precision at the click of a single button, entirely negating the need for expensive biometric hardware.
          </p>
        </div>

        <div className="glass-card p-8 md:p-10 card-3d-hover animate-waterfall relative overflow-hidden group" style={{ animationDelay: '300ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <h2 className="text-2xl font-bold text-white mb-4 tracking-tight uppercase border-b border-purple-500/30 pb-3 drop-shadow-md">The Architecture</h2>
          <p className="text-slate-300 leading-relaxed font-medium mb-4 relative z-10">
            A radical innovation of this Capstone project is its pure Edge-Client Processing model. By pulling the deep-learning neural matrix into TensorFlow and executing it natively inside your Web Browser, sensitive HD video strictly never leaves the local device.
          </p>
          <p className="text-slate-300 leading-relaxed font-medium relative z-10">
            This revolutionary design guarantees 100% student privacy, legally complying with surveillance laws. It completely eradicates backend GPU cloud costs, ensuring absolute zero-latency inference even on basic faculty hardware.
          </p>
        </div>
        
        <div className="md:col-span-2 glass-card p-8 md:p-10 card-3d-hover bg-gradient-to-br from-indigo-900/40 via-purple-900/10 to-fuchsia-900/40 animate-waterfall relative overflow-hidden group" style={{ animationDelay: '500ms' }}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(217,70,239,0.15)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-[1500ms] pointer-events-none" />
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 mb-8 tracking-tight uppercase border-b border-white/10 pb-4 relative z-10">Impact & Implementation Scope</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            <div className="space-y-3 bg-black/20 p-6 rounded-2xl border border-cyan-500/20 backdrop-blur-sm hover:border-cyan-400/50 transition-colors">
              <h3 className="text-cyan-400 font-black uppercase tracking-widest text-sm drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">Deployment Ready</h3>
              <p className="text-slate-300 text-sm leading-relaxed font-medium">Runs entirely decoupled from proprietary servers. Faculty can deploy instantly just by opening the web link without needing IT department installation or database bridges.</p>
            </div>
            <div className="space-y-3 bg-black/20 p-6 rounded-2xl border border-fuchsia-500/20 backdrop-blur-sm hover:border-fuchsia-400/50 transition-colors">
              <h3 className="text-fuchsia-400 font-black uppercase tracking-widest text-sm drop-shadow-[0_0_8px_rgba(217,70,239,0.5)]">Native Interfacing</h3>
              <p className="text-slate-300 text-sm leading-relaxed font-medium">Systematically bridges web boundaries via navigator protocols to securely inject numeric inferences directly into native WhatsApp clients and system Mail handlers.</p>
            </div>
            <div className="space-y-3 bg-black/20 p-6 rounded-2xl border border-emerald-500/20 backdrop-blur-sm hover:border-emerald-400/50 transition-colors">
              <h3 className="text-emerald-400 font-black uppercase tracking-widest text-sm drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]">GPU Framerate Lock</h3>
              <p className="text-slate-300 text-sm leading-relaxed font-medium">Injects 3D hardware-accelerated CSS layers to explicitly allow heavy aesthetic DOM overlays parallel to Machine Learning inference without dropping UI visual frames.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
