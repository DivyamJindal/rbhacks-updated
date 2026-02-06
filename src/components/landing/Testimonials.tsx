'use client';

import React, { useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const Testimonials = () => {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });
    const [currentIndex, setCurrentIndex] = useState(0);

    const testimonials = [
        {
            name: 'Priya Sharma',
            role: 'JEE Aspirant',
            avatar: 'PS',
            content: "tCubed completely changed how I study for JEE. The @magick videos help me visualize complex physics concepts that textbooks couldn't explain. I went from struggling to top 5% in my coaching!",
            rating: 5,
            color: 'from-emerald-400 to-teal-500',
        },
        {
            name: 'Arjun Mehta',
            role: 'NEET Prep Student',
            avatar: 'AM',
            content: "The Socratic mode is incredible! Instead of just giving me answers, it asks questions that make me actually understand the concepts. My biology understanding has improved dramatically.",
            rating: 5,
            color: 'from-purple-400 to-pink-500',
        },
        {
            name: 'Sneha Patel',
            role: 'Class 12 Student',
            avatar: 'SP',
            content: "I love the whiteboard feature! I can draw my equations and get instant feedback. It's like having a personal tutor available 24/7. My math scores have never been better!",
            rating: 5,
            color: 'from-amber-400 to-orange-500',
        },
        {
            name: 'Rohit Kumar',
            role: 'Engineering Student',
            avatar: 'RK',
            content: "The LaTeX rendering is beautiful, and explanations are so clear. I use tCubed for calculus and linear algebra daily. It's become an essential part of my study routine.",
            rating: 5,
            color: 'from-cyan-400 to-blue-500',
        },
        {
            name: 'Ananya Reddy',
            role: 'High School Teacher',
            avatar: 'AR',
            content: "I recommend tCubed to all my students. The AI adapts to each student's level, and the video generation helps visual learners understand abstract concepts. Game-changer for education!",
            rating: 5,
            color: 'from-rose-400 to-red-500',
        },
    ];

    const nextSlide = () => {
        setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    };

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    };

    return (
        <section ref={ref} id="testimonials" className="py-24 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
            {/* Background Elements */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
                className="absolute top-20 -right-40 w-80 h-80 bg-gradient-to-br from-emerald-100/50 to-teal-100/50 rounded-full blur-3xl"
            />

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-16"
                >
                    <span className="inline-block px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold mb-4">
                        Student Reviews
                    </span>
                    <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                        Loved by <span className="bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">30,000+ Students</span>
                    </h2>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        See why students across India are choosing tCubed for their studies.
                    </p>
                </motion.div>

                {/* Testimonials Carousel */}
                <div className="relative max-w-4xl mx-auto">
                    {/* Navigation Buttons */}
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={prevSlide}
                        className="absolute left-0 md:-left-16 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-600 hover:text-emerald-600 transition-colors"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={nextSlide}
                        className="absolute right-0 md:-right-16 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-600 hover:text-emerald-600 transition-colors"
                    >
                        <ChevronRight className="w-6 h-6" />
                    </motion.button>

                    {/* Card */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIndex}
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -50 }}
                            transition={{ duration: 0.5 }}
                            className="bg-white rounded-3xl p-8 md:p-12 shadow-2xl relative"
                        >
                            {/* Quote Icon */}
                            <div className="absolute top-6 right-8 text-emerald-100">
                                <Quote className="w-16 h-16" />
                            </div>

                            <div className="flex flex-col md:flex-row gap-8 items-center">
                                {/* Avatar */}
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 0.2, type: 'spring' }}
                                    className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${testimonials[currentIndex].color} flex items-center justify-center text-white text-3xl font-bold shadow-lg flex-shrink-0`}
                                >
                                    {testimonials[currentIndex].avatar}
                                </motion.div>

                                <div className="flex-1 text-center md:text-left">
                                    {/* Stars */}
                                    <div className="flex gap-1 justify-center md:justify-start mb-4">
                                        {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                                            <motion.div
                                                key={i}
                                                initial={{ opacity: 0, scale: 0 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: 0.3 + i * 0.1 }}
                                            >
                                                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                                            </motion.div>
                                        ))}
                                    </div>

                                    {/* Content */}
                                    <p className="text-lg md:text-xl text-gray-700 leading-relaxed mb-6">
                                        "{testimonials[currentIndex].content}"
                                    </p>

                                    {/* Author */}
                                    <div>
                                        <h4 className="text-lg font-bold text-gray-900">
                                            {testimonials[currentIndex].name}
                                        </h4>
                                        <p className="text-gray-500">{testimonials[currentIndex].role}</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Dots */}
                    <div className="flex justify-center gap-2 mt-8">
                        {testimonials.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentIndex(index)}
                                className={`w-3 h-3 rounded-full transition-all duration-300 ${index === currentIndex
                                        ? 'bg-emerald-500 w-8'
                                        : 'bg-gray-300 hover:bg-gray-400'
                                    }`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Testimonials;
