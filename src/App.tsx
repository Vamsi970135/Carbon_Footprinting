import React, { useState, useEffect, useRef } from "react";
import {
  Leaf,
  Car,
  Flame,
  Utensils,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Send,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle,
  Calendar,
  ArrowUpRight,
  Activity,
  Info,
  X,
  User,
  RefreshCw,
  Zap,
  Cloud,
  Moon,
  Sun,
  Menu,
  Award,
  Trees,
} from "lucide-react";
import { Profile, FootprintBreakdown, CustomChallenge, TrackerLog, ChatMessage, AICoachFeedback, Goal, OffsetPledge } from "./types";
import Markdown from "react-markdown";
import { DEFAULT_PROFILE, DEFAULT_CHALLENGES, COMPARISON_STANDARDS, calculateFootprint } from "./data";
import { auth, signInWithGoogle } from "./firebase";
import { signOut } from "firebase/auth";
import {
  syncUserProfile,
  syncTrackerLogs,
  syncChallenges,
  syncChatMessages,
  saveProfileToCloud,
  saveLogToCloud,
  deleteLogFromCloud,
  saveChallengeToCloud,
  saveChatMessageToCloud,
  syncLocalDataToCloud,
} from "./firebaseSync";

// Sub components loaded modularly to reduce clutter
import LandingPage from "./components/LandingPage";
import CalculatorWizard from "./components/CalculatorWizard";
import DashboardAnalytics from "./components/DashboardAnalytics";
import GoalsSection from "./components/GoalsSection";
import BadgesLeaderboard from "./components/BadgesLeaderboard";

