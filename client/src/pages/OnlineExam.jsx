import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock, AlertTriangle, Check, ChevronLeft, ChevronRight,
  Shield, CheckCircle, RefreshCw
} from 'lucide-react';

export default function OnlineExam() {
  const { token } = useAuth();
  const { examId } = useParams();
  const navigate = useNavigate();

  // Exam details
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Assessment answers states
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { questionNo: selectedOptionIndex }
  const [timeLeft, setTimeLeft] = useState(3540); // 59 minutes default

  // WebRTC Proctoring camera streams
  const camVideoRef = useRef(null);
  const screenVideoRef = useRef(null);

  // Result / Feedback states
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);

  useEffect(() => {
    fetchExamQuestions();
    startProctorStreams();
    startTimer();

    return () => {
      stopProctorStreams();
    };
  }, [examId]);

  const fetchExamQuestions = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5000/api/exams/${examId}/questions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setExam(data.exam);
        setQuestions(data.questions);
        setTimeLeft((data.exam?.durationMinutes || 60) * 60);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const startTimer = () => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitAssessment();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  };

  const startProctorStreams = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 160, height: 120 } });
      if (camVideoRef.current) {
        camVideoRef.current.srcObject = stream;
      }
      if (navigator.mediaDevices.getDisplayMedia) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        if (screenVideoRef.current) {
          screenVideoRef.current.srcObject = screenStream;
        }
      }
    } catch (e) {
      console.warn("Proctoring streams failed or rejected.", e);
    }
  };

  const stopProctorStreams = () => {
    if (camVideoRef.current?.srcObject) {
      camVideoRef.current.srcObject.getTracks().forEach(t => t.stop());
    }
    if (screenVideoRef.current?.srcObject) {
      screenVideoRef.current.srcObject.getTracks().forEach(t => t.stop());
    }
  };

  const handleSelectOption = (questionNo, optionIndex) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionNo]: optionIndex
    }));
  };

  const handleSubmitAssessment = async () => {
    if (submitting) return;
    setSubmitting(true);

    try {
      const res = await fetch('http://localhost:5000/api/exams/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          examId,
          answers: selectedAnswers
        })
      });

      if (res.ok) {
        const data = await res.json();
        setResults(data);
        stopProctorStreams();
      }
    } catch (e) {
      console.error(e);
      alert("Submission error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} min ${secs < 10 ? '0' : ''}${secs}s left`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-brand-500 animate-spin" />
      </div>
    );
  }

  if (results) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md glass p-8 rounded-2xl border border-emerald-500/30 text-center shadow-2xl space-y-5">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-lg">
            <CheckCircle className="w-8 h-8" />
          </div>

          <div>
            <h2 className="font-extrabold text-2xl text-white">Assessment Submitted</h2>
            <p className="text-xs text-dark-400 mt-1">Your answers have been evaluated successfully.</p>
          </div>

          <div className="bg-dark-900 border border-dark-850 p-4 rounded-xl space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-dark-400 font-semibold">Total Questions</span>
              <span className="text-white font-bold">{results.totalQuestions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400 font-semibold">Correct Answers</span>
              <span className="text-emerald-400 font-bold">{results.score}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-dark-800">
              <span className="text-dark-400 font-semibold text-sm">Score Percentage</span>
              <span className="text-brand-300 font-black text-sm">{results.percentage}%</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-lg transition"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const activeQuestion = questions[currentIdx];

  return (
    <div className="h-screen bg-dark-950 flex flex-col overflow-hidden text-xs">
      {/* Top Header Row */}
      <div className="glass px-6 py-4 border-b border-dark-800 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded bg-rose-600 flex items-center justify-center font-bold text-white shadow-md">
            K
          </div>
          <h1 className="text-base font-extrabold text-white">{exam?.title || 'Online Assessment'}</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-900 border border-dark-800 text-white font-mono font-bold">
            <Clock className="w-4 h-4 text-amber-400" /> {formatTime(timeLeft)}
          </div>
          <button
            onClick={handleSubmitAssessment}
            disabled={submitting}
            className="py-2 px-5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-lg transition"
          >
            {submitting ? 'Submitting...' : 'Finish Assessment'}
          </button>
        </div>
      </div>

      {/* Main split dashboard panels */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigator Sidebar Panel */}
        <div className="w-[20%] border-r border-dark-800 bg-dark-950/20 p-5 flex flex-col justify-between shrink-0">
          <div className="space-y-6 overflow-y-auto">
            {/* Proctor streams widgets */}
            <div className="glass p-4 border border-dark-800 rounded-xl space-y-3 relative overflow-hidden">
              <div className="flex items-center gap-1 text-[9px] text-rose-400 font-extrabold uppercase">
                <Shield className="w-3 h-3 text-rose-400" /> PROCTOR MONITOR
              </div>
              <div className="flex gap-2">
                {/* Camera View */}
                <div className="w-14 aspect-[4/3] bg-dark-900 border border-dark-800 rounded relative overflow-hidden">
                  <video ref={camVideoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
                </div>
                {/* Screen Share Mock */}
                <div className="w-14 aspect-[4/3] bg-dark-900 border border-dark-800 rounded relative overflow-hidden">
                  <video ref={screenVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                </div>
              </div>
              <p className="text-[8px] text-dark-400 leading-tight">Your camera feed, audio and screen are being proctored.</p>
            </div>

            {/* Question navigator grids */}
            <div className="space-y-3">
              <h3 className="font-bold text-white text-[10px] uppercase">Question Navigator</h3>
              <div className="grid grid-cols-4 gap-2">
                {questions.map((q, index) => {
                  const isAnswered = selectedAnswers[q.questionNo] !== undefined;
                  const isActive = index === currentIdx;

                  return (
                    <button
                      key={q._id}
                      onClick={() => setCurrentIdx(index)}
                      className={`w-9 h-9 rounded-lg border font-bold text-xs flex items-center justify-center transition ${
                        isActive ? 'border-brand-500 bg-brand-500/10 text-brand-300 shadow' :
                        isAnswered ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                        'bg-dark-900 border-dark-800 text-dark-400 hover:text-white'
                      }`}
                    >
                      {q.questionNo}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-dark-850 text-center">
            <span className="text-[10px] text-dark-500 font-bold uppercase">Smart Learn Proctor</span>
          </div>
        </div>

        {/* Center Main Assessment panel */}
        <div className="flex-1 overflow-y-auto bg-dark-950 p-8 flex flex-col justify-between">
          {activeQuestion ? (
            <div className="max-w-2xl mx-auto w-full space-y-6">
              {/* Question description */}
              <div className="space-y-2">
                <span className="text-[10px] text-brand-400 font-bold uppercase tracking-wider">Question {activeQuestion.questionNo} of {questions.length}</span>
                <h2 className="text-lg font-bold text-white leading-relaxed">{activeQuestion.question}</h2>
              </div>

              {/* Options selection stack */}
              <div className="space-y-3.5">
                {activeQuestion.options.map((opt, oIndex) => {
                  const isSelected = selectedAnswers[activeQuestion.questionNo] === oIndex;

                  return (
                    <button
                      key={oIndex}
                      onClick={() => handleSelectOption(activeQuestion.questionNo, oIndex)}
                      className={`w-full py-4 px-5 rounded-xl border text-left font-semibold text-xs flex items-center gap-4 transition ${
                        isSelected
                          ? 'bg-brand-500/10 border-brand-500 text-white shadow-lg shadow-brand-500/5'
                          : 'bg-dark-900/40 border-dark-850 hover:border-dark-700 text-dark-300'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold border ${
                        isSelected
                          ? 'bg-brand-500 border-brand-500 text-white'
                          : 'bg-dark-950 border-dark-800 text-dark-400'
                      }`}>
                        {['A', 'B', 'C', 'D'][oIndex]}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center text-xs text-dark-500 py-12">No questions loaded for this exam.</div>
          )}

          {/* Bottom navigation buttons */}
          <div className="max-w-2xl mx-auto w-full border-t border-dark-900 pt-6 flex justify-between shrink-0">
            <button
              onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
              disabled={currentIdx === 0}
              className="py-2.5 px-5 bg-dark-900 border border-dark-800 font-bold text-xs text-white rounded-xl flex items-center gap-1 hover:border-brand-500 transition disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4 text-dark-400" /> Previous Question
            </button>
            <button
              onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
              disabled={currentIdx === questions.length - 1}
              className="py-2.5 px-5 bg-brand-500 hover:bg-brand-600 font-bold text-xs text-white rounded-xl flex items-center gap-1 shadow-lg transition disabled:opacity-30 disabled:pointer-events-none"
            >
              Next Question <ChevronRight className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
