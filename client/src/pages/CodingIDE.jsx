import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Play, CheckCircle, Video, Mic, Monitor, HelpCircle,
  AlertCircle, ChevronRight, Terminal, Clock, RefreshCw, ChevronLeft
} from 'lucide-react';

export default function CodingIDE() {
  const { token, user } = useAuth();
  const { problemId } = useParams();
  const navigate = useNavigate();

  // Problem details state
  const [problem, setProblem] = useState(null);
  const [allProblems, setAllProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Editor states
  const [language, setLanguage] = useState('Java');
  const [code, setCode] = useState('');

  // Execution states
  const [testInput, setTestInput] = useState('');
  const [testOutput, setTestOutput] = useState('');
  const [executionError, setExecutionError] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [consoleTab, setConsoleTab] = useState('input'); // input, output, testcases
  const [testCasesResult, setTestCasesResult] = useState([]);

  // Proctoring streams
  const [timerString, setTimerString] = useState('01:29:59');
  const camVideoRef = useRef(null);
  const screenVideoRef = useRef(null);
  const [micActive, setMicActive] = useState(true);
  const [screenActive, setScreenActive] = useState(true);
  const [camActive, setCamActive] = useState(true);

  useEffect(() => {
    fetchProblemDetails();
    startProctorStreams();
    startTimer();

    return () => {
      stopProctorStreams();
    };
  }, [problemId]);

  // Keep editor template in sync with active language dropdown and current problem
  useEffect(() => {
    if (problem) {
      setCode(problem.codeTemplates[language] || '');
    }
  }, [language, problem]);

  const fetchProblemDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/dojo/problems', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const list = await res.json();
        setAllProblems(list);

        // Pick specific problem or default to first
        const selected = list.find(p => p._id === problemId) || list[0];
        setProblem(selected);
        if (selected) {
          setTestInput(selected.examples[0]?.input || '');
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const startTimer = () => {
    let secs = 90 * 60; // 1.5 hours
    const interval = setInterval(() => {
      secs--;
      if (secs <= 0) {
        clearInterval(interval);
        alert("Time limit reached! Submitting workout automatically.");
      } else {
        const h = Math.floor(secs / 3600);
        const m = Math.floor((secs % 3600) / 60);
        const s = secs % 60;
        setTimerString(
          `${h < 10 ? '0' : ''}${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`
        );
      }
    }, 1000);
  };

  // Setup actual WebRTC Camera proctoring feed & mock screen share feed
  const startProctorStreams = async () => {
    try {
      // Camera Stream
      const camStream = await navigator.mediaDevices.getUserMedia({ video: { width: 160, height: 120 }, audio: true });
      if (camVideoRef.current) {
        camVideoRef.current.srcObject = camStream;
      }
      
      // Screen Share Stream Mock or Browser call
      if (navigator.mediaDevices.getDisplayMedia) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        if (screenVideoRef.current) {
          screenVideoRef.current.srcObject = screenStream;
        }
      }
    } catch (err) {
      console.warn("Proctor stream capture aborted/rejected by user.", err);
    }
  };

  const stopProctorStreams = () => {
    if (camVideoRef.current && camVideoRef.current.srcObject) {
      camVideoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    if (screenVideoRef.current && screenVideoRef.current.srcObject) {
      screenVideoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
  };

  const handleRunCode = async () => {
    if (!problem) return;
    setRunning(true);
    setConsoleTab('output');
    setExecutionError('');
    setTestOutput('');

    try {
      const res = await fetch('http://localhost:5000/api/dojo/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          code,
          language,
          problemId: problem._id,
          testInput
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setTestOutput(data.output);
        } else {
          setExecutionError(data.error);
        }
      }
    } catch (e) {
      setExecutionError("Error communicating with compilation server.");
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitWorkout = async () => {
    if (!problem) return;
    setSubmitting(true);
    setConsoleTab('testcases');

    try {
      const res = await fetch('http://localhost:5000/api/dojo/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          code,
          language,
          problemId: problem._id
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTestCasesResult(data.testCases);
        alert("Workout submission accepted! Dojo Belt rating updated.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !problem) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-brand-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen bg-dark-950 flex flex-col overflow-hidden text-xs">
      {/* Top Header bar */}
      <div className="glass px-6 py-3 border-b border-dark-800 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dojo')}
            className="p-1.5 rounded bg-dark-900 border border-dark-800 text-dark-300 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div>
            <span className="text-[10px] text-purple-400 font-extrabold uppercase tracking-wide">DOJO WORKOUT</span>
            <h1 className="text-base font-extrabold text-white mt-0.5">{problem.title}</h1>
          </div>
        </div>

        {/* Timer countdown */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-900 border border-dark-800 text-white font-mono font-bold">
          <Clock className="w-4 h-4 text-rose-400" /> {timerString}
        </div>
      </div>

      {/* Main Split Screens */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Column: Description + Proctor Feed */}
        <div className="w-[30%] border-r border-dark-800 flex flex-col bg-dark-950/20 overflow-y-auto p-5 space-y-6">
          {/* Proctor Proctoring widget */}
          <div className="glass p-4 rounded-xl border border-dark-800 space-y-3 shadow-md relative overflow-hidden">
            <span className="text-[9px] text-rose-400 font-extrabold uppercase tracking-wider block">Live Proctor Feed</span>
            <div className="flex gap-2">
              {/* WebRTC Cam view */}
              <div className="w-20 aspect-[4/3] bg-dark-900 border border-dark-800 rounded relative overflow-hidden flex items-center justify-center">
                <video ref={camVideoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
                <span className="absolute bottom-0.5 left-1 bg-dark-950/80 px-1 rounded text-[8px] text-emerald-400 font-semibold uppercase">Cam</span>
              </div>
              {/* WebRTC Screen view */}
              <div className="w-20 aspect-[4/3] bg-dark-900 border border-dark-800 rounded relative overflow-hidden flex items-center justify-center">
                <video ref={screenVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                <span className="absolute bottom-0.5 left-1 bg-dark-950/80 px-1 rounded text-[8px] text-purple-400 font-semibold uppercase">Screen</span>
              </div>
            </div>
            {/* Status alerts */}
            <div className="flex items-center gap-1.5 text-[10px] text-dark-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Screen, Video and Audio monitored.
            </div>
          </div>

          {/* Question Details */}
          <div className="space-y-4 leading-relaxed">
            <div>
              <h3 className="font-extrabold text-white text-sm">Challenge #{problem.challengeNo}</h3>
              <p className="text-dark-300 mt-2">{problem.description}</p>
            </div>

            <div>
              <h4 className="font-bold text-white uppercase text-[10px]">Input Format</h4>
              <p className="text-dark-400 mt-1 whitespace-pre-line">{problem.inputFormat}</p>
            </div>

            <div>
              <h4 className="font-bold text-white uppercase text-[10px]">Output Format</h4>
              <p className="text-dark-400 mt-1 whitespace-pre-line">{problem.outputFormat}</p>
            </div>

            <div>
              <h4 className="font-bold text-white uppercase text-[10px]">Constraints</h4>
              <p className="text-dark-400 mt-1 font-mono">{problem.constraints}</p>
            </div>

            {/* Examples list */}
            <div className="space-y-3 pt-3 border-t border-dark-900">
              <h4 className="font-bold text-white uppercase text-[10px]">Examples</h4>
              {problem.examples.map((ex, i) => (
                <div key={i} className="p-3 bg-dark-900/60 border border-dark-800 rounded-lg space-y-2">
                  <div className="font-bold text-white">Example {i + 1}</div>
                  <div>
                    <span className="text-[10px] text-dark-500 font-bold block uppercase">Input</span>
                    <pre className="font-mono bg-dark-950 p-1.5 rounded text-dark-300 overflow-x-auto mt-0.5">{ex.input}</pre>
                  </div>
                  <div>
                    <span className="text-[10px] text-dark-500 font-bold block uppercase">Output</span>
                    <pre className="font-mono bg-dark-950 p-1.5 rounded text-dark-300 overflow-x-auto mt-0.5">{ex.output}</pre>
                  </div>
                  {ex.explanation && (
                    <div className="text-[10px] text-dark-400 font-medium leading-normal">
                      <strong>Explanation:</strong> {ex.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle Column: Question Numbers list */}
        <div className="w-[6%] border-r border-dark-800 flex flex-col items-center py-4 gap-2 bg-dark-950/10">
          <span className="text-[9px] text-dark-500 font-bold uppercase tracking-wider mb-2">Tasks</span>
          {allProblems.map((p) => {
            const isUnlocked = p.challengeNo === 1 || (profile?.progress?.[language]?.completed || 0) >= (p.challengeNo - 1);
            return (
              <button
                key={p._id}
                disabled={!isUnlocked}
                onClick={() => navigate(`/ide/${p._id}`)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold border transition ${
                  p._id === problemId
                    ? 'bg-purple-500 border-purple-600 text-white'
                    : isUnlocked
                      ? 'bg-dark-900 border-dark-800 text-dark-300 hover:text-white'
                      : 'bg-dark-950 border-dark-900 text-dark-600 cursor-not-allowed opacity-50'
                }`}
                title={isUnlocked ? `Challenge ${p.challengeNo}` : "Locked - Complete previous challenges first"}
              >
                {p.challengeNo}
              </button>
            );
          })}
        </div>

        {/* Right Column: Code Editor + Testing console */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Options Bar */}
          <div className="px-4 py-2 bg-dark-900 border-b border-dark-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-dark-400 font-bold">Language:</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-2.5 py-1 bg-dark-950 border border-dark-800 rounded font-semibold text-white focus:outline-none"
              >
                <option value="Java">Java</option>
                <option value="Python">Python</option>
                <option value="C++">C++</option>
                <option value="JavaScript">JavaScript</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleRunCode}
                disabled={running}
                className="py-1.5 px-3 bg-dark-900 hover:border-brand-500 border border-dark-800 text-white font-bold rounded flex items-center gap-1.5 transition"
              >
                {running ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 text-brand-400" />} Run Code
              </button>
              <button
                onClick={handleSubmitWorkout}
                disabled={submitting}
                className="py-1.5 px-3.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded flex items-center gap-1.5 shadow-lg transition"
              >
                {submitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />} Submit Workout
              </button>
            </div>
          </div>

          {/* Monaco Editor Container */}
          <div className="flex-1 relative border-b border-dark-800">
            <Editor
              height="100%"
              theme="vs-dark"
              language={language.toLowerCase()}
              value={code}
              onChange={(value) => setCode(value || '')}
              options={{
                fontSize: 13,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: 'on',
                automaticLayout: true
              }}
            />
          </div>

          {/* Console / Test results panel */}
          <div className="h-[30%] bg-dark-950 flex flex-col overflow-hidden shrink-0">
            {/* Tabs */}
            <div className="flex bg-dark-900 border-b border-dark-800 text-[10px] font-bold uppercase tracking-wider shrink-0">
              <button
                onClick={() => setConsoleTab('input')}
                className={`px-4 py-2 border-r border-dark-800 transition ${consoleTab === 'input' ? 'bg-dark-950 text-white' : 'text-dark-400 hover:text-white'}`}
              >
                Test Input
              </button>
              <button
                onClick={() => setConsoleTab('output')}
                className={`px-4 py-2 border-r border-dark-800 transition ${consoleTab === 'output' ? 'bg-dark-950 text-white' : 'text-dark-400 hover:text-white'}`}
              >
                Stdout / Error
              </button>
              <button
                onClick={() => setConsoleTab('testcases')}
                className={`px-4 py-2 transition ${consoleTab === 'testcases' ? 'bg-dark-950 text-white' : 'text-dark-400 hover:text-white'}`}
              >
                Test Cases
              </button>
            </div>

            {/* Tab content */}
            <div className="flex-1 p-4 overflow-y-auto font-mono text-dark-300 leading-relaxed bg-dark-950 shadow-inner">
              {consoleTab === 'input' && (
                <div className="h-full flex flex-col gap-2">
                  <label className="text-[10px] text-dark-500 font-bold uppercase font-sans">Custom compile input</label>
                  <textarea
                    value={testInput}
                    onChange={(e) => setTestInput(e.target.value)}
                    className="flex-1 w-full bg-dark-900 border border-dark-800 p-2.5 rounded text-white focus:outline-none resize-none font-mono text-xs"
                    placeholder="Enter test inputs here..."
                  />
                </div>
              )}

              {consoleTab === 'output' && (
                <div className="space-y-3">
                  {executionError ? (
                    <div className="text-rose-400 bg-rose-500/5 border border-rose-500/10 p-3 rounded-lg flex gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <pre className="whitespace-pre-wrap">{executionError}</pre>
                    </div>
                  ) : (
                    <div>
                      <span className="text-[10px] text-dark-500 font-bold block uppercase font-sans mb-1">COMPILER OUTPUT</span>
                      <pre className="bg-dark-900 p-3 rounded border border-dark-850 text-white overflow-x-auto">{testOutput || 'No execution stdout.'}</pre>
                    </div>
                  )}
                </div>
              )}

              {consoleTab === 'testcases' && (
                <div className="space-y-2">
                  {testCasesResult.length === 0 ? (
                    <div className="text-dark-500 text-center py-4 font-sans text-xs">Run Workout submit to evaluate test cases.</div>
                  ) : (
                    testCasesResult.map((tc, index) => (
                      <div key={tc.id} className="flex items-center justify-between p-2.5 rounded bg-dark-900/60 border border-dark-850">
                        <div className="flex items-center gap-2">
                          {tc.passed ? (
                            <CheckCircle className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-rose-400" />
                          )}
                          <span className="font-bold text-white text-xs">{tc.name}</span>
                        </div>
                        <span className={`text-[10px] font-bold uppercase ${tc.passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {tc.passed ? 'Passed' : 'Failed'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
