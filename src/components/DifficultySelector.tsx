'use client';
import React, { useState, useEffect } from 'react';
import { Gauge, ChevronUp, ChevronDown, Check, X, Lightbulb, Target } from 'lucide-react';

interface DifficultyLevel {
    name: string;
    description: string;
}

interface DifficultyProfile {
    level: number;
    topics: Record<string, number>;
    interaction_count: number;
    correct_answers: number;
    struggles: string[];
}

interface DiffficultySelectorProps {
    userId?: string;
    onLevelChange?: (level: number, levelInfo: DifficultyLevel) => void;
}

const DIFFICULTY_LEVELS: Record<number, DifficultyLevel> = {
    1: { name: "Elementary", description: "Basic concepts, simple language, lots of examples" },
    2: { name: "Middle School", description: "Core concepts with some technical terms" },
    3: { name: "High School", description: "Standard curriculum level, balanced explanations" },
    4: { name: "Undergraduate", description: "Technical terminology, rigorous explanations" },
    5: { name: "Graduate", description: "Advanced concepts, assumes strong foundation" }
};

const DifficultySelector: React.FC<DiffficultySelectorProps> = ({ userId = 'default', onLevelChange }) => {
    const [profile, setProfile] = useState<DifficultyProfile | null>(null);
    const [currentLevel, setCurrentLevel] = useState(3);
    const [isExpanded, setIsExpanded] = useState(false);
    const [loading, setLoading] = useState(false);

    // Load user profile on mount
    useEffect(() => {
        fetchProfile();
    }, [userId]);

    const fetchProfile = async () => {
        try {
            const response = await fetch(`http://localhost:5001/api/difficulty/profile?user_id=${userId}`);
            const data = await response.json();
            if (data.success) {
                setProfile(data.profile);
                setCurrentLevel(data.profile.level);
            }
        } catch (error) {
            console.error('Failed to fetch difficulty profile:', error);
        }
    };

    const adjustLevel = async (level: number) => {
        if (level < 1 || level > 5) return;

        setLoading(true);
        try {
            const response = await fetch('http://localhost:5001/api/difficulty/adjust', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: userId, level })
            });
            const data = await response.json();
            if (data.success) {
                setCurrentLevel(data.level);
                onLevelChange?.(data.level, data.level_info);
            }
        } catch (error) {
            console.error('Failed to adjust difficulty:', error);
        } finally {
            setLoading(false);
        }
    };

    const levelInfo = DIFFICULTY_LEVELS[currentLevel];
    const levelColors = ['', 'bg-green-500', 'bg-blue-500', 'bg-yellow-500', 'bg-orange-500', 'bg-red-500'];

    return (
        <div className="relative">
            {/* Compact View */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:shadow-md transition-all"
            >
                <Gauge className="w-4 h-4 text-[var(--primary)]" />
                <span className="text-sm font-medium">{levelInfo.name}</span>
                <div className="flex gap-0.5 ml-1">
                    {[1, 2, 3, 4, 5].map(level => (
                        <div
                            key={level}
                            className={`w-2 h-2 rounded-full transition-all ${level <= currentLevel
                                ? levelColors[currentLevel]
                                : 'bg-[var(--background-secondary)]'
                                }`}
                        />
                    ))}
                </div>
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {/* Expanded Panel */}
            {isExpanded && (
                <div className="absolute top-full mt-2 right-0 w-80 bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-2xl z-50 overflow-hidden">
                    {/* Header */}
                    <div className="p-4 border-b border-[var(--border)] bg-gradient-to-r from-[var(--primary-light)] to-transparent">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[var(--primary)] flex items-center justify-center">
                                <Target className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="font-bold">Difficulty Level</h3>
                                <p className="text-xs text-[var(--foreground-muted)]">Adjust how explanations are delivered</p>
                            </div>
                        </div>
                    </div>

                    {/* Level Selector */}
                    <div className="p-4 space-y-3">
                        {Object.entries(DIFFICULTY_LEVELS).map(([level, info]) => {
                            const levelNum = parseInt(level);
                            const isSelected = levelNum === currentLevel;

                            return (
                                <button
                                    key={level}
                                    onClick={() => adjustLevel(levelNum)}
                                    disabled={loading}
                                    className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${isSelected
                                        ? 'border-[var(--primary)] bg-[var(--primary-light)]'
                                        : 'border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--background-secondary)]'
                                        }`}
                                >
                                    <div className={`w-8 h-8 rounded-lg ${levelColors[levelNum]} flex items-center justify-center text-white font-bold text-sm`}>
                                        {level}
                                    </div>
                                    <div className="flex-1 text-left">
                                        <div className="font-medium">{info.name}</div>
                                        <div className="text-xs text-[var(--foreground-muted)]">{info.description}</div>
                                    </div>
                                    {isSelected && (
                                        <Check className="w-5 h-5 text-[var(--primary)]" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Profile Stats */}
                    {profile && profile.interaction_count > 0 && (
                        <div className="p-4 border-t border-[var(--border)] bg-[var(--background-secondary)]">
                            <div className="flex items-center gap-2 text-xs text-[var(--foreground-muted)]">
                                <Lightbulb className="w-4 h-4" />
                                <span>Based on {profile.interaction_count} interactions</span>
                            </div>
                        </div>
                    )}

                    {/* Close Button */}
                    <button
                        onClick={() => setIsExpanded(false)}
                        className="absolute top-3 right-3 p-1 rounded-lg hover:bg-[var(--background-secondary)] transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default DifficultySelector;
