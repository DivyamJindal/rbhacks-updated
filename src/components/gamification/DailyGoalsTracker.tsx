"use client";

import React from 'react';
import { useGamification, DailyGoal } from '@/contexts/GamificationContext';
import { Check } from 'lucide-react';

export function DailyGoalsTracker() {
    const { dailyGoals } = useGamification();
    const completedCount = dailyGoals.filter(g => g.completed).length;

    return (
        <div className="mt-4 pt-4 border-t border-[var(--border)]">
            <p className="text-xs font-semibold text-[var(--foreground-muted)] mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2">
                    <span>🎯</span> Today's Goals
                </span>
                <span className="text-[var(--primary)]">{completedCount}/{dailyGoals.length}</span>
            </p>
            <div className="space-y-2">
                {dailyGoals.map((goal) => (
                    <GoalItem key={goal.id} goal={goal} />
                ))}
            </div>
        </div>
    );
}

function GoalItem({ goal }: { goal: DailyGoal }) {
    return (
        <div className={`goal-item ${goal.completed ? 'completed' : ''}`}>
            <div className="goal-check">
                {goal.completed && <Check className="w-3 h-3" />}
            </div>
            <div className="flex-1">
                <span className="text-sm">{goal.text}</span>
                {!goal.completed && goal.current > 0 && (
                    <span className="text-xs text-[var(--foreground-muted)] ml-2">
                        ({goal.current}/{goal.target})
                    </span>
                )}
            </div>
            <span className="text-xs text-[var(--primary)] font-medium">+{goal.xpReward} XP</span>
        </div>
    );
}
