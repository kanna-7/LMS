import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Award, Compass, Play, BookOpen } from 'lucide-react';

export default function Dojo() {
  const { profile, token } = useAuth();
  const navigate = useNavigate();

  const [problems, setProblems] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  // Default belts order and colours
  const beltInfo = {
    'White Belt': { color: 'bg-slate-100 text-slate-800', border: 'border-slate-300', index: 0, hex: '#f1f5f9' },
    'Yellow Belt': { color: 'bg-amber-400 text-amber-950', border: 'border-amber-500', index: 1, hex: '#fbbf24' },
    'Orange Belt': { color: 'bg-orange-500 text-white', border: 'border-orange-600', index: 2, hex: '#f97316' },
    'Green Belt': { color: 'bg-emerald-500 text-white', border: 'border-emerald-600', index: 3, hex: '#10b981' },
    'Blue Belt': { color: 'bg-sky-500 text-white', border: 'border-sky-600', index: 4, hex: '#0ea5e9' },
    'Brown Belt': { color: 'bg-amber-800 text-white', border: 'border-amber-900', index: 5, hex: '#92400e' },
    'Purple Belt': { color: 'bg-purple-600 text-white', border: 'border-purple-700', index: 6, hex: '#9333ea' },
    'Black Belt': { color: 'bg-zinc-950 text-white border border-zinc-800', border: 'border-zinc-950', index: 7, hex: '#09090b' }
  };

  useEffect(() => {
    fetchProblems();
    fetchLeaderboard();
  }, []);

  const fetchProblems = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/dojo/problems', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setProblems(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/dojo/leaderboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setLeaderboard(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Student progress details
  const progress = profile?.progress || {
    Python: { completed: 5, belt: 'Brown Belt' },
    Java: { completed: 7, belt: 'Purple Belt' },
    'C++': { completed: 0, belt: 'White Belt' },
    JavaScript: { completed: 0, belt: 'White Belt' }
  };

  const handleStartWorkout = (language) => {
    // Find the next challenge number they need to solve
    const completedCount = progress[language]?.completed || 0;
    const nextChallengeNo = Math.min(completedCount + 1, 5);

    const matched = problems.find(p => p.challengeNo === nextChallengeNo);
    if (matched) {
      navigate(`/ide/${matched._id}`);
    } else {
      alert("No challenges available for this level yet!");
    }
  };

  // Helper to render block meters matching the screenshot
  const renderMeter = (completedCount, currentBeltName) => {
    const totalBlocks = 10;
    const blocks = [];
    const activeBeltIndex = beltInfo[currentBeltName]?.index || 0;

    // Ordered belt colors to fill blocks sequentially like the reference image
    const beltColorsSeq = [
      '#f1f5f9', // White
      '#fbbf24', // Yellow
      '#f97316', // Orange
      '#10b981', // Green
      '#0ea5e9', // Blue
      '#92400e', // Brown
      '#9333ea', // Purple
      '#09090b'  // Black
    ];

    for (let i = 0; i < totalBlocks; i++) {
      if (i < completedCount) {
        // Fill block with corresponding belt color sequentially
        const col = beltColorsSeq[i % beltColorsSeq.length];
        blocks.push(
          <div
            key={i}
            className="w-5 h-6 rounded-sm shadow-sm"
            style={{ backgroundColor: col }}
          />
        );
      } else {
        // Empty gray slots
        blocks.push(
          <div
            key={i}
            className="w-5 h-6 bg-dark-900 border border-dark-800 rounded-sm"
          />
        );
      }
    }
    return <div className="flex gap-1">{blocks}</div>;
  };

  return (
    <div className="min-h-screen bg-dark-950 p-6 flex flex-col items-center">
      {/* Visual Dojo Graphic Header */}
      <div className="w-full max-w-5xl rounded-2xl overflow-hidden border border-dark-800 bg-amber-50 relative aspect-[21/9] mb-8 shadow-2xl">
        {/* Sky / Moon */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#e0f2fe] via-[#fef08a] to-[#fed7aa]"></div>
        {/* Moon */}
        <div className="absolute top-6 right-16 w-10 h-10 rounded-full bg-white opacity-90 shadow-[0_0_20px_rgba(255,255,255,0.8)]"></div>

        {/* Forest / Mountains visual */}
        <div className="absolute bottom-12 inset-x-0 h-20 flex justify-around items-end opacity-40">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="w-0 h-0 border-l-[30px] border-l-transparent border-r-[30px] border-r-transparent border-b-[60px] border-b-emerald-800"></div>
          ))}
        </div>

        {/* Dojo Building structure (Shoji Doors layout) */}
        <div className="absolute bottom-0 inset-x-12 h-24 bg-[#fafaf9] border-t-4 border-t-amber-900 border-x-4 border-x-amber-900 rounded-t-lg flex items-center justify-between px-6 shadow-inner">
          <div className="w-20 h-full border-r border-amber-900/20 flex flex-col justify-around py-2">
            <div className="h-4 bg-amber-800/10 border border-amber-900/30"></div>
            <div className="h-4 bg-amber-800/10 border border-amber-900/30"></div>
          </div>
          {/* Main open gate showing trees */}
          <div className="flex-1 h-full mx-6 border-x border-amber-900 flex justify-center bg-gradient-to-b from-[#bbf7d0] to-[#86efac]">
            <div className="w-0.5 h-full bg-amber-900/40"></div>
          </div>
          <div className="w-20 h-full border-l border-amber-900/20 flex flex-col justify-around py-2">
            <div className="h-4 bg-amber-800/10 border border-amber-900/30"></div>
            <div className="h-4 bg-amber-800/10 border border-amber-900/30"></div>
          </div>
        </div>

        {/* Floating Logo Badge */}
        <div className="absolute top-4 left-6 w-8 h-8 bg-rose-600 flex items-center justify-center font-bold text-white border-2 border-white rounded shadow-lg">
          K
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-5xl grid md:grid-cols-3 gap-8">
        {/* Left Side: Workouts tracker */}
        <div className="md:col-span-2 glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-6">
          <div className="border-b border-dark-800 pb-4">
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-400" /> Coding Workouts
            </h2>
            <p className="text-xs text-dark-400 mt-1">Complete problem tasks to unlock next rank belts.</p>
          </div>

          <div className="space-y-6">
            {Object.keys(progress).map((lang) => {
              const info = progress[lang];
              const bInfo = beltInfo[info.belt] || beltInfo['White Belt'];

              return (
                <div key={lang} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-dark-900/40 border border-dark-850 rounded-xl hover:border-dark-700 transition">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white text-lg">{lang}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide border ${bInfo.color} ${bInfo.border}`}>
                        {info.belt}
                      </span>
                    </div>

                    {/* Progression block meter */}
                    {renderMeter(info.completed, info.belt)}
                  </div>

                  <button
                    onClick={() => handleStartWorkout(lang)}
                    className="py-2.5 px-5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-lg transition tracking-wide hover:translate-x-[2px]"
                  >
                    Start Workout
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Dojo Leaderboard */}
        <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-6 h-fit">
          <div className="border-b border-dark-800 pb-4">
            <h3 className="font-bold text-lg text-white">Leaderboard</h3>
            <p className="text-xs text-dark-400 mt-1">Top coders sorted by completed workouts count.</p>
          </div>

          <div className="space-y-3">
            {leaderboard.slice(0, 5).map((user, index) => (
              <div key={user._id} className="flex items-center justify-between p-3 bg-dark-900/60 rounded-xl border border-dark-850">
                <div className="flex items-center gap-3">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs ${
                    index === 0 ? 'bg-amber-400 text-amber-950 font-black' :
                    index === 1 ? 'bg-slate-300 text-slate-800' :
                    index === 2 ? 'bg-amber-600 text-white' : 'text-dark-400'
                  }`}>
                    {index + 1}
                  </span>
                  <div>
                    <div className="font-bold text-white text-xs">{user.name}</div>
                    <div className="text-[10px] text-dark-400 truncate max-w-[120px]">{user.email}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-extrabold text-sm text-brand-300">{user.totalSolved}</div>
                  <div className="text-[9px] text-dark-500 font-bold uppercase">Solved</div>
                </div>
              </div>
            ))}

            {leaderboard.length === 0 && (
              <div className="text-center text-xs text-dark-500 py-6">No leaderboard logs yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
