import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  User, 
  Bot, 
  ChevronRight, 
  Briefcase, 
  Star, 
  AlertCircle, 
  Lightbulb, 
  RefreshCw,
  Trophy,
  ArrowLeft
} from 'lucide-react';
import { generateNextQuestion, evaluateAnswer, InterviewEvaluation } from './services/geminiService';

type InterviewState = 'landing' | 'interviewing' | 'reviewing';

interface Message {
  role: 'user' | 'model';
  text: string;
  evaluation?: InterviewEvaluation;
}

export default function App() {
  const [state, setState] = useState<InterviewState>('landing');
  const [role, setRole] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const startInterview = async () => {
    if (!role.trim()) return;
    setState('interviewing');
    setIsLoading(true);
    try {
      const firstQ = await generateNextQuestion(role, []);
      setMessages([{ role: 'model', text: firstQ.question }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!currentInput.trim() || isLoading) return;

    const userAnswer = currentInput;
    setCurrentInput('');
    setIsLoading(true);

    const updatedMessages: Message[] = [...messages, { role: 'user', text: userAnswer }];
    setMessages(updatedMessages);

    try {
      const lastQuestion = messages[messages.length - 1].text;
      const evaluation = await evaluateAnswer(role, lastQuestion, userAnswer);
      
      // Update the user's message with their evaluation
      const messagesWithEval = updatedMessages.map((m, i) => 
        i === updatedMessages.length - 1 ? { ...m, evaluation } : m
      );
      
      // Get next question
      const nextQ = await generateNextQuestion(role, updatedMessages.map(m => ({ role: m.role, text: m.text })));
      
      setMessages([...messagesWithEval, { role: 'model', text: nextQ.question }]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetInterview = () => {
    setMessages([]);
    setRole('');
    setState('landing');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#1A1A1A] font-sans overflow-hidden selection:bg-orange-200">
      <AnimatePresence mode="wait">
        {state === 'landing' ? (
          <motion.main 
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -100 }}
            className="grid lg:grid-cols-2 h-screen"
          >
            {/* Left side: Content */}
            <div className="flex flex-col justify-center p-8 lg:p-24 space-y-8 bg-white">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center space-x-2 text-orange-600 font-semibold tracking-widest uppercase text-xs"
              >
                <Bot size={16} />
                <span>Next-Gen Technical Assessment</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-6xl lg:text-8xl font-bold leading-[0.85] tracking-tighter"
              >
                INTERVIEW <br /> <span className="text-orange-600 tracking-[-0.05em]">ACE AI.</span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-lg text-gray-500 max-w-md font-medium"
              >
                Master your next technical interview with personalized, real-time feedback and role-specific depth probing.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col space-y-4"
              >
                <div className="relative max-w-md">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input 
                    type="text" 
                    placeholder="Enter Role (e.g. Senior Frontend Engineer)"
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-600/20 focus:border-orange-600 transition-all font-medium"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && startInterview()}
                  />
                </div>
                <button 
                  onClick={startInterview}
                  disabled={!role.trim()}
                  className="group relative flex items-center justify-center space-x-2 bg-[#1A1A1A] text-white p-5 rounded-2xl font-semibold hover:bg-orange-600 transition-all disabled:opacity-50 disabled:hover:bg-[#1A1A1A]"
                >
                  <span>Start Interview session</span>
                  <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </motion.div>
            </div>

            {/* Right side: Visuals */}
            <div className="hidden lg:flex flex-col bg-[#1A1A1A] p-24 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-600/10 blur-[120px] rounded-full" />
              
              <div className="relative z-10 flex flex-col justify-between h-full">
                <div className="space-y-4">
                  <div className="w-12 h-1 bg-orange-600" />
                  <p className="text-sm uppercase tracking-widest text-gray-500 font-bold">Metrics & Prowess</p>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  {[
                    { label: 'Role Specific', value: '100%', detail: 'Deep Probing' },
                    { label: 'Real-time', value: '24/7', detail: 'Instant Feedback' },
                    { label: 'Precision', value: 'High', detail: 'Evaluation Latency' },
                    { label: 'Coverage', value: '∞', detail: 'Global Domains' }
                  ].map((stat, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * i + 0.5 }}
                      className="space-y-1"
                    >
                      <h4 className="text-4xl font-bold">{stat.value}</h4>
                      <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">{stat.label}</p>
                      <p className="text-[9px] uppercase tracking-[0.2em] text-orange-600 font-bold">{stat.detail}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="flex items-center space-x-12">
                   <div className="flex -space-x-3">
                      {[1,2,3].map(i => (
                        <div key={i} className={`w-10 h-10 rounded-full border-2 border-[#1A1A1A] bg-gray-700 flex items-center justify-center`}>
                          <User size={16} />
                        </div>
                      ))}
                   </div>
                   <p className="text-xs text-gray-400 max-w-[200px]">Joined by over 10,000 candidates worldwide preparing for top tech roles.</p>
                </div>
              </div>
            </div>
          </motion.main>
        ) : (
          <motion.div 
            key="interview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex h-screen bg-[#E6E6E6] p-4 lg:p-12 overflow-hidden"
          >
            <div className="container mx-auto flex flex-col h-full space-y-6">
              {/* Header */}
              <div className="flex justify-between items-center bg-[#151619] text-white p-6 rounded-[32px] shadow-2xl">
                <div className="flex items-center space-x-4">
                  <button onClick={resetInterview} className="hover:text-orange-500 transition-colors">
                    <ArrowLeft size={24} />
                  </button>
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">{role}</h2>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold">In-Session Assessment</p>
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="hidden sm:block text-right">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold">Total Score avg</p>
                    <p className="text-2xl font-mono text-orange-500">
                      {messages.reduce((acc, m) => acc + (m.evaluation?.score || 0), 0) / (messages.filter(m => m.evaluation).length || 1).toFixed(1)}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-600/20 border border-orange-600/30 rounded-full flex items-center justify-center animate-pulse">
                    <div className="w-4 h-4 bg-orange-600 rounded-full" />
                  </div>
                </div>
              </div>

              {/* Chat Area */}
              <div className="flex-1 flex flex-col lg:flex-row space-y-6 lg:space-y-0 lg:space-x-6 overflow-hidden">
                <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-6 pr-4 custom-scrollbar">
                  {messages.map((msg, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] ${msg.role === 'user' ? 'bg-white text-[#1A1A1A]' : 'bg-[#151619] text-white'} p-6 rounded-[24px] shadow-sm relative group`}>
                        <div className="flex items-center space-x-2 mb-3">
                          {msg.role === 'model' ? <Bot size={14} className="text-orange-500" /> : <User size={14} className="text-gray-400" />}
                          <span className="text-[9px] uppercase tracking-[0.1em] font-bold opacity-60">
                            {msg.role === 'model' ? 'Interviewer' : 'Candidate'}
                          </span>
                        </div>
                        <p className="text-lg leading-relaxed font-medium">{msg.text}</p>
                        
                        {msg.evaluation && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-6 pt-6 border-t border-gray-100 flex flex-col space-y-4"
                          >
                            <div className="flex items-center justify-between">
                              <span className="flex items-center space-x-2 bg-orange-50 text-orange-700 px-3 py-1 rounded-full text-xs font-bold">
                                <Trophy size={14} />
                                <span>Score: {msg.evaluation.score}/100</span>
                              </span>
                            </div>
                            
                            <div className="grid sm:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <h5 className="text-[10px] uppercase font-bold text-green-600 flex items-center space-x-1">
                                  <Star size={12} /> <span>Strengths</span>
                                </h5>
                                <ul className="text-xs space-y-1 list-disc list-inside text-gray-600">
                                  {msg.evaluation.strengths.slice(0, 3).map((s, i) => <li key={i}>{s}</li>)}
                                </ul>
                              </div>
                              <div className="space-y-2">
                                <h5 className="text-[10px] uppercase font-bold text-red-600 flex items-center space-x-1">
                                  <AlertCircle size={12} /> <span>Weaknesses</span>
                                </h5>
                                <ul className="text-xs space-y-1 list-disc list-inside text-gray-600">
                                  {msg.evaluation.weaknesses.slice(0, 3).map((w, i) => <li key={i}>{w}</li>)}
                                </ul>
                              </div>
                            </div>

                            <div className="p-4 bg-gray-50 rounded-xl space-y-2">
                              <h5 className="text-[10px] uppercase font-bold text-blue-600 flex items-center space-x-1">
                                <Lightbulb size={12} /> <span>Improved Answer</span>
                              </h5>
                              <p className="text-xs text-gray-700 leading-relaxed italic">{msg.evaluation.improvedAnswer}</p>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-[#151619] p-6 rounded-[24px] flex space-x-2">
                        {[0, 1, 2].map(i => (
                          <motion.div 
                            key={i}
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                            className="w-2 h-2 bg-orange-600 rounded-full"
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Sidebar Statistics (Desktop Only) */}
                <div className="hidden xl:flex w-80 flex-col space-y-6">
                  <div className="bg-[#151619] p-8 rounded-[32px] text-white space-y-6 h-fit">
                    <h3 className="text-lg font-bold tracking-tight">Session Stats</h3>
                    <div className="space-y-4">
                      {[
                        { label: 'Technical Depth', value: '92%' },
                        { label: 'Consistency', value: 'B+' },
                        { label: 'Time Efficiency', value: 'V. Good' },
                        { label: 'Confidence', value: 'High' }
                      ].map((item, i) => (
                        <div key={i} className="flex justify-between items-center border-b border-white/5 pb-2">
                          <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">{item.label}</span>
                          <span className="text-sm font-mono text-orange-500">{item.value}</span>
                        </div>
                      ))}
                    </div>
                    <button 
                      onClick={resetInterview}
                      className="w-full flex items-center justify-center space-x-2 py-3 border border-white/10 rounded-xl text-xs font-bold hover:bg-white hover:text-black transition-all"
                    >
                      <RefreshCw size={14} />
                      <span>End & New Session</span>
                    </button>
                  </div>
                  
                  <div className="flex-1 bg-white p-8 rounded-[32px] border border-gray-200">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Guidance</h3>
                    <p className="text-xs text-gray-500 leading-loose">
                      Our AI probes for specific technical details. Try to be as precise as possible. Mention design patterns, performance considerations, and real-world trade-offs in your answers.
                    </p>
                  </div>
                </div>
              </div>

              {/* Input Area */}
              <div className="bg-white p-4 rounded-[40px] shadow-2xl border border-gray-100 mb-4">
                <div className="flex items-center space-x-4 max-w-5xl mx-auto">
                  <input 
                    type="text" 
                    placeholder="Type your detailed technical answer..."
                    className="flex-1 py-4 px-6 bg-gray-50 border-none focus:ring-0 text-lg font-medium placeholder:text-gray-300"
                    value={currentInput}
                    onChange={(e) => setCurrentInput(e.target.value)}
                    disabled={isLoading}
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmitAnswer()}
                  />
                  <button 
                    onClick={handleSubmitAnswer}
                    disabled={isLoading || !currentInput.trim()}
                    className="w-14 h-14 bg-[#151619] text-white rounded-full flex items-center justify-center hover:bg-orange-600 transition-all disabled:opacity-30 shadow-lg"
                  >
                    <Send size={24} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0,0,0,0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(234, 88, 12, 0.5);
        }
      `}</style>
    </div>
  );
}
