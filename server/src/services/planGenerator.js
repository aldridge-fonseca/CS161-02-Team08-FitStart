const EXERCISE_LIBRARY = [


  { name: "Walking", duration: "30 min", sets: null, reps: null, muscleGroups: ["legs"], category: "cardio"},
  { name: "Jogging", duration: "20 min", sets: null, reps: null, muscleGroups: ["legs"] , category: "cardio"},
  { name: "Jumping Jacks", duration: "2 min", sets: 3, reps: null, muscleGroups: ["legs", "shoulders"], category: "cardio" },
  { name: "Mountain Climbers", duration: "1 min", sets: 3, reps: null, muscleGroups: ["shoulders"], category: "cardio" },
  { name: "Burpees", duration: null, sets: 3, reps: 8, muscleGroups: ["chest", "legs", "core"], category: "cardio" },

  { name: "Bodyweight Squats", duration: null, sets: 3, reps: 12, muscleGroups: ["quads", "glutes", "hamstrings"], category: "lower_body" },
  { name: "Lunges", duration: null, sets: 3, reps: 10, muscleGroups: ["quads", "glutes", "hamstrings"], category: "lower_body" },
  { name: "Glute Bridges", duration: null, sets: 3, reps: 12, muscleGroups: ["glutes", "hamstrings", "core"], category: "lower_body"  },
  { name: "Wall Sit", duration: "30 sec", sets: 3, reps: null, muscleGroups: ["quads", "glutes", "core"], category: "lower_body"  },
  { name: "Romanian Deadlift", duration: null, sets: 3, reps: 10, muscleGroups: ["hamstrings", "glutes", "back"], category: "lower_body"  },
  { name: "Step-Ups", duration: null, sets: 3, reps: 10, muscleGroups: ["quads", "glutes", "hamstrings", "calves"], category: "lower_body" },
  { name: "Calf Raises", duration: null, sets: 3, reps: 15, muscleGroups: ["calves"], category: "lower_body"  },

  { name: "Push-Ups", duration: null, sets: 3, reps: 10, muscleGroups: ["chest", "triceps", "shoulders"], category: "upper_push"  },
  { name: "Incline Push-Ups", duration: null, sets: 3, reps: 10, muscleGroups: ["chest", "triceps", "shoulders"], category: "upper_push"  },
  { name: "Chest Press", duration: null, sets: 3, reps: 10, muscleGroups: ["chest", "triceps", "shoulders"], category: "upper_push"  },
  { name: "Chest Fly", duration: null, sets: 3, reps: 12, muscleGroups: ["chest", "shoulders"], category: "upper_push"  },

  { name: "Dumbbell Rows", duration: null, sets: 3, reps: 10, muscleGroups: ["back", "biceps"], category: "upper_pull" },
  { name: "Lat Pulldown", duration: null, sets: 3, reps: 10, muscleGroups: ["lats", "biceps"], category: "upper_pull" },
  { name: "Seated Cable Row", duration: null, sets: 3, reps: 10, muscleGroups: ["back", "biceps", "forearms"], category: "upper_pull" },
  { name: "Reverse Fly", duration: null, sets: 3, reps: 12, muscleGroups: ["shoulders", "trapezius"], category: "upper_pull" },

  { name: "Shoulder Press", duration: null, sets: 3, reps: 10, muscleGroups: ["shoulders", "triceps"], category: "shoulders"  },
  { name: "Lateral Raises", duration: null, sets: 3, reps: 12, muscleGroups: ["shoulders"], category: "shoulders"  },
  { name: "Front Raises", duration: null, sets: 3, reps: 12, muscleGroups: ["shoulders"], category: "shoulders"  },
  { name: "Shrugs", duration: null, sets: 3, reps: 12, muscleGroups: ["trapezius"], category: "upper_pull" },
  { name: "Push-Up Plus", duration: null, sets: 3, reps: 10, muscleGroups: ["serratus", "chest", "shoulders"], category: "shoulders"  },

  { name: "Bicep Curls", duration: null, sets: 3, reps: 12, muscleGroups: ["biceps"], category: "arms"  },
  { name: "Hammer Curls", duration: null, sets: 3, reps: 12, muscleGroups: ["biceps", "brachialis", "forearms"], category: "arms"  },
  { name: "Tricep Pushdowns", duration: null, sets: 3, reps: 12, muscleGroups: ["triceps"], category: "arms"  },
  { name: "Overhead Triceps Extensions", duration: null, sets: 3, reps: 12, muscleGroups: ["triceps"], category: "arms"  },
  { name: "Wrist Curls", duration: null, sets: 3, reps: 15, muscleGroups: ["forearms"], category: "forearms"  },
  { name: "Reverse Wrist Curls", duration: null, sets: 3, reps: 15, muscleGroups: ["forearms"], category: "forearms" },
  { name: "Farmer Carries", duration: "30 sec", sets: 3, reps: null, muscleGroups: ["forearms", "trapezius", "core"], category: "forearms" },

  { name: "Plank", duration: "30 sec", sets: 3, reps: null, muscleGroups: ["core", "shoulders"], category: "core" },
  { name: "Side Plank", duration: "20 sec", sets: 3, reps: null, muscleGroups: ["obliques", "core", "shoulders"], category: "core"  },
  { name: "Bicycle Crunches", duration: null, sets: 3, reps: 15, muscleGroups: ["core", "obliques"], category: "core"  },
  { name: "Dead Bugs", duration: null, sets: 3, reps: 10, muscleGroups: ["core"], category: "core"  },
  { name: "Leg Raises", duration: null, sets: 3, reps: 10, muscleGroups: ["core"], category: "core" },
  { name: "Russian Twists", duration: null, sets: 3, reps: 16, muscleGroups: ["obliques", "core"], category: "core" },

 { name: "Stretch & Cool Down", duration: "10 min", sets: null, reps: null, muscleGroups: ["full_body"], category: "mobility" },
];

