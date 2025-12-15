export const ECO_TASKS = {
  starter: Array.from({ length: 9 }).map((_, i) => ({
    id: `starter-${i}`,
    title: `Starter Task ${i + 1}`,
    points: 10,
    description: `Complete eco-friendly action ${i + 1} for beginners`,
  })),

  traveler: Array.from({ length: 7 }).map((_, i) => ({
    id: `traveler-${i}`,
    title: `Traveler Task ${i + 1}`,
    points: 10,
    description: `Advanced eco task ${i + 1} for experienced travelers`,
  })),

  warrior: Array.from({ length: 15 }).map((_, i) => ({
    id: `warrior-${i}`,
    title: `Warrior Task ${i + 1}`,
    points: 10,
    description: `Elite eco challenge ${i + 1} for sustainability masters`,
  })),
};
