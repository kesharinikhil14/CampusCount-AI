'use client';
import React, { useState, useEffect } from 'react';
import { Send } from 'lucide-react';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<{name: string, detail: string, content: string, date: string}[]>([]);
  const [formData, setFormData] = useState({ name: '', detail: '', content: '' });
  const [isMounted, setIsMounted] = useState(false);

  // Initialize from Local Storage safely
  useEffect(() => {
    setIsMounted(true);
    // Upgraded cache key to skip old buggy ones
    const saved = localStorage.getItem('campuscount_reviews_v2');
    if (saved) {
      try {
        setReviews(JSON.parse(saved));
      } catch (e) {
        console.error("Storage parse fail", e);
      }
    } else {
      // Official initial review payload
      const defaultPayload = [
        { 
          name: "Shreyash Pandey", 
          detail: "Software Developer", 
          content: "An impressive and well-executed AI-powered system that seamlessly combines real-time people detection, smart analytics, and WhatsApp integration, showcasing a highly practical and innovative application of computer vision in modern classrooms.", 
          date: new Date().toLocaleDateString() 
        }
      ];
      setReviews(defaultPayload);
      localStorage.setItem('campuscount_reviews_v2', JSON.stringify(defaultPayload));
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.content) return;
    
    const newReview = {
      ...formData,
      date: new Date().toLocaleDateString()
    };
    
    // Instantly append new review to the top of the feed Let's also persist it!
    const updatedMatrix = [newReview, ...reviews];
    setReviews(updatedMatrix);
    localStorage.setItem('campuscount_reviews_v2', JSON.stringify(updatedMatrix));
    
    // Clear form
    setFormData({ name: '', detail: '', content: '' });
  };

  return (
    <div className="w-full max-w-5xl px-6 mx-auto mt-24">
      <div className="mb-12 text-center md:text-left">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4 text-3d">
          Live Reviews
        </h1>
        <p className="text-lg text-cyan-300 font-bold tracking-widest uppercase">Post your feedback.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Form Section */}
        <div className="lg:col-span-1 glass-card p-6 self-start">
          <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-widest border-b border-white/10 pb-4">Submit Review</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Your Name</label>
              <input 
                type="text" 
                required
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Designation / Role</label>
              <input 
                type="text" 
                value={formData.detail}
                onChange={e => setFormData({...formData, detail: e.target.value})}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder="Software Engineer"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Feedback</label>
              <textarea 
                required
                value={formData.content}
                onChange={e => setFormData({...formData, content: e.target.value})}
                rows={4}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                placeholder="The AI detection is incredibly fast..."
              />
            </div>
            
            <button 
              type="submit"
              className="w-full btn-magic flex items-center justify-center space-x-2 py-3 mt-4"
            >
              <span className="relative z-10 font-bold uppercase tracking-widest text-cyan-400 text-sm">Post to Wall</span>
              <Send className="w-4 h-4 relative z-10 text-cyan-400" />
            </button>
          </form>
        </div>

        {/* Reviews Feed Section */}
        <div className="lg:col-span-2 space-y-6">
          {!isMounted ? (
            <div className="glass-card p-12 flex flex-col items-center justify-center text-center opacity-50">
              <p className="text-slate-400 font-bold uppercase tracking-widest animate-pulse">Loading Feed...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="glass-card p-12 flex flex-col items-center justify-center text-center opacity-50">
              <p className="text-slate-400 font-bold uppercase tracking-widest">No reviews yet. Be the first!</p>
            </div>
          ) : (
            reviews.map((review, i) => (
              <div key={i} className="glass-card p-8 flex flex-col md:flex-row gap-6 items-start card-3d-hover animate-in fade-in slide-in-from-bottom-5 duration-500">
                <div className="shrink-0 w-48 border-l-2 border-cyan-500 pl-4">
                  <h4 className="font-bold text-white mb-1 tracking-wide uppercase">{review.name}</h4>
                  <p className="text-xs font-black text-cyan-400 uppercase tracking-widest mb-2">{review.detail || "Guest"}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">{review.date}</p>
                </div>
                <p className="text-slate-300 leading-relaxed font-medium flex-1 italic text-lg shadow-black drop-shadow-md">
                  "{review.content}"
                </p>
              </div>
            ))
          )}
        </div>
        
      </div>
    </div>
  );
}
