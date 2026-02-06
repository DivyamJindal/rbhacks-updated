'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Play, Sparkles, Wand2, Palette, Brain } from 'lucide-react';

const Hero = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start start', 'end start'],
    });

    const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
    const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
    const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.9]);

    const floatingIcons = [
        { icon: Sparkles, colorStart: '#34d399', colorEnd: '#14b8a6', delay: 0 },
        { icon: Wand2, colorStart: '#22d3ee', colorEnd: '#3b82f6', delay: 0.2 },
        { icon: Palette, colorStart: '#c084fc', colorEnd: '#f472b6', delay: 0.4 },
        { icon: Brain, colorStart: '#fb923c', colorEnd: '#ef4444', delay: 0.6 },
    ];

    return (
        <section
            ref={containerRef}
            className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20"
        >
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-teal-50" />

            {/* Animated Background Orbs */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    rotate: [0, 180, 360],
                }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="absolute top-20 -left-40 w-96 h-96 rounded-full blur-3xl"
                style={{ background: 'linear-gradient(135deg, rgba(167, 243, 208, 0.4), rgba(153, 246, 228, 0.4))' }}
            />
            <motion.div
                animate={{
                    scale: [1.2, 1, 1.2],
                    rotate: [360, 180, 0],
                }}
                transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                className="absolute bottom-20 -right-40 w-[500px] h-[500px] rounded-full blur-3xl"
                style={{ background: 'linear-gradient(135deg, rgba(165, 243, 252, 0.4), rgba(167, 243, 208, 0.4))' }}
            />

            {/* Floating Icons */}
            <div className="absolute inset-0 pointer-events-none">
                {floatingIcons.map((item, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 100 }}
                        animate={{
                            opacity: [0.3, 0.7, 0.3],
                            y: [-20, 20, -20],
                            x: [-10, 10, -10],
                        }}
                        transition={{
                            duration: 6,
                            repeat: Infinity,
                            delay: item.delay,
                            ease: 'easeInOut',
                        }}
                        className="absolute w-16 h-16 rounded-2xl shadow-xl flex items-center justify-center"
                        style={{
                            background: `linear-gradient(135deg, ${item.colorStart}, ${item.colorEnd})`,
                            top: `${20 + index * 15}%`,
                            left: index % 2 === 0 ? '10%' : '85%',
                        }}
                    >
                        <item.icon className="w-8 h-8 text-white" />
                    </motion.div>
                ))}
            </div>

            {/* Main Content */}
            <motion.div
                style={{ y, opacity, scale }}
                className="relative z-10 max-w-6xl mx-auto px-6 text-center"
            >
                {/* Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm mb-8"
                    style={{ backgroundColor: '#d1fae5', color: '#047857' }}
                >
                    <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: '#22c55e' }} />
                    Powered by Google Gemini 3 Flash
                </motion.div>

                {/* Headline */}
                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-6xl md:text-7xl lg:text-8xl font-bold leading-tight mb-6"
                >
                    <span className="text-gray-900">Learn </span>
                    <span style={{ background: 'linear-gradient(90deg, #22c55e, #14b8a6, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                        Smarter
                    </span>
                    <br />
                    <span className="text-gray-900">Not Harder</span>
                </motion.h1>

                {/* Subheadline */}
                <motion.p
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto mb-10"
                >
                    Your AI-powered study companion that explains concepts, generates videos,
                    analyzes your handwriting, and guides you through problems step by step.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4"
                >
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Link
                            href="/app"
                            className="group inline-flex items-center gap-3 px-8 py-4 text-white font-bold text-lg rounded-full shadow-2xl transition-all duration-300"
                            style={{ background: 'linear-gradient(90deg, #22c55e, #0d9488)' }}
                        >
                            Start Learning Free
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </motion.div>

                    {/* Storyboard Button */}
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Link
                            href="/storyboard"
                            className="group inline-flex items-center gap-3 px-8 py-4 text-white font-bold text-lg rounded-full shadow-2xl transition-all duration-300"
                            style={{ background: 'linear-gradient(90deg, #a855f7, #ec4899)' }}
                        >
                            <span className="text-xl">📖</span>
                            Storyboard
                            <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        </Link>
                    </motion.div>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="inline-flex items-center gap-3 px-8 py-4 bg-white text-gray-700 font-semibold text-lg rounded-full shadow-lg border-2 border-gray-200 hover:border-emerald-300 transition-all duration-300"
                    >
                        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #22c55e, #0d9488)' }}>
                            <Play className="w-4 h-4 text-white ml-0.5" fill="white" />
                        </div>
                        Watch Demo
                    </motion.button>
                </motion.div>

                {/* App Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 60 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.8 }}
                    className="mt-16 relative"
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10 pointer-events-none" />
                    <motion.div
                        whileHover={{ y: -10 }}
                        transition={{ duration: 0.4 }}
                        className="relative rounded-2xl shadow-2xl shadow-emerald-500/20 overflow-hidden border border-gray-200"
                    >
                        <img
                            src="/landing/app-screenshot.png"
                            alt="tCubed AI Study Companion"
                            className="w-full max-w-4xl mx-auto"
                        />
                    </motion.div>
                </motion.div>
            </motion.div>

            {/* Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="absolute bottom-8 left-1/2 -translate-x-1/2"
            >
                <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-6 h-10 rounded-full border-2 border-gray-300 flex justify-center pt-2"
                >
                    <motion.div
                        animate={{ opacity: [1, 0, 1], y: [0, 8, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-1.5 h-1.5 bg-emerald-500 rounded-full"
                    />
                </motion.div>
            </motion.div>
        </section>
    );
};

export default Hero;
