import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import {
  Users, UserCheck, Calendar, BookOpen, Clock, FileText, CheckCircle, AlertTriangle,
  Play, Video, Camera, Check, Upload, BookMarked, UserPlus, Key, RefreshCw, Layers, Award
} from 'lucide-react';

export default function Dashboard() {
  const { user, profile, token, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const socketRef = useRef(null);

  // States
  const [timetable, setTimetable] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  
  // Real-time live class states
  const [activeClass, setActiveClass] = useState(null);

  // WebRTC Camera Attendance states
  const [attendanceWindow, setAttendanceWindow] = useState(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [attendanceSuccess, setAttendanceSuccess] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Faculty specific states
  const [facultyClasses, setFacultyClasses] = useState([]);
  const [showLiveClassModal, setShowLiveClassModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [showExamModal, setShowExamModal] = useState(false);
  
  // Faculty Class creation values
  const [classSubject, setClassSubject] = useState('');
  const [classRoom, setClassRoom] = useState('');
  const [classLink, setClassLink] = useState('https://meet.google.com/abc-defg-hij');

  // Faculty Attendance values
  const [attSubject, setAttSubject] = useState('');
  const [attDuration, setAttDuration] = useState('5');

  // Faculty Exam values
  const [examTitle, setExamTitle] = useState('');
  const [examSubject, setExamSubject] = useState('');
  const [examDuration, setExamDuration] = useState('60');
  const [examDate, setExamDate] = useState('2026-07-15');
  const [examQuestions, setExamQuestions] = useState([
    { question: '', options: ['', '', '', ''], correctAnswer: '0' }
  ]);

  // Leave Requests state for Admin/Faculty approvals
  const [leaveRequests, setLeaveRequests] = useState([]);

  // Admin Dashboard CRUD states & values
  const [adminMenu, setAdminMenu] = useState('Dashboard'); // Dashboard, Students, Faculty, Timetable, Books, Leaves
  const [studentList, setStudentList] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [booksList, setBooksList] = useState([]);
  const [newUser, setNewUser] = useState({
    name: '', email: '', password: 'user123', role: 'student',
    rollNo: '', course: 'B.Tech CSE', semester: '3', department: 'Computer Science', designation: 'Lecturer'
  });
  const [resetPassUser, setResetPassUser] = useState({ userId: '', newPassword: '' });
  const [newTimetable, setNewTimetable] = useState({
    course: 'B.Tech CSE', semester: '3', day: 'Monday',
    slots: [
      { time: '9:00 AM - 10:00 AM', subject: 'Java Programming', faculty: 'Mr Rahul', room: 'Lab-4' },
      { time: '10:00 AM - 11:00 AM', subject: 'Python Programming', faculty: 'Mr Rahul', room: 'Lab-2' },
      { time: '11:00 AM - 12:00 PM', subject: 'Data Structures & Algorithms', faculty: 'Mr Rahul', room: 'Classroom-102' }
    ]
  });
  const [newBook, setNewBook] = useState({ title: '', author: '', category: 'Programming', status: 'Available', fileUrl: '#' });

  // WebSockets setup
  useEffect(() => {
    socketRef.current = io('http://localhost:5000');
    socketRef.current.emit('join', { role: user?.role || 'student' });

    // Handle student alerts
    if (user?.role === 'student') {
      socketRef.current.on('attendanceTriggered', (data) => {
        setAttendanceWindow(data);
      });

      socketRef.current.on('liveClassStarted', (data) => {
        setActiveClass(data);
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  // Fetch initial data
  useEffect(() => {
    fetchTimetable();
    fetchLeaves();
    if (user?.role === 'admin' || user?.role === 'faculty') {
      fetchAdminData();
    }
  }, [user, adminMenu]);

  // Handle direct opening of camera attendance via notification
  useEffect(() => {
    if (location.state?.openAttendance && user?.role === 'student') {
      // Find default timetable slot for attendance window trigger or set placeholder
      setAttendanceWindow({
        subject: 'Java Programming',
        endTime: Date.now() + 5 * 60000,
        room: 'Lab-4'
      });
    }
  }, [location.state, user]);

  // Timetable countdown timer logic
  useEffect(() => {
    if (!attendanceWindow) return;

    const interval = setInterval(() => {
      const remaining = attendanceWindow.endTime - Date.now();
      if (remaining <= 0) {
        setAttendanceWindow(null);
        setCameraOpen(false);
        stopCamera();
        clearInterval(interval);
      } else {
        const mins = Math.floor(remaining / 60000);
        const secs = Math.floor((remaining % 60000) / 1000);
        setTimeRemaining(`0${mins}:${secs < 10 ? '0' : ''}${secs}`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [attendanceWindow]);

  const fetchTimetable = async () => {
    try {
      const q = user?.role === 'student' ? `course=${profile?.course}&semester=${profile?.semester}` : '';
      const response = await fetch(`http://localhost:5000/api/timetable?${q}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTimetable(data);
        if (data.length > 0) {
          // Flatten slots and pick Monday slots or first timetable
          const mondaySlots = data[0].slots || [];
          setFacultyClasses(mondaySlots);
          if (mondaySlots.length > 0) {
            setSelectedSlot(mondaySlots[0]);
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchLeaves = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/leaves', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLeaveRequests(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAdminData = async () => {
    try {
      const authHeader = { 'Authorization': `Bearer ${token}` };
      const sRes = await fetch('http://localhost:5000/api/admin/students', { headers: authHeader });
      const fRes = await fetch('http://localhost:5000/api/admin/faculty', { headers: authHeader });
      const bRes = await fetch('http://localhost:5000/api/books', { headers: authHeader });

      if (sRes.ok) setStudentList(await sRes.json());
      if (fRes.ok) setFacultyList(await fRes.json());
      if (bRes.ok) setBooksList(await bRes.json());
    } catch (e) {
      console.error(e);
    }
  };

  // WebRTC camera startup
  const startCamera = async () => {
    setCameraOpen(true);
    setAttendanceSuccess(false);
    setVerifying(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access failed:", err);
      alert("Please allow camera permissions to mark attendance.");
      setCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  // Mock face scanning verification
  const handleVerifyFace = () => {
    setVerifying(true);
    setTimeout(async () => {
      setVerifying(false);
      setAttendanceSuccess(true);
      stopCamera();

      // Submit attendance record to database
      try {
        await fetch('http://localhost:5000/api/attendance/mark', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            subject: attendanceWindow?.subject || 'Java Programming',
            status: 'Present'
          })
        });
        
        // Refresh profile stats
        refreshProfile();
      } catch (err) {
        console.error(err);
      }

      // Close window after feedback
      setTimeout(() => {
        setAttendanceWindow(null);
        setAttendanceSuccess(false);
      }, 2500);
    }, 3000);
  };

  // Faculty Actions
  const handleStartLiveClass = () => {
    if (!classSubject) return;
    socketRef.current.emit('startLiveClass', {
      subject: classSubject,
      faculty: user.name,
      room: classRoom || 'Online Room',
      meetLink: classLink
    });
    setShowLiveClassModal(false);
    alert(`Live Class notification sent to students!`);
  };

  const handleOpenAttendance = () => {
    if (!attSubject) return;
    socketRef.current.emit('startAttendance', {
      subject: attSubject,
      durationMinutes: Number(attDuration),
      room: 'Lab-4'
    });
    setShowAttendanceModal(false);
    alert(`Attendance window for ${attSubject} is now OPEN!`);
  };

  const handleAddQuestion = () => {
    setExamQuestions([...examQuestions, { question: '', options: ['', '', '', ''], correctAnswer: '0' }]);
  };

  const handleCreateExam = async () => {
    if (!examTitle || !examSubject) return;
    try {
      const res = await fetch('http://localhost:5000/api/exams', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: examTitle,
          subject: examSubject,
          durationMinutes: examDuration,
          date: examDate,
          questions: examQuestions
        })
      });
      if (res.ok) {
        setShowExamModal(false);
        alert(`Exam "${examTitle}" scheduled successfully!`);
        // Reset states
        setExamTitle('');
        setExamQuestions([{ question: '', options: ['', '', '', ''], correctAnswer: '0' }]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateLeave = async (leaveId, status) => {
    try {
      const res = await fetch('http://localhost:5000/api/leaves/status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ leaveId, status })
      });
      if (res.ok) {
        fetchLeaves();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin Panel CRUD methods
  const handleAdminCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/auth/create-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newUser.name,
          email: newUser.email,
          password: newUser.password,
          role: newUser.role,
          details: {
            rollNo: newUser.rollNo,
            course: newUser.course,
            semester: newUser.semester,
            department: newUser.department,
            designation: newUser.designation
          }
        })
      });
      if (res.ok) {
        alert(`${newUser.role} user created successfully!`);
        setNewUser({
          name: '', email: '', password: 'user123', role: 'student',
          rollNo: '', course: 'B.Tech CSE', semester: '3', department: 'Computer Science', designation: 'Lecturer'
        });
        fetchAdminData();
      } else {
        const errData = await res.json();
        alert(errData.message || "Failed to create user");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminResetPassword = async (e) => {
    e.preventDefault();
    if (!resetPassUser.userId || !resetPassUser.newPassword) return;
    try {
      const res = await fetch('http://localhost:5000/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(resetPassUser)
      });
      if (res.ok) {
        alert("Password updated successfully!");
        setResetPassUser({ userId: '', newPassword: '' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminCreateTimetable = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/timetable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newTimetable)
      });
      if (res.ok) {
        alert("Timetable slot configured!");
        fetchTimetable();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminCreateBook = async (e) => {
    e.preventDefault();
    if (!newBook.title || !newBook.author) return;
    try {
      const res = await fetch('http://localhost:5000/api/books', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newBook)
      });
      if (res.ok) {
        alert("Book added to Digital Library!");
        setNewBook({ title: '', author: '', category: 'Programming', status: 'Available', fileUrl: '#' });
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Render Helpers
  const renderStudentDashboard = () => {
    return (
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Columns (Profile + Timetable) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Overview Card */}
          <div className="glass p-6 rounded-2xl relative overflow-hidden flex items-center justify-between border-l-4 border-l-brand-500 shadow-xl">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-brand-400 tracking-wider">WELCOME BACK</span>
              <h2 className="text-3xl font-extrabold text-white">Hi {profile?.name || user?.name} 👋</h2>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-dark-300 mt-2 font-medium">
                <span><strong>Course:</strong> {profile?.course || 'B.Tech CSE'}</span>
                <span>•</span>
                <span><strong>Academic Year:</strong> {profile?.academicYear || '2025-2026'}</span>
                <span>•</span>
                <span><strong>Semester:</strong> {profile?.semester || 3}</span>
              </div>
            </div>

            {/* Circular Progress Dial for Attendance */}
            <div className="flex flex-col items-center justify-center bg-dark-900/60 p-4 rounded-xl border border-dark-800">
              <div className="relative w-16 h-16 flex items-center justify-center rounded-full bg-brand-500/10 border-2 border-brand-500 shadow-[0_0_15px_rgba(10,133,237,0.3)]">
                <span className="text-sm font-bold text-white">{profile?.attendancePercentage || 92}%</span>
              </div>
              <span className="text-[10px] text-dark-400 mt-2 font-bold tracking-wider">ATTENDANCE</span>
            </div>
          </div>

          {/* Today's Timetable */}
          <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-white">Today's Timetable</h3>
              <div className="flex items-center gap-1.5 text-xs text-dark-400 font-semibold">
                <Clock className="w-3.5 h-3.5" /> Monday Slots
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-dark-800 text-xs font-bold text-dark-400 uppercase">
                    <th className="pb-3 pr-4">Time Slot</th>
                    <th className="pb-3 px-4">Subject</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-900">
                  {timetable.length > 0 && timetable[0].slots?.map((slot, index) => (
                    <tr
                      key={index}
                      onClick={() => setSelectedSlot(slot)}
                      className={`cursor-pointer transition group hover:bg-dark-900/30 ${
                        selectedSlot?.subject === slot.subject ? 'bg-brand-500/5 text-white' : 'text-dark-300'
                      }`}
                    >
                      <td className="py-4 pr-4 font-semibold text-xs text-brand-300">
                        {slot.time}
                      </td>
                      <td className="py-4 px-4 font-bold text-sm text-white group-hover:text-brand-300 transition">
                        {slot.subject}
                      </td>
                    </tr>
                  ))}
                  {(!timetable || timetable.length === 0) && (
                    <tr>
                      <td colSpan="2" className="py-6 text-center text-xs text-dark-500">
                        No timetable slots configured.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Columns (Subject Details / Live Class Actions) */}
        <div className="space-y-6">
          {/* Active Class alert */}
          {activeClass && (
            <div className="glass p-5 rounded-2xl border border-brand-500 bg-brand-500/5 shadow-[0_0_20px_rgba(10,133,237,0.15)] flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-brand-300">
                  <Play className="w-3.5 h-3.5 animate-ping text-brand-400" /> CLASS LIVE NOW
                </span>
                <span className="text-[10px] bg-brand-500 text-white font-extrabold px-1.5 py-0.5 rounded uppercase">Join</span>
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">{activeClass.subject}</h4>
                <p className="text-xs text-dark-300 mt-1">Instructor: {activeClass.faculty}</p>
              </div>
              <a
                href={activeClass.meetLink}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 font-bold text-xs text-white rounded-lg flex items-center justify-center gap-2 transition"
              >
                <Video className="w-4 h-4" /> Join Live Class
              </a>
            </div>
          )}

          {/* Selected Subject Drawer Details */}
          {selectedSlot ? (
            <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-5">
              <div className="pb-3 border-b border-dark-800">
                <span className="text-[10px] text-dark-400 font-extrabold uppercase tracking-widest">Selected Subject</span>
                <h3 className="font-bold text-xl text-white mt-1">{selectedSlot.subject}</h3>
              </div>

              <div className="space-y-3.5">
                <div>
                  <div className="text-[10px] text-dark-400 font-semibold uppercase">Faculty</div>
                  <div className="text-sm font-semibold text-white mt-0.5">{selectedSlot.faculty}</div>
                </div>

                <div>
                  <div className="text-[10px] text-dark-400 font-semibold uppercase">Standard Meeting</div>
                  <div className="text-xs text-brand-400 mt-1 truncate hover:underline">
                    <a href="https://meet.google.com/abc-defg-hij" target="_blank" rel="noreferrer">
                      meet.google.com/abc-defg-hij
                    </a>
                  </div>
                </div>
              </div>

              <a
                href="https://meet.google.com/abc-defg-hij"
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 bg-dark-900 border border-dark-800 hover:border-brand-500 font-bold text-xs text-white rounded-xl flex items-center justify-center gap-2 transition hover:translate-y-[-1px]"
              >
                <Video className="w-4 h-4 text-brand-400" /> Open Meet Link
              </a>
            </div>
          ) : (
            <div className="glass p-6 rounded-2xl border border-dark-800 text-center text-xs text-dark-500 py-12 shadow-xl">
              Click on a timetable entry to view class details.
            </div>
          )}
        </div>

        {/* Attendance Window WebRTC Camera Modal */}
        {attendanceWindow && (
          <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-md flex items-center justify-center p-4 z-[999]">
            <div className="w-full max-w-md glass border border-brand-500 p-6 rounded-2xl shadow-[0_0_50px_rgba(10,133,237,0.25)] flex flex-col items-center">
              <div className="text-center mb-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-bold mb-2">
                  <Camera className="w-3.5 h-3.5 animate-pulse" /> ATTENDANCE TRIGGERED
                </div>
                <h3 className="font-extrabold text-xl text-white">{attendanceWindow.subject}</h3>
                <p className="text-xs text-dark-400 mt-1">Timer remaining: <span className="font-mono text-rose-400 font-bold">{timeRemaining}</span></p>
              </div>

              {/* Video Camera Container */}
              <div className="w-full aspect-video bg-dark-900 rounded-xl border border-dark-700 relative overflow-hidden mb-6 flex items-center justify-center shadow-inner">
                {cameraOpen ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    {/* CSS Face Scanner Bar Animation */}
                    <div className="absolute inset-x-0 h-0.5 bg-brand-500/70 shadow-[0_0_10px_rgba(10,133,237,0.8)] animate-scan"></div>
                    {/* Face verification target border */}
                    <div className="absolute inset-10 border border-dashed border-brand-500/50 rounded-[40px] flex items-center justify-center">
                      <div className="text-[10px] text-brand-300 font-bold bg-dark-950/80 px-2 py-0.5 rounded tracking-wide uppercase">Align Face</div>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-4 space-y-2">
                    <Camera className="w-8 h-8 text-dark-500 mx-auto" />
                    <p className="text-xs text-dark-400">Mark yourself present within the 5-minute window.</p>
                  </div>
                )}

                {verifying && (
                  <div className="absolute inset-0 bg-dark-950/95 flex flex-col items-center justify-center gap-3">
                    <RefreshCw className="w-8 h-8 text-brand-500 animate-spin" />
                    <span className="text-xs text-brand-300 font-bold uppercase tracking-wider animate-pulse">AI Face Scanning...</span>
                  </div>
                )}

                {attendanceSuccess && (
                  <div className="absolute inset-0 bg-emerald-500/10 border border-emerald-500 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white font-extrabold shadow-lg">
                      <Check className="w-6 h-6" />
                    </div>
                    <span className="text-sm font-extrabold text-emerald-400 uppercase tracking-widest">Present Marked!</span>
                  </div>
                )}
              </div>

              {/* Camera Actions */}
              {!attendanceSuccess && (
                <div className="w-full flex gap-3">
                  {!cameraOpen ? (
                    <button
                      onClick={startCamera}
                      className="w-full py-3 bg-brand-500 hover:bg-brand-600 font-bold text-xs text-white rounded-xl shadow-lg transition"
                    >
                      Open Camera
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => { stopCamera(); setCameraOpen(false); }}
                        className="py-3 px-4 bg-dark-900 border border-dark-800 text-dark-300 font-bold text-xs rounded-xl hover:text-white transition"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleVerifyFace}
                        className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 font-bold text-xs text-white rounded-xl shadow-lg transition"
                      >
                        Verify Face
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderFacultyDashboard = () => {
    return (
      <div className="space-y-6">
        {/* Controls Panel */}
        <div className="grid sm:grid-cols-3 gap-6">
          <div
            onClick={() => setShowLiveClassModal(true)}
            className="glass p-5 rounded-2xl border-l-4 border-l-brand-500 hover:bg-dark-900/50 cursor-pointer transition flex items-center justify-between"
          >
            <div>
              <h3 className="font-bold text-white">Start Live Class</h3>
              <p className="text-xs text-dark-400 mt-1">Broadcast meet link to students</p>
            </div>
            <Video className="w-6 h-6 text-brand-400" />
          </div>

          <div
            onClick={() => setShowAttendanceModal(true)}
            className="glass p-5 rounded-2xl border-l-4 border-l-purple-500 hover:bg-dark-900/50 cursor-pointer transition flex items-center justify-between"
          >
            <div>
              <h3 className="font-bold text-white">Open Attendance Window</h3>
              <p className="text-xs text-dark-400 mt-1">Trigger WebRTC camera scanner</p>
            </div>
            <Camera className="w-6 h-6 text-purple-400" />
          </div>

          <div
            onClick={() => setShowExamModal(true)}
            className="glass p-5 rounded-2xl border-l-4 border-l-amber-500 hover:bg-dark-900/50 cursor-pointer transition flex items-center justify-between"
          >
            <div>
              <h3 className="font-bold text-white">Schedule Online Exam</h3>
              <p className="text-xs text-dark-400 mt-1">Configure timed MCQ assessment</p>
            </div>
            <FileText className="w-6 h-6 text-amber-400" />
          </div>
        </div>

        {/* Leave requests approvals table */}
        <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl">
          <h3 className="font-bold text-lg text-white mb-4">Pending Student Leaves</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-dark-800 text-xs font-bold text-dark-400 uppercase">
                  <th className="pb-3 pr-4">Student Name</th>
                  <th className="pb-3 px-4">Leave Type</th>
                  <th className="pb-3 px-4">Reason</th>
                  <th className="pb-3 px-4">Duration</th>
                  <th className="pb-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-900">
                {leaveRequests.filter(l => l.status === 'Pending').map((leave, i) => (
                  <tr key={i} className="text-xs text-dark-300">
                    <td className="py-4 pr-4 font-bold text-white">{leave.name}</td>
                    <td className="py-4 px-4 font-semibold text-brand-300">{leave.leaveType}</td>
                    <td className="py-4 px-4 max-w-xs truncate">{leave.reason}</td>
                    <td className="py-4 px-4">{leave.fromDate} to {leave.toDate}</td>
                    <td className="py-4 pl-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => handleUpdateLeave(leave._id, 'Approved')}
                        className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold rounded hover:bg-emerald-500 hover:text-white transition"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleUpdateLeave(leave._id, 'Rejected')}
                        className="px-3 py-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 font-semibold rounded hover:bg-rose-500 hover:text-white transition"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
                {leaveRequests.filter(l => l.status === 'Pending').length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-xs text-dark-500">
                      No pending leave requests.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modals */}
        {showLiveClassModal && (
          <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[999]">
            <div className="w-full max-w-md glass p-6 rounded-2xl border border-brand-500 shadow-2xl space-y-4">
              <h3 className="font-bold text-xl text-white">Start Live Class</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">SUBJECT NAME</label>
                  <input
                    type="text"
                    value={classSubject}
                    onChange={(e) => setClassSubject(e.target.value)}
                    placeholder="e.g. Java Programming"
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white placeholder-dark-600 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">ROOM / LAB</label>
                  <input
                    type="text"
                    value={classRoom}
                    onChange={(e) => setClassRoom(e.target.value)}
                    placeholder="e.g. Lab-4"
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white placeholder-dark-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">GOOGLE MEET LINK</label>
                  <input
                    type="text"
                    value={classLink}
                    onChange={(e) => setClassLink(e.target.value)}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowLiveClassModal(false)}
                  className="flex-1 py-2.5 bg-dark-900 border border-dark-850 rounded-lg font-bold text-xs text-dark-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStartLiveClass}
                  className="flex-1 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-lg font-bold text-xs shadow-lg"
                >
                  Broadcast Link
                </button>
              </div>
            </div>
          </div>
        )}

        {showAttendanceModal && (
          <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[999]">
            <div className="w-full max-w-md glass p-6 rounded-2xl border border-brand-500 shadow-2xl space-y-4">
              <h3 className="font-bold text-xl text-white">Trigger Camera Attendance</h3>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">SELECT SUBJECT</label>
                  <input
                    type="text"
                    value={attSubject}
                    onChange={(e) => setAttSubject(e.target.value)}
                    placeholder="e.g. Java Programming"
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white placeholder-dark-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">DURATION (MINUTES)</label>
                  <select
                    value={attDuration}
                    onChange={(e) => setAttDuration(e.target.value)}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                  >
                    <option value="5">5 Minutes</option>
                    <option value="10">10 Minutes</option>
                    <option value="15">15 Minutes</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowAttendanceModal(false)}
                  className="flex-1 py-2.5 bg-dark-900 border border-dark-850 rounded-lg font-bold text-xs text-dark-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleOpenAttendance}
                  className="flex-1 py-2.5 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-bold text-xs shadow-lg"
                >
                  Open Attendance Window
                </button>
              </div>
            </div>
          </div>
        )}

        {showExamModal && (
          <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[999] overflow-y-auto">
            <div className="w-full max-w-xl glass p-6 rounded-2xl border border-brand-500 shadow-2xl my-8 space-y-4">
              <h3 className="font-bold text-xl text-white">Create Timed Exam</h3>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">EXAM TITLE</label>
                  <input
                    type="text"
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    placeholder="e.g. Object Oriented Programming | CA-2"
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">SUBJECT</label>
                  <input
                    type="text"
                    value={examSubject}
                    onChange={(e) => setExamSubject(e.target.value)}
                    placeholder="e.g. Java Programming"
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">DURATION (MINUTES)</label>
                  <input
                    type="number"
                    value={examDuration}
                    onChange={(e) => setExamDuration(e.target.value)}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">DATE</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white"
                  />
                </div>
              </div>

              {/* Questions Builder */}
              <div className="space-y-4 pt-3 border-t border-dark-800 max-h-80 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">Questions list</h4>
                  <button
                    onClick={handleAddQuestion}
                    className="px-2.5 py-1.5 bg-dark-900 border border-dark-800 rounded text-xs text-brand-300 font-semibold hover:border-brand-500 transition"
                  >
                    + Add Question
                  </button>
                </div>

                {examQuestions.map((q, qIndex) => (
                  <div key={qIndex} className="p-4 bg-dark-900/60 border border-dark-800 rounded-lg space-y-3 text-xs">
                    <div>
                      <span className="font-bold text-brand-400">Question {qIndex + 1}:</span>
                      <input
                        type="text"
                        value={q.question}
                        onChange={(e) => {
                          const updated = [...examQuestions];
                          updated[qIndex].question = e.target.value;
                          setExamQuestions(updated);
                        }}
                        placeholder="Enter question description..."
                        className="w-full px-3 py-2 bg-dark-950 border border-dark-800 rounded-lg text-white mt-1"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {q.options.map((opt, oIndex) => (
                        <div key={oIndex}>
                          <label className="block text-[10px] text-dark-400 font-bold mb-0.5">Option {['A', 'B', 'C', 'D'][oIndex]}</label>
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const updated = [...examQuestions];
                              updated[qIndex].options[oIndex] = e.target.value;
                              setExamQuestions(updated);
                            }}
                            className="w-full px-3 py-2 bg-dark-950 border border-dark-800 rounded-lg text-white"
                          />
                        </div>
                      ))}
                    </div>
                    <div>
                      <label className="block text-[10px] text-dark-400 font-bold mb-1">CORRECT ANSWER</label>
                      <select
                        value={q.correctAnswer}
                        onChange={(e) => {
                          const updated = [...examQuestions];
                          updated[qIndex].correctAnswer = e.target.value;
                          setExamQuestions(updated);
                        }}
                        className="px-3 py-1.5 bg-dark-950 border border-dark-800 rounded text-white"
                      >
                        <option value="0">Option A</option>
                        <option value="1">Option B</option>
                        <option value="2">Option C</option>
                        <option value="3">Option D</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowExamModal(false)}
                  className="flex-1 py-2.5 bg-dark-900 border border-dark-850 rounded-lg font-bold text-xs text-dark-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateExam}
                  className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-bold text-xs shadow-lg"
                >
                  Create & Schedule
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderAdminDashboard = () => {
    return (
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Admin Left Sidebar Navigation */}
        <div className="lg:col-span-1 glass rounded-2xl border border-dark-800 p-4 space-y-1.5 h-fit shadow-xl">
          <div className="px-3 py-2 text-[10px] text-dark-500 font-bold tracking-widest uppercase">Admin Menu</div>
          {[
            { id: 'Dashboard', icon: <Layers className="w-4 h-4" /> },
            { id: 'Students', icon: <Users className="w-4 h-4" /> },
            { id: 'Faculty', icon: <UserCheck className="w-4 h-4" /> },
            { id: 'Timetable', icon: <Calendar className="w-4 h-4" /> },
            { id: 'Books', icon: <BookMarked className="w-4 h-4" /> },
            { id: 'Leaves', icon: <Clock className="w-4 h-4" /> }
          ].map(m => (
            <button
              key={m.id}
              onClick={() => setAdminMenu(m.id)}
              className={`w-full py-2.5 px-4 rounded-xl text-left font-bold text-xs flex items-center gap-2.5 transition ${
                adminMenu === m.id ? 'bg-brand-500 text-white shadow-lg' : 'text-dark-300 hover:bg-dark-900/60 hover:text-white'
              }`}
            >
              {m.icon} {m.id}
            </button>
          ))}
        </div>

        {/* Admin Main Dynamic Panel */}
        <div className="lg:col-span-3 space-y-6">
          {adminMenu === 'Dashboard' && (
            <div className="space-y-6">
              {/* Quick stats grid */}
              <div className="grid sm:grid-cols-3 gap-6">
                <div className="glass p-5 rounded-2xl border-l-4 border-l-brand-500 shadow-lg">
                  <div className="text-xs text-dark-400 font-bold uppercase">Total Students</div>
                  <div className="text-3xl font-extrabold text-white mt-1.5">{studentList.length}</div>
                </div>
                <div className="glass p-5 rounded-2xl border-l-4 border-l-purple-500 shadow-lg">
                  <div className="text-xs text-dark-400 font-bold uppercase">Total Faculty</div>
                  <div className="text-3xl font-extrabold text-white mt-1.5">{facultyList.length}</div>
                </div>
                <div className="glass p-5 rounded-2xl border-l-4 border-l-emerald-500 shadow-lg">
                  <div className="text-xs text-dark-400 font-bold uppercase">Total Books</div>
                  <div className="text-3xl font-extrabold text-white mt-1.5">{booksList.length}</div>
                </div>
              </div>

              {/* Create User Form */}
              <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-4">
                <div className="flex items-center gap-2 mb-2 pb-3 border-b border-dark-800">
                  <UserPlus className="w-5 h-5 text-brand-400" />
                  <h3 className="font-bold text-lg text-white">Create Student or Faculty User</h3>
                </div>

                <form onSubmit={handleAdminCreateUser} className="grid sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-dark-400 font-semibold mb-1">FULL NAME</label>
                    <input
                      type="text"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      required
                      placeholder="e.g. John Doe"
                      className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-dark-400 font-semibold mb-1">EMAIL ADDRESS</label>
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      required
                      placeholder="john@smartlearn.com"
                      className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-dark-400 font-semibold mb-1">PASSWORD</label>
                    <input
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      required
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-dark-400 font-semibold mb-1">SYSTEM ROLE</label>
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                      className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                    >
                      <option value="student">Student</option>
                      <option value="faculty">Faculty</option>
                    </select>
                  </div>

                  {newUser.role === 'student' && (
                    <>
                      <div>
                        <label className="block text-dark-400 font-semibold mb-1">ROLL NO</label>
                        <input
                          type="text"
                          value={newUser.rollNo}
                          onChange={(e) => setNewUser({ ...newUser, rollNo: e.target.value })}
                          placeholder="e.g. SL2025005"
                          className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-dark-400 font-semibold mb-1">COURSE NAME</label>
                        <input
                          type="text"
                          value={newUser.course}
                          onChange={(e) => setNewUser({ ...newUser, course: e.target.value })}
                          className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-dark-400 font-semibold mb-1">SEMESTER</label>
                        <input
                          type="number"
                          value={newUser.semester}
                          onChange={(e) => setNewUser({ ...newUser, semester: e.target.value })}
                          className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                        />
                      </div>
                    </>
                  )}

                  {newUser.role === 'faculty' && (
                    <>
                      <div>
                        <label className="block text-dark-400 font-semibold mb-1">DEPARTMENT</label>
                        <input
                          type="text"
                          value={newUser.department}
                          onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                          className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-dark-400 font-semibold mb-1">DESIGNATION</label>
                        <input
                          type="text"
                          value={newUser.designation}
                          onChange={(e) => setNewUser({ ...newUser, designation: e.target.value })}
                          className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                        />
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    className="sm:col-span-2 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-4 h-4" /> Create Profile
                  </button>
                </form>
              </div>

              {/* Reset Password Form */}
              <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-4">
                <div className="flex items-center gap-2 mb-2 pb-3 border-b border-dark-800">
                  <Key className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-lg text-white">Reset User Password</h3>
                </div>

                <form onSubmit={handleAdminResetPassword} className="grid sm:grid-cols-3 gap-4 items-end text-xs">
                  <div className="sm:col-span-2">
                    <label className="block text-dark-400 font-semibold mb-1">SELECT USER</label>
                    <select
                      value={resetPassUser.userId}
                      onChange={(e) => setResetPassUser({ ...resetPassUser, userId: e.target.value })}
                      className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                    >
                      <option value="">-- Select student or faculty --</option>
                      {[...studentList, ...facultyList].map(u => (
                        <option key={u.userId} value={u.userId}>{u.name} ({u.email})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-dark-400 font-semibold mb-1">NEW PASSWORD</label>
                    <input
                      type="password"
                      value={resetPassUser.newPassword}
                      onChange={(e) => setResetPassUser({ ...resetPassUser, newPassword: e.target.value })}
                      placeholder="e.g. smart123"
                      className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="sm:col-span-3 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition"
                  >
                    Reset Password
                  </button>
                </form>
              </div>
            </div>
          )}

          {adminMenu === 'Students' && (
            <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-4">
              <h3 className="font-bold text-lg text-white">Enrolled Students</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-dark-800 text-xs font-bold text-dark-400 uppercase">
                      <th className="pb-3 pr-4">Student Name</th>
                      <th className="pb-3 px-4">Roll No</th>
                      <th className="pb-3 px-4">Email</th>
                      <th className="pb-3 px-4">Course</th>
                      <th className="pb-3 pl-4">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-900">
                    {studentList.map((std, i) => (
                      <tr key={i} className="text-xs text-dark-300 hover:bg-dark-900/10">
                        <td className="py-4 pr-4 font-bold text-white">{std.name}</td>
                        <td className="py-4 px-4 font-mono font-bold text-brand-300">{std.rollNo}</td>
                        <td className="py-4 px-4">{std.email}</td>
                        <td className="py-4 px-4">{std.course} (Sem {std.semester})</td>
                        <td className="py-4 pl-4 font-semibold text-emerald-400">{std.attendancePercentage || 100}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {adminMenu === 'Faculty' && (
            <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-4">
              <h3 className="font-bold text-lg text-white">Academic Faculty</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-dark-800 text-xs font-bold text-dark-400 uppercase">
                      <th className="pb-3 pr-4">Faculty Name</th>
                      <th className="pb-3 px-4">Email</th>
                      <th className="pb-3 px-4">Department</th>
                      <th className="pb-3 pl-4">Designation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-900">
                    {facultyList.map((fac, i) => (
                      <tr key={i} className="text-xs text-dark-300 hover:bg-dark-900/10">
                        <td className="py-4 pr-4 font-bold text-white">{fac.name}</td>
                        <td className="py-4 px-4">{fac.email}</td>
                        <td className="py-4 px-4 text-purple-300 font-semibold">{fac.department}</td>
                        <td className="py-4 pl-4">{fac.designation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {adminMenu === 'Timetable' && (
            <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-6">
              <h3 className="font-bold text-lg text-white">Create Timetable Entry</h3>
              <form onSubmit={handleAdminCreateTimetable} className="grid sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">COURSE</label>
                  <input
                    type="text"
                    value={newTimetable.course}
                    onChange={(e) => setNewTimetable({ ...newTimetable, course: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">SEMESTER</label>
                  <input
                    type="number"
                    value={newTimetable.semester}
                    onChange={(e) => setNewTimetable({ ...newTimetable, semester: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">DAY</label>
                  <select
                    value={newTimetable.day}
                    onChange={(e) => setNewTimetable({ ...newTimetable, day: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white"
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                  </select>
                </div>
                {/* Visual reminder slots */}
                <div className="sm:col-span-2 bg-dark-900/60 p-4 border border-dark-800 rounded-lg">
                  <div className="font-bold text-white mb-2">Default Monday Slots configured:</div>
                  <div className="space-y-1 text-xs text-dark-400 leading-normal">
                    <div>⏰ 9:00-10:00 - Java Programming (Lab-4)</div>
                    <div>⏰ 10:00-11:00 - Python Programming (Lab-2)</div>
                    <div>⏰ 11:00-12:00 - DSA (Classroom-102)</div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="sm:col-span-2 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition"
                >
                  Save Timetable Structure
                </button>
              </form>
            </div>
          )}

          {adminMenu === 'Books' && (
            <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-dark-800">
                <Upload className="w-5 h-5 text-pink-400" />
                <h3 className="font-bold text-lg text-white">Upload / Register Library Books</h3>
              </div>

              <form onSubmit={handleAdminCreateBook} className="grid sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">BOOK TITLE</label>
                  <input
                    type="text"
                    value={newBook.title}
                    onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                    required
                    placeholder="e.g. Modern Database Systems"
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">AUTHOR</label>
                  <input
                    type="text"
                    value={newBook.author}
                    onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                    required
                    placeholder="e.g. Abraham Silberschatz"
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">CATEGORY</label>
                  <input
                    type="text"
                    value={newBook.category}
                    onChange={(e) => setNewBook({ ...newBook, category: e.target.value })}
                    placeholder="e.g. DBMS"
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-dark-400 font-semibold mb-1">ATTACHMENT / URL</label>
                  <input
                    type="text"
                    value={newBook.fileUrl}
                    onChange={(e) => setNewBook({ ...newBook, fileUrl: e.target.value })}
                    className="w-full px-4 py-2.5 bg-dark-900 border border-dark-800 rounded-lg text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="sm:col-span-2 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition"
                >
                  Upload Book
                </button>
              </form>
            </div>
          )}

          {adminMenu === 'Leaves' && (
            <div className="glass p-6 rounded-2xl border border-dark-800 shadow-xl space-y-4">
              <h3 className="font-bold text-lg text-white">All Leaves Portal History</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-dark-800 text-xs font-bold text-dark-400 uppercase">
                      <th className="pb-3 pr-4">User</th>
                      <th className="pb-3 px-4">Type</th>
                      <th className="pb-3 px-4">Reason</th>
                      <th className="pb-3 px-4">Dates</th>
                      <th className="pb-3 pl-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-900">
                    {leaveRequests.map((l, i) => (
                      <tr key={i} className="text-xs text-dark-300">
                        <td className="py-4 pr-4 font-bold text-white">{l.name}</td>
                        <td className="py-4 px-4 font-semibold text-brand-300">{l.leaveType}</td>
                        <td className="py-4 px-4">{l.reason}</td>
                        <td className="py-4 px-4">{l.fromDate} to {l.toDate}</td>
                        <td className="py-4 pl-4 font-bold">
                          <span className={`px-2 py-1 rounded text-[10px] uppercase ${
                            l.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' :
                            l.status === 'Rejected' ? 'bg-rose-500/10 text-rose-400' :
                            'bg-amber-500/10 text-amber-400'
                          }`}>
                            {l.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-dark-950 p-6">
      {/* Page Title Header */}
      <div className="mb-8 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <span className="text-[10px] text-brand-400 font-extrabold uppercase tracking-widest">WORKSPACE</span>
          <h1 className="text-3xl font-extrabold text-white mt-1 capitalize">{user?.role} Control Panel</h1>
        </div>

        {user?.role === 'student' && (
          <button
            onClick={() => navigate('/dojo')}
            className="w-fit py-2.5 px-4 bg-purple-500 hover:bg-purple-600 font-bold text-xs text-white rounded-xl shadow-lg transition flex items-center gap-2"
          >
            <Award className="w-4 h-4" /> Start Dojo Workout
          </button>
        )}
      </div>

      {user?.role === 'student' && renderStudentDashboard()}
      {user?.role === 'faculty' && renderFacultyDashboard()}
      {user?.role === 'admin' && renderAdminDashboard()}
    </div>
  );
}
