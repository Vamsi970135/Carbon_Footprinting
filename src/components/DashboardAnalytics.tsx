import React from "react";
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, 
  PieChart, Pie, LineChart, Line, CartesianGrid, Legend 
} from "recharts";
import { 
  Trophy, TrendingDown, Leaf, Trees, Activity, Flame, Utensils, ShoppingBag, Award 
} from "lucide-react";
import { FootprintBreakdown } from "../types";
import { COMPARISON_STANDARDS } from "../data";

interface DashboardAnalyticsProps {
  footprintBreakdown: FootprintBreakdown;
  netAnnualTons: number;
  rawAnnualTons: number;
  totalSavingsKg: number;
  logsCount: number;
  challengesCompletedCount: number;
}

export default function DashboardAnalytics({
  footprintBreakdown,
  netAnnualTons,
  rawAnnualTons,
  totalSavingsKg,
  logsCount,
  challengesCompletedCount,
}: DashboardAnalyticsProps) {
  // Convert tons to kg/month
  const co2MonthlyKg = Math.round((netAnnualTons * 1000) / 12);
  const score = Math.max(25, Math.min(99, Math.round(100 - (netAnnualTons * 5.8))));
  const treesNeeded = Math.max(1, Math.ceil((netAnnualTons * 1000) / 22));

  // Pie chart data: Transport, Electricity, Food, Waste
  const pieData = [
    { name: "Transport", value: Math.round(footprintBreakdown.transport), fill: "#10b981" }, // emerald
    { name: "Electricity/Energy", value: Math.round(footprintBreakdown.energy), fill: "#f59e0b" }, // amber
    { name: "Food & Diet", value: Math.round(footprintBreakdown.diet), fill: "#06b6d4" }, // cyan
    { name: "Waste & Consumption", value: Math.round(footprintBreakdown.consumption), fill: "#ec4899" }, // pink
  ];

  // Simulated Line chart data (monthly carbon trend showing realistic reduction)
  const lineData = [
    { name: "Jan", co2: 850 },
    { name: "Feb", co2: 790 },
    { name: "Mar", co2: 730 },
    { name: "Apr", co2: 670 },
    { name: "May", co2: 590 },
    { name: "Jun", co2: co2MonthlyKg },
  ];

  // Bar chart data of user net carbon footprint vs global benchmarks
  const barData = [
    { name: "You (Base)", value: parseFloat(rawAnnualTons.toFixed(2)), fill: "#f43f5e" }, // rose (danger base)
    { name: "You (Active Net)", value: parseFloat(netAnnualTons.toFixed(2)), fill: "#10b981" }, // emerald (conscious net)
    { name: "Safe Target", value: COMPARISON_STANDARDS.CLIMATE_SAFE_TARGET, fill: "#06b6d4" }, // cyan
    { name: "Global Avg", value: COMPARISON_STANDARDS.GLOBAL_AVERAGE, fill: "#94a3b8" }, // slate
    { name: "EU Avg", value: COMPARISON_STANDARDS.EUROPE_AVERAGE, fill: "#64748b" }, // slate
    { name: "USA Avg", value: COMPARISON_STANDARDS.USA_AVERAGE, fill: "#475569" }, // slate
  ];

  // User Gamification Points calculation based on score + logs/challenges
  const userRankPts = score * 10 + challengesCompletedCount * 25 + logsCount * 12;

  // Leaderboard data
  const leaderboard = [
    { rank: 1, name: "Rahul (Climate Scout)", score: 1040, isMe: false },
    { rank: 2, name: "Priya (Green Advocate)", score: 910, isMe: false },
    { rank: 3, name: "Vamsi (Solar Warrior)", score: 860, isMe: false },
    { rank: 4, name: "You (CO₂ Deflector)", score: userRankPts, isMe: true },
  ].sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Professional Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total CO2 */}
        <div className="bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 p-5 rounded-2xl flex flex-col justify-between shadow-3xs">
          <div>
            <span className="text-[10px] font-bold text-stone-400 dark:text-zinc-550 uppercase tracking-widest block">Total CO₂</span>
            <span className="text-2xl font-bold text-stone-900 dark:text-zinc-100 font-display mt-2 block">
              {co2MonthlyKg} <span className="text-xs font-semibold text-stone-500">kg/month</span>
            </span>
          </div>
          <p className="text-[10px] text-stone-500 mt-2 hover:underline">Base: {Math.round((rawAnnualTons * 1000) / 12)} kg/mo</p>
        </div>

        {/* Card 2: Sustainability Score */}
        <div className="bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 p-5 rounded-2xl flex flex-col justify-between shadow-3xs">
          <div>
            <span className="text-[10px] font-bold text-stone-400 dark:text-zinc-550 uppercase tracking-widest block">Sustainability Score</span>
            <span className="text-2xl font-bold text-emerald-650 dark:text-emerald-400 font-display mt-2 block">
              {score}/100
            </span>
          </div>
          <div className="text-[10px] text-stone-500 mt-2 font-medium">Rank: {score >= 80 ? "✅ Superior (SaaS Premium)" : "🌱 Improving"}</div>
        </div>

        {/* Card 3: Trees Needed */}
        <div className="bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 p-5 rounded-2xl flex flex-col justify-between shadow-3xs">
          <div>
            <span className="text-[10px] font-bold text-stone-400 dark:text-zinc-550 uppercase tracking-widest block">Trees Needed</span>
            <span className="text-2xl font-bold text-teal-600 dark:text-teal-400 font-display mt-2 block">
              {treesNeeded} <span className="text-xs font-semibold text-stone-500">Trees</span>
            </span>
          </div>
          <p className="text-[10px] text-stone-500 mt-2">To offset your current net CO₂ emissions</p>
        </div>

        {/* Card 4: Goal Progress Achievement */}
        <div className="bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 p-5 rounded-2xl flex flex-col justify-between shadow-3xs">
          <div>
            <span className="text-[10px] font-bold text-stone-400 dark:text-zinc-550 uppercase tracking-widest block">Goal Progress</span>
            <span className="text-2xl font-bold text-cyan-600 dark:text-cyan-400 font-display mt-2 block">
              {score >= 75 ? "85%" : "60%"}
            </span>
          </div>
          {/* visual flat mini progress bar */}
          <div className="w-full h-1 bg-stone-100 dark:bg-zinc-800 rounded-full mt-2 overflow-hidden">
            <div 
              className="h-full bg-cyan-500 rounded-full" 
              style={{ width: score >= 75 ? "85%" : "60%" }} 
            />
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Pie & Line Chart */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Monthly Reduction Trend Line Chart */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-stone-200/80 dark:border-zinc-800 shadow-3xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingDown className="h-4 w-4 text-emerald-500" />
                  <span>Monthly Carbon Footprint Trend (kg CO₂e)</span>
                </h3>
                <p className="text-[11px] text-stone-500 mt-0.5">Visualize your monthly reduction curve due to habits, eco-actions and solar panels.</p>
              </div>
            </div>

            <div className="h-[210px] pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:hidden" />
                  <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 9 }} />
                  <Tooltip 
                    contentStyle={{ fontSize: "11px", borderRadius: "8px" }} 
                    formatter={(value) => [`${value} kg CO2e`, "Output"]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="co2" 
                    stroke="#10b981" 
                    strokeWidth={3} 
                    dot={{ r: 4 }} 
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Emission Breakdown Pie Chart */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-stone-200/80 dark:border-zinc-800 shadow-3xs">
              <h4 className="text-xs font-extrabold text-stone-700 dark:text-zinc-300 uppercase tracking-wider mb-2">Footprint Source Breakdown</h4>
              <div className="h-[185px] flex items-center justify-center relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ fontSize: "11px", borderRadius: "8px" }} 
                      formatter={(val) => [`${val} kg CO2e`, "Annual"]}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="absolute text-center">
                  <span className="text-[10px] text-stone-400 block font-semibold uppercase">Total Base</span>
                  <span className="text-sm font-bold text-stone-850 dark:text-zinc-100">
                    {Math.round(rawAnnualTons * 1000)} kg
                  </span>
                </div>
              </div>

              {/* Pie legend key label list */}
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 mt-2 text-[10px]">
                {pieData.map((d) => (
                  <div key={d.name} className="flex items-center gap-1.5 text-stone-600 dark:text-zinc-400 truncate">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: d.fill }} />
                    <span className="truncate">{d.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Emissions Bar comparison vs global standards */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-stone-200/80 dark:border-zinc-800 shadow-3xs">
              <h4 className="text-xs font-extrabold text-stone-700 dark:text-zinc-300 uppercase tracking-wider mb-3">Benchmark Comparisons (Tons/Yr)</h4>
              <div className="h-[185px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 8 }} />
                    <YAxis tick={{ fontSize: 9 }} />
                    <Tooltip 
                      contentStyle={{ fontSize: "11px" }} 
                      formatter={(val) => [`${val} Tons CO2e`, "Footprint"]}
                    />
                    <Bar dataKey="value" stroke="none" radius={[4, 4, 0, 0]}>
                      {barData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 mt-2 text-[9px] text-stone-400">
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Base</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active Net</span>
                <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-cyan-500" /> Target</span>
              </div>
            </div>

          </div>

        </div>

        {/* Right Side: Leaderboard Widgets */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Carbon Champion Leaderboard */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-stone-200/80 dark:border-zinc-800 shadow-3xs space-y-4">
            <div className="border-b border-stone-100 dark:border-zinc-800 pb-3">
              <h4 className="text-xs font-extrabold text-stone-900 dark:text-zinc-50 uppercase tracking-wider flex items-center gap-2">
                <Award className="h-4.5 w-4.5 text-emerald-555" />
                <span>Top Eco Champions League</span>
              </h4>
              <p className="text-[10px] text-stone-400 mt-0.5">Mock global ranking based on sustain scores & habits.</p>
            </div>

            <div className="space-y-2.5">
              {leaderboard.map((userRow, i) => (
                <div 
                  key={userRow.name} 
                  className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition ${
                    userRow.isMe 
                      ? "bg-emerald-50/40 border-emerald-300 dark:bg-emerald-950/20 font-bold" 
                      : "bg-white dark:bg-zinc-850/50 border-stone-100 dark:border-zinc-820"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`h-5 w-5 rounded-full flex items-center justify-center font-bold text-[10px] font-mono ${
                      userRow.rank === 1 ? "bg-amber-100 text-amber-800" :
                      userRow.rank === 2 ? "bg-slate-100 text-slate-800" :
                      userRow.rank === 3 ? "bg-orange-100 text-orange-850" : "bg-stone-50 text-stone-500"
                    }`}>
                      {userRow.rank}
                    </span>
                    <span className="truncate text-stone-850 dark:text-zinc-250">
                      {userRow.name}
                    </span>
                  </div>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400 pr-1 shrink-0 font-extrabold">
                    {userRow.score} pts
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-stone-50 dark:bg-zinc-950 p-3 rounded-lg text-[10.5px] leading-relaxed text-stone-500 dark:text-zinc-400 text-center">
              💡 <strong>Gain Points:</strong> Complete habit challenges, update energy solar panels, or log daily carbon actions to zoom up the leaderboard!
            </div>
          </div>

          {/* Quick Stats overview panel */}
          <div className="bg-[#1c1917] text-stone-300 p-5 rounded-2xl border border-stone-850/80 shadow-md space-y-3.5">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-emerald-400 animate-pulse" />
              <span>Climate Intelligence Center</span>
            </h4>
            <div className="space-y-2 text-[11px] leading-normal">
              <p>Your net annual footprint matches <strong>{co2MonthlyKg * 12} kg CO₂e / year</strong>, down from <strong>{Math.round(rawAnnualTons * 1000)} kg</strong> raw calculated base values.</p>
              <p>By implementing cold water washing or utilizing public transit commute sections, your score climbs automatically, preventing planetary landfill warming levels.</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
