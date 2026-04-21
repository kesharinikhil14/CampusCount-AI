'use client';

import React, { useState } from 'react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !message) return;
    
    setIsSending(true);
    setStatus('idle');

    try {
      const response = await fetch("https://formsubmit.co/ajax/kesharinikhil14@gmail.com", {
        method: "POST",
        headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({
            _subject: `New Capstone Inquiry from ${name}`,
            name: name,
            email: email,
            message: message,
            _template: 'box'
        })
      });

      if (response.ok) {
        setStatus('success');
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error("Submission failed:", error);
      setStatus('error');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-start text-center px-6 max-w-4xl mx-auto mt-24">
      
      <div className="mb-12 box-float">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4 text-3d">
          Contact Us!
        </h1>
        <p className="text-lg text-slate-400 font-bold uppercase tracking-widest drop-shadow-md">Feedback, queries, or discussion regarding this capstone project.</p>
      </div>

      <div className="glass-card p-8 md:p-12 w-full text-left card-3d-hover">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1 flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-300 uppercase tracking-widest leading-none">Name</label>
              <input required value={name} onChange={e => setName(e.target.value)} type="text" placeholder="John Doe" className="bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-300 uppercase tracking-widest leading-none">Email Address</label>
              <input required value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="john@example.com" className="bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors" />
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-slate-300 uppercase tracking-widest leading-none">Message</label>
            <textarea required value={message} onChange={e => setMessage(e.target.value)} placeholder="Hi Nikhil, I'm interested in..." rows={5} className="bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none"></textarea>
          </div>

          <button disabled={isSending} type="submit" className="btn-magic relative w-full overflow-hidden flex items-center justify-center space-x-2 text-white font-bold tracking-widest uppercase py-5 mt-4 transition-all group active:scale-95 block hover:shadow-[0_0_30px_rgba(56,189,248,0.5)] disabled:opacity-50 disabled:cursor-wait">
            <span className="relative z-10 flex items-center justify-center space-x-2 w-full">
              <span>{isSending ? 'Transmitting...' : 'Send Message'}</span>
            </span>
          </button>
          
          {status === 'success' && (
            <div className="mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center animate-in fade-in zoom-in duration-500">
              <p className="text-emerald-400 font-bold uppercase tracking-widest text-sm">Message Transmitted Successfully!</p>
              <p className="text-emerald-300/70 text-xs mt-1">We have securely forwarded your inquiry.</p>
            </div>
          )}
          
        </form>
      </div>

    </div>
  );
}
