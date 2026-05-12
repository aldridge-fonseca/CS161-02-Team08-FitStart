import { useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, Html, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import api from "../services/api";
import { MUSCLE_INFO } from "../data/muscleInfo";
import {
  getGroupName,
  isInteractiveMesh,
  normalizeMuscleGroupsForModel,
} from "../data/muscleMapping";
import { getExerciseDetails } from "../data/exerciseDetails";
import { useLocation } from "react-router-dom";

function MuscleModel({
  selectedMuscles,
  onSelectMuscle,
  hoveredMuscle,
  onHoverMuscle,
}){
  

  
  const { scene } = useGLTF("/models/muscle-model.glb");

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((child) => {
      if (child.isMesh) {
        child.material = child.material?.clone?.() || new THREE.MeshStandardMaterial();
        child.userData.originalColor = child.material.color?.clone?.() || new THREE.Color("#bfc7d5");
      }
    });

    return clone;
  }, [scene]);

  useEffect(() => {
    clonedScene.traverse((child) => {
      if (!child.isMesh) return;

        const rawName = child.name?.toLowerCase();
        const groupedName = getGroupName(rawName);
        const baseColor = child.userData.originalColor || new THREE.Color("#bfc7d5");

        child.material.color.copy(baseColor);

        if (!isInteractiveMesh(rawName)) return;

        if (selectedMuscles.includes(groupedName)) {
          child.material.color.set("#e5a823");
        } else if (groupedName === hoveredMuscle) {
          child.material.color.set("#60a5fa");
        }

    });
  }, [clonedScene, selectedMuscles, hoveredMuscle]);

  useEffect(() => {
    clonedScene.traverse((child) => {
      if (!child.isMesh) return;

      child.castShadow = true;
      child.receiveShadow = true;
    });
  }, [clonedScene]);

  return (
    <primitive
      object={clonedScene}
      scale={1}
      onPointerOver={(e) => {
        e.stopPropagation();
        const rawName = e.object.name?.toLowerCase() || null;

        if (!isInteractiveMesh(rawName)) {
        onHoverMuscle(null);
        document.body.style.cursor = "default";
        return;
        }

        onHoverMuscle(getGroupName(rawName));
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHoverMuscle(null);
        document.body.style.cursor = "default";
      }}
      onClick={(e) => {
        e.stopPropagation();
        const rawName = e.object.name?.toLowerCase() || null;
        if (!isInteractiveMesh(rawName)) return;
        onSelectMuscle(getGroupName(rawName));
      }}
    />
  );
}

useGLTF.preload("/models/muscle-model.glb");

