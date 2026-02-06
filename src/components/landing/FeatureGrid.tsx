'use client';

import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
    Sparkles, Wand2, Palette, Brain, BookOpen, Download,
    Volume2, Calculator, Layers, BarChart3, Zap, Shield
} from 'lucide-react';

const FeatureGrid = () => {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });

    const features = [
        { icon: Sparkles, title: 'AI Explanations', description: 'Clear, step-by-step answers to any question', color: 'from-emerald-500 to-teal-600' },
        { icon: Wand2, title: 'Video Generation', description: 'Auto-generated animated visualizations', color: 'from-purple-500 to-violet-600' },
        { icon: Palette, title: 'Smart Whiteboard', description: 'Draw equations and get instant analysis', color: 'from-amber-500 to-orange-600' },
        { icon: Brain, title: 'Socratic Learning', description: 'Learn through guided questions', color: 'from-cyan-500 to-blue-600' },
        { icon: BookOpen, title: 'Study Spaces', description: 'Organize by subject with custom spaces', color: 'from-pink-500 to-rose-600' },
        { icon: Download, title: 'PDF Export', description: 'Download your sessions as study notes', color: 'from-indigo-500 to-purple-600' },
        { icon: Volume2, title: 'Text-to-Speech', description: 'Listen to explanations while you study', color: 'from-green-500 to-emerald-600' },
        { icon: Calculator, title: 'Desmos Integration', description: 'Quick access to graphing calculator', color: 'from-red-500 to-orange-600' },
        { icon: Layers, title: 'Difficulty Levels', description: 'Adjust complexity to your skill level', color: 'from-blue-500 to-cyan-600' },
        { icon: BarChart3, title: 'Concept Graphs', description: 'Visualize connections between topics', color: 'from-violet-500 to-purple-600' },
        { icon: Zap, title: 'Instant Responses', description: 'Powered by Gemini 3 Flash for speed', color: 'from-yellow-500 to-amber-600' },
        { icon: Shield, title: 'LaTeX Rendering', description: 'Beautiful mathematical notation', color: 'from-teal-500 to-green-600' },
    ];

    return (
        <section ref={ref} className="py-24 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-30">
                <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 1px 1px, #d1d5db 1px, transparent 0)`,
                    backgroundSize: '48px 48px',
                }} />
            </div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-16"
                >
                    <span className="inline-block px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold mb-4">
                        Everything You Need
                    </span>
                    <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                        Packed with <span className="bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">Powerful Features</span>
                    </h2>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Every tool you need to master any subject, all in one beautiful workspace.
                    </p>
                </motion.div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30, scale: 0.9 }}
                            animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
                            transition={{
                                duration: 0.5,
                                delay: index * 0.05,
                                type: 'spring',
                                stiffness: 100,
                            }}
                            whileHover={{ y: -8, scale: 1.02 }}
                            className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-emerald-200"
                        >
                            <motion.div
                                whileHover={{ rotate: 5, scale: 1.1 }}
                                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg`}
                            >
                                <feature.icon className="w-6 h-6 text-white" />
                            </motion.div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">
                                {feature.title}
                            </h3>
                            <p className="text-gray-600 text-sm">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FeatureGrid;
