
import React, { useState, useEffect } from 'react';
import { LifeArea, UserProfile, Book, Recommendation, ChatMessage, Habit, HealthPlan, Recipe, StudyTechnique, WorkoutRoutine } from './types';
import { 
  getBookRecommendations, 
  getDailyGuidance, 
  streamMentorChat, 
  getHealthPlan, 
  getVegRecipes, 
  getStudyTechniques, 
  getWorkoutProtocols 
} from './services/geminiService';
import { 
  Trophy, 
  BookOpen, 
  Activity, 
  MessageSquare, 
  User, 
  LayoutDashboard,
  ArrowRight,
  Send,
  Loader2,
  CheckCircle2,
  Calendar,
  Plus,
  Trash2,
  Dumbbell,
  Scale,
  Utensils,
  GraduationCap,
  Sparkles,
  Search,
  ChevronRight,
  X,
  Target,
  TrendingUp,
  Zap,
  Crown,
  Gem,
  ArrowUpRight,
  Flame,
  Sword,
  BarChart3,
  Heart
} from 'lucide-react';

const SidebarItem: React.FC<{ 
  icon: React.ReactNode; 
  label: string; 
  active: boolean; 
  onClick: () => void 
}> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
      active 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40 font-bold' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'mentor' | 'books' | 'habits' | 'health' | 'profile' | 'cooking' | 'studies' | 'workouts'>('dashboard');
  const [profile, setProfile] = useState<UserProfile>({
    age: 16,
    weight: 70,
    height: 175,
    activityLevel: 'moderate',
    interests: ['Coding', 'Basketball', 'Technology'],
    goals: ['Build Muscle', 'Saving ₹80,000', 'Learn Coding'],
    religion: 'Buddhism'
  });
  
  const [healthPlan, setHealthPlan] = useState<HealthPlan | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [studyTechs, setStudyTechs] = useState<StudyTechnique[]>([]);
  const [workoutRoutines, setWorkoutRoutines] = useState<WorkoutRoutine[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [habits, setHabits] = useState<Habit[]>([
    { id: '1', name: 'Morning Meditation', completions: [true, true, false, true, true, false, false] },
    { id: '2', name: 'Deep Work Session', completions: [true, true, false, true, false, false, false] },
    { id: '3', name: 'Weight Training', completions: [true, false, true, false, true, false, false] },
    { id: '4', name: 'Reading Finance', completions: [true, true, true, true, false, false, false] }
  ]);
  const [recommendations, setRecommendations] = useState<Record<string, Recommendation | null>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        const [b, h, r, s, w] = await Promise.all([
          getBookRecommendations(profile),
          getHealthPlan(profile),
          getVegRecipes(profile.age),
          getStudyTechniques(),
          getWorkoutProtocols(profile)
        ]);
        setBooks(b);
        setHealthPlan(h);
        setRecipes(r);
        setStudyTechs(s);
        setWorkoutRoutines(w);
        const advice = await getDailyGuidance(LifeArea.MINDSET, profile);
        setRecommendations(prev => ({ ...prev, [LifeArea.MINDSET]: advice }));
      } catch (e) { console.error(e); } finally { setIsLoading(false); }
    };
    init();
  }, []);

  const handleSendMessage = async () => {
    if (!userInput.trim()) return;
    const userMsg: ChatMessage = { role: 'user', content: userInput };
    setChatMessages(prev => [...prev, userMsg]);
    setUserInput('');
    setIsTyping(true);
    try {
      const stream = await streamMentorChat(userInput, profile, chatMessages);
      let assistantResponse = '';
      const assistantMsg: ChatMessage = { role: 'model', content: '' };
      setChatMessages(prev => [...prev, assistantMsg]);
      for await (const chunk of stream) {
        assistantResponse += chunk.text;
        setChatMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content = assistantResponse;
          return newMessages;
        });
      }
    } catch (e) { console.error(e); } finally { setIsTyping(false); }
  };

  const toggleHabit = (id: string, idx: number) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, completions: h.completions.map((c, i) => i === idx ? !c : c) } : h));
  };

  const addHabit = () => {
    const name = prompt("Enter a new habit to track:");
    if (name && name.trim()) {
      setHabits([...habits, { 
        id: Date.now().toString(), 
        name: name.trim(), 
        completions: new Array(7).fill(false) 
      }]);
    }
  };

  const deleteHabit = (id: string) => {
    if (confirm("Are you sure you want to remove this habit?")) {
      setHabits(habits.filter(h => h.id !== id));
    }
  };

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const totalPossibleCompletions = habits.length * 7;
  const actualCompletions = habits.reduce((acc, h) => acc + h.completions.filter(c => c).length, 0);
  const weeklyCompletionRate = totalPossibleCompletions > 0 
    ? Math.round((actualCompletions / totalPossibleCompletions) * 100) 
    : 0;

  const getPerformanceTier = (rate: number) => {
    if (rate >= 90) return { name: 'Elite', color: 'text-indigo-400', icon: <Crown className="w-5 h-5" /> };
    if (rate >= 70) return { name: 'Pro', color: 'text-blue-400', icon: <Gem className="w-5 h-5" /> };
    if (rate >= 40) return { name: 'Rookie', color: 'text-emerald-400', icon: <Trophy className="w-5 h-5" /> };
    return { name: 'Starter', color: 'text-slate-400', icon: <User className="w-5 h-5" /> };
  };

  const tier = getPerformanceTier(weeklyCompletionRate);

  return (
    <div className="flex h-screen text-slate-200 bg-slate-950 overflow-hidden selection:bg-indigo-500/30">
      {/* Sidebar - Professional Dark Theme */}
      <aside className="w-72 glass-panel border-r border-slate-800 p-6 flex flex-col hidden md:flex">
        <div className="flex items-center space-x-3 mb-10 px-2 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/40">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">Rise</span>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto custom-scrollbar pr-2">
          <SidebarItem icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} />
          <SidebarItem icon={<Calendar className="w-5 h-5" />} label="Habit Tracker" active={currentView === 'habits'} onClick={() => setCurrentView('habits')} />
          <SidebarItem icon={<GraduationCap className="w-5 h-5" />} label="Education" active={currentView === 'studies'} onClick={() => setCurrentView('studies')} />
          <SidebarItem icon={<Dumbbell className="w-5 h-5" />} label="Workouts" active={currentView === 'workouts'} onClick={() => setCurrentView('workouts')} />
          <SidebarItem icon={<Utensils className="w-5 h-5" />} label="Nutrition" active={currentView === 'cooking'} onClick={() => setCurrentView('cooking')} />
          <SidebarItem icon={<Activity className="w-5 h-5" />} label="Health Plan" active={currentView === 'health'} onClick={() => setCurrentView('health')} />
          <SidebarItem icon={<MessageSquare className="w-5 h-5" />} label="AI Mentor" active={currentView === 'mentor'} onClick={() => setCurrentView('mentor')} />
          <SidebarItem icon={<BookOpen className="w-5 h-5" />} label="Library" active={currentView === 'books'} onClick={() => setCurrentView('books')} />
          <SidebarItem icon={<User className="w-5 h-5" />} label="Profile" active={currentView === 'profile'} onClick={() => setCurrentView('profile')} />
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-10 pb-24 md:pb-10 relative">
        
        {currentView === 'dashboard' && (
          <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold mb-2 text-white">Welcome, {profile.age}-year-old.</h1>
                <p className="text-slate-400">Track your progress and build consistent habits for a successful future.</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl flex items-center space-x-4 shadow-xl">
                <div className="bg-indigo-600/20 p-3 rounded-2xl">
                  <BarChart3 className="text-indigo-400 w-7 h-7" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Efficiency Index</p>
                  <p className="text-2xl font-bold text-white">{weeklyCompletionRate}%</p>
                </div>
              </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-emerald-500 hover:bg-slate-800/50 transition-all cursor-pointer group" onClick={() => setCurrentView('habits')}>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold flex items-center text-slate-100"><Calendar className="w-4 h-4 mr-2" /> Habits</h3>
                    <ArrowUpRight className="w-4 h-4 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-sm text-slate-400">Total {actualCompletions} tasks completed this week. Keep the streak alive.</p>
                  <div className="mt-4 w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                    <div className="bg-emerald-500 h-full transition-all duration-1000" style={{ width: `${weeklyCompletionRate}%` }}></div>
                  </div>
               </div>
               <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-indigo-500 cursor-pointer hover:bg-slate-800/50 transition-all" onClick={() => setCurrentView('workouts')}>
                  <h3 className="font-bold mb-4 flex items-center text-slate-100"><Dumbbell className="w-4 h-4 mr-2" /> Training</h3>
                  <p className="text-sm text-slate-400">Personalized workout routines to optimize your physical development.</p>
                  <button className="mt-4 text-xs text-indigo-400 font-bold hover:underline uppercase tracking-widest">GO TO WORKOUTS</button>
               </div>
               <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-rose-500 cursor-pointer hover:bg-slate-800/50 transition-all" onClick={() => setCurrentView('cooking')}>
                  <h3 className="font-bold mb-4 flex items-center text-slate-100"><Utensils className="w-4 h-4 mr-2" /> Nutrition</h3>
                  <p className="text-sm text-slate-400">High-performance vegetarian recipes tailored for growth and energy.</p>
               </div>
            </div>

            <section className="glass-panel p-10 rounded-3xl border-slate-800 bg-gradient-to-br from-indigo-900/10 to-transparent relative overflow-hidden">
              <div className="flex justify-between items-center mb-8 relative z-10">
                <h2 className="text-2xl font-bold flex items-center"><Zap className="w-6 h-6 mr-4 text-indigo-400" /> Daily Insight</h2>
                <div className="text-[10px] text-slate-500 uppercase font-black tracking-widest px-4 py-2 rounded-full border border-slate-800 bg-slate-900/50">Curated by AI</div>
              </div>
              {recommendations[LifeArea.MINDSET] ? (
                <div className="grid md:grid-cols-2 gap-10 relative z-10">
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-white tracking-tight">{recommendations[LifeArea.MINDSET]?.title}</h3>
                    <p className="text-slate-400 leading-relaxed text-lg">{recommendations[LifeArea.MINDSET]?.description}</p>
                  </div>
                  <div className="bg-slate-900/80 p-8 rounded-2xl border border-slate-800">
                    <h4 className="font-bold mb-6 text-xs uppercase tracking-[0.2em] text-slate-500">Action Plan</h4>
                    <ul className="space-y-4">
                      {recommendations[LifeArea.MINDSET]?.actionSteps.map((step, i) => (
                        <li key={i} className="flex items-start text-base text-slate-300">
                          <CheckCircle2 className="w-5 h-5 mr-3 text-indigo-500 mt-0.5 shrink-0" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : <div className="py-14 text-center text-slate-500"><Loader2 className="animate-spin mb-4 w-8 h-8 mx-auto" /> Loading your daily guidance...</div>}
            </section>
          </div>
        )}

        {currentView === 'habits' && (
          <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h1 className="text-3xl font-bold text-white">Habit Tracker</h1>
                <p className="text-slate-400">Consistency is the key to mastering any skill.</p>
              </div>
              <button 
                onClick={addHabit}
                className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl transition-all shadow-xl shadow-indigo-900/20 active:scale-95 font-bold uppercase tracking-widest text-sm"
              >
                <Plus className="w-5 h-5" />
                <span>Add Habit</span>
              </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="glass-panel p-8 rounded-3xl border border-slate-800">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Completion Rate</p>
                <p className="text-4xl font-bold text-white">{weeklyCompletionRate}%</p>
                <div className="mt-4 w-full bg-slate-900 rounded-full h-2 overflow-hidden">
                  <div className="bg-indigo-500 h-full transition-all duration-1000" style={{ width: `${weeklyCompletionRate}%` }}></div>
                </div>
              </div>
              <div className="glass-panel p-8 rounded-3xl border border-slate-800">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Total Completions</p>
                <p className="text-4xl font-bold text-white">{actualCompletions}</p>
                <p className="text-xs text-slate-400 mt-2">Current week wins</p>
              </div>
              <div className="glass-panel p-8 rounded-3xl border border-slate-800">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Consistency Rank</p>
                <div className="flex items-center space-x-2">
                  {tier.icon}
                  <p className={`text-4xl font-bold ${tier.color}`}>{tier.name}</p>
                </div>
              </div>
              <div className="glass-panel p-8 rounded-3xl border border-slate-800">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Total Value</p>
                <p className="text-4xl font-bold text-white">₹{(actualCompletions * 500).toLocaleString()}</p>
                <p className="text-xs text-slate-400 mt-2">Arbitrary success score</p>
              </div>
            </div>

            <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-900 border-b border-slate-800">
                    <tr>
                      <th className="p-8 font-bold text-slate-500 text-[10px] uppercase tracking-[0.2em]">Habit Name</th>
                      <th className="p-8 font-bold text-slate-500 text-[10px] uppercase tracking-[0.2em] text-center">Progress</th>
                      {days.map(d => (
                        <th key={d} className="p-8 font-bold text-slate-500 text-[10px] uppercase tracking-[0.2em] text-center">{d}</th>
                      ))}
                      <th className="p-8 w-16"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {habits.map(h => {
                      const score = Math.round((h.completions.filter(c => c).length / 7) * 100);
                      return (
                        <tr key={h.id} className="hover:bg-indigo-500/[0.02] transition-all">
                          <td className="p-8">
                            <span className="font-bold text-white text-lg">{h.name}</span>
                          </td>
                          <td className="p-8">
                             <div className="w-40 bg-slate-900 h-2 rounded-full overflow-hidden mx-auto border border-slate-800">
                               <div className="bg-indigo-500 h-full transition-all duration-1000" style={{ width: `${score}%` }}></div>
                             </div>
                             <p className="text-[11px] font-bold text-center mt-3 uppercase text-slate-500">{score}% Done</p>
                          </td>
                          {h.completions.map((c, i) => (
                            <td key={i} className="p-8 text-center border-l border-slate-800/10">
                              <button onClick={() => toggleHabit(h.id, i)} className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${c ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' : 'bg-slate-900 text-slate-700 border border-slate-800 hover:border-indigo-500/50'}`}>
                                {c ? <CheckCircle2 className="w-6 h-6" /> : <Plus className="w-5 h-5 opacity-20" />}
                              </button>
                            </td>
                          ))}
                          <td className="p-8">
                            <button onClick={() => deleteHabit(h.id)} className="text-slate-700 hover:text-rose-500 transition-colors p-2 rounded-lg hover:bg-rose-500/10">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {currentView === 'workouts' && (
          <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in">
            <header>
              <h1 className="text-3xl font-bold text-white">Workouts</h1>
              <p className="text-slate-400">Personalized training routines for your age and physique goals.</p>
            </header>
            <div className="grid md:grid-cols-3 gap-8">
              {workoutRoutines.map((routine, i) => (
                <div key={i} className="glass-panel p-8 rounded-3xl flex flex-col hover:border-indigo-500/30 transition-all border border-slate-800">
                  <div className="flex justify-between items-start mb-6">
                    <div className="bg-indigo-600/10 p-4 rounded-2xl border border-indigo-500/20"><Flame className="w-7 h-7 text-indigo-500" /></div>
                    <span className="text-[10px] bg-slate-800 border border-slate-700 px-4 py-1.5 rounded-full font-bold text-slate-300 uppercase tracking-widest">{routine.category}</span>
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-white">{routine.title}</h3>
                  <p className="text-sm text-slate-400 mb-8 leading-relaxed">{routine.description}</p>
                  <div className="space-y-4 flex-1">
                    {routine.exercises.map((ex, j) => (
                      <div key={j} className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 group hover:border-indigo-500/20 transition-all">
                        <div className="flex justify-between items-center mb-1">
                          <p className="font-bold text-white">{ex.name}</p>
                          <p className="text-xs font-bold text-indigo-400 uppercase">{ex.sets}x{ex.reps}</p>
                        </div>
                        <p className="text-[10px] text-slate-500 uppercase font-black tracking-tight">{ex.benefit}</p>
                      </div>
                    ))}
                  </div>
                  <button className="mt-10 w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-sm font-bold uppercase tracking-widest transition-all">Start Routine</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentView === 'cooking' && (
          <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in">
            <header>
              <h1 className="text-3xl font-bold text-white">Nutrition</h1>
              <p className="text-slate-400">Healthy, simple vegetarian meals optimized for physical growth.</p>
            </header>
            <div className="grid md:grid-cols-3 gap-8">
              {recipes.map((recipe, i) => (
                <div key={i} className="glass-panel p-8 rounded-3xl flex flex-col border border-slate-800">
                  <div className="flex justify-between items-start mb-8">
                    <div className="bg-rose-600/10 p-4 rounded-2xl border border-rose-500/20"><Utensils className="w-7 h-7 text-rose-500" /></div>
                    <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 px-4 py-1.5 rounded-full font-bold text-emerald-400 uppercase tracking-widest">{recipe.difficulty}</span>
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-white">{recipe.name}</h3>
                  <p className="text-xs text-slate-500 mb-8 font-bold uppercase tracking-widest">Prep Time: {recipe.prepTime}</p>
                  <div className="space-y-6 flex-1">
                    <ul className="text-sm text-slate-300 space-y-3">
                      {recipe.ingredients.map((ing, j) => <li key={j} className="flex items-center"><ChevronRight className="w-4 h-4 mr-2 text-rose-500" /> {ing}</li>)}
                    </ul>
                  </div>
                  <button className="mt-10 w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl text-sm font-bold uppercase tracking-widest transition-all border border-slate-700">View Recipe</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentView === 'studies' && (
          <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in">
            <header>
              <h1 className="text-3xl font-bold text-white">Education Protocols</h1>
              <p className="text-slate-400">Techniques to optimize learning speed and information retention.</p>
            </header>
            <div className="space-y-6">
              {studyTechs.map((tech, i) => (
                <div key={i} className="glass-panel p-10 rounded-3xl border border-slate-800">
                  <div className="flex justify-between items-start mb-6">
                    <h3 className="text-2xl font-bold text-indigo-400">{tech.name}</h3>
                    <span className="bg-slate-800 text-slate-300 text-[10px] font-bold px-4 py-1.5 rounded-full border border-slate-700 uppercase tracking-widest">{tech.type} Method</span>
                  </div>
                  <p className="text-lg text-slate-300 mb-8 italic">"{tech.description}"</p>
                  <div className="bg-slate-900/50 p-8 rounded-2xl border border-slate-800">
                    <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-6 tracking-widest">How to Apply:</h4>
                    <div className="grid md:grid-cols-2 gap-6">
                      {tech.howTo.map((step, k) => (
                        <div key={k} className="flex items-start space-x-4 text-slate-300">
                          <div className="w-8 h-8 bg-indigo-600/10 rounded-xl flex items-center justify-center text-xs font-bold text-indigo-500 border border-indigo-500/20 shrink-0">{k+1}</div>
                          <span className="font-medium text-sm leading-relaxed">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentView === 'health' && (
          <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in">
            <header>
              <h1 className="text-3xl font-bold text-white">Health Summary</h1>
              <p className="text-slate-400">Nutritional and physiological baseline targets.</p>
            </header>
            {healthPlan ? (
              <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 glass-panel p-10 rounded-3xl space-y-10 border border-slate-800">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { l: 'Calories', v: healthPlan.dailyCalories, c: 'indigo', unit: 'kcal' },
                      { l: 'Protein', v: healthPlan.protein, c: 'emerald', unit: 'g' },
                      { l: 'Carbs', v: healthPlan.carbs, c: 'blue', unit: 'g' },
                      { l: 'Fats', v: healthPlan.fats, c: 'rose', unit: 'g' },
                    ].map(s => (
                      <div key={s.l} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col items-center text-center">
                        <p className="text-[10px] font-bold text-slate-500 uppercase mb-3 tracking-widest">{s.l}</p>
                        <p className={`text-3xl font-bold text-white mb-1`}>{s.v}</p>
                        <p className="text-[10px] text-slate-600 font-bold uppercase">{s.unit}</p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-indigo-600/5 p-8 rounded-2xl border border-indigo-500/10">
                    <h3 className="font-bold text-xl mb-4 text-indigo-400 flex items-center"><Zap className="w-6 h-6 mr-3" /> Recommended Focus</h3>
                    <p className="text-slate-300 leading-relaxed font-medium">Goal: {healthPlan.focus}</p>
                    <p className="text-slate-400 text-sm mt-2">Primary Method: {healthPlan.workoutType}</p>
                  </div>
                </div>
                <div className="glass-panel p-10 rounded-3xl border border-slate-800 bg-slate-900/30">
                   <h4 className="font-bold text-xs uppercase text-slate-500 mb-8 tracking-widest text-center">Update Body Stats</h4>
                   <div className="space-y-8 text-center">
                     <div>
                       <span className="text-6xl font-bold text-white">{profile.weight}</span>
                       <span className="text-slate-500 font-bold ml-2">kg</span>
                     </div>
                     <input type="range" min="40" max="150" value={profile.weight} onChange={(e) => setProfile({...profile, weight: +e.target.value})} className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-indigo-500" />
                     <button onClick={async () => { setIsLoading(true); const p = await getHealthPlan(profile); setHealthPlan(p); setIsLoading(false); }} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-xl text-sm font-bold transition-all shadow-lg uppercase tracking-widest">Update Metrics</button>
                   </div>
                </div>
              </div>
            ) : <div className="py-20 text-center"><Loader2 className="animate-spin inline mr-2 text-indigo-500" /> Calculating plan...</div>}
          </div>
        )}

        {currentView === 'mentor' && (
          <div className="max-w-4xl mx-auto h-[calc(100vh-200px)] flex flex-col animate-in fade-in">
            <header className="mb-10 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white">AI Mentor</h1>
                <p className="text-slate-400">Ask questions about your career, studies, or personal development.</p>
              </div>
              <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl">
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
            </header>
            <div className="flex-1 overflow-y-auto space-y-6 mb-8 pr-4 custom-scrollbar">
              {chatMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full opacity-30 text-center p-12">
                  <Zap className="w-16 h-16 mb-6 text-indigo-500" />
                  <p className="text-xl font-bold mb-2">How can I help you succeed today?</p>
                  <p className="text-sm max-w-xs text-slate-500">Ask for advice on time management, career paths, or learning strategies.</p>
                </div>
              )}
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4`}>
                  <div className={`max-w-[85%] p-6 rounded-2xl shadow-lg ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700'}`}>
                    <p className="text-base leading-relaxed whitespace-pre-wrap">{m.content}</p>
                  </div>
                </div>
              ))}
              {isTyping && <div className="flex justify-start"><div className="bg-slate-800 px-6 py-4 rounded-2xl rounded-tl-none animate-pulse text-indigo-400 text-xs font-bold uppercase tracking-widest border border-slate-700">Mentor is thinking...</div></div>}
            </div>
            <div className="relative">
              <input type="text" value={userInput} onChange={e => setUserInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMessage()} placeholder="Type your message..." className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-6 px-8 text-white text-lg focus:border-indigo-500 outline-none shadow-xl transition-all" />
              <button onClick={handleSendMessage} className="absolute right-4 top-4 p-3.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all active:scale-90"><Send className="w-6 h-6" /></button>
            </div>
          </div>
        )}

        {currentView === 'books' && (
          <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in">
            <header>
              <h1 className="text-3xl font-bold text-white">Growth Library</h1>
              <p className="text-slate-400">Curated reading list for developing high-value skills and mindset.</p>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {books.map((b, i) => (
                <div key={i} className="glass-panel p-8 rounded-3xl flex flex-col hover:-translate-y-2 transition-all duration-300 border border-slate-800">
                  <div className="h-14 w-14 bg-indigo-600/10 rounded-xl flex items-center justify-center mb-6 border border-indigo-500/20"><BookOpen className="w-7 h-7 text-indigo-500" /></div>
                  <h3 className="font-bold text-lg leading-tight mb-2 text-white">{b.title}</h3>
                  <p className="text-[10px] text-indigo-400 mb-6 font-bold uppercase tracking-widest">{b.author}</p>
                  <p className="text-sm text-slate-400 mb-8 flex-1 leading-relaxed">"{b.summary}"</p>
                  <div className="text-[10px] uppercase font-bold text-slate-300 bg-slate-800 p-2 rounded-lg text-center tracking-widest">{b.category}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentView === 'profile' && (
          <div className="max-w-4xl mx-auto animate-in fade-in space-y-12">
            <header className="flex items-center space-x-6">
               <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl">
                  <User className="w-10 h-10 text-white" />
               </div>
               <div>
                 <h1 className="text-4xl font-bold text-white tracking-tight">User Profile</h1>
                 <p className="text-indigo-400 font-bold uppercase text-xs tracking-widest mt-1">Growth Tier: {tier.name}</p>
               </div>
            </header>
            <div className="grid md:grid-cols-2 gap-10">
              <div className="glass-panel p-10 rounded-3xl space-y-8 border border-slate-800">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Age</label>
                  <input type="number" value={profile.age} onChange={e => setProfile({...profile, age: +e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 mt-2 focus:border-indigo-500 text-white font-bold text-lg outline-none transition-all shadow-inner" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 block">Current Activity Protocol</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['sedentary', 'moderate', 'active'].map(level => (
                      <button key={level} onClick={() => setProfile({...profile, activityLevel: level as any})} className={`py-3 px-2 rounded-xl border text-[10px] font-bold uppercase tracking-widest transition-all ${profile.activityLevel === level ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>{level}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="glass-panel p-10 rounded-3xl border border-slate-800">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6 block">Current Goals</label>
                <div className="flex flex-col space-y-4">
                  {profile.goals.map((g, i) => (
                    <div key={i} className="flex items-center p-4 bg-slate-900 rounded-xl border border-slate-800">
                       <Target className="w-5 h-5 text-indigo-500 mr-4" />
                       <span className="text-sm font-bold text-slate-300">{g}</span>
                    </div>
                  ))}
                  <button onClick={() => {
                    const g = prompt("Add a new goal:");
                    if(g) setProfile({...profile, goals: [...profile.goals, g]});
                  }} className="text-slate-500 hover:text-indigo-400 text-xs font-bold uppercase tracking-widest py-3 border border-dashed border-slate-800 rounded-xl transition-all">Add New Goal</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Nav - Professional Styling */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-panel border-t border-slate-800 px-4 py-4 flex justify-around items-center z-50 bg-slate-950/95 backdrop-blur-xl">
        <button onClick={() => setCurrentView('dashboard')} className={`p-3 rounded-xl transition-all ${currentView === 'dashboard' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}><LayoutDashboard className="w-6 h-6" /></button>
        <button onClick={() => setCurrentView('habits')} className={`p-3 rounded-xl transition-all ${currentView === 'habits' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}><Calendar className="w-6 h-6" /></button>
        <button onClick={() => setCurrentView('workouts')} className={`p-3 rounded-xl transition-all ${currentView === 'workouts' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}><Dumbbell className="w-6 h-6" /></button>
        <button onClick={() => setCurrentView('mentor')} className={`p-3 rounded-xl transition-all ${currentView === 'mentor' ? 'bg-indigo-600 text-white' : 'text-slate-600'}`}><MessageSquare className="w-6 h-6" /></button>
      </nav>
    </div>
  );
};

export default App;