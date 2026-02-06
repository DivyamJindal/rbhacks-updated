'use client';

import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

const FinalCTA = () => {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });

    return (
        <section ref={ref} className="py-32 relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700" />

            {/* Animated Orbs */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    x: [-20, 20, -20],
                    y: [-20, 20, -20],
                }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-10 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl"
            />
            <motion.div
                animate={{
                    scale: [1.2, 1, 1.2],
                    x: [20, -20, 20],
                    y: [20, -20, 20],
                }}
                transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-10 right-10 w-96 h-96 bg-white/10 rounded-full blur-3xl"
            />

            {/* Floating Particles - Using deterministic positions to avoid hydration mismatch */}
            {[
                { x: 10, y: 20, duration: 6, delay: 0 },
                { x: 25, y: 40, duration: 7, delay: 1 },
                { x: 40, y: 15, duration: 8, delay: 2 },
                { x: 55, y: 60, duration: 5, delay: 0.5 },
                { x: 70, y: 35, duration: 9, delay: 1.5 },
                { x: 85, y: 50, duration: 6, delay: 2.5 },
                { x: 15, y: 70, duration: 7, delay: 3 },
                { x: 30, y: 85, duration: 8, delay: 0.8 },
                { x: 45, y: 25, duration: 5, delay: 1.2 },
                { x: 60, y: 75, duration: 9, delay: 2.2 },
                { x: 75, y: 10, duration: 6, delay: 3.5 },
                { x: 90, y: 45, duration: 7, delay: 0.3 },
                { x: 5, y: 55, duration: 8, delay: 1.8 },
                { x: 35, y: 90, duration: 5, delay: 2.8 },
                { x: 50, y: 30, duration: 9, delay: 4 },
                { x: 65, y: 65, duration: 6, delay: 0.6 },
                { x: 80, y: 80, duration: 7, delay: 1.6 },
                { x: 95, y: 5, duration: 8, delay: 2.6 },
                { x: 20, y: 95, duration: 5, delay: 3.2 },
                { x: 48, y: 48, duration: 9, delay: 4.5 },
            ].map((particle, i) => (
                <motion.div
                    key={i}
                    initial={{
                        x: `${particle.x}%`,
                        y: `${particle.y}%`,
                        opacity: 0,
                    }}
                    animate={{
                        y: [`${particle.y}%`, `${particle.y - 30}%`],
                        opacity: [0, 1, 0],
                    }}
                    transition={{
                        duration: particle.duration,
                        repeat: Infinity,
                        delay: particle.delay,
                    }}
                    className="absolute w-2 h-2 bg-white/30 rounded-full"
                />
            ))}

            <div className="max-w-5xl mx-auto px-6 relative z-10 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8 }}
                >
                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={isInView ? { opacity: 1, scale: 1 } : {}}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white/90 font-medium text-sm mb-8"
                    >
                        <Sparkles className="w-4 h-4" />
                        Free to Start
                    </motion.div>

                    {/* Headline */}
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.3 }}
                        className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight"
                    >
                        Ready to Transform
                        <br />
                        Your Learning?
                    </motion.h2>

                    {/* Subheadline */}
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.4 }}
                        className="text-xl md:text-2xl text-white/80 max-w-2xl mx-auto mb-10"
                    >
                        Join 30,000+ students who are already learning smarter with tCubed.
                        No credit card required.
                    </motion.p>

                    {/* CTA Button */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.5 }}
                    >
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-block"
                        >
                            <Link
                                href="/app"
                                className="group inline-flex items-center gap-3 px-10 py-5 bg-white text-emerald-600 font-bold text-xl rounded-full shadow-2xl hover:shadow-white/25 transition-all duration-300"
                            >
                                Start Learning Free
                                <motion.div
                                    animate={{ x: [0, 5, 0] }}
                                    transition={{ duration: 1.5, repeat: Infinity }}
                                >
                                    <ArrowRight className="w-6 h-6" />
                                </motion.div>
                            </Link>
                        </motion.div>
                    </motion.div>

                    {/* Trust Text */}
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={isInView ? { opacity: 1 } : {}}
                        transition={{ delay: 0.7 }}
                        className="text-white/60 text-sm mt-8"
                    >
                        ✓ No credit card required &nbsp; ✓ 50 free queries daily &nbsp; ✓ Cancel anytime
                    </motion.p>
                </motion.div>
            </div>
        </section>
    );
};

export default FinalCTA;
