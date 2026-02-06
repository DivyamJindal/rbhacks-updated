'use client';
import React, { useState, useEffect } from 'react';
import { Library, Plus, Search, X, Tag, Bookmark } from 'lucide-react';
import SnippetCard, { Snippet } from './SnippetCard';

interface SnippetLibraryProps {
    spaceId: string;
    onInsertToNotes: (content: string) => void;
    isOpen: boolean;
    onClose: () => void;
}

const STORAGE_KEY = 'tcubed_snippets';

const SnippetLibrary: React.FC<SnippetLibraryProps> = ({
    spaceId,
    onInsertToNotes,
    isOpen,
    onClose
}) => {
    const [snippets, setSnippets] = useState<Snippet[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newSnippet, setNewSnippet] = useState({ title: '', content: '', tags: '' });

    // Load snippets from localStorage
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setSnippets(parsed.map((s: Snippet) => ({
                    ...s,
                    createdAt: new Date(s.createdAt)
                })));
            } catch (e) {
                console.error('Failed to load snippets:', e);
            }
        }
    }, []);

    // Save snippets to localStorage
    const saveSnippets = (newSnippets: Snippet[]) => {
        setSnippets(newSnippets);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newSnippets));
    };

    // Add snippet (can be called from outside via ref or event)
    const addSnippet = (snippet: Omit<Snippet, 'id' | 'createdAt'>) => {
        const newSnippetObj: Snippet = {
            ...snippet,
            id: crypto.randomUUID(),
            createdAt: new Date()
        };
        saveSnippets([...snippets, newSnippetObj]);
        return newSnippetObj;
    };

    // Expose addSnippet globally for @save command
    useEffect(() => {
        (window as unknown as { addSnippet: typeof addSnippet }).addSnippet = addSnippet;
        return () => {
            delete (window as unknown as { addSnippet?: typeof addSnippet }).addSnippet;
        };
    }, [snippets]);

    const deleteSnippet = (id: string) => {
        saveSnippets(snippets.filter(s => s.id !== id));
    };

    const handleAddManualSnippet = () => {
        if (!newSnippet.title.trim() || !newSnippet.content.trim()) return;

        addSnippet({
            title: newSnippet.title,
            content: newSnippet.content,
            spaceId,
            tags: newSnippet.tags.split(',').map(t => t.trim()).filter(Boolean),
            source: 'manual'
        });

        setNewSnippet({ title: '', content: '', tags: '' });
        setShowAddForm(false);
    };

    // Get all unique tags
    const allTags = [...new Set(snippets.flatMap(s => s.tags))];

    // Filter snippets
    const filteredSnippets = snippets.filter(snippet => {
        const matchesSearch = searchQuery === '' ||
            snippet.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            snippet.content.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesTags = selectedTags.length === 0 ||
            selectedTags.some(tag => snippet.tags.includes(tag));

        const matchesSpace = snippet.spaceId === spaceId || snippet.spaceId === 'all';

        return matchesSearch && matchesTags && matchesSpace;
    });

    const handleDragStart = (e: React.DragEvent, snippet: Snippet) => {
        e.dataTransfer.setData('text/plain', snippet.content);
        e.dataTransfer.effectAllowed = 'copy';
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-[var(--background)] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                            <Library className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold">Snippet Library</h2>
                            <p className="text-xs text-[var(--foreground-muted)]">{snippets.length} saved snippets</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="btn btn-ghost btn-icon">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Search and Filter */}
                <div className="p-4 border-b border-[var(--border)] space-y-3">
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--foreground-muted)]" />
                            <input
                                type="text"
                                placeholder="Search snippets..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="input pl-10 w-full"
                            />
                        </div>
                        <button
                            onClick={() => setShowAddForm(!showAddForm)}
                            className="btn btn-primary"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add
                        </button>
                    </div>

                    {/* Tags Filter */}
                    {allTags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {allTags.map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => {
                                        setSelectedTags(prev =>
                                            prev.includes(tag)
                                                ? prev.filter(t => t !== tag)
                                                : [...prev, tag]
                                        );
                                    }}
                                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs transition-colors ${selectedTags.includes(tag)
                                            ? 'bg-[var(--primary)] text-white'
                                            : 'bg-[var(--background-secondary)] text-[var(--foreground-muted)] hover:bg-[var(--background-tertiary)]'
                                        }`}
                                >
                                    <Tag className="w-3 h-3" />
                                    {tag}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Add Form */}
                    {showAddForm && (
                        <div className="bg-[var(--card)] rounded-xl p-4 space-y-3 border border-[var(--border)]">
                            <input
                                type="text"
                                placeholder="Snippet title..."
                                value={newSnippet.title}
                                onChange={(e) => setNewSnippet(prev => ({ ...prev, title: e.target.value }))}
                                className="input w-full"
                            />
                            <textarea
                                placeholder="Snippet content..."
                                value={newSnippet.content}
                                onChange={(e) => setNewSnippet(prev => ({ ...prev, content: e.target.value }))}
                                rows={4}
                                className="input w-full resize-none"
                            />
                            <input
                                type="text"
                                placeholder="Tags (comma-separated)..."
                                value={newSnippet.tags}
                                onChange={(e) => setNewSnippet(prev => ({ ...prev, tags: e.target.value }))}
                                className="input w-full"
                            />
                            <div className="flex gap-2">
                                <button onClick={handleAddManualSnippet} className="btn btn-primary flex-1">
                                    <Bookmark className="w-4 h-4 mr-2" />
                                    Save Snippet
                                </button>
                                <button onClick={() => setShowAddForm(false)} className="btn btn-ghost">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Snippets Grid */}
                <div className="flex-1 overflow-y-auto p-4">
                    {filteredSnippets.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="w-16 h-16 rounded-full bg-[var(--background-secondary)] flex items-center justify-center mb-4">
                                <Library className="w-8 h-8 text-[var(--foreground-muted)]" />
                            </div>
                            <h3 className="font-medium mb-2">No snippets yet</h3>
                            <p className="text-sm text-[var(--foreground-muted)] max-w-sm">
                                Save explanations and formulas with the @save command, or add them manually.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredSnippets.map(snippet => (
                                <SnippetCard
                                    key={snippet.id}
                                    snippet={snippet}
                                    onDelete={deleteSnippet}
                                    onInsert={onInsertToNotes}
                                    onDragStart={handleDragStart}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SnippetLibrary;