function estimateCalorieTarget(weight, height, activityLevel, fitnessGoal) {
  const weightKg = weight * 0.453592;
  const heightCm = height * 2.54;
  const age = 25;

  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age;

  const multipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
  };

  const tdee = Math.round(bmr * (multipliers[activityLevel] || 1.2));

  const adjustments = {
    lose_weight: -500,
    build_muscle: 300,
    general_fitness: 0,
  };

  return Math.max(1200, tdee + (adjustments[fitnessGoal] || 0));
}

const WORKOUT_TEMPLATES = {
  full_body: ["lower_body", "upper_push", "upper_pull", "core"],
  cardio_core: ["cardio", "cardio", "core"],
  lower_body: ["lower_body", "lower_body", "core"],
  upper_body: ["upper_push", "upper_pull", "shoulders", "arms"],
  conditioning: ["cardio", "full_body", "core"],
  mobility: ["cardio", "mobility"],
};

const WEEKLY_LAYOUTS = {
  sedentary: [
    "full_body",
    "rest",
    "cardio_core",
    "rest",
    "lower_body",
    "rest",
    "rest",
  ],

  light: [
    "full_body",
    "cardio_core",
    "rest",
    "lower_body",
    "upper_body",
    "rest",
    "rest",
  ],

  moderate: [
    "full_body",
    "cardio_core",
    "lower_body",
    "rest",
    "upper_body",
    "conditioning",
    "rest",
  ],

  active: [
    "full_body",
    "cardio_core",
    "lower_body",
    "upper_body",
    "conditioning",
    "mobility",
    "rest",
  ],
};

function getExercisesByCategory(category) {
  return EXERCISE_LIBRARY.filter((exercise) => exercise.category === category);
}

function pickOneFromCategory(category, usedNames = new Set()) {
  const options = getExercisesByCategory(category).filter(
    (exercise) => !usedNames.has(exercise.name)
  );

  const pool = options.length > 0 ? options : getExercisesByCategory(category);

  if (!pool.length) return null;

  return pool[Math.floor(Math.random() * pool.length)];
}

function buildWorkoutFromTemplate(templateName, exercisesPerDay) {
  const template = WORKOUT_TEMPLATES[templateName] || WORKOUT_TEMPLATES.full_body;
  const usedNames = new Set();
  const workout = [];

  for (const category of template) {
    const exercise = pickOneFromCategory(category, usedNames);

    if (exercise) {
      workout.push(exercise);
      usedNames.add(exercise.name);
    }
  }

  const fillerCategories = [
    "cardio",
    "lower_body",
    "upper_push",
    "upper_pull",
    "core",
    "arms",
    "forearms",
    "shoulders",
  ];

  let fillerIndex = 0;

  while (workout.length < exercisesPerDay && fillerIndex < fillerCategories.length * 2) {
    const category = fillerCategories[fillerIndex % fillerCategories.length];
    const exercise = pickOneFromCategory(category, usedNames);

    if (exercise) {
      workout.push(exercise);
      usedNames.add(exercise.name);
    }

    fillerIndex++;
  }

  return workout.slice(0, exercisesPerDay);
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function generatePlan(user) {
  const { weight, height, activityLevel, fitnessGoal } = user;

  const dailyCalorieTarget = estimateCalorieTarget(weight, height || 68, activityLevel, fitnessGoal);

  const exercisesPerDay =
    activityLevel === "sedentary" ? 3 :
    activityLevel === "active" ? 5 :
    4;

  const weeklyLayout = WEEKLY_LAYOUTS[activityLevel] || WEEKLY_LAYOUTS.sedentary;

  const weeks = [];
  for (let w = 1; w <= 4; w++) {
    const days = [];

        
    for (let d = 0; d < 7; d++) {
      const templateName = weeklyLayout[d];

      if (templateName === "rest") {
        days.push({
          day: DAYS[d],
          exercises: [
            {
              name: "Rest Day",
              sets: null,
              reps: null,
              duration: null,
              muscleGroups: [],
            },
          ],
        });
        continue;
      }

      const exercises = buildWorkoutFromTemplate(templateName, exercisesPerDay);
      const cooldown = EXERCISE_LIBRARY.find((e) => e.name === "Stretch & Cool Down");

      if (cooldown) {
        exercises.push(cooldown);
      }

      days.push({
        day: DAYS[d],
        workoutType: templateName,
        exercises: exercises.map((e) => ({
          name: e.name,
          sets: e.sets,
          reps: e.reps,
          duration: e.duration,
          muscleGroups: e.muscleGroups,
        })),
      });
    }
    weeks.push({ weekNumber: w, days });
  }

  const goalNames = {
    lose_weight: "Weight Loss",
    build_muscle: "Muscle Building",
    general_fitness: "General Fitness",
  };

  return {
    planName: `Beginner ${goalNames[fitnessGoal] || "Fitness"} - 4 Weeks`,
    dailyCalorieTarget,
    weeks,
  };
}

function getExerciseLibrary() {
  return EXERCISE_LIBRARY.map((e) => ({
    name: e.name,
    sets: e.sets,
    reps: e.reps,
    duration: e.duration,
    muscleGroups: e.muscleGroups,
    category: e.category,
  }));
}

module.exports = { generatePlan, getExerciseLibrary };
