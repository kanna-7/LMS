import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, LogOut, Bell, User, BookMarked, Award, Calendar, FileText } from 'lucide-react';
import io from 'socket.io-client';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Welcome to Smart Learn!", read: false },
    { id: 2, text: "Java Programming midterm starts in 2 days.", read: false }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    // Setup socket client for real-time announcements
    const socket = io('http://localhost:5000');
    socket.emit('join', { role: user?.role || 'student' });

    socket.on('liveClassStarted', (data) => {
      setNotifications(prev => [
        {
          id: Date.now(),
          text: `🔔 Live Class Started: ${data.subject} with ${data.faculty} in ${data.room || 'Meet'}.`,
          read: false,
          link: data.meetLink
        },
        ...prev
      ]);
    });

    socket.on('attendanceTriggered', (data) => {
      setNotifications(prev => [
        {
          id: Date.now(),
          text: `⏰ Attendance is now OPEN for ${data.subject}. Click to verify.`,
          read: false,
          action: 'attendance'
        },
        ...prev
      ]);
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleNotificationClick = (notif) => {
    // Mark as read
    setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
    setShowNotifications(false);

    if (notif.link) {
      window.open(notif.link, '_blank');
    } else if (notif.action === 'attendance') {
      navigate('/dashboard', { state: { openAttendance: true } });
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="glass sticky top-0 z-50 border-b border-dark-800 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(10,133,237,0.4)]">
            SL
          </div>
          <span className="font-extrabold text-white text-lg tracking-wider">SMART LEARN</span>
        </div>

        {user && (
          <div className="hidden md:flex items-center gap-1">
            <button
              onClick={() => navigate('/dashboard')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition ${
                location.pathname === '/dashboard' ? 'bg-brand-500/10 text-brand-300' : 'text-dark-300 hover:text-white'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate('/dojo')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                location.pathname === '/dojo' ? 'bg-brand-500/10 text-brand-300' : 'text-dark-300 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4 text-purple-400" /> Coding Dojo
            </button>
            <button
              onClick={() => navigate('/books')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                location.pathname === '/books' ? 'bg-brand-500/10 text-brand-300' : 'text-dark-300 hover:text-white'
              }`}
            >
              <BookMarked className="w-4 h-4 text-pink-400" /> Digital Library
            </button>
            <button
              onClick={() => navigate('/leaves')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${
                location.pathname === '/leaves' ? 'bg-brand-500/10 text-brand-300' : 'text-dark-300 hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4 text-emerald-400" /> Leave Portal
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {user && (
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-lg text-dark-300 hover:text-white hover:bg-dark-900 transition relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 glass rounded-xl border border-dark-800 p-2 shadow-2xl z-50">
                <div className="px-3 py-2 text-xs font-bold text-dark-400 border-b border-dark-800 mb-2">
                  NOTIFICATIONS
                </div>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-3 text-xs text-dark-500 text-center">No new notifications</div>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => handleNotificationClick(n)}
                        className={`p-3 rounded-lg text-xs leading-normal cursor-pointer hover:bg-dark-900 transition ${
                          n.read ? 'text-dark-400' : 'bg-brand-500/5 text-white border-l-2 border-brand-500'
                        }`}
                      >
                        {n.text}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {user && (
          <div className="flex items-center gap-3 pl-4 border-l border-dark-800">
            <div className="hidden lg:block text-right">
              <div className="font-semibold text-white text-sm">{user.name}</div>
              <div className="text-[10px] text-dark-400 capitalize">{user.role}</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-dark-850 flex items-center justify-center text-brand-300 font-bold border border-dark-700">
              {user.name.charAt(0)}
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/10 transition"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
