"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

// Types
export interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlocked: boolean;
    xpReward: number;
}

export interface DailyGoal {
    id: string;
    text: string;
    completed: boolean;
    type: 'message' | 'quiz' | 'video' | 'interactive';
    target: number;
    current: number;
    xpReward: number;
}

interface GamificationContextType {
    xp: number;
    level: number;
    streak: number;
    xpToNextLevel: number;
    progressToNextLevel: number;
    achievements: Achievement[];
    dailyGoals: DailyGoal[];
    addXp: (amount: number) => void;
    incrementGoalProgress: (type: DailyGoal['type']) => void;
    unlockAchievement: (id: string, name: string) => void; // Manually unlock specific achievement
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

const INITIAL_GOALS: DailyGoal[] = [
    { id: '1', text: 'Ask 3 questions', completed: false, type: 'message', target: 3, current: 0, xpReward: 50 },
    { id: '2', text: 'Watch a @magick video', completed: false, type: 'video', target: 1, current: 0, xpReward: 100 },
    { id: '3', text: 'Play an @interactive game', completed: false, type: 'interactive', target: 1, current: 0, xpReward: 150 },
];

const INITIAL_ACHIEVEMENTS: Achievement[] = [
    { id: 'first_step', name: 'First Step', description: 'Send your first message', icon: '🌱', unlocked: false, xpReward: 20 },
    { id: 'curious_mind', name: 'Curious Mind', description: 'Ask 10 questions', icon: '🧠', unlocked: false, xpReward: 100 },
    { id: 'visual_learner', name: 'Visual Learner', description: 'Generate 5 videos', icon: '🎬', unlocked: false, xpReward: 200 },
];

export function GamificationProvider({ children }: { children: React.ReactNode }) {
    const [mounted, setMounted] = useState(false);
    const [xp, setXp] = useState(2450); // Start with some XP as per mockup
    const [streak, setStreak] = useState(7);
    const [dailyGoals, setDailyGoals] = useState<DailyGoal[]>(INITIAL_GOALS);
    const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);

    // Level Logic: Level = Math.floor(xp / 1000) + 1 (Simple linear for now)
    // Mockup showed Level 12 at 2450/3000 XP. This implies levels are around ~250-300 XP each or cumulative.
    // Let's reverse engineer: If Level 12 is 2450. Maybe 2450 is total XP?
    // Let's assume calculateLevel(totalXP).
    // If Level 12 starts at X and ends at Y.
    // Let's use a simple formula: Level = Math.floor(Math.sqrt(xp / 50)) + 1
    // sqrt(2450/50) = sqrt(49) = 7. +1 = 8. Close but not 12.
    // Let's just use a tailored function for the demo to match the mockup roughly.
    // Let's say Level N requires N * 250 XP.
    // Level 12 starts at 11 * 250 = 2750? No.
    // Let's just create a level calculator that fits the vibe.

    const calculateLevel = (currentXp: number) => {
        // Simple: Every 500 XP is a level
        return Math.floor(currentXp / 500) + 1;
    };

    const level = calculateLevel(xp);
    const nextLevelXp = (level) * 500;
    const currentLevelStartXp = (level - 1) * 500;
    // Progress within current level
    const xpInCurrentLevel = xp - currentLevelStartXp;
    const xpRequiredForNextLevel = 500;
    const progressToNextLevel = (xpInCurrentLevel / xpRequiredForNextLevel) * 100;

    // Set mounted after hydration
    useEffect(() => {
        setMounted(true);
    }, []);

    // Initial load from localStorage (only after mount)
    useEffect(() => {
        if (!mounted) return;

        try {
            const saved = localStorage.getItem('tCubed_gamification');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed.xp !== undefined) setXp(parsed.xp);
                if (parsed.streak !== undefined) setStreak(parsed.streak);
                if (parsed.dailyGoals) setDailyGoals(parsed.dailyGoals);
                if (parsed.achievements) setAchievements(parsed.achievements);
            }
        } catch (e) {
            console.error("Failed to load gamification state", e);
        }
    }, [mounted]);

    // Save to localStorage on change (only after mount)
    useEffect(() => {
        if (!mounted) return;

        try {
            localStorage.setItem('tCubed_gamification', JSON.stringify({
                xp,
                streak,
                dailyGoals,
                achievements
            }));
        } catch (e) {
            console.error("Failed to save gamification state", e);
        }
    }, [xp, streak, dailyGoals, achievements, mounted]);

    const addXp = (amount: number) => {
        setXp(prev => prev + amount);
        // Could trigger level up animation here
    };

    const unlockAchievement = (id: string) => {
        setAchievements(prev => prev.map(a => {
            if (a.id === id && !a.unlocked) {
                addXp(a.xpReward);
                // Could trigger toast notification here
                return { ...a, unlocked: true };
            }
            return a;
        }));
    };

    const incrementGoalProgress = (type: DailyGoal['type']) => {
        setDailyGoals(prev => prev.map(goal => {
            if (goal.type === type && !goal.completed) {
                const newCurrent = goal.current + 1;
                const completed = newCurrent >= goal.target;
                if (completed) {
                    addXp(goal.xpReward);
                    // Trigger confetti or success sound
                }
                return { ...goal, current: newCurrent, completed };
            }
            return goal;
        }));
    };

    return (
        <GamificationContext.Provider value={{
            xp,
            level,
            streak,
            xpToNextLevel: nextLevelXp,
            progressToNextLevel,
            achievements,
            dailyGoals,
            addXp,
            incrementGoalProgress,
            unlockAchievement
        }}>
            {children}
        </GamificationContext.Provider>
    );
}

export function useGamification() {
    const context = useContext(GamificationContext);
    if (context === undefined) {
        throw new Error('useGamification must be used within a GamificationProvider');
    }
    return context;
}
