import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import { Camera } from 'lucide-react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CampusCount AI | Capstone',
  description: 'Real-Time Student Attendance and Density Tracker',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${inter.className} min-h-screen text-slate-200 antialiased aesthetic-bg`}>
        
        {/* Subtle dot grid overlay */}
        <div className="fixed inset-0 z-[0] pointer-events-none bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:20px_20px] opacity-40"></div>
        
        {/* Deep Background 3D Structure */}
        <div className="fixed top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-[0] pointer-events-none opacity-40 floating-cube-system scale-75 md:scale-100">
          <div className="cube mx-auto">
            <div className="face front"></div>
            <div className="face back"></div>
            <div className="face right"></div>
            <div className="face left"></div>
            <div className="face top"></div>
            <div className="face bottom"></div>
          </div>
        </div>

        {/* Solid Top Header Bar to block scroll overlap */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-[#05050a]">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            
            {/* 3D Aesthetic Logo */}
            <Link href="/" className="flex items-center space-x-4 text-white font-black tracking-widest group preserve-3d">
              
              {/* 3D Glowing App Icon Box */}
              <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 via-indigo-500 to-fuchsia-600 p-[2px] shadow-[0_0_20px_rgba(6,182,212,0.4)] transform transition-all duration-500 ease-out group-hover:scale-110 group-hover:-translate-y-1 group-hover:rotate-6 group-hover:shadow-[0_10px_30px_rgba(217,70,239,0.5)]">
                <div className="w-full h-full bg-[#0a0a0f] rounded-[10px] flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/30 to-fuchsia-500/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-in-out" />
                  <Camera className="w-5 h-5 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] relative z-10 transition-transform duration-500 group-hover:scale-110" />
                </div>
              </div>
              
              {/* 3D Logo Typography */}
              <span className="text-2xl font-black uppercase tracking-widest text-white text-3d transition-all duration-500 group-hover:tracking-[0.15em]">
                CampusCount<span className="text-cyan-400 text-3d drop-shadow-[0_0_15px_rgba(34,211,238,0.8)]">.</span><span className="text-fuchsia-400">AI</span>
              </span>
              
            </Link>
            
            {/* Nav Links */}
            <nav className="hidden md:flex items-center space-x-8 text-sm font-bold tracking-widest uppercase">
              {['About', 'Tech', 'Reviews', 'Contact', 'Attendance'].map((item) => (
                <Link 
                  key={item} 
                  href={`/${item.toLowerCase()}`}
                  className="nav-link text-slate-400 hover:text-white transition-colors"
                >
                  {item}
                </Link>
              ))}
            </nav>

            {/* Launch App Button */}
            <div className="hidden md:block">
              <Link 
                href="/dashboard" 
                className="btn-magic text-sm font-bold tracking-widest uppercase text-white px-8 py-3 group block"
              >
                <span className="relative z-10 flex items-center space-x-2 text-cyan-300 group-hover:text-cyan-100 transition-colors">
                  <span>Launch App</span>
                </span>
              </Link>
            </div>

          </div>
        </header>

        {/* Global Content wrapper */}
        <main className="relative z-10 pt-40 pb-20 min-h-screen flex flex-col w-full max-w-7xl mx-auto items-center perspective-1000">
          {children}
        </main>
        
      </body>
    </html>
  );
}
