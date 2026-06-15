import React, { useState } from "react";
import { 
  Car, Flame, Utensils, ShoppingBag, ArrowLeft, ArrowRight, Check, Trophy, Sparkles, HelpCircle 
} from "lucide-react";
import { Profile, FootprintBreakdown } from "../types";
import { calculateFootprint } from "../data";

interface CalculatorWizardProps {
  initialProfile: Profile;
  onSaveProfile: (updated: Profile) => void;
  onNavigateToDashboard: () => void;
}

export default function CalculatorWizard({
  initialProfile,
  onSaveProfile,
  onNavigateToDashboard,
}: CalculatorWizardProps) {
  const [step, setStep] = useState<number>(1);
  const [tempProfile, setTempProfile] = useState<Profile>({ ...initialProfile });

  const handleUpdate = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setTempProfile((prev) => ({ ...prev, [key]: value }));
  };

  // Next and back gates
  const handleNext = () => {
    if (step < 5) {
      setStep((p) => p + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((p) => p - 1);
    }
  };

  const handleSaveAndNavigate = () => {
    onSaveProfile(tempProfile);
    onNavigateToDashboard();
  };

  // Live footprint breakdown on current selections
  const computedResults = calculateFootprint(tempProfile);
  const score = Math.max(25, Math.min(99, Math.round(100 - (computedResults.total * 5.8))));

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Wizard Step Headers */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-stone-200/80 dark:border-zinc-800 shadow-3xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-900 dark:text-zinc-50 font-display">
              Carbon footprint estimator
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Step {step} of 5: {
                step === 1 ? "Transportation & Travel" :
                step === 2 ? "Household Energy & Heating" :
                step === 3 ? "Diet & Kitchen Impact" :
                step === 4 ? "Consumption & Circularity" : "Your Evaluation Result"
              }
            </p>
          </div>
          <span className="text-xs font-mono font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 p-1 px-3 rounded-full">
            {step < 5 ? `${step * 20}% completed` : "Evaluation complete!"}
          </span>
        </div>

        {/* Step Tracker Bullets */}
        <div className="flex gap-2.5 mt-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div 
              key={i} 
              className={`h-2 flex-grow rounded-full transition duration-300 ${
                step >= i 
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500" 
                  : "bg-stone-100 dark:bg-zinc-800"
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1: TRANSPORT & TRAVEL */}
      {step === 1 && (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-stone-200/80 dark:border-zinc-800 shadow-sm animate-in fade-in duration-350">
          <div className="flex gap-4 items-start mb-6">
            <div className="p-3 bg-cyan-100 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 rounded-xl">
              <Car className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-stone-905 dark:text-zinc-100">Transportation & Commuting</h3>
              <p className="text-xs text-stone-500">Your vehicle class, fuel profile, and weekly travel lengths form the largest block for most individuals.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-stone-705 dark:text-zinc-300 mb-2.5">What is your primary choice of transport?</label>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {[
                  { key: "petrol", label: "Petrol Car", desc: "Standard combustion" },
                  { key: "diesel", label: "Diesel Car", desc: "Long-range active" },
                  { key: "hybrid", label: "Plugin Hybrid", desc: "Medium emission" },
                  { key: "electric", label: "Electric Vehicle", desc: "Low carbon grid" },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleUpdate("carType", item.key as any)}
                    className={`p-4 rounded-xl border text-left cursor-pointer transition ${
                      tempProfile.carType === item.key
                        ? "bg-cyan-50/40 border-cyan-400 dark:bg-cyan-950/20 text-cyan-900 dark:text-cyan-300"
                        : "bg-white dark:bg-zinc-850 hover:bg-stone-50/50 dark:hover:bg-zinc-800 text-stone-700 dark:text-zinc-400 border-stone-200 dark:border-zinc-850"
                    }`}
                  >
                    <div className="font-bold text-xs">{item.label}</div>
                    <div className="text-[10px] opacity-75 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-705 dark:text-zinc-300 flex justify-between">
                  <span>Weekly driving distance</span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-400">{tempProfile.carKmPerWeek} km/week</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="1000"
                  step="20"
                  value={tempProfile.carKmPerWeek}
                  onChange={(e) => handleUpdate("carKmPerWeek", parseInt(e.target.value))}
                  className="w-full accent-cyan-600 h-1.5 bg-stone-200 dark:bg-zinc-805 rounded-lg cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-750 dark:text-zinc-300 flex justify-between">
                  <span>Weekly public transit hours</span>
                  <span className="font-mono text-cyan-650 dark:text-cyan-455">{tempProfile.transitHoursPerWeek} hrs</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="40"
                  step="1"
                  value={tempProfile.transitHoursPerWeek}
                  onChange={(e) => handleUpdate("transitHoursPerWeek", parseInt(e.target.value))}
                  className="w-full accent-cyan-600 h-1.5 bg-stone-200 dark:bg-zinc-805 rounded-lg cursor-pointer"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className="text-xs font-semibold text-stone-750 dark:text-zinc-300 flex justify-between">
                  <span>Direct flights per year (medium/long flight segments)</span>
                  <span className="font-mono text-cyan-650 dark:text-cyan-455">{tempProfile.flightsPerYear} flights/year</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="1"
                  value={tempProfile.flightsPerYear}
                  onChange={(e) => handleUpdate("flightsPerYear", parseInt(e.target.value))}
                  className="w-full accent-cyan-600 h-1.5 bg-stone-200 dark:bg-zinc-805 rounded-lg cursor-pointer"
                />
                <p className="text-[10px] text-stone-400">One direct transcontinental flight is roughly equal to an entire year of carbon output from driving.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: ENERGY & GAS */}
      {step === 2 && (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-stone-200/80 dark:border-zinc-800 shadow-sm animate-in fade-in duration-350">
          <div className="flex gap-4 items-start mb-6">
            <div className="p-3 bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
              <Flame className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-stone-905 dark:text-zinc-100">Household Utility Energy</h3>
              <p className="text-xs text-stone-500">How you heat and power your immediate residence. Switching to green or solar reduces grid factors immediately.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-750 dark:text-zinc-300 flex justify-between">
                  <span>Electricity Consumption</span>
                  <span className="font-mono text-amber-600 dark:text-amber-400">{tempProfile.electricityKwhPerMonth} kWh/month</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="1200"
                  step="25"
                  value={tempProfile.electricityKwhPerMonth}
                  onChange={(e) => handleUpdate("electricityKwhPerMonth", parseInt(e.target.value))}
                  className="w-full accent-amber-600 h-1.5 bg-stone-200 dark:bg-zinc-805 rounded-lg cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-750 dark:text-zinc-300 flex justify-between">
                  <span>Natural Gas / Fossil Heat</span>
                  <span className="font-mono text-amber-600 dark:text-amber-450">{tempProfile.gasKwhPerMonth} kWh/month</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="1000"
                  step="25"
                  value={tempProfile.gasKwhPerMonth}
                  onChange={(e) => handleUpdate("gasKwhPerMonth", parseInt(e.target.value))}
                  className="w-full accent-amber-600 h-1.5 bg-stone-200 dark:bg-zinc-805 rounded-lg cursor-pointer"
                />
              </div>

              {/* Dynamic toggle card */}
              <div className="sm:col-span-2 flex items-center justify-between p-4 bg-amber-50/30 dark:bg-zinc-850 border border-amber-100 dark:border-zinc-800 rounded-xl">
                <div>
                  <h4 className="text-xs font-semibold text-stone-850 dark:text-zinc-200">Local household micro-solar panels?</h4>
                  <p className="text-[10px] text-stone-500 dark:text-zinc-400">Drastically offsets utility carbon reliance on peak grid electricity hour.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={tempProfile.hasSolar}
                    onChange={(e) => handleUpdate("hasSolar", e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: DIET */}
      {step === 3 && (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-stone-200/80 dark:border-zinc-800 shadow-sm animate-in fade-in duration-350">
          <div className="flex gap-4 items-start mb-6">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Utensils className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-stone-905 dark:text-zinc-100">Nutrition & Diet Style</h3>
              <p className="text-xs text-stone-500">Choosing flexitarian, vegetarian, or fully plant-based models defuses enormous methane levels and agricultural footprints.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-stone-750 dark:text-zinc-300 mb-3">Which nutrition model looks like yours?</label>
              <div className="space-y-2.5">
                {[
                  { key: "meat-heavy", label: "Frequent Red Meat Advocate", desc: "Heavy meat intake. Enormous carbon footprint via cattle methane." },
                  { key: "balanced", label: "Balanced Flexitarian / Chicken and Fish", desc: "Standard poultry and plant rotation." },
                  { key: "low-meat", label: "Low Meat / Pescatarian", desc: "Meat eaten rarely; primarily vegetarian choices." },
                  { key: "vegetarian", label: "Vegetarian Mode", desc: "Zero animal meat; consume egg-whites, standard cheese and dairy." },
                  { key: "vegan", label: "100% Plant-Based Vegan", desc: "No animal agriculture dependency. Minimal environmental strain." },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleUpdate("dietType", item.key as any)}
                    className={`w-full text-left p-3.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      tempProfile.dietType === item.key
                        ? "bg-emerald-50/40 border-emerald-400 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-300"
                        : "bg-white dark:bg-zinc-850 hover:bg-stone-50/50 dark:hover:bg-zinc-800 text-stone-700 dark:text-zinc-400 border-stone-200 dark:border-zinc-850"
                    }`}
                  >
                    <div>
                      <div className="font-bold text-xs">{item.label}</div>
                      <div className="text-[10px] opacity-75 mt-0.5">{item.desc}</div>
                    </div>
                    {tempProfile.dietType === item.key && <Check className="h-4 w-4 text-emerald-600 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-705 dark:text-zinc-300 mb-2">Kitchen food waste intensity</label>
              <select
                value={tempProfile.foodWaste}
                onChange={(e) => handleUpdate("foodWaste", e.target.value as any)}
                className="w-full text-xs bg-white dark:bg-zinc-850 border border-stone-200 dark:border-zinc-800 rounded-lg p-2.5 text-stone-800 dark:text-zinc-300"
              >
                <option value="frequent">Frequent (Significant grocery discard, expired items)</option>
                <option value="moderate font-medium">Moderate standard leftovers</option>
                <option value="minimal">Minimal (Zero waste pantry, careful meal mapping)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: CONSUMPTION & WASTE */}
      {step === 4 && (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-stone-200/80 dark:border-zinc-800 shadow-sm animate-in fade-in duration-350">
          <div className="flex gap-4 items-start mb-6">
            <div className="p-3 bg-pink-100 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 rounded-xl">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-stone-905 dark:text-zinc-100">Consumption & Recycling</h3>
              <p className="text-xs text-stone-500">Retail packaging, gadget updates, clothes shopping frequency, and circular waste recycling.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-stone-750 dark:text-zinc-300 mb-2">Shopping & retail habits</label>
                <select
                  value={tempProfile.shoppingHabits}
                  onChange={(e) => handleUpdate("shoppingHabits", e.target.value as any)}
                  className="w-full text-xs bg-white dark:bg-zinc-850 border border-stone-200 dark:border-zinc-800 rounded-lg p-2.5 text-stone-850 dark:text-zinc-300"
                >
                  <option value="high">High density (Fast fashion, frequent tech hardware swaps)</option>
                  <option value="moderate">Average modest retail shopper</option>
                  <option value="minimal">Minimalist (Thrift purchases, hardware repair)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-750 dark:text-zinc-300 mb-2">Recycling frequency</label>
                <select
                  value={tempProfile.recycleHabits}
                  onChange={(e) => handleUpdate("recycleHabits", e.target.value as any)}
                  className="w-full text-xs bg-white dark:bg-zinc-850 border border-stone-200 dark:border-zinc-800 rounded-lg p-2.5 text-stone-850 dark:text-zinc-300"
                >
                  <option value="all">Rigorous recycling (Alu, plastic, paper, organic compost)</option>
                  <option value="some">Intermediate recycling of standard bottles</option>
                  <option value="none">Zero recycling</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: EVALUATION */}
      {step === 5 && (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-10 border border-stone-200/80 dark:border-zinc-800 shadow-sm animate-in fade-in duration-350 space-y-8">
          <div className="text-center space-y-3">
            <div className="inline-flex p-3 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full">
              <Trophy className="h-8 w-8 animate-bounce" />
            </div>
            <h3 className="text-2xl font-extrabold text-stone-950 dark:text-zinc-50 font-display">Evaluation complete!</h3>
            <p className="text-sm text-stone-500 max-w-lg mx-auto">Your lifestyle footprints are evaluated. Saving this card updates your live widgets across the dashboard.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
            <div className="bg-stone-50 dark:bg-zinc-950 p-6 rounded-2xl border border-stone-200/60 dark:border-zinc-850/60 text-center">
              <span className="text-[10px] font-extrabold text-stone-500 dark:text-zinc-400 uppercase tracking-widest block">Estimated Carbon Footprint</span>
              <div className="text-4xl font-extrabold text-stone-900 dark:text-zinc-50 font-display mt-2">
                {computedResults.total.toFixed(2)}
              </div>
              <span className="text-xs text-stone-500 block mt-1">Metric Tons CO2e / year</span>
            </div>

            <div className="bg-stone-50 dark:bg-zinc-950 p-6 rounded-2xl border border-stone-200/60 dark:border-zinc-850/60 text-center">
              <span className="text-[10px] font-extrabold text-stone-500 dark:text-zinc-400 uppercase tracking-widest block">Your Sustainability Score</span>
              <div className="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 font-display mt-2">
                {score} <span className="text-sm font-medium text-stone-500">/100</span>
              </div>
              <span className="text-xs text-stone-500 block mt-1">Class: {score >= 80 ? "Superior" : score >= 60 ? "Average" : "High Carbon intensity"}</span>
            </div>
          </div>

          <div className="bg-emerald-50/30 dark:bg-emerald-950/10 p-5 rounded-xl border border-emerald-100 dark:border-emerald-900/40 text-xs text-emerald-900 dark:text-emerald-350 flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-emerald-555 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="font-semibold block">Primary Recommended Actions:</strong>
              <ul className="list-disc pl-4 space-y-1 mt-1 text-[11px] text-stone-600 dark:text-zinc-400">
                {computedResults.transport > 2500 && <li>Consider transit alternatives twice a week to offset heavy transportation loads.</li>}
                {computedResults.diet > 1800 && <li>Explore Meatless Mondays or vegetarian proteins to decrease diet values by up to 30%.</li>}
                {tempProfile.electricityKwhPerMonth > 300 && <li>Unplug vampire phantom draw standby and look into local renewable power grids.</li>}
                <li>Plant trees to help absorb lingering inevitable household emissions!</li>
              </ul>
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <button
              onClick={handleSaveAndNavigate}
              className="px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-sm transition transform active:scale-95 shadow-md cursor-pointer"
            >
              Sync & Deploy Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Button Controls */}
      {step < 5 && (
        <div className="flex justify-between items-center bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-stone-200/80 dark:border-zinc-800 shadow-3xs">
          <button
            onClick={handleBack}
            disabled={step === 1}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-820 hover:bg-stone-50 dark:hover:bg-zinc-800 transition disabled:opacity-50 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>

          <button
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-stone-900 hover:bg-stone-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 rounded-xl text-xs font-semibold cursor-pointer active:scale-95 transition"
          >
            <span>Next Step</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
