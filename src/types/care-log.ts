export type CareDayLog = {
  dayKey: string;
  meals: number;
  water: number;
};

export type CareLogState = {
  today: CareDayLog;
  mealGoal: number;
  waterGoal: number;
};
