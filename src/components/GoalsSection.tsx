import React, { useState } from "react";
import { 
  Plus, Trash2, CheckCircle, Calendar, Zap, Trees, Trash, Shield, ArrowUpRight, Check, Sparkles 
} from "lucide-react";
import { TrackerLog, CustomChallenge, Goal, OffsetPledge } from "../types";

interface GoalsSectionProps {
  logs: TrackerLog[];
  challenges: CustomChallenge[];
  onToggleChallenge: (challengeId: string) => void;
  onAddCustomLog: (e: React.FormEvent, action: string, category: "transport" | "energy" | "diet" | "consumption", savedKg: number) => void;
  onDeleteLog: (id: string) => void;
  onQuickLog: (preset: { label: string; category: "transport" | "energy" | "diet" | "consumption"; kg: number }) => void;
  user: any;
  customGoals: Goal[];
  onAddCustomGoal: (newGoal: Goal) => void;
  onDeleteCustomGoal: (id: string) => void;
  offsetPledges: OffsetPledge[];
  onTogglePledge: (pledgeId: string) => void;
}

export default function GoalsSection({
  logs,
  challenges,
  onToggleChallenge,
  onAddCustomLog,
  onDeleteLog,
  onQuickLog,
  user,
  customGoals,
  onAddCustomGoal,
  onDeleteCustomGoal,
  offsetPledges,
  onTogglePledge,
}: GoalsSectionProps) {
  // Local form state for custom goal creation
  const [goalTitle, setGoalTitle] = useState("");
  const [goalReduction, setGoalReduction] = useState("20");
  const [goalDate, setGoalDate] = useState("Dec 2026");

  // Local form state for custom log addition
  const [actionDesc, setActionDesc] = useState("");
  const [actionCat, setActionCat] = useState<"transport" | "energy" | "diet" | "consumption">("transport");
  const [actionKg, setActionKg] = useState("2.5");

  const submitGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    
    const newGoal: Goal = {
      id: "goal-" + Date.now(),
      title: goalTitle,
      targetDate: goalDate,
      targetReductionPercent: parseInt(goalReduction) || 20,
      currentProgressPercent: 0,
      createdAt: new Date().toISOString(),
    };

    onAddCustomGoal(newGoal);
    setGoalTitle("");
    setGoalReduction("20");
  };

  const submitLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionDesc.trim()) return;
    onAddCustomLog(e, actionDesc.trim(), actionCat, parseFloat(actionKg) || 2.5);
    setActionDesc("");
    setActionKg("2.5");
  };

  const quickPresets = [
    { label: "Line dry laundry", category: "energy" as const, kg: 0.8 },
    { label: "Bike / Walked to work", category: "transport" as const, kg: 2.4 },
    { label: "Meatless / vegan meal", category: "diet" as const, kg: 1.5 },
    { label: "Unplugged standby vampire load", category: "energy" as const, kg: 0.4 },
    { label: "Rescued near-expiry food", category: "diet" as const, kg: 0.9 },
    { label: "Thrifted fashion items", category: "consumption" as const, kg: 3.2 },
  ];

  const getPledgeIcon = (cat: string) => {
    switch (cat) {
      case "transport": return <Zap className="h-4 w-4 text-cyan-600" />;
      case "energy": return <Trees className="h-4 w-4 text-amber-600" />;
      case "diet": return <CheckCircle className="h-4 w-4 text-emerald-600" />;
      default: return <Shield className="h-4 w-4 text-pink-600" />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-300">
      
      {/* Dynamic Goals & Habit pledges: LEFT 7-COLUMNS */}
      <div className="lg:col-span-7 space-y-8">
        
        {/* Set Custom Goals Section */}
        <div className="bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 rounded-2xl p-6 shadow-3xs space-y-6">
          <div className="border-b border-stone-100 dark:border-zinc-800 pb-3">
            <h3 className="text-sm font-bold text-stone-900 dark:text-zinc-50 uppercase tracking-widest flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-emerald-600" />
              <span>Personal Carbon Mitigation Targets</span>
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">Set concrete carbon reduction benchmarks. Track commitments dynamically over time!</p>
          </div>

          {/* Form to insert custom goal */}
          <form onSubmit={submitGoal} className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-stone-50/50 dark:bg-zinc-950 p-4 rounded-xl border border-stone-200/40 dark:border-zinc-850">
            <div className="sm:col-span-4">
              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5Packed font-medium">Goal Subject</label>
              <input
                type="text"
                required
                placeholder="e.g. Reduce CO2 by 20%"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                className="w-full text-xs p-2.5 bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Target reduction</label>
              <select
                value={goalReduction}
                onChange={(e) => setGoalReduction(e.target.value)}
                className="w-full text-xs p-2.5 bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg outline-none"
              >
                <option value="10">10% Less CO₂</option>
                <option value="20">20% Less CO₂</option>
                <option value="35">35% Less CO₂</option>
                <option value="50">50% Carbon Free</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1.5">Target Date</label>
              <input
                type="text"
                required
                placeholder="Dec 2026"
                value={goalDate}
                onChange={(e) => setGoalDate(e.target.value)}
                className="w-full text-xs p-2.5 bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg outline-none"
              />
            </div>

            <div className="sm:col-span-2 flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 bg-stone-900 dark:bg-zinc-100 hover:bg-stone-850 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-bold rounded-lg text-xs cursor-pointer transition shadow-3xs"
              >
                Set Goal
              </button>
            </div>
          </form>

          {/* Active Goals List with requested visual progress bars: ████████░░ 80% */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Active Targets List</h4>
            
            {customGoals.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-stone-200/80 dark:border-zinc-800 rounded-xl text-stone-400 text-xs">
                No active commitments. Build an environmental target above!
              </div>
            ) : (
              <div className="space-y-3">
                {customGoals.map((g) => {
                  // Determine dynamically if challenges unlocked can add progress
                  const completedCount = challenges.filter(c => !!c.completedAt).length;
                  const calculatedProgress = Math.min(99, Math.max(20, completedCount * 15 + logs.length * 5));
                  const progressBlockCount = Math.round(calculatedProgress / 10);
                  const emptyBlockCount = 10 - progressBlockCount;
                  
                  // Visual text bar representation (e.g. ████████░░)
                  const visualProgBar = "█".repeat(progressBlockCount) + "░".repeat(emptyBlockCount);

                  return (
                    <div key={g.id} className="p-4 rounded-xl border border-stone-150 dark:border-zinc-820 bg-stone-50/20 dark:bg-zinc-900/30 flex justify-between items-center text-xs">
                      <div className="space-y-2 flex-1 mr-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-stone-900 dark:text-zinc-100">{g.title}</span>
                          <span className="text-[9px] text-stone-400 dark:text-zinc-500 font-mono">Target: {g.targetDate}</span>
                        </div>
                        {/* Custom CLI visual progress bar layout as requested */}
                        <div className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                          <span className="tracking-wide">{visualProgBar}</span>
                          <span className="font-bold">{calculatedProgress}%</span>
                        </div>
                      </div>
                      <button
                        onClick={() => onDeleteCustomGoal(g.id)}
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-950/20 text-stone-400 hover:text-red-650 rounded-lg transition"
                        title="Delete target"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Offset Recommendations Pledges Cards */}
        <div className="bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 rounded-2xl p-6 shadow-3xs space-y-5">
          <div className="border-b border-stone-100 dark:border-zinc-800 pb-3">
            <h3 className="text-sm font-bold text-stone-900 dark:text-zinc-50 uppercase tracking-widest flex items-center gap-2">
              <Trees className="h-5 w-5 text-emerald-600" />
              <span>Carbon Offset Projects & Micro Pledges</span>
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">Activate voluntary high-impact habits and offset programs. Instantly updates saved values.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {offsetPledges.map((p) => {
              const isPledged = !!p.pledgedAt;
              return (
                <div 
                  key={p.id} 
                  className={`p-4 rounded-xl border transition duration-300 flex flex-col justify-between space-y-3.5 ${
                    isPledged 
                      ? "bg-emerald-50/15 border-emerald-300 dark:bg-emerald-950/15 shadow-3xs" 
                      : "bg-white dark:bg-zinc-850/40 border-stone-200/80 dark:border-zinc-820 hover:border-stone-300"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold tracking-widest text-stone-400 font-mono uppercase">{p.category}</span>
                      <span className="font-mono text-[10px] text-teal-700 bg-teal-55 dark:text-teal-400 font-semibold">{p.savingsInfo}</span>
                    </div>
                    <h4 className="text-xs font-bold text-stone-900 dark:text-zinc-50">{p.title}</h4>
                    <p className="text-[10px] text-stone-500 dark:text-zinc-450 leading-relaxed">{p.description}</p>
                  </div>

                  <button
                    onClick={() => onTogglePledge(p.id)}
                    className={`w-full py-2 rounded-lg text-xs font-semibold cursor-pointer transition flex items-center justify-center gap-1.5 ${
                      isPledged 
                        ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-3xs" 
                        : "bg-stone-50 dark:bg-zinc-900 hover:bg-stone-100 text-stone-700 dark:text-zinc-300 border border-stone-200/70"
                    }`}
                  >
                    {isPledged ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Active Pledge</span>
                      </>
                    ) : (
                      <>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        <span>Commit & Sign Pledge</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Daily carbon reductions logger: RIGHT 5-COLUMNS */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Short eco actions logs */}
        <div className="bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-3xs space-y-6">
          <div>
            <h3 className="text-sm font-bold text-stone-950 dark:text-zinc-50">Daily Logger & Offset Deflector</h3>
            <p className="text-xs text-stone-500 mt-0.5">Lodge immediate eco-friendly actions taken to instantly scale offsets.</p>
          </div>

          {/* Quick presets list */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-extrabold text-stone-400 uppercase tracking-widest">Rapid Tap Log</h4>
            <div className="grid grid-cols-2 gap-2">
              {quickPresets.map((pr) => (
                <button
                  key={pr.label}
                  type="button"
                  onClick={() => onQuickLog(pr)}
                  className="text-left p-2.5 rounded-xl border border-stone-205 dark:border-zinc-820 hover:border-emerald-302 hover:bg-emerald-50/15 dark:hover:bg-emerald-950/10 transition group"
                >
                  <div className="font-bold text-[11px] text-stone-800 dark:text-zinc-200 truncate group-hover:text-emerald-800">{pr.label}</div>
                  <div className="text-[10px] text-stone-500 flex justify-between mt-1">
                    <span className="capitalize">{pr.category === "consumption" ? "consume" : pr.category}</span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-extrabold">-{pr.kg} kg</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={submitLog} className="p-4 bg-stone-50 dark:bg-zinc-950 border border-stone-200/60 dark:border-zinc-800 rounded-xl space-y-3.5">
            <h4 className="text-xs font-bold text-stone-900 dark:text-zinc-150">Add Custom Action Card</h4>
            <div>
              <input
                type="text"
                required
                placeholder="e.g. Avoided clothes dryer, line-dried"
                value={actionDesc}
                onChange={(e) => setActionDesc(e.target.value)}
                className="w-full text-xs p-2.5 bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[9px] font-bold text-stone-400 uppercase tracking-widest mb-1">Category</label>
                <select
                  value={actionCat}
                  onChange={(e) => setActionCat(e.target.value as any)}
                  className="w-full text-xs p-1.5 bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg outline-none"
                >
                  <option value="transport">Transport</option>
                  <option value="energy">Energy</option>
                  <option value="diet">Diet & Food</option>
                  <option value="consumption">Consumption</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-stone-400 uppercase tracking-widest mb-1">CO₂ Deflected (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={actionKg}
                  onChange={(e) => setActionKg(e.target.value)}
                  className="w-full text-xs p-1.5 bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-stone-950 dark:bg-zinc-100 hover:bg-stone-850 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-bold rounded-lg text-xs cursor-pointer transition shadow-3xs"
            >
              Add Eco-Log Entry
            </button>
          </form>

          {/* List of logged actions */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-extrabold text-stone-400 uppercase tracking-widest">History Logs</h4>
            <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
              {logs.length === 0 ? (
                <p className="text-[11px] text-stone-400 text-center py-4">No daily adjustments logged yet.</p>
              ) : (
                logs.map((lg) => (
                  <div key={lg.id} className="p-2.5 bg-stone-50/50 dark:bg-zinc-950/40 border border-stone-105 dark:border-zinc-820 rounded-lg text-xs flex justify-between items-center transition">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span className="font-semibold text-stone-800 dark:text-zinc-200 truncate" title={lg.action}>{lg.action}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-emerald-700 dark:text-teal-400 font-extrabold">-{lg.co2SavedKg.toFixed(1)} kg</span>
                      <button
                        onClick={() => onDeleteLog(lg.id)}
                        className="p-1 text-stone-400 hover:text-red-500 rounded"
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
