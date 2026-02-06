"use client";

import React from 'react';
import { useGamification } from '@/contexts/GamificationContext';

export function StreakCounter() {
    const { streak } = useGamification();

    return (
        <div className="flex items-center gap-2 px-3 py-1.5 glass-panel-sm">
            <span className="text-lg streak-flame">🔥</span>
            <span className="font-semibold text-sm">{streak}</span>
        </div>
    );
}

export function LevelBadge() {
    const { level } = useGamification();

    return (
        <div className="level-badge">
            <span>⭐</span>
            <span>Lvl {level}</span>
        </div>
    );
}

export function XPBar() {
    const { xp, xpToNextLevel, progressToNextLevel, level } = useGamification();
    const currentLevelXp = (level - 1) * 500;

    return (
        <div className="flex flex-col gap-0.5">
            <div className="xp-bar w-24">
                <div
                    className="xp-bar-fill"
                    style={{ width: `${Math.min(progressToNextLevel, 100)}%` }}
                />
            </div>
            <span className="text-[10px] text-[var(--foreground-muted)]">
                {xp.toLocaleString()} / {xpToNextLevel.toLocaleString()} XP
            </span>
        </div>
    );
}