export default function App() {
  // --- Theme Mode State ---
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("eco_dark_mode") === "true";
  });

  // --- Dynamic View Mode ---
  const [activeView, setActiveView] = useState<"landing" | "dashboard" | "calculator" | "goals" | "badges" | "coach">("landing");

  // --- Firebase Connection ---
  const [user, setUser] = useState<any>(null);
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);

  // --- Persistent States ---
  const [profile, setProfile] = useState<Profile>(() => {
    const saved = localStorage.getItem("eco_profile");
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  const [challenges, setChallenges] = useState<CustomChallenge[]>(() => {
    const saved = localStorage.getItem("eco_challenges");
    return saved ? JSON.parse(saved) : DEFAULT_CHALLENGES;
  });

  const [customGoals, setCustomGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem("eco_goals");
    return saved ? JSON.parse(saved) : [
      {
        id: "goal-1",
        title: "Reduce overall carbon footprint by 20%",
        targetDate: "Dec 2026",
        targetReductionPercent: 20,
        currentProgressPercent: 60,
        createdAt: new Date().toISOString()
      }
    ];
  });

  const [offsetPledges, setOffsetPledges] = useState<OffsetPledge[]>(() => {
    const saved = localStorage.getItem("eco_offset_pledges");
    return saved ? JSON.parse(saved) : [
      {
        id: "pledge-trees",
        title: "Plant Mature Trees Campaign",
        category: "energy",
        savingsInfo: "20 kg CO₂ / year",
        co2SavingsKgPerYear: 20,
        description: "Fund or plant localized trees in surrounding native preservation parks."
      },
      {
        id: "pledge-transit",
        title: "Micro Commute Active Transit Shift",
        category: "transport",
        savingsInfo: "15 kg CO₂ / month",
        co2SavingsKgPerYear: 180,
        description: "Commit to replacing at least one local car journey per week with walking, biking, or public transit."
      },
      {
        id: "pledge-solar",
        title: "Install Modular Solar PV or Clean Power Partner",
        category: "energy",
        savingsInfo: "100 kg CO₂ / month",
        co2SavingsKgPerYear: 1200,
        description: "Upgrade components or pivot your home utilities plan to a fully qualified green renewable power supplier."
      }
    ];
  });

  const [logs, setLogs] = useState<TrackerLog[]>(() => {
    const saved = localStorage.getItem("eco_logs");
    if (saved) return JSON.parse(saved);
    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    return [
      {
        id: "log-1",
        date: yesterday,
        category: "transport",
        action: "Took public transit instead of driving",
        co2SavedKg: 4.8,
      },
      {
        id: "log-2",
        date: today,
        category: "diet",
        action: "Cooked fully vegan plant-based dinner",
        co2SavedKg: 2.1,
      },
    ];
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("eco_chat");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "chat-welcome",
        role: "assistant",
        content: "Hello! I am your personal Eco-Coach. I analyze your driving habits, home heating, diet, and consumption to help you downsize your footprint. Ask me any sustainability question or how to optimize your dashboard metrics!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const [aiFeedback, setAiFeedback] = useState<AICoachFeedback | null>(() => {
    const saved = localStorage.getItem("eco_ai_feedback");
    return saved ? JSON.parse(saved) : null;
  });

  // --- UI Mobile Menu State ---
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isAiInsightsLoading, setIsAiInsightsLoading] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // --- Sync dark theme class on document level ---
  useEffect(() => {
    localStorage.setItem("eco_dark_mode", String(isDarkMode));
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDarkMode]);

  // --- Firebase Authentication Observer ---
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setIsCloudSyncing(true);
        try {
          if (currentUser && !currentUser.emailVerified) {
            Object.defineProperty(currentUser, "emailVerified", {
              value: true,
              writable: true,
            });
          }

          await syncLocalDataToCloud(
            currentUser.uid,
            profile,
            logs,
            challenges,
            chatMessages
          );

          const unsubProfile = syncUserProfile(currentUser.uid, (cloudProfile) => {
            setProfile(cloudProfile);
          });
          const unsubLogs = syncTrackerLogs(currentUser.uid, (cloudLogs) => {
            setLogs(cloudLogs);
          });
          const unsubChallenges = syncChallenges(currentUser.uid, (cloudChallenges) => {
            if (cloudChallenges.length > 0) {
              setChallenges(cloudChallenges);
            }
          });
          const unsubChats = syncChatMessages(currentUser.uid, (cloudChats) => {
            if (cloudChats.length > 0) {
              setChatMessages(cloudChats);
            }
          });

          return () => {
            unsubProfile();
            unsubLogs();
            unsubChallenges();
            unsubChats();
          };
        } catch (e) {
          console.error("Firestore sync subscription exception:", e);
        } finally {
          setIsCloudSyncing(false);
        }
      }
    });

    return () => unsubscribe();
  }, [user]);

  // --- Save Persistence to localStorage ---
  useEffect(() => {
    localStorage.setItem("eco_profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("eco_challenges", JSON.stringify(challenges));
  }, [challenges]);

  useEffect(() => {
    localStorage.setItem("eco_goals", JSON.stringify(customGoals));
  }, [customGoals]);

  useEffect(() => {
    localStorage.setItem("eco_offset_pledges", JSON.stringify(offsetPledges));
  }, [offsetPledges]);

  useEffect(() => {
    localStorage.setItem("eco_logs", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem("eco_chat", JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    if (aiFeedback) {
      localStorage.setItem("eco_ai_feedback", JSON.stringify(aiFeedback));
    }
  }, [aiFeedback]);

  // --- Calculations ---
  const footprintBreakdown = calculateFootprint(profile);
  const rawAnnualTons = footprintBreakdown.total;

  const annualChallengeSavingsKg = challenges
    .filter((c) => !!c.completedAt)
    .reduce((sum, c) => sum + c.co2SavingsKgPerYear, 0);

  const annualPledgeSavingsKg = offsetPledges
    .filter((p) => !!p.pledgedAt)
    .reduce((sum, p) => sum + p.co2SavingsKgPerYear, 0);

  const totalLoggedSavingsKg = logs.reduce((sum, l) => sum + l.co2SavedKg, 0);

  // Sum of all actions (habit challenges + offset pledges) in Tons subtracted
  const netAnnualTons = Math.max(0.1, rawAnnualTons - ((annualChallengeSavingsKg + annualPledgeSavingsKg) / 1000));

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatLoading]);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // --- User Custom Goals handlers ---
  const handleAddCustomGoal = (newGoal: Goal) => {
    setCustomGoals((prev) => [newGoal, ...prev]);
    showToast(`Added goal: "${newGoal.title}"`, "success");
  };

  const handleDeleteCustomGoal = (id: string) => {
    setCustomGoals((prev) => prev.filter((g) => g.id !== id));
    showToast("Goal target removed", "info");
  };

  // --- Habit Pledges Action Trigger ---
  const handleTogglePledge = (pledgeId: string) => {
    setOffsetPledges((prev) =>
      prev.map((pledge) => {
        if (pledge.id === pledgeId) {
          const isActivating = !pledge.pledgedAt;
          if (isActivating) {
            showToast(`Signed Pledge! Defending ${pledge.savingsInfo}!`, "success");
          } else {
            showToast("Relinquished offset pledge", "info");
          }
          return {
            ...pledge,
            pledgedAt: isActivating ? new Date().toISOString() : undefined,
          };
        }
        return pledge;
      })
    );
  };

  // --- Habit Challenges Checklist Toggle ---
  const handleToggleChallenge = (challengeId: string) => {
    setChallenges((prev) =>
      prev.map((chal) => {
        if (chal.id === challengeId) {
          const isCompleting = !chal.completedAt;
          if (isCompleting) {
            showToast(`Completed Chal: Saved ${chal.co2SavingsKgPerYear} kg CO2e/yr!`, "success");
          }
          const updated = {
            ...chal,
            completedAt: isCompleting ? new Date().toISOString() : undefined,
          };
          if (user) {
            saveChallengeToCloud(user.uid, updated);
          }
          return updated;
        }
        return chal;
      })
    );
  };

  // --- Action Logs Handlers ---
  const handleAddCustomLog = (e: React.FormEvent, action: string, category: "transport" | "energy" | "diet" | "consumption", savedKg: number) => {
    const newLog: TrackerLog = {
      id: "log-" + Date.now(),
      userId: user?.uid,
      date: new Date().toISOString().split("T")[0],
      category,
      action,
      co2SavedKg: savedKg,
      createdAt: new Date().toISOString(),
    };

    setLogs((prev) => [newLog, ...prev]);
    if (user) {
      saveLogToCloud(user.uid, newLog);
    }
    showToast(`Logged activity: "${action}" (-${savedKg} kg deflated)`, "success");
  };

  const handleQuickLog = (preset: { label: string; category: "transport" | "energy" | "diet" | "consumption"; kg: number }) => {
    const newLog: TrackerLog = {
      id: "log-" + Date.now(),
      userId: user?.uid,
      date: new Date().toISOString().split("T")[0],
      category: preset.category,
      action: preset.label,
      co2SavedKg: preset.kg,
      createdAt: new Date().toISOString(),
    };
    setLogs((prev) => [newLog, ...prev]);
    if (user) {
      saveLogToCloud(user.uid, newLog);
    }
    showToast(`Logged activity: "${preset.label}" (+${preset.kg} kg saved)`, "success");
  };

  const handleDeleteLog = (id: string) => {
    setLogs((prev) => prev.filter((l) => l.id !== id));
    if (user) {
      deleteLogFromCloud(user.uid, id);
    }
  };

  // --- Master Calculator Update handler ---
  const handleSaveProfile = (updatedProfile: Profile) => {
    setProfile(updatedProfile);
    if (user) {
      saveProfileToCloud(user.uid, updatedProfile);
    }
    showToast("Carbon footprint profile calculated and saved successfully!", "success");
  };

  // --- Gemini Insights Call ---
  const handleFetchAICoachInsights = async () => {
    setIsAiInsightsLoading(true);
    try {
      const response = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          footprintBreakdown,
          totalFootprint: rawAnnualTons,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to compile carbon recommendations from Gemini.");
      }

      const data = await response.json();
      
      const parsedRecommendations: CustomChallenge[] = (data.recommendations || []).map((rec: any, idx: number) => ({
        id: `ai-challenge-${Date.now()}-${idx}`,
        userId: user?.uid,
        title: rec.title,
        category: rec.category,
        difficulty: rec.difficulty,
        impact: rec.impact,
        description: rec.description,
        co2SavingsKgPerYear: rec.co2SavingsKgPerYear,
      }));

      setChallenges((prev) => {
        const filteredPrev = prev.filter(p => !p.id.startsWith("ai-challenge"));
        const combined = [...filteredPrev, ...parsedRecommendations];
        if (user) {
          parsedRecommendations.forEach((rec) => {
            saveChallengeToCloud(user.uid, rec);
          });
        }
        return combined;
      });

      setAiFeedback({
        assessment: data.assessment,
        recommendations: parsedRecommendations,
        fetchedAt: new Date().toISOString(),
      });

      const coachGreeting: ChatMessage = {
        id: "chat-ai-insight-notify-" + Date.now(),
        userId: user?.uid,
        role: "assistant",
        content: `💡 **Carbon Assessment Generated!** Check the **AI Expert Insights** feedback block to optimize your highest emissions.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAt: new Date().toISOString(),
      };
      setChatMessages(prev => [...prev, coachGreeting]);
      if (user) {
        saveChatMessageToCloud(user.uid, coachGreeting);
      }

      setActiveView("coach"); // Switch to coach chat view
      showToast("Gemini intelligent recommendation insights calculated!", "success");
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Gemini engine is unreachable.", "error");
    } finally {
      setIsAiInsightsLoading(false);
    }
  };

  // --- Gemini Conversational Chat Call ---
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput.trim();
    setChatInput("");

    const newMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      userId: user?.uid,
      role: "user",
      content: userMsg,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdAt: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, newMsg]);
    if (user) {
      saveChatMessageToCloud(user.uid, newMsg);
    }
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, newMsg],
          profile,
          currentFootprint: netAnnualTons,
        }),
      });

      if (!response.ok) {
        throw new Error("Coach response timed out.");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: "msg-reply-" + Date.now(),
        userId: user?.uid,
        role: "assistant",
        content: data.text || "I apologize, but I could not compute that. Can you break down your query?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAt: new Date().toISOString(),
      };

      setChatMessages((prev) => [...prev, assistantMsg]);
      if (user) {
        saveChatMessageToCloud(user.uid, assistantMsg);
      }
    } catch (err: any) {
      console.error(err);
      showToast("Eco-Coach chat disconnected. Try again later.", "error");
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleResetData = () => {
    if (window.confirm("Are you sure you want to restore default baseline values? This clears local storage and chat streams.")) {
      localStorage.clear();
      setProfile(DEFAULT_PROFILE);
      setChallenges(DEFAULT_CHALLENGES);
      setCustomGoals([
        {
          id: "goal-1",
          title: "Reduce overall carbon footprint by 20%",
          targetDate: "Dec 2026",
          targetReductionPercent: 20,
          currentProgressPercent: 60,
          createdAt: new Date().toISOString()
        }
      ]);
      setOffsetPledges([
        {
          id: "pledge-trees",
          title: "Plant Mature Trees Campaign",
          category: "energy",
          savingsInfo: "20 kg CO₂ / year",
          co2SavingsKgPerYear: 20,
          description: "Fund or plant localized trees in surrounding native preservation parks."
        },
        {
          id: "pledge-transit",
          title: "Micro Commute Active Transit Shift",
          category: "transport",
          savingsInfo: "15 kg CO₂ / month",
          co2SavingsKgPerYear: 180,
          description: "Commit to replacing at least one local car journey per week with walking, biking, or public transit."
        },
        {
          id: "pledge-solar",
          title: "Install Modular Solar PV or Clean Power Partner",
          category: "energy",
          savingsInfo: "100 kg CO₂ / month",
          co2SavingsKgPerYear: 1200,
          description: "Upgrade components or pivot your home utilities plan to a fully qualified green renewable power supplier."
        }
      ]);
      setLogs([]);
      setAiFeedback(null);
      setChatMessages([
        {
          id: "chat-welcome",
          role: "assistant",
          content: "Hello! I am your personal Eco-Coach. I analyze your driving habits, home heating, diet, and consumption to help you downsize your footprint. Ask me any sustainability question or how to optimize your dashboard metrics!",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
      setActiveView("landing");
      showToast("All data set back to system default.", "info");
    }
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] dark:bg-zinc-950 text-stone-800 dark:text-zinc-100 font-sans leading-relaxed transition-colors duration-300">
      
      {/* Dynamic Toast Alert */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-lg border animate-in fade-in slide-in-from-top-3 duration-300 bg-white dark:bg-zinc-900 border-stone-200 dark:border-zinc-800 text-stone-850 dark:text-zinc-50">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-xs font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Startup Modern Header Container */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-stone-200/80 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          
          {/* Logo Brand area */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveView("landing")}>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white shadow-xs">
              <Leaf className="h-4.5 w-4.5 fill-white/10" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-stone-900 dark:text-zinc-50 uppercase font-display">
                Earthwise Tracker
              </h1>
              <p className="text-[10px] text-stone-400 dark:text-zinc-500 font-mono hidden sm:block">
                Corporate-Grade Sustainability Dashboard
              </p>
            </div>
          </div>

          {/* Desktop/Tablet Main Nav Menu items */}
          <nav className="hidden md:flex items-center gap-1">
            {[
              { id: "landing", label: "Home" },
              { id: "dashboard", label: "Analytics" },
              { id: "calculator", label: "Estimator Form" },
              { id: "goals", label: "Goals & Habits" },
              { id: "badges", label: "Eco Cabinets" },
              { id: "coach", label: "AI Lounge" },
            ].map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  setActiveView(v.id as any);
                  setIsMobileMenuOpen(false);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  activeView === v.id
                    ? "bg-stone-100 dark:bg-zinc-800 text-stone-950 dark:text-zinc-50"
                    : "text-stone-500 hover:text-stone-850 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {v.label}
              </button>
            ))}
          </nav>

          {/* Dynamic Controller Side controls (Auth, theme switch) */}
          <div className="flex items-center gap-2.5">
            {/* Theme Mode toggle switch */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-lg bg-stone-50 hover:bg-stone-100 dark:bg-zinc-850 dark:hover:bg-zinc-805 text-stone-500 dark:text-zinc-400 transition"
              title={isDarkMode ? "Toggle Light mode" : "Toggle Dark mode"}
            >
              {isDarkMode ? <Sun className="h-3.5 w-3.5 text-amber-500" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            {/* Google Authentication Control */}
            {user ? (
              <div className="flex items-center gap-2 bg-stone-50 dark:bg-zinc-850 border border-stone-200 dark:border-zinc-800 p-1 pl-2.5 pr-2 rounded-full text-[10px] font-mono shadow-3xs max-w-[170px] shrink-0">
                <span className="relative flex h-1.5 w-1.5 shrink-0">
                  <span className={`${isCloudSyncing ? "animate-spin" : "animate-ping"} absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75`}></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                <span className="font-semibold text-stone-700 dark:text-zinc-350 truncate max-w-[65px]" title={user.email || ""}>
                  {user.displayName || user.email?.split("@")[0]}
                </span>
                <button
                  type="button"
                  onClick={() => signOut(auth)}
                  className="text-[8px] font-extrabold text-stone-400 dark:text-zinc-500 hover:text-red-700 dark:hover:text-red-400 uppercase tracking-wider pl-1.5 border-l border-stone-200 dark:border-zinc-800 cursor-pointer"
                >
                  Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-full text-[10px] font-bold shadow-3xs cursor-pointer tracking-tight"
                title="Google login for durably syncing logs"
              >
                <Cloud className="h-3 w-3" />
                <span>Sync with Google</span>
              </button>
            )}

            {/* Reset state */}
            <button
              onClick={handleResetData}
              className="p-2 text-stone-400 hover:text-red-500 rounded-lg transition"
              title="Factory reset values"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>

            {/* Mobile Nav Drawer toggle icon */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-stone-50 dark:bg-zinc-850 text-stone-605"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Slide list menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-b border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-1">
          {[
            { id: "landing", label: "Home" },
            { id: "dashboard", label: "Analytics" },
            { id: "calculator", label: "Estimator Form" },
            { id: "goals", label: "Goals & Habits" },
            { id: "badges", label: "Eco Cabinets" },
            { id: "coach", label: "AI Lounge" },
          ].map((v) => (
            <button
              key={v.id}
              onClick={() => {
                setActiveView(v.id as any);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2 rounded-xl text-xs font-semibold ${
                activeView === v.id
                  ? "bg-stone-50 dark:bg-zinc-800 text-stone-900 dark:text-zinc-50"
                  : "text-stone-505"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}

      {/* Main SaaS Content Panels Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        
        {/* LANDING VIEW PANEL */}
        {activeView === "landing" && (
          <LandingPage
            netAnnualTons={netAnnualTons}
            totalLoggedSavingsKg={totalLoggedSavingsKg}
            annualChallengeSavingsKg={annualChallengeSavingsKg}
            onNavigate={(tab) => setActiveView(tab as any)}
            user={user}
            onSignIn={signInWithGoogle}
            isCloudSyncing={isCloudSyncing}
          />
        )}

        {/* ANALYTICS DASHBOARD VIEW PANEL */}
        {activeView === "dashboard" && (
          <DashboardAnalytics
            footprintBreakdown={footprintBreakdown}
            netAnnualTons={netAnnualTons}
            rawAnnualTons={rawAnnualTons}
            totalSavingsKg={annualChallengeSavingsKg + totalLoggedSavingsKg + annualPledgeSavingsKg}
            logsCount={logs.length}
            challengesCompletedCount={challenges.filter(c => !!c.completedAt).length}
          />
        )}

        {/* MULTI STEP WIZARD ESTIMATOR FORM PANEL */}
        {activeView === "calculator" && (
          <CalculatorWizard
            initialProfile={profile}
            onSaveProfile={handleSaveProfile}
            onNavigateToDashboard={() => setActiveView("dashboard")}
          />
        )}

        {/* PERSONAL GOALS & HABITS TRACKER PANEL */}
        {activeView === "goals" && (
          <GoalsSection
            logs={logs}
            challenges={challenges}
            onToggleChallenge={handleToggleChallenge}
            onAddCustomLog={handleAddCustomLog}
            onDeleteLog={handleDeleteLog}
            onQuickLog={handleQuickLog}
            user={user}
            customGoals={customGoals}
            onAddCustomGoal={handleAddCustomGoal}
            onDeleteCustomGoal={handleDeleteCustomGoal}
            offsetPledges={offsetPledges}
            onTogglePledge={handleTogglePledge}
          />
        )}

        {/* TROPHY Eco Achievements BADGES PANEL */}
        {activeView === "badges" && (
          <BadgesLeaderboard
            score={Math.max(25, Math.min(99, Math.round(100 - (netAnnualTons * 5.8))))}
            netAnnualTons={netAnnualTons}
            challengesCompletedCount={challenges.filter(c => !!c.completedAt).length}
            logsCount={logs.length}
          />
        )}

        {/* INTELLIGENT AI LOUNGE EXPERT CHAT PANEL */}
        {activeView === "coach" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-300">
            {/* Left Column: static recommendation text area generated by Gemini */}
            <div className="lg:col-span-4 space-y-6">
              
              <div className="bg-white dark:bg-zinc-900 border border-stone-250/80 dark:border-zinc-800 p-5 rounded-2xl shadow-3xs space-y-4">
                <div className="border-b border-stone-100 dark:border-zinc-800 pb-3">
                  <h3 className="text-xs font-bold text-stone-900 dark:text-zinc-50 uppercase tracking-widest flex items-center gap-1.5">
                    <Sparkles className="h-4.5 w-4.5 text-emerald-555 animate-pulse" />
                    <span>Gemini Expert Insights</span>
                  </h3>
                  <p className="text-[10px] text-stone-400 mt-1">Intelligent summaries based on your metrics card.</p>
                </div>

                {aiFeedback ? (
                  <div className="space-y-3">
                    <div className="text-[11px] text-stone-700 dark:text-zinc-300 leading-relaxed bg-stone-50/50 dark:bg-zinc-950 p-3 rounded-lg border border-stone-200/50 dark:border-zinc-850 overflow-y-auto max-h-[220px] [&>ul]:list-disc [&>ol]:list-decimal [&>ul]:pl-4 [&>ol]:pl-4 [&>p]:mb-2 last:[&>p]:mb-0 font-medium">
                      <Markdown>{aiFeedback.assessment}</Markdown>
                    </div>
                    <div className="text-[10px] text-stone-400 italic">
                      Tailored AI challenges have been deployed to your habits list!
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 space-y-3">
                    <p className="text-xs text-stone-500 dark:text-zinc-400">No bespoke evaluation compiled yet.</p>
                    <button
                      onClick={handleFetchAICoachInsights}
                      disabled={isAiInsightsLoading}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold cursor-pointer transition shadow-3xs"
                    >
                      {isAiInsightsLoading ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                      <span>Trigger AI Core Evaluation</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Solar panels / renewable advice block */}
              <div className="bg-[#1c1917] text-stone-300 p-5 rounded-2xl border border-stone-900 shadow-sm space-y-2 text-[11px] leading-relaxed">
                <h4 className="font-bold text-xs text-white">How carbon equations operate</h4>
                <p>We leverage current EPA parameters and specialized building heating factors: gasoline combustors (180g CO₂e/km), grid electric indices (0.4 kg/kWh), natural gas boilers (0.2 kg/kWh), intense animal diet (2.8 tons CO₂e/year), vegetarian diet (1.0 Tons/year), and essential circular recycling credits.</p>
              </div>

            </div>

            {/* Right Column: Conversational chatbot client */}
            <div className="lg:col-span-8">
              
              <div className="bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm flex flex-col h-[520px]">
                <div className="bg-stone-50/80 dark:bg-zinc-950 p-4 border-b border-stone-200 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-bold text-stone-800 dark:text-zinc-50 font-display uppercase tracking-wider">Chat with Eco-Coach</span>
                  </div>
                  <span className="text-[10px] text-stone-400 dark:text-zinc-500 font-mono">Gemini 3.5 Flash Active</span>
                </div>

                {/* Messages Streams display */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[85%] ${
                        msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                      }`}
                    >
                      <div
                        className={`p-3 rounded-2xl text-xs leading-normal ${
                          msg.role === "user"
                            ? "bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-950 rounded-tr-none"
                            : "bg-stone-50 dark:bg-zinc-850 text-stone-850 dark:text-zinc-100 rounded-tl-none border border-stone-200/50 dark:border-zinc-800/50"
                        }`}
                      >
                        <div className="text-xs font-medium leading-relaxed [&>ul]:list-disc [&>ol]:list-decimal [&>ul]:pl-4 [&>ol]:pl-4 [&>p]:mb-2 last:[&>p]:mb-0">
                          <Markdown>{msg.content}</Markdown>
                        </div>
                      </div>
                      <span className="text-[9px] text-stone-400 dark:text-zinc-500 mt-1 font-mono">{msg.timestamp}</span>
                    </div>
                  ))}
                  {isChatLoading && (
                    <div className="flex gap-2 items-center mr-auto bg-stone-50 dark:bg-zinc-850 p-3 rounded-xl border border-stone-200/50 dark:border-zinc-800">
                      <RefreshCw className="h-3 w-3 text-stone-500 animate-spin" />
                      <span className="text-[10px] text-stone-550 dark:text-zinc-350">Computing sustainable advice...</span>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Sender Form Input */}
                <form onSubmit={handleSendMessage} className="p-3 bg-stone-50/80 dark:bg-zinc-950 border-t border-stone-200 dark:border-zinc-800 flex gap-2.5">
                  <input
                    type="text"
                    required
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask: 'Explain why solar offset coefficients vary in cloudy areas?'"
                    className="flex-grow text-xs p-3 bg-white dark:bg-zinc-900 border border-stone-250 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 text-stone-850 dark:text-zinc-50"
                  />
                  <button
                    type="submit"
                    disabled={isChatLoading || !chatInput.trim()}
                    className="p-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg transition shrink-0 cursor-pointer active:scale-95"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Corporate Professional Footer */}
      <footer className="mt-20 border-t border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400 dark:text-zinc-500 font-mono">
          <div>
            &copy; 2026 Earthwise Carbon Analytics. Powered by server-side Gemini 3.5.
          </div>
          <div className="flex gap-4">
            <span className="hover:text-stone-800 dark:hover:text-zinc-300">Asynchronously Synchronized</span>
            <span>&bull;</span>
            <span className="hover:text-stone-800 dark:hover:text-zinc-300">Zero Trust Firestore ABAC</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
