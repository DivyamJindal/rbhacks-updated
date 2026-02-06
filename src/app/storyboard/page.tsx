'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import {
    Pencil, Eraser, Sparkles, ArrowRight, ArrowLeft,
    Home, Star, Wand2, BookOpen, Volume2, VolumeX, Plus, Heart
} from 'lucide-react';

// Types
interface Scene {
    sceneNumber: number;
    text: string;
    backgroundPrompt?: string;
    backgroundImage?: string;
    choices?: { text: string; nextScene: number }[];
    question?: { prompt: string; options: string[]; correctIndex: number; explanation?: string };
    moral?: string;
}

interface Story {
    title: string;
    scenes: Scene[];
    moral?: string;
}

interface Character {
    name: string;
    characterDescription: string;
    visualDescription: string;
    characterTraits: string[];
    specialPowers: string[];
    catchphrase: string;
}

// Step indicator component
const StepIndicator = ({ currentStep, steps }: { currentStep: number; steps: string[] }) => (
    <div className="flex items-center justify-center gap-2 mb-8">
        {steps.map((step, index) => (
            <React.Fragment key={step}>
                <motion.div
                    className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-lg ${index <= currentStep
                        ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-lg'
                        : 'bg-gray-200 text-gray-400'
                        }`}
                    animate={{ scale: index === currentStep ? 1.1 : 1 }}
                >
                    {index + 1}
                </motion.div>
                {index < steps.length - 1 && (
                    <div className={`w-8 h-1 rounded ${index < currentStep ? 'bg-purple-400' : 'bg-gray-200'}`} />
                )}
            </React.Fragment>
        ))}
    </div>
);

// Drawing Canvas Component
const DrawingCanvas = ({ onSave }: { onSave: (imageData: string) => void }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [color, setColor] = useState('#FF6B6B');
    const [brushSize, setBrushSize] = useState(8);
    const [tool, setTool] = useState<'pen' | 'eraser'>('pen');

    const colors = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
        '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
        '#BB8FCE', '#85C1E9', '#F8B500', '#2ECC71'
    ];

    useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
        }
    }, []);

    const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();
        if ('touches' in e) {
            return {
                x: e.touches[0].clientX - rect.left,
                y: e.touches[0].clientY - rect.top
            };
        }
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    };

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const { x, y } = getCoordinates(e);
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            setIsDrawing(true);
        }
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const { x, y } = getCoordinates(e);
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.lineTo(x, y);
            ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
            ctx.lineWidth = tool === 'eraser' ? brushSize * 3 : brushSize;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();
        }
    };

    const stopDrawing = () => setIsDrawing(false);

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
        }
    };

    const saveDrawing = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            const imageData = canvas.toDataURL('image/png');
            onSave(imageData);
        }
    };

    return (
        <div className="flex flex-col items-center gap-6">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-center gap-4 p-4 bg-white rounded-2xl shadow-lg">
                <div className="flex gap-2">
                    <button
                        onClick={() => setTool('pen')}
                        className={`p-3 rounded-xl transition-all ${tool === 'pen'
                            ? 'bg-purple-500 text-white shadow-lg scale-110'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        <Pencil className="w-6 h-6" />
                    </button>
                    <button
                        onClick={() => setTool('eraser')}
                        className={`p-3 rounded-xl transition-all ${tool === 'eraser'
                            ? 'bg-purple-500 text-white shadow-lg scale-110'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        <Eraser className="w-6 h-6" />
                    </button>
                </div>

                <div className="w-px h-10 bg-gray-200 hidden sm:block" />

                <div className="flex gap-2 flex-wrap justify-center max-w-[200px]">
                    {colors.map((c) => (
                        <button
                            key={c}
                            onClick={() => { setColor(c); setTool('pen'); }}
                            className={`w-8 h-8 rounded-full transition-all ${color === c && tool === 'pen' ? 'ring-4 ring-purple-300 scale-110' : ''}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                </div>

                <div className="w-px h-10 bg-gray-200 hidden sm:block" />

                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Size:</span>
                    <input
                        type="range"
                        min="2"
                        max="20"
                        value={brushSize}
                        onChange={(e) => setBrushSize(parseInt(e.target.value))}
                        className="w-20"
                    />
                </div>

                <button
                    onClick={clearCanvas}
                    className="px-4 py-2 bg-red-100 text-red-600 rounded-xl hover:bg-red-200 transition-colors font-medium"
                >
                    Clear
                </button>
            </div>

            {/* Canvas */}
            <motion.div className="relative rounded-3xl overflow-hidden shadow-2xl" whileHover={{ scale: 1.01 }}>
                <canvas
                    ref={canvasRef}
                    width={400}
                    height={400}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="cursor-crosshair bg-white"
                    style={{ touchAction: 'none' }}
                />
                <div className="absolute top-2 left-2 w-6 h-6 border-t-4 border-l-4 border-purple-400 rounded-tl-lg" />
                <div className="absolute top-2 right-2 w-6 h-6 border-t-4 border-r-4 border-pink-400 rounded-tr-lg" />
                <div className="absolute bottom-2 left-2 w-6 h-6 border-b-4 border-l-4 border-blue-400 rounded-bl-lg" />
                <div className="absolute bottom-2 right-2 w-6 h-6 border-b-4 border-r-4 border-green-400 rounded-br-lg" />
            </motion.div>

            <motion.button
                onClick={saveDrawing}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-lg rounded-full shadow-xl"
            >
                <Sparkles className="w-5 h-5" />
                Bring My Character to Life!
            </motion.button>
        </div>
    );
};

// Theme Selection with Custom Topic
const ThemeSelection = ({
    onSelect,
    characterName
}: {
    onSelect: (theme: string, customTopic?: string) => void;
    characterName: string;
}) => {
    const [showCustom, setShowCustom] = useState(false);
    const [customTopic, setCustomTopic] = useState('');

    const themes = [
        { id: 'space', name: 'Space Adventure', emoji: '🚀', color: 'from-indigo-500 to-purple-600', description: 'Explore the cosmos!' },
        { id: 'ocean', name: 'Ocean Discovery', emoji: '🌊', color: 'from-cyan-500 to-blue-600', description: 'Dive into the deep!' },
        { id: 'jungle', name: 'Jungle Safari', emoji: '🦁', color: 'from-green-500 to-emerald-600', description: 'Meet wild animals!' },
        { id: 'magic', name: 'Magic Kingdom', emoji: '🏰', color: 'from-pink-500 to-rose-600', description: 'Cast spells & explore!' },
        { id: 'dinosaur', name: 'Dinosaur World', emoji: '🦕', color: 'from-orange-500 to-red-600', description: 'Travel back in time!' },
        { id: 'superhero', name: 'Superhero School', emoji: '🦸', color: 'from-yellow-500 to-orange-600', description: 'Learn your powers!' },
    ];

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
                {themes.map((theme) => (
                    <motion.button
                        key={theme.id}
                        onClick={() => onSelect(theme.id)}
                        whileHover={{ scale: 1.05, y: -5 }}
                        whileTap={{ scale: 0.95 }}
                        className={`p-5 rounded-3xl bg-gradient-to-br ${theme.color} text-white shadow-xl text-left`}
                    >
                        <span className="text-4xl mb-3 block">{theme.emoji}</span>
                        <h3 className="font-bold text-lg mb-1">{theme.name}</h3>
                        <p className="text-xs opacity-90">{theme.description}</p>
                    </motion.button>
                ))}
            </div>

            {/* Custom Topic for Parents */}
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-4">
                    <p className="text-gray-500 text-sm">👨‍👩‍👧 Parents: Want a specific lesson?</p>
                </div>

                {!showCustom ? (
                    <motion.button
                        onClick={() => setShowCustom(true)}
                        whileHover={{ scale: 1.02 }}
                        className="w-full p-4 border-2 border-dashed border-purple-300 rounded-2xl text-purple-600 font-medium flex items-center justify-center gap-2 hover:bg-purple-50 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Create Custom Story Topic
                    </motion.button>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 bg-white rounded-2xl shadow-lg border-2 border-purple-200"
                    >
                        <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                            <Heart className="w-5 h-5 text-pink-500" />
                            Custom Story Topic
                        </h3>
                        <p className="text-sm text-gray-500 mb-4">
                            Enter a lesson or topic you want {characterName} to learn about
                        </p>
                        <textarea
                            value={customTopic}
                            onChange={(e) => setCustomTopic(e.target.value)}
                            placeholder="e.g., 'Importance of sharing with friends', 'How to handle emotions when angry', 'Being kind to animals', 'Learning about healthy foods'..."
                            className="w-full p-4 border-2 border-purple-200 rounded-xl focus:border-purple-500 focus:outline-none resize-none"
                            rows={3}
                        />
                        <div className="flex gap-3 mt-4">
                            <button
                                onClick={() => setShowCustom(false)}
                                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <motion.button
                                onClick={() => customTopic.trim() && onSelect('custom', customTopic)}
                                disabled={!customTopic.trim()}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-xl disabled:opacity-50"
                            >
                                Create My Custom Story! ✨
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

// Story Scene Component
const StoryScene = ({
    scene,
    totalScenes,
    onChoice,
    onNext,
    isSpeaking,
    onToggleSpeech,
    characterName
}: {
    scene: Scene;
    totalScenes: number;
    onChoice: (nextScene: number) => void;
    onNext: () => void;
    isSpeaking: boolean;
    onToggleSpeech: () => void;
    characterName: string;
}) => {
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [showFeedback, setShowFeedback] = useState(false);

    const handleAnswer = (index: number) => {
        setSelectedAnswer(index);
        setShowFeedback(true);
        setTimeout(() => {
            onNext();
            setSelectedAnswer(null);
            setShowFeedback(false);
        }, 2000);
    };

    // Get background gradient based on scene number
    const backgrounds = [
        'from-purple-300 via-pink-200 to-blue-200',
        'from-cyan-200 via-blue-200 to-purple-200',
        'from-green-200 via-teal-200 to-cyan-200',
        'from-yellow-200 via-orange-200 to-pink-200',
        'from-indigo-200 via-purple-200 to-pink-200',
        'from-rose-200 via-pink-200 to-purple-200',
        'from-emerald-200 via-green-200 to-teal-200',
        'from-amber-200 via-yellow-200 to-orange-200',
    ];

    return (
        <motion.div
            key={scene.sceneNumber}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="max-w-4xl mx-auto"
        >
            <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden">
                {/* Scene Background */}
                <div className={`h-48 md:h-64 bg-gradient-to-br ${backgrounds[(scene.sceneNumber - 1) % backgrounds.length]} flex items-center justify-center relative`}>
                    <div className="text-7xl">
                        {scene.sceneNumber === 1 && '🌟'}
                        {scene.sceneNumber === 2 && '🎭'}
                        {scene.sceneNumber === 3 && '🌈'}
                        {scene.sceneNumber === 4 && '💫'}
                        {scene.sceneNumber === 5 && '🎪'}
                        {scene.sceneNumber === 6 && '🦋'}
                        {scene.sceneNumber === 7 && '🌸'}
                        {scene.sceneNumber === 8 && '🏆'}
                    </div>
                    <div className="absolute bottom-4 right-4 bg-white/90 px-4 py-2 rounded-full text-sm font-medium text-gray-600">
                        Scene {scene.sceneNumber} of {totalScenes}
                    </div>
                </div>

                {/* Story Content */}
                <div className="p-6 md:p-8">
                    <div className="flex items-start justify-between gap-4 mb-6">
                        <p className="text-lg md:text-xl text-gray-700 leading-relaxed flex-1">
                            {scene.text}
                        </p>
                        <button
                            onClick={onToggleSpeech}
                            className={`p-3 rounded-full shrink-0 ${isSpeaking ? 'bg-purple-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        >
                            {isSpeaking ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                        </button>
                    </div>

                    {/* Moral (if present) */}
                    {scene.moral && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-6 p-4 bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-2xl"
                        >
                            <p className="font-medium text-amber-800 flex items-center gap-2">
                                <span className="text-2xl">💡</span>
                                <span>Lesson: {scene.moral}</span>
                            </p>
                        </motion.div>
                    )}

                    {/* Choices */}
                    {scene.choices && scene.choices.length > 0 && (
                        <div className="space-y-3">
                            <p className="font-bold text-gray-800 mb-4">What should {characterName} do?</p>
                            {scene.choices.map((choice, index) => (
                                <motion.button
                                    key={index}
                                    onClick={() => onChoice(choice.nextScene)}
                                    whileHover={{ scale: 1.02, x: 8 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full p-4 text-left bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 rounded-2xl border-2 border-purple-200 transition-all"
                                >
                                    <span className="font-medium text-gray-700">{choice.text}</span>
                                </motion.button>
                            ))}
                        </div>
                    )}

                    {/* Question */}
                    {scene.question && (
                        <div className="space-y-4">
                            <p className="font-bold text-gray-800 flex items-center gap-2">
                                <Star className="w-5 h-5 text-yellow-500" />
                                Question Time!
                            </p>
                            <p className="text-lg text-gray-700">{scene.question.prompt}</p>
                            <div className="grid grid-cols-2 gap-3">
                                {scene.question.options.map((option, index) => (
                                    <motion.button
                                        key={index}
                                        onClick={() => !showFeedback && handleAnswer(index)}
                                        disabled={showFeedback}
                                        whileHover={{ scale: showFeedback ? 1 : 1.02 }}
                                        whileTap={{ scale: showFeedback ? 1 : 0.98 }}
                                        className={`p-4 rounded-2xl font-medium transition-all ${showFeedback
                                            ? index === scene.question!.correctIndex
                                                ? 'bg-green-500 text-white'
                                                : selectedAnswer === index
                                                    ? 'bg-red-400 text-white'
                                                    : 'bg-gray-100 text-gray-400'
                                            : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                                            }`}
                                    >
                                        {option}
                                    </motion.button>
                                ))}
                            </div>
                            {showFeedback && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-center"
                                >
                                    <p className={`font-bold text-lg ${selectedAnswer === scene.question.correctIndex ? 'text-green-600' : 'text-orange-600'}`}>
                                        {selectedAnswer === scene.question.correctIndex ? '🎉 Correct! Great job!' : '💪 Good try! Let\'s keep going!'}
                                    </p>
                                    {scene.question.explanation && (
                                        <p className="text-gray-600 mt-2">{scene.question.explanation}</p>
                                    )}
                                </motion.div>
                            )}
                        </div>
                    )}

                    {/* Continue button when no choices/questions */}
                    {!scene.choices && !scene.question && (
                        <motion.button
                            onClick={onNext}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full p-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-2xl flex items-center justify-center gap-2"
                        >
                            Continue the Adventure
                            <ArrowRight className="w-5 h-5" />
                        </motion.button>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

// Story Complete Component
const StoryComplete = ({ story, characterName, onRestart }: { story: Story; characterName: string; onRestart: () => void }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto text-center"
    >
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
            <div className="text-8xl mb-6">🎉</div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                The End!
            </h1>
            <p className="text-xl text-gray-600 mb-6">
                {characterName} had an amazing adventure!
            </p>

            {story.moral && (
                <div className="p-6 bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-2xl mb-8">
                    <h3 className="font-bold text-amber-800 text-lg mb-2 flex items-center justify-center gap-2">
                        <span className="text-2xl">💫</span>
                        Today's Lesson
                    </h3>
                    <p className="text-amber-700">{story.moral}</p>
                </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button
                    onClick={onRestart}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-full shadow-xl"
                >
                    Create Another Story! ✨
                </motion.button>
                <Link
                    href="/"
                    className="px-8 py-4 bg-gray-100 text-gray-700 font-bold rounded-full hover:bg-gray-200 transition-colors"
                >
                    Go Home
                </Link>
            </div>
        </div>
    </motion.div>
);

// Main Storyboard Page
export default function StoryboardPage() {
    const [currentStep, setCurrentStep] = useState(0);
    const [characterImage, setCharacterImage] = useState<string | null>(null);
    const [characterName, setCharacterName] = useState('');
    const [character, setCharacter] = useState<Character | null>(null);
    const [story, setStory] = useState<Story | null>(null);
    const [currentScene, setCurrentScene] = useState(0);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState<string | null>(null);

    const steps = ['Draw', 'Name', 'Theme', 'Story'];

    const handleCharacterSave = (imageData: string) => {
        setCharacterImage(imageData);
        setCurrentStep(1);
    };

    const handleNameSubmit = () => {
        if (characterName.trim()) {
            setCurrentStep(2);
        }
    };

    const handleThemeSelect = async (theme: string, customTopic?: string) => {
        setIsLoading(true);
        setError(null);
        setLoadingMessage('Analyzing your character...');

        try {
            // Call the backend API to generate the story
            const response = await fetch('http://localhost:5001/api/storyboard/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    image: characterImage,
                    name: characterName,
                    theme: theme,
                    customTopic: customTopic,
                    educationalFocus: customTopic || `learning through ${theme} adventures`
                }),
            });

            setLoadingMessage('Creating your magical story...');

            if (!response.ok) {
                throw new Error('Failed to generate story');
            }

            const data = await response.json();

            if (data.success) {
                setCharacter(data.character);
                setStory(data.story);
                setCurrentStep(3);
            } else {
                throw new Error(data.error || 'Failed to generate story');
            }
        } catch (err) {
            console.error('Error generating story:', err);
            setError('Oops! Something went wrong. Let\'s try again!');

            // Fallback to demo story
            setStory({
                title: `${characterName}'s Adventure`,
                moral: "Kindness and courage can solve any problem!",
                scenes: [
                    {
                        sceneNumber: 1,
                        text: `Once upon a time, ${characterName} discovered something magical! A sparkling path appeared, leading to an incredible adventure.`,
                        choices: [
                            { text: '✨ Follow the sparkling path', nextScene: 2 },
                            { text: '🔍 Look around first', nextScene: 2 }
                        ]
                    },
                    {
                        sceneNumber: 2,
                        text: `${characterName} met a friendly creature who needed help. "I've lost my way home," it said sadly. ${characterName} knew exactly what to do - help a friend in need!`,
                        moral: "Helping others is always the right thing to do.",
                        question: {
                            prompt: "What's the kindest thing to do when someone needs help?",
                            options: ["Help them", "Ignore them", "Laugh at them", "Walk away"],
                            correctIndex: 0,
                            explanation: "Being kind and helping others makes the world a better place!"
                        }
                    },
                    {
                        sceneNumber: 3,
                        text: `Thanks to ${characterName}'s kindness, the creature found its way home. "Thank you for being such a good friend!" it said. ${characterName} learned that helping others brings joy to everyone.`,
                        moral: "True happiness comes from making others happy."
                    }
                ]
            });
            setCurrentStep(3);
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    };

    const handleSceneChoice = () => {
        if (story && currentScene < story.scenes.length - 1) {
            setCurrentScene(prev => prev + 1);
        }
    };

    const handleNextScene = () => {
        if (story && currentScene < story.scenes.length - 1) {
            setCurrentScene(prev => prev + 1);
        }
    };

    const toggleSpeech = () => {
        if (!story) return;

        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
        } else {
            const utterance = new SpeechSynthesisUtterance(story.scenes[currentScene].text);
            utterance.rate = 0.9;
            utterance.pitch = 1.1;
            utterance.onend = () => setIsSpeaking(false);
            window.speechSynthesis.speak(utterance);
            setIsSpeaking(true);
        }
    };

    const handleRestart = () => {
        setCurrentStep(0);
        setCharacterImage(null);
        setCharacterName('');
        setCharacter(null);
        setStory(null);
        setCurrentScene(0);
        setError(null);
    };

    const isStoryComplete = story && currentScene >= story.scenes.length - 1 && !story.scenes[currentScene].choices && !story.scenes[currentScene].question;

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 relative">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-purple-100">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <motion.div
                            whileHover={{ rotate: 360 }}
                            transition={{ duration: 0.5 }}
                            className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg"
                        >
                            <BookOpen className="w-6 h-6 text-white" />
                        </motion.div>
                        <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                            Storyboard
                        </span>
                    </Link>

                    <Link
                        href="/"
                        className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors"
                    >
                        <Home className="w-4 h-4" />
                        Home
                    </Link>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-6 py-8 md:py-12">
                <StepIndicator currentStep={currentStep} steps={steps} />

                <AnimatePresence mode="popLayout">
                    {/* Step 1: Draw */}
                    {currentStep === 0 && (
                        <motion.div
                            key="draw"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="text-center"
                        >
                            <h1 className="text-3xl md:text-5xl font-bold text-gray-800 mb-4">
                                Draw Your Character! ✏️
                            </h1>
                            <p className="text-lg md:text-xl text-gray-600 mb-8">
                                Use your imagination to create a unique character
                            </p>
                            <DrawingCanvas onSave={handleCharacterSave} />
                        </motion.div>
                    )}

                    {/* Step 2: Name */}
                    {currentStep === 1 && (
                        <motion.div
                            key="name"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="text-center max-w-xl mx-auto"
                        >
                            <h1 className="text-3xl md:text-5xl font-bold text-gray-800 mb-4">
                                Name Your Character! 🌟
                            </h1>
                            <p className="text-lg md:text-xl text-gray-600 mb-8">
                                What should we call your amazing creation?
                            </p>

                            {characterImage && (
                                <motion.img
                                    src={characterImage}
                                    alt="Your character"
                                    className="w-40 h-40 mx-auto mb-8 rounded-3xl shadow-xl object-cover"
                                    animate={{ y: [0, -8, 0] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                />
                            )}

                            <div className="flex flex-col gap-4">
                                <input
                                    type="text"
                                    value={characterName}
                                    onChange={(e) => setCharacterName(e.target.value)}
                                    placeholder="Enter a cool name..."
                                    className="w-full px-6 py-4 text-xl md:text-2xl text-center bg-white rounded-2xl border-4 border-purple-200 focus:border-purple-500 focus:outline-none shadow-lg"
                                    maxLength={20}
                                    onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                                />
                                <motion.button
                                    onClick={handleNameSubmit}
                                    disabled={!characterName.trim()}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-lg rounded-full shadow-xl disabled:opacity-50 disabled:cursor-not-allowed mx-auto"
                                >
                                    Continue
                                    <ArrowRight className="w-5 h-5" />
                                </motion.button>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 3: Theme */}
                    {currentStep === 2 && !isLoading && (
                        <motion.div
                            key="theme"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="text-center"
                        >
                            <h1 className="text-3xl md:text-5xl font-bold text-gray-800 mb-4">
                                Choose an Adventure! 🎭
                            </h1>
                            <p className="text-lg md:text-xl text-gray-600 mb-8">
                                Where should {characterName} go?
                            </p>
                            <ThemeSelection onSelect={handleThemeSelect} characterName={characterName} />
                        </motion.div>
                    )}

                    {/* Loading */}
                    {isLoading && (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-center py-20"
                        >
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                className="w-20 h-20 mx-auto mb-8"
                            >
                                <Wand2 className="w-full h-full text-purple-500" />
                            </motion.div>
                            <h2 className="text-2xl font-bold text-gray-700 mb-2">{loadingMessage || 'Creating Your Story...'}</h2>
                            <p className="text-gray-500">Our magical AI is crafting an adventure for {characterName}!</p>
                        </motion.div>
                    )}

                    {/* Story */}
                    {currentStep === 3 && !isLoading && story && !isStoryComplete && (
                        <motion.div
                            key="story"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <StoryScene
                                scene={story.scenes[currentScene]}
                                totalScenes={story.scenes.length}
                                onChoice={handleSceneChoice}
                                onNext={handleNextScene}
                                isSpeaking={isSpeaking}
                                onToggleSpeech={toggleSpeech}
                                characterName={characterName}
                            />

                            {currentScene > 0 && (
                                <div className="flex justify-center mt-6">
                                    <motion.button
                                        onClick={() => setCurrentScene(prev => prev - 1)}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="flex items-center gap-2 px-6 py-3 bg-white text-purple-600 rounded-full shadow-lg"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        Previous
                                    </motion.button>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* Story Complete */}
                    {currentStep === 3 && !isLoading && story && isStoryComplete && (
                        <StoryComplete
                            key="complete"
                            story={story}
                            characterName={characterName}
                            onRestart={handleRestart}
                        />
                    )}
                </AnimatePresence>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-100 text-red-700 px-6 py-3 rounded-full shadow-lg"
                    >
                        {error}
                    </motion.div>
                )}
            </main>

            {/* Floating decorations */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <motion.div
                    animate={{ y: [-20, 20, -20], rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 8, repeat: Infinity }}
                    className="absolute top-20 left-10 text-5xl opacity-20"
                >⭐</motion.div>
                <motion.div
                    animate={{ y: [20, -20, 20] }}
                    transition={{ duration: 10, repeat: Infinity }}
                    className="absolute top-40 right-20 text-5xl opacity-20"
                >🌙</motion.div>
                <motion.div
                    animate={{ y: [-15, 15, -15], x: [-10, 10, -10] }}
                    transition={{ duration: 7, repeat: Infinity }}
                    className="absolute bottom-40 left-1/4 text-5xl opacity-20"
                >✨</motion.div>
            </div>
        </div>
    );
}