function MuscleExplorer() {
  const location = useLocation();

  const [selectedMuscle, setSelectedMuscle] = useState(null);
  const [hoveredMuscle, setHoveredMuscle] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState(
    location.state?.selectedExercise || null
  );
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get("/exercises").catch(() => null),
      api.get("/plan/current").catch(() => null),
    ])
      .then(([exerciseRes, planRes]) => {
        setExercises(exerciseRes?.data || []);
        setPlan(planRes?.data || null);
      })
      .catch((err) => console.error("Explorer fetch failed:", err));
  }, []);

    const getCurrentPlanDay = () => {
    if (!plan?.startDate || !plan?.weeks?.length) return null;

    const start = new Date(plan.startDate);
    const now = new Date();
    const diffDays = Math.floor((now - start) / (1000 * 60 * 60 * 24));

    const totalDays = plan.weeks.length * 7;
    const safeDayIndex = Math.max(0, Math.min(diffDays, totalDays - 1));

    const weekIndex = Math.floor(safeDayIndex / 7);
    const dayIndex = safeDayIndex % 7;

    return plan.weeks[weekIndex]?.days?.[dayIndex] || null;
  };

  const currentPlanDay = getCurrentPlanDay();

  const todaysExercises =
    currentPlanDay?.exercises?.filter((ex) => ex.name !== "Rest Day") || [];

  const highlightedMuscles = selectedExercise
    ? normalizeMuscleGroupsForModel(selectedExercise.muscleGroups || [])
    : selectedMuscle
    ? [selectedMuscle]
    : normalizeMuscleGroupsForModel(
        todaysExercises.flatMap((ex) => ex.muscleGroups || [])
      );

  const selectedExerciseDetails = selectedExercise
    ? getExerciseDetails(selectedExercise.name)
    : null;

  const relatedExercises =
    highlightedMuscles.length > 0
      ? exercises.filter((exercise) => {
          if (exercise.name === selectedExercise?.name) return false;

          const exerciseMuscles = normalizeMuscleGroupsForModel(
            exercise.muscleGroups || []
          );

          return exerciseMuscles.some((muscle) =>
            highlightedMuscles.includes(muscle)
          );
        })
      : [];

  const selectedInfo = selectedMuscle
    ? MUSCLE_INFO[selectedMuscle] || {
        label: selectedMuscle,
        description: "No description yet.",
        beginnerTip: "Add beginner guidance for this muscle group.",
      }
    : null;

  const matchingExercises = selectedMuscle
    ? exercises.filter((ex) => ex.muscleGroups?.includes(selectedMuscle))
    : [];

  const exerciseTargetsSelectedMuscle = (exercise) => {
    if (!selectedMuscle) return false;

    const exerciseMuscles = normalizeMuscleGroupsForModel(
      exercise.muscleGroups || []
    );

    return exerciseMuscles.includes(selectedMuscle);
  };

  return (
  
    
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Muscle Explorer</h1>
        <p className="text-gray-500 mt-1">
          Explore today's planned exercises and see which muscles they target.
        </p>
      </div>


      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 card overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">3D Model</h2>
              <p className="text-sm text-gray-500">Rotate, zoom, hover, and click</p>
            </div>
            <button
              onClick={() => setSelectedMuscle(null)}
              className="btn-outline px-4 py-2 text-sm"
            >
              Clear Selection
            </button>
          </div>

          <div className="h-[750px] bg-gradient-to-b from-slate-50 to-slate-100">
            <Canvas camera={{ position: [0, 1.2, 3.2], fov: 35 }} shadows>
              <ambientLight intensity={0.9} />
              <directionalLight position={[5, 5, 5]} intensity={1.2} castShadow />
              <directionalLight position={[-4, 3, 2]} intensity={0.5} />
              <Environment preset="city" />
              <OrbitControls
                enablePan={true}
                minDistance={1.2}
                maxDistance={7}
                target={[0, 0.0, 0]}
                />

              <group position={[0, -1, 0]}>
                <MuscleModel
                  selectedMuscles={highlightedMuscles}
                  hoveredMuscle={hoveredMuscle}
                  onSelectMuscle={(muscle) => {
                    setSelectedExercise(null);
                    setSelectedMuscle(muscle);
                  }}
                  onHoverMuscle={setHoveredMuscle}
                />
              </group>

              {!selectedMuscle && hoveredMuscle && (
                <Html position={[0, 2.2, 0]} center>
                  <div className="px-3 py-1.5 rounded-full bg-primary-800 text-white text-xs shadow">
                    {MUSCLE_INFO[hoveredMuscle]?.label || hoveredMuscle}
                  </div>
                </Html>
              )}
            </Canvas>
          </div>
        </div>
  
  <div className="space-y-6">
  <div className="card p-6">
    <h2 className="text-lg font-bold text-gray-900 mb-3">
      Today's Planned Exercises
    </h2>

    {todaysExercises.length > 0 ? (
      <div className="space-y-3">
        {todaysExercises.map((exercise) => (
          <button
            key={exercise.name}
            onClick={() => {
              setSelectedExercise(exercise);
              setSelectedMuscle(null);
            }}
            className={`w-full text-left border rounded-xl p-3 transition ${
              selectedExercise?.name === exercise.name ||
              exerciseTargetsSelectedMuscle(exercise)
                ? "border-primary-400 bg-primary-50"
                : "border-gray-100 bg-gray-50 hover:border-primary-200"
            }`}
          >
            <p className="font-semibold text-gray-900">{exercise.name}</p>
            <p className="text-sm text-gray-500 mt-1">
              {exercise.sets && exercise.reps && `${exercise.sets} sets x ${exercise.reps} reps`}
              {exercise.sets && !exercise.reps && exercise.duration && `${exercise.sets} sets x ${exercise.duration}`}
              {!exercise.sets && exercise.duration && exercise.duration}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {exercise.muscleGroups?.map((group) => (
                <span
                  key={group}
                  className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-medium"
                >
                  {group}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
    ) : (
      <p className="text-sm text-gray-500">
        Today is a rest day. Use the model to explore muscles manually.
      </p>
    )}
  </div>

  <div className="card p-6">
    <h2 className="text-lg font-bold text-gray-900 mb-3">
      {selectedExercise ? "Exercise Breakdown" : "Highlighted Muscles"}
    </h2>

    {selectedExercise ? (
      <div className="space-y-4">
        <div>
          <p className="text-xl font-bold text-gray-900">{selectedExercise.name}</p>
          <p className="text-sm text-gray-500 mt-1">
            {selectedExercise.sets && selectedExercise.reps && `${selectedExercise.sets} sets x ${selectedExercise.reps} reps`}
            {selectedExercise.sets && !selectedExercise.reps && selectedExercise.duration && `${selectedExercise.sets} sets x ${selectedExercise.duration}`}
            {!selectedExercise.sets && selectedExercise.duration && selectedExercise.duration}
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-800 mb-2">How to perform</p>
          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
            {selectedExerciseDetails.instructions.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="p-3 rounded-xl bg-primary-50 border border-primary-100">
          <p className="text-sm font-semibold text-primary-800">Beginner tip</p>
          <p className="text-sm text-primary-700 mt-1">{selectedExerciseDetails.tip}</p>
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-800 mb-2">Muscles highlighted</p>
          <div className="flex flex-wrap gap-2">
            {highlightedMuscles.map((muscle) => (
              <span
                key={muscle}
                className="px-3 py-1 rounded-full bg-gold-100 text-gold-800 text-sm font-semibold"
              >
                {MUSCLE_INFO[muscle]?.label || muscle}
              </span>
            ))}
          </div>
        </div>
      </div>
    ) : highlightedMuscles.length > 0 ? (
      <div className="flex flex-wrap gap-2">
        {highlightedMuscles.map((muscle) => (
          <span
            key={muscle}
            className="px-3 py-1 rounded-full bg-gold-100 text-gold-800 text-sm font-semibold"
          >
            {MUSCLE_INFO[muscle]?.label || muscle}
          </span>
        ))}
      </div>
    ) : selectedInfo ? (
      <div className="space-y-3">
        <div className="inline-flex px-3 py-1 rounded-full bg-gold-100 text-gold-800 text-sm font-semibold">
          {selectedInfo.label}
        </div>
        <p className="text-gray-700">{selectedInfo.description}</p>
        <div className="p-3 rounded-xl bg-primary-50 border border-primary-100">
          <p className="text-sm font-semibold text-primary-800">Beginner tip</p>
          <p className="text-sm text-primary-700 mt-1">{selectedInfo.beginnerTip}</p>
        </div>
      </div>
    ) : (
      <p className="text-gray-500 text-sm">
        Select an exercise or click a muscle on the model.
      </p>
    )}
  </div>

  <div className="card p-6">
    <h2 className="text-lg font-bold text-gray-900 mb-3">
      Other Exercises That Target These Muscles
    </h2>

    {relatedExercises.length > 0 ? (
      <div className="space-y-3">
        {relatedExercises.slice(0, 6).map((exercise) => (
          <button
            key={exercise.name}
            onClick={() => {
              setSelectedExercise(exercise);
              setSelectedMuscle(null);
            }}
            className="w-full text-left border border-gray-100 rounded-xl p-3 bg-gray-50 hover:border-primary-200"
          >
            <p className="font-semibold text-gray-900">{exercise.name}</p>
            <p className="text-sm text-gray-500 mt-1">
              {exercise.sets && exercise.reps && `${exercise.sets} sets x ${exercise.reps} reps`}
              {exercise.sets && !exercise.reps && exercise.duration && `${exercise.sets} sets x ${exercise.duration}`}
              {!exercise.sets && exercise.duration && exercise.duration}
            </p>
          </button>
        ))}
      </div>
    ) : (
      <p className="text-sm text-gray-500">
        Select an exercise or muscle to see related movements.
      </p>
    )} </div>
        </div>
      </div>
    </div>
  );
}

export default MuscleExplorer;