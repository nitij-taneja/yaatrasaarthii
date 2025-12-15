export type EcoChallenge = {
  id: string;
  title: string;
  description: string;
  points: number;
};

export const ecoChallengePacks = {
  "3-day": {
    unlockPoints: 0,
    title: "3-Day Eco Starter 🌱",
    challenges: [
      {
        id: "3-1",
        title: "Carry Reusable Bottle",
        description: "Avoid buying plastic water bottles during your journey.",
        points: 10,
      },
      {
        id: "3-2",
        title: "Respect Sacred Cleanliness",
        description: "Do not litter near temples or ghats.",
        points: 15,
      },
      {
        id: "3-3",
        title: "Walk Short Distances",
        description: "Prefer walking instead of vehicles near pilgrimage sites.",
        points: 20,
      },
    ],
  },

  "7-day": {
    unlockPoints: 50,
    title: "7-Day Green Traveler 🍃",
    challenges: [
      {
        id: "7-1",
        title: "No Single-Use Plastic Day",
        description: "Complete one full day without plastic usage.",
        points: 20,
      },
      {
        id: "7-2",
        title: "Support Local Vendor",
        description: "Buy prasad or food from local vendors.",
        points: 25,
      },
      {
        id: "7-3",
        title: "Water Conservation",
        description: "Use water responsibly during your stay.",
        points: 15,
      },
    ],
  },

  "15-day": {
    unlockPoints: 150,
    title: "15-Day Eco Warrior 🌳",
    challenges: [
      {
        id: "15-1",
        title: "Public Transport Pilgrim",
        description: "Use public transport for long-distance travel.",
        points: 30,
      },
      {
        id: "15-2",
        title: "Plant or Protect a Tree",
        description: "Participate in plantation or protect greenery.",
        points: 40,
      },
      {
        id: "15-3",
        title: "Eco Awareness",
        description: "Educate one person about sustainable pilgrimage.",
        points: 30,
      },
    ],
  },
};
