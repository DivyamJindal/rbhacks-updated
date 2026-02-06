'use client';
import React, { useState } from 'react';
import { MessageCircleQuestion, Lightbulb, Eye, Send, ArrowLeft } from 'lucide-react';
import MathContent from './MathContent';

interface SocraticResponse {
    question: string;
    feedback: string | null;
    progress: number;
    hint_available: boolean;
    mastered: boolean;
}

interface SocraticModeProps {
    topic: string;
    onClose: () => void;
    onComplete: (explanation: string) => void;
}

const SocraticMode: React.FC<SocraticModeProps> = ({ topic, onClose, onComplete }) => {
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [currentQuestion, setCurrentQuestion] = useState<SocraticResponse | null>(null);
    const [response, setResponse] = useState('');
    const [history, setHistory] = useState<{ type: 'question' | 'answer' | 'hint' | 'feedback'; content: string }[]>([]);
    const [hints, setHints] = useState<string[]>([]);
    const [hintLevel, setHintLevel] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [isStarted, setIsStarted] = useState(false);

    const startSession = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('http://localhost:5001/api/socratic/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic })
            });

            const data = await res.json();
            if (data.session_id && data.response) {
                setSessionId(data.session_id);
                setCurrentQuestion(data.response);
                setHistory([{ type: 'question', content: data.response.question }]);
                setIsStarted(true);
            }
        } catch (error) {
            console.error('Failed to start Socratic session:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const submitResponse = async () => {
        if (!response.trim() || !sessionId) return;

        setIsLoading(true);
        const userResponse = response;
        setResponse('');
        setHistory(prev => [...prev, { type: 'answer', content: userResponse }]);
        setHints([]);
        setHintLevel(0);

        try {
            const res = await fetch('http://localhost:5001/api/socratic/respond', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: sessionId, response: userResponse })
            });

            const data = await res.json();
            if (data.response) {
                setCurrentQuestion(data.response);
                if (data.response.feedback) {
                    setHistory(prev => [...prev, { type: 'feedback', content: data.response.feedback }]);
                }
                setHistory(prev => [...prev, { type: 'question', content: data.response.question }]);

                if (data.response.mastered) {
                    // Auto-reveal if mastered
                    await revealAnswer();
                }
            }
        } catch (error) {
            console.error('Failed to submit response:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getHint = async () => {
        if (!sessionId || hintLevel >= 3) return;

        setIsLoading(true);
        try {
            const res = await fetch('http://localhost:5001/api/socratic/hint', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: sessionId })
            });

            const data = await res.json();
            if (data.hint) {
                setHints(prev => [...prev, data.hint]);
                setHintLevel(data.hint_level);
                setHistory(prev => [...prev, { type: 'hint', content: data.hint }]);
            }
        } catch (error) {
            console.error('Failed to get hint:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const revealAnswer = async () => {
        if (!sessionId) return;

        setIsLoading(true);
        try {
            const res = await fetch('http://localhost:5001/api/socratic/reveal', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: sessionId })
            });

            const data = await res.json();
            if (data.explanation) {
                onComplete(data.explanation);
            }
        } catch (error) {
            console.error('Failed to reveal answer:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Start screen
    if (!isStarted) {
        return (
            <div className="flex flex-col items-center justify-center p-6 space-y-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                    <MessageCircleQuestion className="w-8 h-8 text-white" />
                </div>
                <div className="text-center">
                    <h2 className="text-xl font-bold mb-2">Socratic Mode</h2>
                    <p className="text-[var(--foreground-muted)] max-w-md">
                        Instead of giving you the answer directly, I&apos;ll guide you to discover it yourself through questions.
                    </p>
                </div>
                <div className="bg-[var(--background-secondary)] rounded-lg p-4 max-w-md">
                    <p className="text-sm font-medium mb-1">Topic:</p>
                    <p className="text-[var(--foreground)]">{topic}</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="btn btn-ghost"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Go Back
                    </button>
                    <button
                        onClick={startSession}
                        disabled={isLoading}
                        className="btn btn-primary"
                    >
                        {isLoading ? 'Starting...' : 'Begin Learning'}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                        <MessageCircleQuestion className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Socratic Mode</h3>
                        <p className="text-xs text-[var(--foreground-muted)]">{topic}</p>
                    </div>
                </div>
                {currentQuestion && (
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-[var(--foreground-muted)]">Progress:</span>
                        <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map(level => (
                                <div
                                    key={level}
                                    className={`w-2 h-2 rounded-full ${level <= currentQuestion.progress
                                            ? 'bg-[var(--primary)]'
                                            : 'bg-[var(--border)]'
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Conversation History */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {history.map((item, index) => (
                    <div
                        key={index}
                        className={`flex ${item.type === 'answer' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[85%] p-4 rounded-2xl ${item.type === 'answer'
                                    ? 'bg-[var(--primary)] text-white'
                                    : item.type === 'hint'
                                        ? 'bg-amber-100 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700'
                                        : item.type === 'feedback'
                                            ? 'bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700'
                                            : 'bg-[var(--background-secondary)]'
                                }`}
                        >
                            {item.type === 'hint' && (
                                <div className="flex items-center gap-2 mb-2 text-amber-600 dark:text-amber-400">
                                    <Lightbulb className="w-4 h-4" />
                                    <span className="text-xs font-medium">Hint {hints.indexOf(item.content) + 1}</span>
                                </div>
                            )}
                            {item.type === 'feedback' && (
                                <div className="flex items-center gap-2 mb-2 text-green-600 dark:text-green-400">
                                    <span className="text-xs font-medium">Feedback</span>
                                </div>
                            )}
                            <p className="text-sm">{item.content}</p>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-[var(--background-secondary)] rounded-2xl p-4">
                            <div className="flex gap-1">
                                <span className="w-2 h-2 bg-[var(--foreground-muted)] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-2 h-2 bg-[var(--foreground-muted)] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-2 h-2 bg-[var(--foreground-muted)] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-[var(--border)] space-y-3">
                {/* Hint and Reveal buttons */}
                <div className="flex gap-2">
                    <button
                        onClick={getHint}
                        disabled={isLoading || hintLevel >= 3}
                        className="btn btn-ghost text-sm flex items-center gap-2"
                    >
                        <Lightbulb className="w-4 h-4" />
                        {hintLevel >= 3 ? 'No more hints' : `Get Hint (${3 - hintLevel} left)`}
                    </button>
                    <button
                        onClick={revealAnswer}
                        disabled={isLoading}
                        className="btn btn-ghost text-sm flex items-center gap-2 text-[var(--foreground-muted)]"
                    >
                        <Eye className="w-4 h-4" />
                        I Give Up
                    </button>
                </div>

                {/* Response input */}
                <div className="flex gap-3">
                    <input
                        type="text"
                        value={response}
                        onChange={(e) => setResponse(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && submitResponse()}
                        placeholder="Type your answer or reasoning..."
                        className="input flex-1"
                        disabled={isLoading}
                    />
                    <button
                        onClick={submitResponse}
                        disabled={isLoading || !response.trim()}
                        className="btn btn-primary"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SocraticMode;
