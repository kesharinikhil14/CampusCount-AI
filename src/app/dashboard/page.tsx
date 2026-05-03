'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';
import * as tf from '@tensorflow/tfjs';
import { Camera, Users, Cpu, ShieldAlert, Send, Mail } from 'lucide-react';

export default function DashboardPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [peopleCount, setPeopleCount] = useState(0);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [lastMessageSent, setLastMessageSent] = useState<Date | null>(null);
  const [generatingReportType, setGeneratingReportType] = useState<'whatsapp' | 'email' | null>(null);

  // Initialize TFJS Model
  useEffect(() => {
    const loadModel = async () => {
      try {
        await tf.ready();
        const loadedModel = await cocoSsd.load();
        setModel(loadedModel);
        setIsModelLoading(false);
      } catch (err) {
        console.error("Failed to load generic TensorFlow model:", err);
      }
    };
    loadModel();
  }, []);

  // Camera Control Functions
  const startCamera = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCameraActive(true);
      } catch (err) {
        console.error("Camera access denied:", err);
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setIsCameraActive(false);
    setPeopleCount(0); // Reset count when off
  };

  // Auto-Start on Mount
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  // Detection Loop
  const detectFrame = useCallback(async () => {
    if (
      isCameraActive &&
      videoRef.current &&
      videoRef.current.readyState === 4 &&
      canvasRef.current &&
      model
    ) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const predictions = await model.detect(video);
      const persons = predictions.filter(p => p.class === 'person');

      setPeopleCount(persons.length);

      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        persons.forEach(prediction => {
          const [x, y, width, height] = prediction.bbox;
          
          ctx.strokeStyle = '#6366f1';
          ctx.lineWidth = 4;
          ctx.strokeRect(x, y, width, height);

          ctx.fillStyle = '#6366f1';
          ctx.globalAlpha = 0.2;
          ctx.fillRect(x, y, width, height);
          ctx.globalAlpha = 1.0;

          // Confidence label
          ctx.fillStyle = '#6366f1';
          ctx.fillRect(x, y - 24, width, 24);
          ctx.fillStyle = '#ffffff';
          ctx.font = '16px Inter, sans-serif';
          ctx.fillText(`Person ${Math.round(prediction.score * 100)}%`, x + 5, y - 6);
        });
      }
    }
    
    // Only continue loop if camera remains active
    if (isCameraActive) {
      requestAnimationFrame(detectFrame);
    }
  }, [model, isCameraActive]);

  // Handle Loop Trigger
  useEffect(() => {
    let animationId: number;
    if (!isModelLoading && isCameraActive && videoRef.current) {
      videoRef.current.onloadeddata = () => {
        animationId = requestAnimationFrame(detectFrame);
      };
      
      if (videoRef.current.readyState >= 3) {
        animationId = requestAnimationFrame(detectFrame);
      }
    }
    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [detectFrame, isModelLoading, isCameraActive]);

  const handleSendSnapshot = async () => {
    if (!videoRef.current || !canvasRef.current || generatingReportType) return;
    setGeneratingReportType('whatsapp');
    if (!isCameraActive || videoRef.current.videoWidth === 0 || videoRef.current.videoHeight === 0) {
      alert("Please ensure the camera is active and fully loaded before generating a report.");
      setGeneratingReportType(null);
      return;
    }
    
    // Create temporary offscreen rendering context
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = videoRef.current.videoWidth;
    exportCanvas.height = videoRef.current.videoHeight;
    const exportCtx = exportCanvas.getContext('2d');
    
    if (!exportCtx) {
      setGeneratingReportType(null);
      return;
    }
    
    exportCtx.drawImage(videoRef.current, 0, 0);
    exportCtx.drawImage(canvasRef.current, 0, 0);

    try {
      const base64Image = exportCanvas.toDataURL('image/jpeg');

      const timeStamp = new Date().getTime();
      const timeStr = new Date(timeStamp).toLocaleTimeString();
      const messageChunk = `🚨 *Optical Sensor Alert*\n\n👥 *Total Verified Entities:* ${peopleCount}\n⏰ *Timestamp:* ${timeStr}`;

      let imageUrl = "";
      
      const upRes = await fetch('/api/upload', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ imageBase64: base64Image })
      });
      const upData = await upRes.json();
      if (upData.success) {
         imageUrl = upData.url;
      } else {
         console.error("Upload proxy rejected", upData.error);
      }

      const finalPayload = imageUrl 
          ? `${messageChunk}\n\n📸 *Proof:* ${imageUrl}`
          : messageChunk;

      await fetch('/api/whatsapp', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ 
             count: peopleCount, 
             timestamp: timeStamp, 
             customMessage: finalPayload, 
             imageUrl 
         })
      });

      // Force native WhatsApp Application protocol targeted at specific number (WITHOUT TWILIO)
      const phoneNumber = "919336237373";
      const waLink = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(finalPayload)}`;
      
      // Fallback if whatsapp:// fails
      window.open(waLink, '_self');
      setTimeout(() => {
        window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(finalPayload)}`, '_blank');
      }, 500);

      setLastMessageSent(new Date());
    } catch (err) {
      console.error('Frame share halted:', err);
    } finally {
      setGeneratingReportType(null);
    }
  };

  const handleEmailReport = async () => {
    if (!videoRef.current || !canvasRef.current || generatingReportType) return;
    setGeneratingReportType('email');
    if (!isCameraActive || videoRef.current.videoWidth === 0 || videoRef.current.videoHeight === 0) {
      alert("Please ensure the camera is active and fully loaded before generating a report.");
      setGeneratingReportType(null);
      return;
    }
    
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = videoRef.current.videoWidth;
    exportCanvas.height = videoRef.current.videoHeight;
    const exportCtx = exportCanvas.getContext('2d');
    
    if (!exportCtx) {
      setGeneratingReportType(null);
      return;
    }
    
    exportCtx.drawImage(videoRef.current, 0, 0);
    exportCtx.drawImage(canvasRef.current, 0, 0);

    try {
      const blob = await new Promise<Blob | null>(resolve => 
        exportCanvas.toBlob(resolve, 'image/png')
      );
      if (!blob) throw new Error("Could not convert rendering context to Blob.");

      const file = new File([blob], 'optical-scan-frame.png', { type: 'image/png' });

      const timeStamp = new Date().toLocaleTimeString();
      const messageChunk = `[CampusCount AI Alert]\nTotal Verified Entities: ${peopleCount}\nTimestamp: ${timeStamp}`;

      await navigator.clipboard.write([
        new ClipboardItem({ [file.type]: file })
      ]);
      
      const subject = encodeURIComponent(`CampusCount AI Alert - ${peopleCount} Students Detected`);
      const body = encodeURIComponent(`${messageChunk}\n\n(Note: The visual camera frame has been securely copied to your system clipboard. Please press Ctrl+V to paste it into this email.)`);
      
      // Direct Gmail Compose Link
      const gmailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=&su=${subject}&body=${body}`;
      
      window.open(gmailLink, '_blank');
      setLastMessageSent(new Date());
    } catch (err) {
      console.error('Email preparation halted:', err);
    } finally {
      setGeneratingReportType(null);
    }
  };

  return (
    <div className="w-full px-6 flex flex-col justify-start mt-24">
      
      {/* Header */}
      <div className="mb-8 border-b border-white/5 pb-4 box-float">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2 text-3d">Classroom Tracking Dashboard</h1>
        <p className="text-sm font-bold tracking-widest uppercase text-cyan-400 drop-shadow-md">Live webcam feed powered by local TensorFlow.js object detection.</p>
      </div>

      {/* Dashboard Grid */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6 preserve-3d">
        
        {/* Main Camera View */}
        <div className="lg:col-span-2 glass-card overflow-hidden flex flex-col relative shadow-[0_0_40px_rgba(79,70,229,0.15)] card-3d-hover">
          <div className="px-6 py-4 flex justify-between items-center border-b border-white/5 bg-black/40">
            <div className="flex items-center space-x-3 text-white font-bold tracking-widest text-sm">
              <div className={cn("w-3 h-3 rounded-full", isCameraActive ? "bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]" : "bg-zinc-700")} />
              <span>WEBCAM_FEED</span>
            </div>
            
            <button 
              onClick={isCameraActive ? stopCamera : startCamera}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded text-xs font-bold border transition-all ${
                isCameraActive 
                  ? "text-red-300 bg-red-500/10 border-red-500/30 hover:bg-red-500/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)]" 
                  : "text-emerald-300 bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/20 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]"
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>{isCameraActive ? "STOP CAPTURE" : "START CAPTURE"}</span>
            </button>
          </div>

          <div className="relative w-full flex-1 aspect-video bg-black flex items-center justify-center border-b-2 border-indigo-500/50">
            {isModelLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-30 bg-black/70 backdrop-blur-md">
                <Cpu className="w-12 h-12 text-indigo-500 animate-[spin-3d_3s_linear_infinite] mb-4 drop-shadow-[0_0_15px_rgba(79,70,229,0.5)]" />
                <p className="text-white font-bold tracking-widest text-sm uppercase">Loading AI Models...</p>
              </div>
            )}
            
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full object-cover z-10 filter drop-shadow-[0_0_5px_rgba(99,102,241,0.5)]"
            />
          </div>
        </div>

        {/* Stats Sidebar */}
        <div className="flex flex-col gap-6 preserve-3d">
          
          {/* Current Count Card */}
          <div className="glass-card p-8 flex flex-col items-center justify-center text-center card-3d-hover">
            <Users className="w-10 h-10 text-indigo-400 mb-4 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
            
            <div className="text-7xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400 mb-2 drop-shadow-xl">
              {peopleCount}
            </div>
            <p className="text-indigo-300 text-sm font-bold tracking-widest uppercase bg-indigo-500/10 px-4 py-1.5 rounded-md border border-indigo-500/30">
              Students Counted
            </p>
          </div>

          {/* Action Card */}
          <div className="glass-card p-6 flex flex-col justify-between flex-1 card-3d-hover">
            <div>
              <div className="flex items-center space-x-3 mb-5 border-b border-white/10 pb-4">
                <ShieldAlert className="w-6 h-6 text-fuchsia-400 drop-shadow-[0_0_10px_rgba(217,70,239,0.8)]" />
                <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 tracking-widest uppercase">Export Payload</h3>
              </div>
              <p className="text-xs text-slate-300 leading-loose font-bold uppercase tracking-widest mb-6 border-l-2 border-indigo-500 pl-3">
                Compile real-time <span className="text-cyan-400 drop-shadow-md">neural telemetry</span> and package the optical frame. Target external channels seamlessly via native <span className="text-emerald-400 drop-shadow-md">WhatsApp</span> or secure direct <span className="text-indigo-400 drop-shadow-md">Email</span> protocols.
              </p>
            </div>

            <div className="mt-auto space-y-3">
              <button 
                onClick={handleSendSnapshot}
                disabled={generatingReportType !== null}
                className="w-full relative overflow-hidden flex items-center justify-center space-x-3 bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 btn-gradient-sweep text-white py-3.5 rounded-xl font-bold text-sm tracking-widest uppercase shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(52,211,153,0.5)] active:scale-95 transition-all group disabled:opacity-50 disabled:cursor-wait"
              >
                <div className="absolute inset-0 bg-white/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                {generatingReportType === 'whatsapp' ? (
                  <Cpu className="w-5 h-5 relative z-10 animate-spin" />
                ) : (
                  <Send className="w-5 h-5 relative z-10 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                )}
                <span className="relative z-10">{generatingReportType === 'whatsapp' ? "GENERATING..." : "WhatsApp Report"}</span>
              </button>

              <button 
                onClick={handleEmailReport}
                disabled={generatingReportType !== null}
                className="w-full relative overflow-hidden flex items-center justify-center space-x-3 bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-indigo-600 btn-gradient-sweep text-white py-3.5 rounded-xl font-bold text-sm tracking-widest uppercase shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(217,70,239,0.5)] active:scale-95 transition-all group disabled:opacity-50 disabled:cursor-wait"
              >
                <div className="absolute inset-0 bg-white/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                {generatingReportType === 'email' ? (
                  <Cpu className="w-5 h-5 relative z-10 animate-spin" />
                ) : (
                  <Mail className="w-5 h-5 relative z-10 group-hover:-translate-y-0.5 transition-transform" />
                )}
                <span className="relative z-10">{generatingReportType === 'email' ? "GENERATING..." : "Email Report"}</span>
              </button>
              
              {lastMessageSent && (
                <div className="mt-4 text-center">
                  <span className="text-[10px] text-cyan-400 font-bold tracking-widest uppercase bg-cyan-900/40 px-3 py-1 rounded border border-cyan-500/30">Report Sent: {lastMessageSent.toLocaleTimeString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
