'use client';

import React, { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Check, X, Sparkles, Zap, Building } from 'lucide-react';
import Link from 'next/link';

const Pricing = () => {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });
    const [isAnnual, setIsAnnual] = useState(true);

    const plans = [
        {
            name: 'Free',
            icon: Sparkles,
            price: { monthly: 0, annual: 0 },
            description: 'Perfect for trying out tCubed',
            features: [
                { text: '50 AI queries/day', included: true },
                { text: 'Basic explanations', included: true },
                { text: 'Whiteboard analysis', included: true },
                { text: 'PDF export', included: true },
                { text: 'Video generation', included: false },
                { text: 'Socratic mode', included: false },
                { text: 'Priority support', included: false },
            ],
            cta: 'Start Free',
            popular: false,
            color: 'gray',
        },
        {
            name: 'Pro',
            icon: Zap,
            price: { monthly: 599, annual: 499 },
            description: 'For serious students',
            features: [
                { text: 'Unlimited AI queries', included: true },
                { text: 'Advanced explanations', included: true },
                { text: 'Whiteboard analysis', included: true },
                { text: 'PDF export', included: true },
                { text: 'Unlimited video generation', included: true },
                { text: 'Socratic mode', included: true },
                { text: 'Email support', included: true },
            ],
            cta: 'Go Pro',
            popular: true,
            color: 'emerald',
        },
        {
            name: 'Enterprise',
            icon: Building,
            price: { monthly: null, annual: null },
            description: 'For schools & institutions',
            features: [
                { text: 'Everything in Pro', included: true },
                { text: 'Admin dashboard', included: true },
                { text: 'Student analytics', included: true },
                { text: 'Custom integrations', included: true },
                { text: 'SSO authentication', included: true },
                { text: 'Dedicated support', included: true },
                { text: 'SLA guarantee', included: true },
            ],
            cta: 'Contact Sales',
            popular: false,
            color: 'purple',
        },
    ];

    return (
        <section ref={ref} id="pricing" className="py-24 bg-white relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-gray-50/50 to-white" />

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-12"
                >
                    <span className="inline-block px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold mb-4">
                        Simple Pricing
                    </span>
                    <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                        Choose Your <span className="bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">Learning Plan</span>
                    </h2>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
                        Start free, upgrade when ready. No hidden fees.
                    </p>

                    {/* Billing Toggle */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={isInView ? { opacity: 1, scale: 1 } : {}}
                        transition={{ delay: 0.3 }}
                        className="inline-flex items-center gap-4 bg-gray-100 p-1.5 rounded-full"
                    >
                        <button
                            onClick={() => setIsAnnual(false)}
                            className={`px-6 py-2 rounded-full font-medium transition-all ${!isAnnual ? 'bg-white text-gray-900 shadow-md' : 'text-gray-600'
                                }`}
                        >
                            Monthly
                        </button>
                        <button
                            onClick={() => setIsAnnual(true)}
                            className={`px-6 py-2 rounded-full font-medium transition-all ${isAnnual ? 'bg-white text-gray-900 shadow-md' : 'text-gray-600'
                                }`}
                        >
                            Annual
                            <span className="ml-2 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                                Save 17%
                            </span>
                        </button>
                    </motion.div>
                </motion.div>

                {/* Pricing Cards */}
                <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {plans.map((plan, index) => (
                        <motion.div
                            key={plan.name}
                            initial={{ opacity: 0, y: 50 }}
                            animate={isInView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.6, delay: index * 0.15 }}
                            whileHover={{ y: -10 }}
                            className={`relative bg-white rounded-3xl p-8 shadow-xl ${plan.popular
                                    ? 'border-2 border-emerald-500 ring-4 ring-emerald-100'
                                    : 'border border-gray-200'
                                }`}
                        >
                            {/* Popular Badge */}
                            {plan.popular && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-semibold rounded-full"
                                >
                                    Most Popular
                                </motion.div>
                            )}

                            {/* Plan Header */}
                            <div className="text-center mb-8">
                                <div
                                    className={`w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center ${plan.popular
                                            ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                                            : 'bg-gray-100'
                                        }`}
                                >
                                    <plan.icon
                                        className={`w-7 h-7 ${plan.popular ? 'text-white' : 'text-gray-600'}`}
                                    />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                                <p className="text-gray-500 text-sm">{plan.description}</p>
                            </div>

                            {/* Price */}
                            <div className="text-center mb-8">
                                {plan.price.monthly !== null ? (
                                    <>
                                        <span className="text-5xl font-bold text-gray-900">
                                            ₹{isAnnual ? plan.price.annual : plan.price.monthly}
                                        </span>
                                        <span className="text-gray-500">/month</span>
                                    </>
                                ) : (
                                    <span className="text-3xl font-bold text-gray-900">Custom</span>
                                )}
                            </div>

                            {/* Features */}
                            <ul className="space-y-4 mb-8">
                                {plan.features.map((feature, i) => (
                                    <li key={i} className="flex items-center gap-3">
                                        {feature.included ? (
                                            <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
                                                <Check className="w-3 h-3 text-emerald-600" />
                                            </div>
                                        ) : (
                                            <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center">
                                                <X className="w-3 h-3 text-gray-400" />
                                            </div>
                                        )}
                                        <span className={feature.included ? 'text-gray-700' : 'text-gray-400'}>
                                            {feature.text}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            {/* CTA Button */}
                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                <Link
                                    href="/app"
                                    className={`block w-full py-4 rounded-xl font-semibold text-center transition-all ${plan.popular
                                            ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg hover:shadow-xl hover:shadow-emerald-500/25'
                                            : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                                        }`}
                                >
                                    {plan.cta}
                                </Link>
                            </motion.div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Pricing;
