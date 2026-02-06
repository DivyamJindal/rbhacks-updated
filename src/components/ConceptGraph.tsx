'use client';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GitBranch, Plus, X, Trash2, Maximize2, Link as LinkIcon } from 'lucide-react';

export interface ConceptNode {
    id: string;
    label: string;
    x: number;
    y: number;
    color: string;
    spaceId: string;
    createdAt: Date;
}

export interface ConceptEdge {
    id: string;
    from: string;
    to: string;
    label?: string;
}

interface ConceptGraphProps {
    spaceId: string;
    isOpen: boolean;
    onClose: () => void;
}

const STORAGE_KEY = 'tcubed_concepts';
const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

const ConceptGraph: React.FC<ConceptGraphProps> = ({ spaceId, isOpen, onClose }) => {
    const [nodes, setNodes] = useState<ConceptNode[]>([]);
    const [edges, setEdges] = useState<ConceptEdge[]>([]);
    const [selectedNode, setSelectedNode] = useState<string | null>(null);
    const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
    const [draggingNode, setDraggingNode] = useState<string | null>(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [newConceptLabel, setNewConceptLabel] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Load concepts from localStorage
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                const data = JSON.parse(stored);
                setNodes(data.nodes || []);
                setEdges(data.edges || []);
            } catch (e) {
                console.error('Failed to load concepts:', e);
            }
        }
    }, []);

    // Save concepts to localStorage
    const saveConcepts = useCallback((newNodes: ConceptNode[], newEdges: ConceptEdge[]) => {
        setNodes(newNodes);
        setEdges(newEdges);
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes: newNodes, edges: newEdges }));
    }, []);

    // Expose addConcept globally for @connect command
    useEffect(() => {
        const addConceptFn = (label: string) => {
            const newNode: ConceptNode = {
                id: crypto.randomUUID(),
                label,
                x: 100 + Math.random() * 300,
                y: 100 + Math.random() * 200,
                color: COLORS[nodes.length % COLORS.length],
                spaceId,
                createdAt: new Date()
            };
            saveConcepts([...nodes, newNode], edges);
            return newNode;
        };
        (window as unknown as { addConcept: typeof addConceptFn }).addConcept = addConceptFn;
        return () => {
            delete (window as unknown as { addConcept?: typeof addConceptFn }).addConcept;
        };
    }, [nodes, edges, saveConcepts, spaceId]);

    const addConcept = () => {
        if (!newConceptLabel.trim()) return;
        const newNode: ConceptNode = {
            id: crypto.randomUUID(),
            label: newConceptLabel,
            x: 100 + Math.random() * 300,
            y: 100 + Math.random() * 200,
            color: COLORS[nodes.length % COLORS.length],
            spaceId,
            createdAt: new Date()
        };
        saveConcepts([...nodes, newNode], edges);
        setNewConceptLabel('');
        setShowAddForm(false);
    };

    const deleteConcept = (id: string) => {
        const newNodes = nodes.filter(n => n.id !== id);
        const newEdges = edges.filter(e => e.from !== id && e.to !== id);
        saveConcepts(newNodes, newEdges);
        setSelectedNode(null);
    };

    const connectConcepts = (toId: string) => {
        if (!connectingFrom || connectingFrom === toId) {
            setConnectingFrom(null);
            return;
        }
        // Check if edge already exists
        const exists = edges.find(
            e => (e.from === connectingFrom && e.to === toId) || (e.from === toId && e.to === connectingFrom)
        );
        if (!exists) {
            const newEdge: ConceptEdge = {
                id: crypto.randomUUID(),
                from: connectingFrom,
                to: toId
            };
            saveConcepts(nodes, [...edges, newEdge]);
        }
        setConnectingFrom(null);
    };

    const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
        e.stopPropagation();
        const node = nodes.find(n => n.id === nodeId);
        if (node) {
            setDraggingNode(nodeId);
            setDragOffset({
                x: e.clientX - node.x,
                y: e.clientY - node.y
            });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (draggingNode) {
            const newNodes = nodes.map(n => {
                if (n.id === draggingNode) {
                    return {
                        ...n,
                        x: Math.max(50, Math.min(e.clientX - dragOffset.x, 700)),
                        y: Math.max(50, Math.min(e.clientY - dragOffset.y, 400))
                    };
                }
                return n;
            });
            setNodes(newNodes);
        }
    };

    const handleMouseUp = () => {
        if (draggingNode) {
            saveConcepts(nodes, edges);
            setDraggingNode(null);
        }
    };

    // Filter nodes by current space
    const filteredNodes = useMemo(() =>
        nodes.filter(n => n.spaceId === spaceId),
        [nodes, spaceId]
    );

    const filteredEdges = useMemo(() =>
        edges.filter(e =>
            filteredNodes.some(n => n.id === e.from) &&
            filteredNodes.some(n => n.id === e.to)
        ),
        [edges, filteredNodes]
    );

    if (!isOpen) return null;

    return (
        <div className={`fixed ${isFullscreen ? 'inset-0' : 'inset-4'} bg-black/50 z-50 flex items-center justify-center`}>
            <div className={`bg-[var(--background)] rounded-2xl shadow-2xl ${isFullscreen ? 'w-full h-full rounded-none' : 'w-full max-w-4xl h-[80vh]'} flex flex-col`}>
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                            <GitBranch className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold">Concept Threads</h2>
                            <p className="text-xs text-[var(--foreground-muted)]">{filteredNodes.length} concepts</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowAddForm(!showAddForm)}
                            className="btn btn-primary btn-sm"
                        >
                            <Plus className="w-4 h-4 mr-1" />
                            Add
                        </button>
                        <button
                            onClick={() => setIsFullscreen(!isFullscreen)}
                            className="btn btn-ghost btn-icon"
                        >
                            <Maximize2 className="w-4 h-4" />
                        </button>
                        <button onClick={onClose} className="btn btn-ghost btn-icon">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Add Form */}
                {showAddForm && (
                    <div className="p-4 border-b border-[var(--border)] bg-[var(--card)]">
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={newConceptLabel}
                                onChange={(e) => setNewConceptLabel(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && addConcept()}
                                placeholder="Enter concept name..."
                                className="input flex-1"
                                autoFocus
                            />
                            <button onClick={addConcept} className="btn btn-primary">
                                Add Concept
                            </button>
                        </div>
                    </div>
                )}

                {/* Graph Canvas */}
                <div
                    className="flex-1 relative overflow-hidden bg-[var(--background-secondary)]"
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                >
                    {/* Grid Pattern */}
                    <svg className="absolute inset-0 w-full h-full opacity-10">
                        <defs>
                            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>

                    {/* Edges */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        {filteredEdges.map(edge => {
                            const fromNode = filteredNodes.find(n => n.id === edge.from);
                            const toNode = filteredNodes.find(n => n.id === edge.to);
                            if (!fromNode || !toNode) return null;
                            return (
                                <line
                                    key={edge.id}
                                    x1={fromNode.x}
                                    y1={fromNode.y}
                                    x2={toNode.x}
                                    y2={toNode.y}
                                    stroke="var(--primary)"
                                    strokeWidth="2"
                                    opacity="0.5"
                                    strokeDasharray="5,5"
                                />
                            );
                        })}
                        {/* Connecting line preview */}
                        {connectingFrom && (
                            <line
                                x1={filteredNodes.find(n => n.id === connectingFrom)?.x || 0}
                                y1={filteredNodes.find(n => n.id === connectingFrom)?.y || 0}
                                x2={filteredNodes.find(n => n.id === selectedNode)?.x || 0}
                                y2={filteredNodes.find(n => n.id === selectedNode)?.y || 0}
                                stroke="var(--primary)"
                                strokeWidth="2"
                                strokeDasharray="3,3"
                                opacity="0.8"
                            />
                        )}
                    </svg>

                    {/* Nodes */}
                    {filteredNodes.map(node => (
                        <div
                            key={node.id}
                            className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-move ${selectedNode === node.id ? 'scale-110 z-10' : ''
                                } ${connectingFrom === node.id ? 'ring-4 ring-[var(--primary)] ring-opacity-50' : ''}`}
                            style={{ left: node.x, top: node.y }}
                            onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (connectingFrom) {
                                    connectConcepts(node.id);
                                } else {
                                    setSelectedNode(node.id === selectedNode ? null : node.id);
                                }
                            }}
                        >
                            <div
                                className="px-4 py-2 rounded-xl shadow-lg transition-all border-2"
                                style={{
                                    backgroundColor: node.color + '20',
                                    borderColor: node.color
                                }}
                            >
                                <span className="text-sm font-medium whitespace-nowrap">{node.label}</span>
                            </div>

                            {/* Node Actions */}
                            {selectedNode === node.id && (
                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex gap-1 bg-[var(--card)] rounded-lg shadow-lg p-1 border border-[var(--border)]">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setConnectingFrom(node.id);
                                        }}
                                        className="p-1.5 rounded hover:bg-[var(--background-secondary)] transition-colors"
                                        title="Connect to another concept"
                                    >
                                        <LinkIcon className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteConcept(node.id);
                                        }}
                                        className="p-1.5 rounded hover:bg-[var(--error-light)] text-[var(--error)] transition-colors"
                                        title="Delete concept"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Empty State */}
                    {filteredNodes.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center p-8">
                                <div className="w-16 h-16 rounded-full bg-[var(--background)] flex items-center justify-center mx-auto mb-4">
                                    <GitBranch className="w-8 h-8 text-[var(--foreground-muted)]" />
                                </div>
                                <h3 className="font-medium mb-2">No concepts yet</h3>
                                <p className="text-sm text-[var(--foreground-muted)] max-w-sm">
                                    Add concepts with @connect or click &quot;Add&quot; to start building your knowledge map.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-3 border-t border-[var(--border)] text-xs text-[var(--foreground-muted)] flex justify-between">
                    <span>Click and drag to move • Click to select • Use the link icon to connect concepts</span>
                    {connectingFrom && (
                        <span className="text-[var(--primary)]">Click another concept to connect</span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ConceptGraph;
