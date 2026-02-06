'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Maximize2, Minimize2, RefreshCw, Code, Copy, Check } from 'lucide-react';

interface InteractiveRendererProps {
    topic: string;
    onClose?: () => void;
}

const InteractiveRenderer: React.FC<InteractiveRendererProps> = ({ topic }) => {
    const [code, setCode] = useState<string>('');
    const [cleanedCode, setCleanedCode] = useState<string>('');
    const [isStreaming, setIsStreaming] = useState(true);
    const [isReady, setIsReady] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showCode, setShowCode] = useState(false); // Hide code by default, show only live view
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const codeContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchInteractive = async () => {
            try {
                setIsStreaming(true);
                setIsReady(false);
                setCode('');
                setCleanedCode('');
                setError(null);

                const response = await fetch('http://localhost:5001/api/interactive/stream', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ topic }),
                });

                if (!response.ok) {
                    throw new Error('Failed to generate interactive');
                }

                const reader = response.body?.getReader();
                const decoder = new TextDecoder();
                let fullCode = '';

                if (reader) {
                    while (true) {
                        const { done, value } = await reader.read();
                        if (done) break;

                        const text = decoder.decode(value);
                        const lines = text.split('\n');

                        for (const line of lines) {
                            if (line.startsWith('data: ')) {
                                try {
                                    const data = JSON.parse(line.slice(6));
                                    if (data.chunk) {
                                        fullCode += data.chunk;
                                        setCode(fullCode);

                                        // Auto-scroll code container
                                        if (codeContainerRef.current) {
                                            codeContainerRef.current.scrollTop = codeContainerRef.current.scrollHeight;
                                        }
                                    }
                                    if (data.done) {
                                        // Stream complete
                                    }
                                } catch {
                                    // Ignore JSON parse errors for incomplete chunks
                                }
                            }
                        }
                    }
                }

                // Clean up code - remove markdown fences if present
                let cleanCode = fullCode;
                if (cleanCode.startsWith('```html')) {
                    cleanCode = cleanCode.slice(7);
                } else if (cleanCode.startsWith('```')) {
                    cleanCode = cleanCode.slice(3);
                }
                if (cleanCode.endsWith('```')) {
                    cleanCode = cleanCode.slice(0, -3);
                }
                cleanCode = cleanCode.trim();

                setCode(cleanCode);
                setCleanedCode(cleanCode);
                setIsStreaming(false);

                // Small delay before showing iframe to ensure state is updated
                setTimeout(() => {
                    setIsReady(true);
                }, 100);

            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
                setIsStreaming(false);
            }
        };

        if (topic) {
            fetchInteractive();
        }
    }, [topic]);

    const handleRerun = () => {
        if (iframeRef.current && cleanedCode) {
            // Force iframe reload
            iframeRef.current.srcdoc = '';
            setTimeout(() => {
                if (iframeRef.current) {
                    iframeRef.current.srcdoc = cleanedCode;
                }
            }, 50);
        }
    };

    const handleCopy = async () => {
        await navigator.clipboard.writeText(cleanedCode || code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const containerClass = isFullscreen
        ? 'fixed inset-0 z-50 bg-white'
        : 'relative w-full';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={containerClass}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-t-xl">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                        <Play className="w-4 h-4" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm">Interactive Simulation</h3>
                        <p className="text-xs text-white/80 truncate max-w-[200px]">{topic}</p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setShowCode(!showCode)}
                        className={`p-2 rounded-lg transition-colors ${showCode ? 'bg-white/20' : 'hover:bg-white/10'}`}
                        title={showCode ? 'Hide Code' : 'Show Code'}
                    >
                        <Code className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleCopy}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        title="Copy Code"
                    >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                        onClick={handleRerun}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        title="Re-run Interactive"
                        disabled={isStreaming}
                    >
                        <RefreshCw className={`w-4 h-4 ${isStreaming ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                        onClick={() => setIsFullscreen(!isFullscreen)}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                    >
                        {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className={`flex ${isFullscreen ? 'h-[calc(100vh-56px)]' : 'h-[500px]'} border border-t-0 border-gray-200 rounded-b-xl overflow-hidden`}>
                {/* Code Panel */}
                <AnimatePresence>
                    {showCode && (
                        <motion.div
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: '50%', opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            className="border-r border-gray-200 bg-gray-900 overflow-hidden"
                        >
                            <div
                                ref={codeContainerRef}
                                className="h-full overflow-auto p-4 font-mono text-xs text-gray-300"
                            >
                                <pre className="whitespace-pre-wrap break-words">
                                    {code}
                                    {isStreaming && (
                                        <span className="inline-block w-2 h-4 bg-purple-500 animate-pulse ml-1" />
                                    )}
                                </pre>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Interactive Preview */}
                <div className={`${showCode ? 'flex-1' : 'w-full'} bg-white relative`}>
                    {error ? (
                        <div className="absolute inset-0 flex items-center justify-center text-red-500">
                            <p>Error: {error}</p>
                        </div>
                    ) : !isReady ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-purple-50 to-indigo-50">
                            <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
                            <p className="text-gray-600 text-sm font-medium">
                                {isStreaming ? 'Generating your interactive...' : 'Preparing preview...'}
                            </p>
                            <p className="text-gray-400 text-xs">This may take a moment</p>
                        </div>
                    ) : (
                        <iframe
                            ref={iframeRef}
                            srcDoc={cleanedCode}
                            sandbox="allow-scripts allow-same-origin"
                            className="w-full h-full border-0"
                            title={`Interactive: ${topic}`}
                        />
                    )}
                </div>
            </div>

            {/* Streaming indicator */}
            {isStreaming && (
                <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-2 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                    Generating code...
                </div>
            )}
        </motion.div>
    );
};

export default InteractiveRenderer;

