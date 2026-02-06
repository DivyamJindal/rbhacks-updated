'use client';

import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Users, Star, BookOpen, Zap } from 'lucide-react';

const Stats = () => {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });

    const stats = [
        { icon: Users, value: '30K+', label: 'Active Students', gradient: 'linear-gradient(135deg, #22c55e, #0d9488)' },
        { icon: Star, value: '4.9/5', label: 'User Rating', gradient: 'linear-gradient(135deg, #f59e0b, #ea580c)' },
        { icon: BookOpen, value: '50+', label: 'Subjects Covered', gradient: 'linear-gradient(135deg, #3b82f6, #06b6d4)' },
        { icon: Zap, value: '95%', label: 'Satisfaction Rate', gradient: 'linear-gradient(135deg, #a855f7, #ec4899)' },
    ];

    return (
        <section ref={ref} className="py-20 bg-white relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 1px 1px, #22c55e 1px, transparent 0)`,
                    backgroundSize: '40px 40px',
                }} />
            </div>

            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 50, scale: 0.8 }}
                            animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
                            transition={{
                                duration: 0.6,
                                delay: index * 0.15,
                                type: 'spring',
                                stiffness: 100,
                            }}
                            className="text-center group"
                        >
                            <motion.div
                                whileHover={{ scale: 1.1, rotate: 5 }}
                                className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-lg"
                                style={{ background: stat.gradient }}
                            >
                                <stat.icon className="w-8 h-8 text-white" />
                            </motion.div>
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={isInView ? { scale: 1 } : {}}
                                transition={{ duration: 0.5, delay: 0.3 + index * 0.15 }}
                            >
                                <span className="text-4xl md:text-5xl font-bold text-gray-800">
                                    {stat.value}
                                </span>
                            </motion.div>
                            <p className="text-gray-500 font-medium mt-2">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Stats;
