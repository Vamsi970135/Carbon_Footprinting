import { Profile, FootprintBreakdown, CustomChallenge } from "./types";

export const DEFAULT_PROFILE: Profile = {
  carKmPerWeek: 120,
  carType: "petrol",
  transitHoursPerWeek: 4,
  flightsPerYear: 1,
  electricityKwhPerMonth: 250,
  gasKwhPerMonth: 120,
  hasSolar: false,
  dietType: "balanced",
  foodWaste: "moderate",
  shoppingHabits: "moderate",
  recycleHabits: "some",
};

// Standard constants for comparison (Metric Tons of CO2e per year)
export const COMPARISON_STANDARDS = {
  USA_AVERAGE: 16.0,
  EUROPE_AVERAGE: 7.2,
  GLOBAL_AVERAGE: 4.5,
  CLIMATE_SAFE_TARGET: 2.0,
};

// Calculate carbon footprint in kg CO2e per year for each category
export function calculateFootprint(profile: Profile): FootprintBreakdown {
  // 1. Transport CO2e (kg / year)
  let carFactor = 0.18; // petrol
  if (profile.carType === "diesel") carFactor = 0.17;
  else if (profile.carType === "hybrid") carFactor = 0.10;
  else if (profile.carType === "electric") carFactor = 0.05;

  const carAnnual = profile.carKmPerWeek * 52 * carFactor;
  const transitAnnual = profile.transitHoursPerWeek * 52 * 1.2; // ~1.2 kg per hour of mixed transit
  const flightAnnual = profile.flightsPerYear * 450; // ~450 kg CO2 per direct medium flights
  const transportTotal = carAnnual + transitAnnual + flightAnnual;

  // 2. Energy CO2e (kg / year)
  let electricityMultiplier = 0.40; // average grid index 0.40 kg / kWh
  if (profile.hasSolar) {
    electricityMultiplier = 0.08; // 80% carbon saving offset by home solar generation
  }
  const elecAnnual = profile.electricityKwhPerMonth * 12 * electricityMultiplier;
  const gasAnnual = profile.gasKwhPerMonth * 12 * 0.20; // natural gas is ~0.20 kg / kWh of clean thermal power
  const energyTotal = elecAnnual + gasAnnual;

  // 3. Diet CO2e (kg / year)
  let dietFactor = 1900; // balanced
  if (profile.dietType === "meat-heavy") dietFactor = 2800;
  else if (profile.dietType === "low-meat") dietFactor = 1400;
  else if (profile.dietType === "vegetarian") dietFactor = 1000;
  else if (profile.dietType === "vegan") dietFactor = 650;

  let wasteFactor = 100; // moderate
  if (profile.foodWaste === "frequent") wasteFactor = 250;
  else if (profile.foodWaste === "minimal") wasteFactor = 0;

  const dietTotal = dietFactor + wasteFactor;

  // 4. Consumption & Waste CO2e (kg / year)
  let shoppingFactor = 850; // moderate
  if (profile.shoppingHabits === "high") shoppingFactor = 1600;
  else if (profile.shoppingHabits === "minimal") shoppingFactor = 300;

  let recycleOffset = 50; // some recycling
  if (profile.recycleHabits === "none") recycleOffset = 200;
  else if (profile.recycleHabits === "all") recycleOffset = -100; // reduction benefit

  const consumptionTotal = shoppingFactor + recycleOffset;

  const totalKg = transportTotal + energyTotal + dietTotal + consumptionTotal;
  const totalTons = totalKg / 1000;

  return {
    transport: transportTotal,
    energy: energyTotal,
    diet: dietTotal,
    consumption: consumptionTotal,
    total: totalTons,
  };
}

// Predefined core sustainability challenges
export const DEFAULT_CHALLENGES: CustomChallenge[] = [
  {
    id: "challenge-cold-wash",
    title: "Cold Water Laundry",
    category: "energy",
    difficulty: "easy",
    impact: "low",
    description: "Wash your clothes at 30°C or cold cycle only. This saves about 75% of the machine's electrical energy.",
    co2SavingsKgPerYear: 75,
  },
  {
    id: "challenge-meatless-monday",
    title: "Meatless Mondays",
    category: "diet",
    difficulty: "easy",
    impact: "medium",
    description: "Replace all meat-based meals with plant-based alternatives just one day a week.",
    co2SavingsKgPerYear: 180,
  },
  {
    id: "challenge-car-free",
    title: "Car-Free Short Trips",
    category: "transport",
    difficulty: "medium",
    impact: "high",
    description: "Ditch your car for all local journeys under 3 km. Walk, bike, or enjoy active public mobility instead.",
    co2SavingsKgPerYear: 320,
  },
  {
    id: "challenge-led-lights",
    title: "LED Bulbs Upgrade",
    category: "energy",
    difficulty: "easy",
    impact: "low",
    description: "Replace the 5 most frequently used incandescent light bulbs in your home with smart, long-lasting LED bulbs.",
    co2SavingsKgPerYear: 60,
  },
  {
    id: "challenge-shorter-showering",
    title: "The 4-Minute Shower",
    category: "energy",
    difficulty: "easy",
    impact: "medium",
    description: "Shorten your daily shower by just 3 to 4 minutes to conserve water heating energy.",
    co2SavingsKgPerYear: 120,
  },
  {
    id: "challenge-conscious-shopping",
    title: "Pre-Loved Wardrobe",
    category: "consumption",
    difficulty: "medium",
    impact: "medium",
    description: "Commit to buying any new clothes from secondary markets (thrift stores, online resale apps) for the next 3 months.",
    co2SavingsKgPerYear: 150,
  },
  {
    id: "challenge-zero-waste-week",
    title: "Clean Plates Pledge",
    category: "diet",
    difficulty: "medium",
    impact: "low",
    description: "Plan meals carefully, freeze leftovers, and keep household kitchen food scraps to absolute zero.",
    co2SavingsKgPerYear: 80,
  },
  {
    id: "challenge-uncover-vampires",
    title: "Vampire Power Shutdown",
    category: "energy",
    difficulty: "easy",
    impact: "low",
    description: "Use smart energy strips or unplug televisions, monitors, chargers, and appliances when not actively in use.",
    co2SavingsKgPerYear: 50,
  }
];

// Helper to calculate total carbon reduction based on finished/tracked challenges
export function getSavedCarbonOffset(challenges: CustomChallenge[]): number {
  return challenges
    .filter(c => !!c.completedAt)
    .reduce((sum, c) => sum + (c.co2SavingsKgPerYear / 365), 0); // CO2 saved in kg/day
}
