'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
    Play, Pause, SkipBack, SkipForward, Clock,
    Calendar, ChevronDown, ChevronUp, History,
    X, Maximize2, Download, Trash2
} from 'lucide-react';

interface SessionEvent {
    id: string;
    type: 'message' | 'drawing' | 'note' | 'command' | 'ai_response';
    timestamp: Date;
    data: unknown;
    description: string;
}

interface StudySession {
    id: string;
    spaceId: string;
    spaceName: string;
    startTime: Date;
    endTime?: Date;
    events: SessionEvent[];
    duration: number; // in seconds
    messageCount: number;
    topic?: string;
}

interface SessionReplayProps {
    spaceId: string;
    isOpen: boolean;
    onClose: () => void;
    onReplayEvent?: (event: SessionEvent) => void;
}

const STORAGE_KEY = 'tcubed_sessions';

const SessionReplay: React.FC<SessionReplayProps> = ({
    spaceId,
    isOpen,
    onClose,
    onReplayEvent
}) => {
    const [sessions, setSessions] = useState<StudySession[]>([]);
    const [selectedSession, setSelectedSession] = useState<StudySession | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentEventIndex, setCurrentEventIndex] = useState(0);
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Load sessions from localStorage
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                const data = JSON.parse(stored) as StudySession[];
                // Filter by space and sort by date
                const filtered = data
                    .filter(s => s.spaceId === spaceId)
                    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
                setSessions(filtered);
            } catch (e) {
                console.error('Failed to load sessions:', e);
            }
        }
    }, [spaceId]);

    // Expose recording function globally
    useEffect(() => {
        let currentSession: StudySession | null = null;
        let events: SessionEvent[] = [];

        const startSession = () => {
            currentSession = {
                id: crypto.randomUUID(),
                spaceId,
                spaceName: 'Study Session',
                startTime: new Date(),
                events: [],
                duration: 0,
                messageCount: 0
            };
            events = [];
            console.log('Session recording started');
        };

        const recordEvent = (type: SessionEvent['type'], data: unknown, description: string) => {
            if (!currentSession) startSession();

            const event: SessionEvent = {
                id: crypto.randomUUID(),
                type,
                timestamp: new Date(),
                data,
                description
            };
            events.push(event);

            if (type === 'message' || type === 'ai_response') {
                currentSession!.messageCount++;
            }
        };

        const endSession = () => {
            if (!currentSession) return;

            currentSession.endTime = new Date();
            currentSession.events = events;
            currentSession.duration = Math.floor(
                (currentSession.endTime.getTime() - currentSession.startTime.getTime()) / 1000
            );

            // Save to localStorage
            const stored = localStorage.getItem(STORAGE_KEY);
            const allSessions: StudySession[] = stored ? JSON.parse(stored) : [];
            allSessions.push(currentSession);

            // Keep only last 50 sessions
            if (allSessions.length > 50) {
                allSessions.splice(0, allSessions.length - 50);
            }

            localStorage.setItem(STORAGE_KEY, JSON.stringify(allSessions));
            console.log('Session saved:', currentSession.id);

            currentSession = null;
            events = [];
        };

        // Expose functions globally
        (window as unknown as {
            startStudySession: typeof startSession;
            recordStudyEvent: typeof recordEvent;
            endStudySession: typeof endSession;
        }).startStudySession = startSession;
        (window as unknown as { recordStudyEvent: typeof recordEvent }).recordStudyEvent = recordEvent;
        (window as unknown as { endStudySession: typeof endSession }).endStudySession = endSession;

        return () => {
            // Clean up on unmount
            if (currentSession) {
                endSession();
            }
        };
    }, [spaceId]);

    // Playback control
    useEffect(() => {
        if (!isPlaying || !selectedSession) return;

        const interval = setInterval(() => {
            setCurrentEventIndex(prev => {
                if (prev >= selectedSession.events.length - 1) {
                    setIsPlaying(false);
                    return prev;
                }
                const nextEvent = selectedSession.events[prev + 1];
                onReplayEvent?.(nextEvent);
                return prev + 1;
            });
        }, 1000 / playbackSpeed);

        return () => clearInterval(interval);
    }, [isPlaying, selectedSession, playbackSpeed, onReplayEvent]);

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    };

    const deleteSession = useCallback((sessionId: string) => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const allSessions: StudySession[] = JSON.parse(stored);
            const filtered = allSessions.filter(s => s.id !== sessionId);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
            setSessions(prev => prev.filter(s => s.id !== sessionId));
            if (selectedSession?.id === sessionId) {
                setSelectedSession(null);
            }
        }
    }, [selectedSession]);

    const exportSession = useCallback((session: StudySession) => {
        const content = JSON.stringify(session, null, 2);
        const blob = new Blob([content], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `session_${session.id.slice(0, 8)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }, []);

    if (!isOpen) return null;

    return (
        <div className={`fixed ${isFullscreen ? 'inset-0' : 'inset-4'} bg-black/50 z-50 flex items-center justify-center`}>
            <div className={`bg-[var(--background)] rounded-2xl shadow-2xl ${isFullscreen ? 'w-full h-full rounded-none' : 'w-full max-w-4xl h-[80vh]'} flex flex-col`}>
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                            <History className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold">Study Session Replay</h2>
                            <p className="text-xs text-[var(--foreground-muted)]">{sessions.length} sessions recorded</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setIsFullscreen(!isFullscreen)}
                            className="btn btn-ghost btn-icon"
                        >
                            <Maximize2 className="w-4 h-4" />
                        </button>
                        <button onClick={onClose} className="btn btn-ghost btn-icon">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 flex overflow-hidden">
                    {/* Session List */}
                    <div className="w-80 border-r border-[var(--border)] overflow-y-auto">
                        {sessions.length === 0 ? (
                            <div className="p-8 text-center">
                                <div className="w-12 h-12 rounded-full bg-[var(--background-secondary)] flex items-center justify-center mx-auto mb-3">
                                    <Clock className="w-6 h-6 text-[var(--foreground-muted)]" />
                                </div>
                                <h3 className="font-medium mb-1">No sessions yet</h3>
                                <p className="text-sm text-[var(--foreground-muted)]">
                                    Study sessions will be recorded automatically
                                </p>
                            </div>
                        ) : (
                            sessions.map(session => (
                                <button
                                    key={session.id}
                                    onClick={() => {
                                        setSelectedSession(session);
                                        setCurrentEventIndex(0);
                                        setIsPlaying(false);
                                    }}
                                    className={`w-full p-4 text-left border-b border-[var(--border)] hover:bg-[var(--background-secondary)] transition-colors ${selectedSession?.id === session.id ? 'bg-[var(--primary-light)]' : ''
                                        }`}
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex items-center gap-2 text-sm font-medium">
                                            <Calendar className="w-4 h-4" />
                                            {formatDate(session.startTime)}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    exportSession(session);
                                                }}
                                                className="p-1 rounded hover:bg-[var(--background)] transition-colors"
                                                title="Export"
                                            >
                                                <Download className="w-3 h-3" />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deleteSession(session.id);
                                                }}
                                                className="p-1 rounded hover:bg-[var(--error-light)] text-[var(--error)] transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs text-[var(--foreground-muted)]">
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {formatDuration(session.duration)}
                                        </span>
                                        <span>{session.messageCount} messages</span>
                                        <span>{session.events.length} events</span>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>

                    {/* Playback Area */}
                    <div className="flex-1 flex flex-col">
                        {selectedSession ? (
                            <>
                                {/* Timeline */}
                                <div className="p-4 border-b border-[var(--border)]">
                                    <div className="flex items-center gap-4 mb-3">
                                        <button
                                            onClick={() => setCurrentEventIndex(0)}
                                            className="btn btn-ghost btn-icon"
                                            disabled={currentEventIndex === 0}
                                        >
                                            <SkipBack className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => setIsPlaying(!isPlaying)}
                                            className="btn btn-primary btn-icon"
                                        >
                                            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                        </button>
                                        <button
                                            onClick={() => setCurrentEventIndex(selectedSession.events.length - 1)}
                                            className="btn btn-ghost btn-icon"
                                            disabled={currentEventIndex >= selectedSession.events.length - 1}
                                        >
                                            <SkipForward className="w-4 h-4" />
                                        </button>

                                        <div className="flex-1">
                                            <div className="relative h-2 bg-[var(--background-secondary)] rounded-full">
                                                <div
                                                    className="absolute left-0 top-0 h-full bg-[var(--primary)] rounded-full transition-all"
                                                    style={{
                                                        width: `${(currentEventIndex / (selectedSession.events.length - 1)) * 100}%`
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        <select
                                            value={playbackSpeed}
                                            onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                                            className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-lg px-2 py-1 text-sm"
                                        >
                                            <option value="0.5">0.5x</option>
                                            <option value="1">1x</option>
                                            <option value="2">2x</option>
                                            <option value="4">4x</option>
                                        </select>
                                    </div>
                                    <div className="text-sm text-[var(--foreground-muted)]">
                                        Event {currentEventIndex + 1} of {selectedSession.events.length}
                                    </div>
                                </div>

                                {/* Events List */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                                    {selectedSession.events.map((event, index) => (
                                        <button
                                            key={event.id}
                                            onClick={() => {
                                                setCurrentEventIndex(index);
                                                onReplayEvent?.(event);
                                            }}
                                            className={`w-full p-3 rounded-xl border text-left transition-all ${index === currentEventIndex
                                                    ? 'border-[var(--primary)] bg-[var(--primary-light)]'
                                                    : index < currentEventIndex
                                                        ? 'border-[var(--border)] bg-[var(--background-secondary)] opacity-60'
                                                        : 'border-[var(--border)] hover:border-[var(--primary)]'
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full ${event.type === 'message' ? 'bg-blue-500' :
                                                        event.type === 'ai_response' ? 'bg-purple-500' :
                                                            event.type === 'drawing' ? 'bg-green-500' :
                                                                event.type === 'note' ? 'bg-yellow-500' :
                                                                    'bg-gray-500'
                                                    }`} />
                                                <span className="text-xs text-[var(--foreground-muted)]">
                                                    {new Date(event.timestamp).toLocaleTimeString()}
                                                </span>
                                                <span className="text-xs uppercase font-medium px-2 py-0.5 rounded bg-[var(--background)] border border-[var(--border)]">
                                                    {event.type.replace('_', ' ')}
                                                </span>
                                            </div>
                                            <p className="mt-2 text-sm truncate">{event.description}</p>
                                        </button>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex items-center justify-center">
                                <div className="text-center">
                                    <Play className="w-12 h-12 text-[var(--foreground-muted)] mx-auto mb-3" />
                                    <h3 className="font-medium">Select a session to replay</h3>
                                    <p className="text-sm text-[var(--foreground-muted)]">
                                        Choose a session from the list to view its events
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SessionReplay;
