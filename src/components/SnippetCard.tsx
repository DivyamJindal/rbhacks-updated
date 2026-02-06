'use client';
import React from 'react';
import { Bookmark, Tag, Trash2, Copy, GripVertical } from 'lucide-react';

export interface Snippet {
    id: string;
    title: string;
    content: string;
    spaceId: string;
    tags: string[];
    createdAt: Date;
    source: 'lovelace' | 'magick' | 'easel' | 'manual';
}

interface SnippetCardProps {
    snippet: Snippet;
    onDelete: (id: string) => void;
    onInsert: (content: string) => void;
    onDragStart?: (e: React.DragEvent, snippet: Snippet) => void;
}

const SnippetCard: React.FC<SnippetCardProps> = ({ snippet, onDelete, onInsert, onDragStart }) => {
    const sourceIcons: Record<string, string> = {
        lovelace: '✨',
        magick: '🎬',
        easel: '🎨',
        manual: '✏️'
    };

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(snippet.content);
    };

    // Truncate content for preview
    const previewContent = snippet.content.length > 150
        ? snippet.content.substring(0, 150) + '...'
        : snippet.content;

    return (
        <div
            draggable
            onDragStart={(e) => onDragStart?.(e, snippet)}
            className="group bg-[var(--card)] border border-[var(--border)] rounded-xl p-4 hover:shadow-md transition-all cursor-grab active:cursor-grabbing"
        >
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                    <GripVertical className="w-4 h-4 text-[var(--foreground-muted)] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                    <span className="text-lg">{sourceIcons[snippet.source]}</span>
                    <h4 className="font-medium truncate">{snippet.title}</h4>
                </div>
                <span className="text-xs text-[var(--foreground-muted)] flex-shrink-0">
                    {formatDate(snippet.createdAt)}
                </span>
            </div>

            {/* Content Preview */}
            <div className="text-sm text-[var(--foreground-muted)] mb-3 line-clamp-3">
                {previewContent}
            </div>

            {/* Tags */}
            {snippet.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                    {snippet.tags.map((tag, index) => (
                        <span
                            key={index}
                            className="inline-flex items-center gap-1 px-2 py-0.5 bg-[var(--primary-light)] text-[var(--primary)] rounded-full text-xs"
                        >
                            <Tag className="w-3 h-3" />
                            {tag}
                        </span>
                    ))}
                </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 pt-3 border-t border-[var(--border)]">
                <button
                    onClick={() => onInsert(snippet.content)}
                    className="btn btn-primary btn-sm flex-1 text-xs"
                >
                    <Bookmark className="w-3 h-3 mr-1" />
                    Insert
                </button>
                <button
                    onClick={copyToClipboard}
                    className="btn btn-ghost btn-sm text-xs"
                    title="Copy to clipboard"
                >
                    <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                    onClick={() => onDelete(snippet.id)}
                    className="btn btn-ghost btn-sm text-xs text-[var(--error)]"
                    title="Delete snippet"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
};

export default SnippetCard;
