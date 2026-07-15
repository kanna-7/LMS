import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Bookmark, Download, Search, Youtube, CheckSquare, Award, AlertCircle, CheckCircle } from 'lucide-react';

export default function Books() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [bookmarks, setBookmarks] = useState([]);
  const [readingBook, setReadingBook] = useState(null);

  // Syllabus reader states
  const [activeTopicIndex, setActiveTopicIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('learn'); // 'learn', 'quiz', 'assignment'
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Java learning contents database
  const javaSyllabus = [
    {
      title: "1. Introduction & Setup",
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white">Introduction to Java</h3>
          <p className="text-dark-300 leading-relaxed text-xs">
            Java is a high-level, class-based, object-oriented programming language designed to have as few implementation dependencies as possible. The main principle is <strong>WORA</strong>: "Write Once, Run Anywhere", enabled by compiling source code to bytecode which is run by the Java Virtual Machine (JVM).
          </p>
          
          <h4 className="font-bold text-white text-xs mt-4">Key Architecture Components:</h4>
          <ul className="list-disc pl-5 space-y-1.5 text-dark-300 text-xs">
            <li><strong>JDK (Java Development Kit)</strong>: The full tool suite containing compilers, debuggers, and runtime.</li>
            <li><strong>JRE (Java Runtime Environment)</strong>: Provides class libraries and JVM needed to run compiled bytecode.</li>
            <li><strong>JVM (Java Virtual Machine)</strong>: The core engine that interprets bytecode into machine level instructions.</li>
          </ul>

          <h4 className="font-bold text-white text-xs mt-4">Hello World Example:</h4>
          <pre className="p-3 bg-dark-900 border border-dark-800 rounded font-mono text-white text-xs leading-normal overflow-x-auto">
{`public class Solution {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`}
          </pre>
        </div>
      ),
      youtubeLinks: [
        { title: "Java Tutorial for Beginners (Telusko)", url: "https://www.youtube.com/watch?v=A74TOX803D0" },
        { title: "Java Full Course for Beginners (freeCodeCamp)", url: "https://www.youtube.com/watch?v=grEKMHGYyns" }
      ],
      quiz: [
        {
          question: "What does the JVM (Java Virtual Machine) do?",
          options: [
            "Compiles source files directly into executable binaries",
            "Executes bytecode across compatible runtime platforms",
            "Validates bracket styling errors",
            "Creates database schemas"
          ],
          correct: 1
        },
        {
          question: "Which component is required to compile Java programs?",
          options: ["JRE", "JVM", "JDK", "LowDB"],
          correct: 2
        }
      ],
      assignment: {
        title: "Task #1: Hello World Setup",
        desc: "Write a program in the Coding Dojo workspace that prints 'Hello, World!' to standard console output. Successfully submit task #1 to earn your first rating points!"
      }
    },
    {
      title: "2. Classes and Objects",
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white">Understanding Classes & Objects</h3>
          <p className="text-dark-300 leading-relaxed text-xs">
            Java is built entirely around object-oriented concepts. A <strong>Class</strong> is a blueprint or template from which objects are created. An <strong>Object</strong> is a physical instance of a class containing state values (fields) and behavior routines (methods).
          </p>

          <h4 className="font-bold text-white text-xs mt-4">Basic Class Definition:</h4>
          <pre className="p-3 bg-dark-900 border border-dark-800 rounded font-mono text-white text-xs leading-normal overflow-x-auto">
{`class Student {
    String name;
    int rollNo;

    void introduce() {
        System.out.println("Hi, I am " + name);
    }
}

// Creating class instance
Student s1 = new Student();
s1.name = "Praveen";
s1.introduce(); // Output: Hi, I am Praveen`}
          </pre>
        </div>
      ),
      youtubeLinks: [
        { title: "Classes & Objects OOP Concepts (Kunal Kushwaha)", url: "https://www.youtube.com/watch?v=m_MvL6jV1pM" }
      ],
      quiz: [
        {
          question: "What is an instance of a class called?",
          options: ["Blueprints", "Methods", "Variables", "Objects"],
          correct: 3
        },
        {
          question: "Which operator is used to allocate heap memory for objects?",
          options: ["class", "new", "this", "super"],
          correct: 1
        }
      ],
      assignment: {
        title: "Task #2: Calculator Instance",
        desc: "Design a Class named 'Calculator' containing methods to add two numbers. Go to your Coding Dojo to complete the sum workout."
      }
    },
    {
      title: "3. Inheritance & Polymorphism",
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white">Inheritance and Method Overriding</h3>
          <p className="text-dark-300 leading-relaxed text-xs">
            <strong>Inheritance</strong> allows a child class (subclass) to inherit fields and methods from a parent class (superclass) using the <code>extends</code> keyword. 
            <strong>Polymorphism</strong> (many forms) allows objects to display different behaviors based on contextual instances, typically via method overriding (runtime) and overloading (compile-time).
          </p>

          <h4 className="font-bold text-white text-xs mt-4">Inheritance Demo:</h4>
          <pre className="p-3 bg-dark-900 border border-dark-800 rounded font-mono text-white text-xs leading-normal overflow-x-auto">
{`class Vehicle {
    void run() {
        System.out.println("Vehicle is running");
    }
}

class Car extends Vehicle {
    @Override
    void run() { // Overriding
        System.out.println("Car is driving");
    }
}`}
          </pre>
        </div>
      ),
      youtubeLinks: [
        { title: "Inheritance and Polymorphism Deep Dive (Telusko)", url: "https://www.youtube.com/watch?v=0k5G6F0m73g" }
      ],
      quiz: [
        {
          question: "Which keyword is used to inherit a class in Java?",
          options: ["implements", "extends", "inherits", "super"],
          correct: 1
        },
        {
          question: "What is method overriding achieving?",
          options: ["Compile-time polymorphism", "Runtime polymorphism", "Security encapsulation", "Package compilation"],
          correct: 1
        }
      ],
      assignment: {
        title: "Task #3: Vehicle Polymorphism",
        desc: "Write child classes that override parent method behaviors and test them inside the Dojo. Expand the Vehicle parent templates."
      }
    }
  ];

  useEffect(() => {
    fetchBooks();
    const stored = JSON.parse(localStorage.getItem('bookmarks') || '[]');
    setBookmarks(stored);
  }, []);

  const fetchBooks = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/books', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setBooks(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleBookmark = (bookId) => {
    let updated;
    if (bookmarks.includes(bookId)) {
      updated = bookmarks.filter(id => id !== bookId);
    } else {
      updated = [...bookmarks, bookId];
    }
    setBookmarks(updated);
    localStorage.setItem('bookmarks', JSON.stringify(updated));
  };

  const filteredBooks = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase()) ||
    b.category.toLowerCase().includes(search.toLowerCase())
  );

  const categories = ['All', ...new Set(books.map(b => b.category))];
  const [activeCategory, setActiveCategory] = useState('All');

  const displayedBooks = activeCategory === 'All'
    ? filteredBooks
    : filteredBooks.filter(b => b.category === activeCategory);

  const mockOpenBook = (book) => {
    setReadingBook(book);
    setActiveTopicIndex(0);
    setActiveTab('learn');
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleSelectQuizOption = (qIndex, optionIndex) => {
    setQuizAnswers(prev => ({
      ...prev,
      [qIndex]: optionIndex
    }));
  };

  const calculateQuizScore = (topic) => {
    let score = 0;
    topic.quiz.forEach((q, index) => {
      if (quizAnswers[index] === q.correct) {
        score++;
      }
    });
    return score;
  };

  return (
    <div className="min-h-screen bg-dark-950 p-6">
      {/* Title Header */}
      <div className="mb-8 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <span className="text-[10px] text-pink-400 font-extrabold uppercase tracking-widest">DIGITAL ARCHIVE</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Digital Library</h1>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-dark-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search books, authors..."
            className="w-full pl-10 pr-4 py-2.5 bg-dark-900 border border-dark-800 rounded-xl text-xs text-white placeholder-dark-500 focus:outline-none focus:border-brand-500 transition"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap ${
              activeCategory === cat
                ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/20'
                : 'bg-dark-900 border border-dark-800 text-dark-300 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Books */}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {displayedBooks.map(book => {
          const isBookmarked = bookmarks.includes(book._id);
          return (
            <div key={book._id} className="glass p-5 rounded-2xl border border-dark-800 hover:border-pink-500/30 flex flex-col justify-between group transition">
              <div>
                {/* Book Graphic Cover Mockup */}
                <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-pink-500/10 via-brand-500/5 to-dark-900 border border-dark-800 flex items-center justify-center mb-4 group-hover:scale-[1.02] transition shadow-inner">
                  <BookOpen className="w-12 h-12 text-pink-400 group-hover:animate-pulse" />
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] bg-pink-500/10 border border-pink-500/20 text-pink-300 px-2 py-0.5 rounded font-extrabold uppercase">
                    {book.category}
                  </span>
                  <h3 className="font-extrabold text-white text-base leading-tight pt-1 group-hover:text-pink-300 transition">
                    {book.title}
                  </h3>
                  <p className="text-xs text-dark-400 font-medium">By {book.author}</p>
                </div>
              </div>

              {/* Actions row */}
              <div className="flex gap-2 mt-6 pt-3 border-t border-dark-900">
                <button
                  onClick={() => mockOpenBook(book)}
                  className="flex-1 py-2 bg-dark-900 hover:bg-pink-500/15 border border-dark-800 text-xs font-bold text-white rounded-lg transition"
                >
                  Read Book
                </button>
                <button
                  onClick={() => toggleBookmark(book._id)}
                  className={`p-2 rounded-lg border transition ${
                    isBookmarked
                      ? 'bg-pink-500/10 border-pink-500 text-pink-400'
                      : 'bg-dark-900 border-dark-800 text-dark-400 hover:text-white'
                  }`}
                  title="Bookmark Book"
                >
                  <Bookmark className="w-4 h-4 fill-current" />
                </button>
                <a
                  href="#"
                  onClick={(e) => { e.preventDefault(); alert("PDF Download initiated!"); }}
                  className="p-2 rounded-lg bg-dark-900 border border-dark-800 text-dark-400 hover:text-white transition"
                  title="Download Book"
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            </div>
          );
        })}

        {displayedBooks.length === 0 && (
          <div className="col-span-full py-16 text-center text-xs text-dark-500">
            No books found matching search criteria.
          </div>
        )}
      </div>

      {/* Book Mockup Reader Modal */}
      {readingBook && (
        <div className="fixed inset-0 bg-dark-950/95 backdrop-blur-md flex items-center justify-center p-4 z-[999]">
          <div className="w-full max-w-5xl h-[85vh] glass border border-pink-500/40 p-6 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b border-dark-800 shrink-0">
              <div>
                <span className="text-[10px] text-pink-400 font-extrabold uppercase tracking-wide">SMART LEARN ARCHIVE</span>
                <h3 className="font-extrabold text-lg text-white mt-0.5">{readingBook.title}</h3>
              </div>
              <button
                onClick={() => setReadingBook(null)}
                className="px-3 py-1.5 bg-dark-900 border border-dark-800 text-xs font-bold text-dark-300 hover:text-white rounded-lg transition"
              >
                Close Reader
              </button>
            </div>

            {/* Split Learning Dashboard Layout */}
            <div className="flex-1 flex overflow-hidden">
              {/* Left Syllabus index */}
              <div className="w-1/4 border-r border-dark-800 p-4 space-y-1.5 overflow-y-auto shrink-0 bg-dark-950/20">
                <span className="text-[9px] text-dark-500 font-bold uppercase tracking-wider block mb-2 px-1">Syllabus Topics</span>
                {(readingBook.title === 'Java Programming' ? javaSyllabus : [{ title: "1. Overview & Setup" }]).map((t, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveTopicIndex(idx);
                      setActiveTab('learn');
                      setQuizAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className={`w-full py-2.5 px-3 rounded-lg text-left font-bold text-xs transition ${
                      activeTopicIndex === idx
                        ? 'bg-pink-500 text-white shadow'
                        : 'text-dark-300 hover:bg-dark-900'
                    }`}
                  >
                    {t.title}
                  </button>
                ))}
              </div>

              {/* Right content view area */}
              <div className="flex-1 flex flex-col overflow-hidden bg-dark-950/40">
                {/* Content Tabs */}
                {readingBook.title === 'Java Programming' && (
                  <div className="flex bg-dark-900 border-b border-dark-800 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                    <button
                      onClick={() => setActiveTab('learn')}
                      className={`px-6 py-3 border-r border-dark-800 transition ${activeTab === 'learn' ? 'bg-dark-950 text-white border-t-2 border-t-pink-500' : 'text-dark-400 hover:text-white'}`}
                    >
                      Read Topic
                    </button>
                    <button
                      onClick={() => setActiveTab('quiz')}
                      className={`px-6 py-3 border-r border-dark-800 transition ${activeTab === 'quiz' ? 'bg-dark-950 text-white border-t-2 border-t-pink-500' : 'text-dark-400 hover:text-white'}`}
                    >
                      Take Quiz
                    </button>
                    <button
                      onClick={() => setActiveTab('assignment')}
                      className={`px-6 py-3 transition ${activeTab === 'assignment' ? 'bg-dark-950 text-white border-t-2 border-t-pink-500' : 'text-dark-400 hover:text-white'}`}
                    >
                      Assignment
                    </button>
                  </div>
                )}

                {/* Main dynamic tabs viewer */}
                <div className="flex-1 overflow-y-auto p-6">
                  {readingBook.title === 'Java Programming' ? (
                    <>
                      {activeTab === 'learn' && (
                        <div className="space-y-6">
                          {/* Rich HTML body */}
                          {javaSyllabus[activeTopicIndex].content}

                          {/* YouTube Referral videos link section */}
                          <div className="pt-6 border-t border-dark-850 space-y-3">
                            <span className="text-[10px] text-pink-400 font-extrabold uppercase tracking-widest flex items-center gap-1">
                              <Youtube className="w-4 h-4 text-rose-500" /> Youtube Referral Classes
                            </span>
                            <div className="grid sm:grid-cols-2 gap-3.5">
                              {javaSyllabus[activeTopicIndex].youtubeLinks.map((yt, i) => (
                                <a
                                  key={i}
                                  href={yt.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-3 bg-dark-900 border border-dark-800 rounded-xl hover:border-pink-500/30 transition flex items-center justify-between text-xs font-bold text-white group"
                                >
                                  <span className="truncate group-hover:text-pink-300 transition">{yt.title}</span>
                                  <Youtube className="w-4 h-4 text-dark-500 group-hover:text-rose-500 shrink-0 ml-2" />
                                </a>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'quiz' && (
                        <div className="space-y-6">
                          <div className="pb-3 border-b border-dark-800">
                            <h3 className="text-base font-bold text-white">Interactive Topic Quiz</h3>
                            <p className="text-[10px] text-dark-400 mt-1">Answer the questions below to evaluate your knowledge progress.</p>
                          </div>

                          <div className="space-y-6">
                            {javaSyllabus[activeTopicIndex].quiz.map((q, qIdx) => (
                              <div key={qIdx} className="p-4 bg-dark-900/40 border border-dark-850 rounded-xl space-y-3">
                                <div className="font-semibold text-white text-xs">
                                  Q{qIdx + 1}: {q.question}
                                </div>
                                <div className="space-y-2 text-xs">
                                  {q.options.map((opt, oIdx) => {
                                    const isSelected = quizAnswers[qIdx] === oIdx;
                                    const isCorrect = q.correct === oIdx;
                                    
                                    let borderStyle = "border-dark-800 bg-dark-900/20";
                                    if (quizSubmitted) {
                                      if (isCorrect) borderStyle = "border-emerald-500 bg-emerald-500/5 text-emerald-400";
                                      else if (isSelected) borderStyle = "border-rose-500 bg-rose-500/5 text-rose-400";
                                    } else if (isSelected) {
                                      borderStyle = "border-pink-500 bg-pink-500/5 text-white";
                                    }

                                    return (
                                      <button
                                        key={oIdx}
                                        disabled={quizSubmitted}
                                        onClick={() => handleSelectQuizOption(qIdx, oIdx)}
                                        className={`w-full py-2.5 px-4 rounded-lg border text-left font-medium transition ${borderStyle}`}
                                      >
                                        {opt}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>

                          {!quizSubmitted ? (
                            <button
                              onClick={() => setQuizSubmitted(true)}
                              className="w-full py-3 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-xl transition"
                            >
                              Submit Quiz Answers
                            </button>
                          ) : (
                            <div className="p-4 rounded-xl border border-pink-500 bg-pink-500/5 flex items-center justify-between">
                              <div>
                                <span className="text-[10px] text-pink-300 font-extrabold uppercase">QUIZ EVALUATION RESULTS</span>
                                <div className="text-white font-bold text-sm mt-0.5">
                                  Score: {calculateQuizScore(javaSyllabus[activeTopicIndex])} / {javaSyllabus[activeTopicIndex].quiz.length}
                                </div>
                              </div>
                              <button
                                onClick={() => { setQuizAnswers({}); setQuizSubmitted(false); }}
                                className="py-2 px-4 bg-dark-900 hover:bg-pink-500/10 border border-dark-800 text-white font-bold rounded"
                              >
                                Retry Quiz
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {activeTab === 'assignment' && (
                        <div className="space-y-5">
                          <div className="p-5 bg-dark-900/60 border border-dark-800 rounded-2xl relative overflow-hidden space-y-4">
                            <span className="text-[9px] text-pink-400 border border-pink-500/20 bg-pink-500/10 px-2 py-0.5 rounded font-extrabold uppercase tracking-wide inline-block">
                              PRACTICAL ASSIGNMENT
                            </span>
                            <h3 className="font-extrabold text-lg text-white">
                              {javaSyllabus[activeTopicIndex].assignment.title}
                            </h3>
                            <p className="text-dark-300 text-xs leading-relaxed">
                              {javaSyllabus[activeTopicIndex].assignment.desc}
                            </p>
                          </div>

                          <div className="flex gap-4">
                            <button
                              onClick={() => { setReadingBook(null); navigate('/dojo'); }}
                              className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-1.5"
                            >
                              <Award className="w-4 h-4" /> Go to Dojo Workout
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    // Default template for other books
                    <div className="py-12 text-center space-y-4 text-xs">
                      <h2 className="text-xl font-bold text-white">CHAPTER 1: Introduction Overview</h2>
                      <p className="text-dark-400 max-w-md mx-auto leading-relaxed">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet.
                      </p>
                      <p className="text-center font-bold text-dark-500 pt-8">--- Page 1 of 12 ---</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
