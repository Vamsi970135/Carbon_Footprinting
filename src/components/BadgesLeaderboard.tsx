import React from "react";
import { Award, Trophy, Lock, Check, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "../types";

interface BadgesLeaderboardProps {
  score: number;
  netAnnualTons: number;
  challengesCompletedCount: number;
  logsCount: number;
}

export default function BadgesLeaderboard({
  score,
  netAnnualTons,
  challengesCompletedCount,
  logsCount,
}: BadgesLeaderboardProps) {

  // Dynamic Badge Checklist
  const badges: Badge[] = [
    {
      id: "badge-beginner",
      title: "Eco Beginner",
      level: "beginner",
      description: "Unlocked upon calculating your baseline footprint and initializing your sustainability dashboard tracking.",
      icon: "Award",
      unlocked: logsCount >= 1 || challengesCompletedCount >= 1 || netAnnualTons < 16,
      progressText: "Instant baseline calculated",
    },
    {
      id: "badge-warrior",
      title: "Green Warrior",
      level: "warrior",
      description: "Unlocked when your overall sustainability score reaches 75/100, or you complete at least 3 active challenges.",
      icon: "ShieldCheck",
      unlocked: score >= 75 || challengesCompletedCount >= 3,
      progressText: `Score is ${score}/100, challenges completed is ${challengesCompletedCount}/3`,
    },
    {
      id: "badge-champion",
      title: "Carbon Champion",
      level: "champion",
      description: "Unlocked when your net emissions tier drops below 4.0 Tons CO₂e/year, or you achieve 6 completed challenges.",
      icon: "Trophy",
      unlocked: netAnnualTons <= 4.0 || challengesCompletedCount >= 6,
      progressText: `Emissions are ${netAnnualTons.toFixed(2)} Tons, challenges is ${challengesCompletedCount}/6`,
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Title block */}
      <div className="bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 p-6 rounded-2xl shadow-3xs">
        <h3 className="text-sm font-bold text-stone-900 dark:text-zinc-50 uppercase tracking-widest flex items-center gap-2">
          <Trophy className="h-5 w-5 text-emerald-600 animate-pulse" />
          <span>Sustainability Gamification Cabinets</span>
        </h3>
        <p className="text-xs text-stone-500 mt-1">Unlock badges automatically as your net carbon output level drops and your habits improve. Share your accomplishments on your portfolio!</p>
      </div>

      {/* Badges Grid card cabinet list */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {badges.map((b) => {
          return (
            <div 
              key={b.id} 
              className={`p-6 rounded-2xl border transition duration-500 flex flex-col justify-between space-y-4 ${
                b.unlocked 
                  ? "bg-gradient-to-tr from-emerald-50/15 via-white to-teal-50/10 border-emerald-300 dark:border-emerald-800 dark:bg-zinc-900 shadow-xs" 
                  : "bg-white dark:bg-zinc-900/40 border-stone-200/70 dark:border-zinc-820 opacity-75"
              }`}
            >
              <div className="space-y-3.5">
                {/* Visual badge round medallion */}
                <div className="flex justify-between items-start">
                  <div className={`p-3 rounded-full flex items-center justify-center border ${
                    b.unlocked 
                      ? b.level === "beginner" ? "bg-orange-50 text-orange-655 border-orange-200" :
                        b.level === "warrior" ? "bg-slate-50 text-slate-655 border-slate-200" :
                        "bg-amber-50 text-amber-600 border-amber-200"
                      : "bg-stone-50 text-stone-400 border-stone-200"
                  }`}>
                    {b.icon === "Award" && <Award className="h-7 w-7" />}
                    {b.icon === "ShieldCheck" && <ShieldCheck className="h-7 w-7" />}
                    {b.icon === "Trophy" && <Trophy className="h-7 w-7" />}
                  </div>

                  {b.unlocked ? (
                    <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-855 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                      <Check className="h-2.5 w-2.5" />
                      Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 bg-stone-100 text-stone-500 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                      <Lock className="h-2.5 w-2.5" />
                      Locked
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-stone-900 dark:text-zinc-50">{b.title}</h4>
                  <p className="text-[10.5px] text-stone-500 dark:text-zinc-400 leading-normal">{b.description}</p>
                </div>
              </div>

              {/* dynamic status checklist */}
              <div className="pt-3 border-t border-stone-105 dark:border-zinc-850 flex items-center justify-between text-[10px]">
                <span className="text-stone-400 font-mono tracking-tight">Status progress:</span>
                <span className={`font-mono font-medium ${b.unlocked ? "text-emerald-700 dark:text-emerald-400" : "text-stone-450"}`}>
                  {b.unlocked ? "Criteria Reached 🎉" : "Pending checklist"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
