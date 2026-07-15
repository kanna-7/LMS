import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Award, CheckSquare, Calendar, Shield, Compass, BookMarked, Video, MessageSquare } from 'lucide-react';

export default function LandingPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeRole, setActiveRole] = useState(null); // 'student', 'faculty', 'admin'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to dashboard
  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleRoleSelect = (role) => {
    setActiveRole(role);
    setError('');
    // Autofill credentials for easy testing!
    if (role === 'student') {
      setEmail('praveen@smartlearn.com');
      setPassword('student123');
    } else if (role === 'faculty') {
      setEmail('rahul@smartlearn.com');
      setPassword('faculty123');
    } else if (role === 'admin') {
      setEmail('admin@smartlearn.com');
      setPassword('admin123');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: <Video className="w-6 h-6 text-brand-400" />, title: 'Live Classes', desc: 'Real-time lectures with Socket.io notification & timetable integration.' },
    { icon: <Shield className="w-6 h-6 text-emerald-400" />, title: 'AI Attendance', desc: 'WebRTC camera face verification to securely mark attendance in 5 minutes.' },
    { icon: <Award className="w-6 h-6 text-purple-400" />, title: 'Coding Dojo', desc: 'Gamified programming workouts to level up code belts from White to Black.' },
    { icon: <CheckSquare className="w-6 h-6 text-amber-400" />, title: 'Online Exams', desc: 'MCQ & programming assessments with timed screens and proctor camera feed.' },
    { icon: <BookMarked className="w-6 h-6 text-pink-400" />, title: 'Digital Library', desc: 'Interactive textbook repository with bookmarking and download support.' },
    { icon: <Calendar className="w-6 h-6 text-cyan-400" />, title: 'Leave Portal', desc: 'Submit absence requests with attachments and track approval workflow status.' },
  ];

  return (
    <div className="min-h-screen grid-bg relative flex flex-col items-center justify-center p-4">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      <header className="mb-10 text-center z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-sm font-semibold mb-4 animate-pulse-glow">
          <BookOpen className="w-4 h-4" /> Smart Learn LMS
        </div>
        <h1 className="text-5xl md:text-6xl font-black tracking-tight text-white mb-3">
          SMART <span className="bg-gradient-to-r from-brand-400 via-brand-500 to-brand-600 bg-clip-text text-transparent">LEARN</span>
        </h1>
        <p className="text-dark-400 text-lg font-medium max-w-md mx-auto">
          Learn • Practice • Attend • Achieve
        </p>
      </header>

      {/* Main Container */}
      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center z-10">
        {/* Left: Interactive logins */}
        <div className="glass p-8 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[480px]">
          {!activeRole ? (
            <div className="flex-1 flex flex-col justify-center">
              <h2 className="text-2xl font-bold text-white mb-6 text-center">Login to Smart Learn</h2>
              <div className="space-y-4">
                <button
                  onClick={() => handleRoleSelect('student')}
                  className="w-full py-4 px-6 glass glass-hover rounded-xl flex items-center justify-between text-left transition-all border-l-4 border-l-brand-500 hover:translate-x-1"
                >
                  <div>
                    <div className="font-semibold text-white">Student Portal</div>
                    <div className="text-xs text-dark-400">View timetable, dojo, exam, attendance</div>
                  </div>
                  <span className="text-brand-400 font-medium">→</span>
                </button>

                <button
                  onClick={() => handleRoleSelect('faculty')}
                  className="w-full py-4 px-6 glass glass-hover rounded-xl flex items-center justify-between text-left transition-all border-l-4 border-l-purple-500 hover:translate-x-1"
                >
                  <div>
                    <div className="font-semibold text-white">Faculty Portal</div>
                    <div className="text-xs text-dark-400">Manage exams, assignments, classes, attendance</div>
                  </div>
                  <span className="text-purple-400 font-medium">→</span>
                </button>

                <button
                  onClick={() => handleRoleSelect('admin')}
                  className="w-full py-4 px-6 glass glass-hover rounded-xl flex items-center justify-between text-left transition-all border-l-4 border-l-amber-500 hover:translate-x-1"
                >
                  <div>
                    <div className="font-semibold text-white">Admin Panel</div>
                    <div className="text-xs text-dark-400">System setups, user creations, leave approvals</div>
                  </div>
                  <span className="text-amber-400 font-medium">→</span>
                </button>
              </div>
            </div>
          ) : (
            <div>
              <button
                onClick={() => setActiveRole(null)}
                className="text-xs text-dark-400 hover:text-white mb-4 transition"
              >
                ← Back to Portal Select
              </button>
              <h2 className="text-2xl font-bold text-white mb-2 capitalize">
                {activeRole} Login
              </h2>
              <p className="text-xs text-dark-400 mb-6">
                Enter your credentials or use the pre-filled defaults.
              </p>

              {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 p-3 rounded-lg text-sm mb-4">
                  {error}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-300 mb-1">EMAIL ADDRESS</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-dark-900 border border-dark-700 text-white placeholder-dark-500 focus:outline-none focus:border-brand-500 transition"
                    placeholder="name@smartlearn.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-dark-300 mb-1">PASSWORD</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-dark-900 border border-dark-700 text-white placeholder-dark-500 focus:outline-none focus:border-brand-500 transition"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
                >
                  {loading ? 'Authenticating...' : 'Sign In'}
                </button>
              </form>
            </div>
          )}

          <div className="mt-8 pt-4 border-t border-dark-800 text-center">
            <span className="text-xs text-dark-400">Smart Learn LMS v1.0.0</span>
          </div>
        </div>

        {/* Right: Feature grids */}
        <div className="space-y-6">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-white mb-1">Packed with Powerful Features</h3>
            <p className="text-sm text-dark-400">Everything needed to manage university academics and self-study program.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {features.map((feat, i) => (
              <div key={i} className="glass p-4 rounded-xl hover:bg-dark-900/50 transition">
                <div className="mb-2">{feat.icon}</div>
                <div className="font-semibold text-white text-sm mb-1">{feat.title}</div>
                <p className="text-xs text-dark-400 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
