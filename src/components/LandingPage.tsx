import React from "react";
import { ArrowRight, Leaf, Trees, Trophy, Sparkles, LogIn, ChevronRight } from "lucide-react";
import { Profile, FootprintBreakdown } from "../types";

interface LandingPageProps {
  netAnnualTons: number;
  totalLoggedSavingsKg: number;
  annualChallengeSavingsKg: number;
  onNavigate: (tab: "dashboard" | "calculator") => void;
  user: any;
  onSignIn: () => void;
  isCloudSyncing: boolean;
}

export default function LandingPage({
  netAnnualTons,
  totalLoggedSavingsKg,
  annualChallengeSavingsKg,
  onNavigate,
  user,
  onSignIn,
  isCloudSyncing,
}: LandingPageProps) {
  // Conversions
  const totalSavingsKg = annualChallengeSavingsKg + totalLoggedSavingsKg;
  
  // Trees Needed calculation: ~22kg of CO2 is absorbed by a mature tree annually
  const treesNeeded = Math.max(1, Math.ceil((netAnnualTons * 1000) / 22));
  
  // Sustainability Score: starts at 100, loses points for higher footprint (clamped between 15 and 99)
  const sustainabilityScore = Math.max(25, Math.min(99, Math.round(100 - (netAnnualTons * 5.8))));

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl border border-stone-200/80 dark:border-zinc-800 bg-linear-to-br from-emerald-100/60 via-white to-teal-50/40 dark:from-zinc-950 dark:via-zinc-900 dark:to-emerald-950/20 p-8 sm:p-12 shadow-xs transition duration-300">
        <div className="absolute top-0 right-0 h-96 w-96 bg-emerald-300/10 dark:bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-3xl space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-semibold shadow-3xs tracking-wide">
            <Sparkles className="h-3.5 w-3.5 animate-pulse text-emerald-600 dark:text-emerald-400" />
            <span>AI-Driven Carbon Intelligence</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-stone-900 dark:text-zinc-50 font-display leading-[1.1] max-w-2xl">
            Track Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400">Carbon Footprint</span>, Build a Greener Future
          </h1>

          <p className="text-base sm:text-lg text-stone-600 dark:text-zinc-400 leading-relaxed max-w-xl">
            Empower your sustainability journey. Calculate your planetary impact in minutes, track daily climate-positive habits, unlock eco-achievements, and receive intelligent advice from our Gemini Eco-Coach.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <button
              onClick={() => onNavigate("calculator")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-sm font-semibold shadow-md shadow-emerald-205 transition transform active:scale-95 cursor-pointer"
            >
              <span>Calculate Footprint</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => onNavigate("dashboard")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-zinc-800 hover:bg-stone-50 dark:hover:bg-zinc-750 text-stone-850 dark:text-zinc-100 rounded-xl text-sm font-semibold border border-stone-200 dark:border-zinc-700 shadow-3xs transition transform active:scale-95 cursor-pointer"
            >
              <span>View Dashboard</span>
              <ChevronRight className="h-4 w-4 text-stone-400" />
            </button>
          </div>
        </div>

        {/* Floating graphical badge decoration to look super professional */}
        <div className="hidden lg:block absolute top-12 right-12 w-80 h-80 rounded-2xl overflow-hidden shadow-xl border border-stone-200/50 dark:border-zinc-800 bg-white/70 dark:bg-zinc-850/80 backdrop-blur-md p-6">
          <div className="flex items-center justify-between border-b border-stone-100 dark:border-zinc-800 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Leaf className="h-4 w-4 text-emerald-500" />
              <span className="text-xs font-bold text-stone-700 dark:text-zinc-300">Live Environmental Impact</span>
            </div>
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-[11px] mb-1 text-stone-500 dark:text-zinc-400">
                <span>Direct Output Level</span>
                <span className="font-semibold text-stone-800 dark:text-zinc-200">{netAnnualTons.toFixed(2)} Tons CO₂/yr</span>
              </div>
              <div className="w-full h-1.5 bg-stone-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full" 
                  style={{ width: `${Math.min(100, (netAnnualTons / 16) * 100)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-stone-50 dark:bg-zinc-900/60 p-3 rounded-xl border border-stone-200/40 dark:border-zinc-800/40">
                <div className="text-[10px] text-stone-500 dark:text-zinc-400">Trees Saved</div>
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">+{Math.round(totalSavingsKg / 22)}</div>
              </div>
              <div className="bg-stone-50 dark:bg-zinc-900/60 p-3 rounded-xl border border-stone-200/40 dark:border-zinc-800/40">
                <div className="text-[10px] text-stone-500 dark:text-zinc-400">Eco Score</div>
                <div className="text-lg font-bold text-teal-600 dark:text-teal-400 mt-0.5">{sustainabilityScore}/100</div>
              </div>
            </div>

            {/* Earth decoration image credit layout */}
            <div className="mt-4 overflow-hidden rounded-xl h-24 relative group">
              <img 
                src="https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=400&q=80" 
                alt="Planetary impact" 
                className="object-cover w-full h-full transition duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 to-transparent flex items-end p-2.5">
                <span className="text-[10px] text-white/90">Pledge your transition today</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sustainable Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-stone-250/80 dark:border-zinc-800 shadow-sm hover:border-emerald-302 dark:hover:border-emerald-800 transition duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500 dark:text-zinc-450 uppercase tracking-widest">Total CO₂ Emissions</span>
            <div className="p-2 bg-emerald-100/50 dark:bg-emerald-950/40 text-emerald-650 dark:text-emerald-400 rounded-lg">
              <Leaf className="h-4 w-4" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-stone-900 dark:text-zinc-50 font-display">
            {netAnnualTons.toFixed(2)} <span className="text-sm font-medium text-stone-550 dark:text-zinc-400">tons/yr</span>
          </h3>
          <p className="text-xs text-stone-500 dark:text-zinc-450 mt-1.5">
            Annual footprint incorporating actions
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-stone-250/80 dark:border-zinc-800 shadow-sm hover:border-emerald-302 dark:hover:border-emerald-800 transition duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500 dark:text-zinc-455 uppercase tracking-widest">Trees to Offset</span>
            <div className="p-2 bg-teal-100/50 dark:bg-teal-950/40 text-teal-650 dark:text-teal-400 rounded-lg">
              <Trees className="h-4 w-4" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-stone-900 dark:text-zinc-50 font-display">
            {treesNeeded} <span className="text-sm font-medium text-stone-550 dark:text-zinc-450">trees</span>
          </h3>
          <p className="text-xs text-stone-500 dark:text-zinc-450 mt-1.5">
            Yearly tree offset count required
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-stone-250/80 dark:border-zinc-800 shadow-sm hover:border-emerald-302 dark:hover:border-emerald-800 transition duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500 dark:text-zinc-455 uppercase tracking-widest">Monthly Reduction</span>
            <div className="p-2 bg-cyan-100/50 dark:bg-cyan-950/40 text-cyan-650 dark:text-cyan-400 rounded-lg">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-stone-900 dark:text-zinc-50 font-display">
            {(totalSavingsKg / 12).toFixed(1)} <span className="text-sm font-medium text-stone-550 dark:text-zinc-450">kg/mo</span>
          </h3>
          <p className="text-xs text-stone-500 dark:text-zinc-450 mt-1.5">
            Total active carbon deflected monthly
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-stone-250/80 dark:border-zinc-800 shadow-sm hover:border-emerald-302 dark:hover:border-emerald-800 transition duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-stone-500 dark:text-zinc-455 uppercase tracking-widest">Eco Score</span>
            <div className="p-2 bg-amber-100/50 dark:bg-amber-950/40 text-amber-650 dark:text-amber-400 rounded-lg">
              <Trophy className="h-4 w-4" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-stone-900 dark:text-zinc-50 font-display">
            {sustainabilityScore} <span className="text-sm font-medium text-stone-550 dark:text-zinc-450">/100</span>
          </h3>
          <p className="text-xs text-stone-500 dark:text-zinc-450 mt-1.5">
            Current planetary wellness rank
          </p>
        </div>
      </div>

      {/* Sustainability Features Overview */}
      <div className="bg-stone-50 dark:bg-zinc-900/40 rounded-2xl p-6 border border-stone-200/60 dark:border-zinc-800 text-stone-800 dark:text-zinc-100 space-y-4">
        <h3 className="text-sm font-bold text-stone-900 dark:text-zinc-50 uppercase tracking-widest flex items-center gap-2">
          <Sparkles className="h-4.5 w-4.5 text-emerald-500" />
          <span>Start-up Capabilities & SaaS Highlights</span>
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
          <div className="space-y-1">
            <h4 className="text-xs font-semibold text-stone-950 dark:text-zinc-200">1. Modular Wizard Form</h4>
            <p className="text-[11px] text-stone-550 dark:text-zinc-400 leading-normal">
              Banish monolithic inputs. Calculate footprint section-by-section with live responsive updates.
            </p>
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-semibold text-stone-950 dark:text-zinc-200">2. Durability & Live Sync</h4>
            <p className="text-[11px] text-stone-550 dark:text-zinc-400 leading-normal">
              Securely authenticate via Google to stream profiles and logs asynchronously using Firestore.
            </p>
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-semibold text-stone-950 dark:text-zinc-200">3. Gamification Badges</h4>
            <p className="text-[11px] text-stone-550 dark:text-zinc-400 leading-normal">
              Gain trophies (Bronze to Gold) dynamically as you hit eco-achievements.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
