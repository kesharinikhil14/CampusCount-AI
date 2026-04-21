import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="w-full flex-1 flex flex-col items-center justify-start text-center px-6 mt-24">
      
      <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6 mt-8 text-3d animate-pulse">
        Real-time <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-400">Student Counting</span>.
      </h1>

      <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
        Seamlessly track classroom density and automate headcounts directly from any device using in-browser Machine Learning. Built for efficient, privacy-first academic use.
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 w-full px-6 preserve-3d box-float">
        <Link 
          href="/dashboard" 
          className="w-full sm:w-auto flex justify-center items-center space-x-2 bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-indigo-500 btn-gradient-sweep text-white px-8 py-4 rounded-xl font-bold tracking-widest uppercase transition-all hover:scale-105 shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(217,70,239,0.5)] group"
        >
          <span>Get Started</span>
          <ArrowRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
        </Link>
        
        <Link 
          href="/about" 
          className="btn-magic w-full sm:w-auto flex justify-center items-center space-x-2 px-8 py-4 text-white font-bold tracking-widest uppercase group transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(167,139,250,0.5)] block"
        >
          <span className="relative z-10">Read Docs</span>
        </Link>
      </div>

    </div>
  );
}
