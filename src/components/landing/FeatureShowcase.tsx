'use client';

import React, { useRef } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { Sparkles, Wand2, Palette, Brain, ArrowRight, Play, MessageSquare } from 'lucide-react';

interface FeatureProps {
    icon: React.ElementType;
    title: string;
    description: string;
    command: string;
    color: string;
    lightColor: string;
    features: string[];
    demoContent: React.ReactNode;
    index: number;
}

const Feature = ({ icon: Icon, title, description, command, color, lightColor, features, demoContent, index }: FeatureProps) => {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });
    const isReversed = index % 2 === 1;

    return (
        <div ref={ref} className="py-24 relative overflow-hidden">
            {/* Background Gradient */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 0.5 } : {}}
                transition={{ duration: 1 }}
                className={`absolute ${isReversed ? 'left-0' : 'right-0'} top-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl`}
                style={{ background: `radial-gradient(circle, ${lightColor} 0%, transparent 70%)` }}
            />

            <div className="max-w-7xl mx-auto px-6">
                <div className={`flex flex-col ${isReversed ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-16`}>
                    {/* Content */}
                    <motion.div
                        initial={{ opacity: 0, x: isReversed ? 50 : -50 }}
                        animate={isInView ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="flex-1 space-y-6"
                    >
                        {/* Command Badge */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={isInView ? { opacity: 1, scale: 1 } : {}}
                            transition={{ duration: 0.5 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-mono text-sm font-semibold"
                            style={{ backgroundColor: lightColor, color }}
                        >
                            <Icon className="w-4 h-4" />
                            {command}
                        </motion.div>

                        {/* Title */}
                        <motion.h3
                            initial={{ opacity: 0, y: 20 }}
                            animate={isInView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.6, delay: 0.3 }}
                            className="text-4xl md:text-5xl font-bold text-gray-900"
                        >
                            {title}
                        </motion.h3>

                        {/* Description */}
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={isInView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="text-xl text-gray-600 leading-relaxed"
                        >
                            {description}
                        </motion.p>

                        {/* Feature List */}
                        <motion.ul
                            initial={{ opacity: 0 }}
                            animate={isInView ? { opacity: 1 } : {}}
                            transition={{ duration: 0.6, delay: 0.5 }}
                            className="space-y-3"
                        >
                            {features.map((feature, i) => (
                                <motion.li
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                                    transition={{ duration: 0.4, delay: 0.6 + i * 0.1 }}
                                    className="flex items-center gap-3 text-gray-700"
                                >
                                    <div
                                        className="w-6 h-6 rounded-full flex items-center justify-center"
                                        style={{ backgroundColor: lightColor }}
                                    >
                                        <ArrowRight className="w-3 h-3" style={{ color }} />
                                    </div>
                                    {feature}
                                </motion.li>
                            ))}
                        </motion.ul>
                    </motion.div>

                    {/* Demo Area */}
                    <motion.div
                        initial={{ opacity: 0, x: isReversed ? -50 : 50, scale: 0.9 }}
                        animate={isInView ? { opacity: 1, x: 0, scale: 1 } : {}}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="flex-1 w-full"
                    >
                        <motion.div
                            whileHover={{ y: -10 }}
                            className="relative rounded-2xl overflow-hidden shadow-2xl"
                            style={{ boxShadow: `0 25px 50px -12px ${color}30` }}
                        >
                            {demoContent}
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

const FeatureShowcase = () => {
    const features = [
        {
            icon: Sparkles,
            title: 'AI Tutor That Actually Understands',
            description: 'Ask anything from basic algebra to quantum physics. Get clear, step-by-step explanations with beautiful LaTeX rendering and markdown formatting.',
            command: '@lovelace',
            color: '#10b981',
            lightColor: '#d1fae5',
            features: [
                'Context-aware explanations',
                'Beautiful LaTeX math rendering',
                'Multi-turn conversations',
                'Adapts to your level',
            ],
            demoContent: (
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-4 min-h-[400px] flex items-center justify-center">
                    <img
                        src="/landing/ai-tutor-demo.png"
                        alt="AI Tutor Demo"
                        className="rounded-xl shadow-lg max-h-[380px] object-contain"
                    />
                </div>
            ),
        },
        {
            icon: Wand2,
            title: 'Watch Concepts Come Alive',
            description: 'Generate stunning animated videos that visualize complex mathematical concepts. Perfect for visual learners who want to see math in motion.',
            command: '@magick',
            color: '#8b5cf6',
            lightColor: '#ede9fe',
            features: [
                'Auto-generated Manim animations',
                'AI-narrated explanations',
                'Perfect for visual learning',
                'Download & share videos',
            ],
            demoContent: (
                <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-4 min-h-[400px] flex items-center justify-center">
                    <img
                        src="/landing/video-demo.png"
                        alt="Video Generation Demo"
                        className="rounded-xl shadow-lg max-h-[380px] object-contain"
                    />
                </div>
            ),
        },
        {
            icon: Palette,
            title: 'Draw It, Solve It',
            description: 'Sketch equations on the whiteboard and let AI analyze your handwriting. Perfect for working through problems naturally, just like on paper.',
            command: '@easel',
            color: '#f59e0b',
            lightColor: '#fef3c7',
            features: [
                'Vision AI analysis',
                'Handwriting recognition',
                'Step-by-step solutions',
                'Interactive whiteboard',
            ],
            demoContent: (
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 min-h-[400px] flex items-center justify-center">
                    <img
                        src="/landing/whiteboard-demo.png"
                        alt="Whiteboard Demo"
                        className="rounded-xl shadow-lg max-h-[380px] object-contain"
                    />
                </div>
            ),
        },
        {
            icon: Brain,
            title: 'Learn Through Questions',
            description: 'Enable Socratic mode and let the AI guide you to understanding through thoughtful questions. Build deeper comprehension, not just memorization.',
            command: '@socrates',
            color: '#06b6d4',
            lightColor: '#cffafe',
            features: [
                'Guided discovery learning',
                'Builds critical thinking',
                'Adaptive difficulty',
                'No spoon-feeding answers',
            ],
            demoContent: (
                <div className="bg-gradient-to-br from-cyan-50 to-teal-50 p-6 min-h-[400px]">
                    <div className="space-y-4">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="max-w-md bg-white p-4 rounded-2xl rounded-tl-sm shadow-lg border border-cyan-100"
                        >
                            <div className="flex items-center gap-2 mb-2">
                                <Brain className="w-4 h-4 text-cyan-600" />
                                <span className="text-sm font-medium text-cyan-600">Socratic Mode</span>
                            </div>
                            <p className="text-gray-700">What do you think happens when we double the force acting on an object?</p>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 }}
                            className="ml-auto max-w-xs bg-cyan-500 text-white p-4 rounded-2xl rounded-tr-sm"
                        >
                            The acceleration doubles?
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.9 }}
                            className="max-w-md bg-white p-4 rounded-2xl rounded-tl-sm shadow-lg border border-cyan-100"
                        >
                            <p className="text-gray-700">Exactly! You've just discovered Newton's Second Law. Can you express this as a formula?</p>
                        </motion.div>
                    </div>
                </div>
            ),
        },
    ];

    return (
        <section id="features" className="relative">
            {features.map((feature, index) => (
                <Feature key={index} {...feature} index={index} />
            ))}
        </section>
    );
};

export default FeatureShowcase;
