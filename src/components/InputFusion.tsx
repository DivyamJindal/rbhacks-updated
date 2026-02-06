'use client';
import React, { useState, useRef, useCallback } from 'react';
import {
    Image as ImageIcon,
    Mic,
    MicOff,
    Camera,
    FileText,
    X,
    Upload,
    Loader2,
    Sparkles
} from 'lucide-react';

interface InputAttachment {
    id: string;
    type: 'image' | 'audio' | 'file' | 'screenshot';
    data: string; // base64 or URL
    name: string;
    preview?: string;
}

interface InputFusionProps {
    onSubmit: (text: string, attachments: InputAttachment[]) => void;
    isLoading?: boolean;
    placeholder?: string;
}

const InputFusion: React.FC<InputFusionProps> = ({
    onSubmit,
    isLoading = false,
    placeholder = "Ask about math, science, or any topic..."
}) => {
    const [text, setText] = useState('');
    const [attachments, setAttachments] = useState<InputAttachment[]>([]);
    const [isRecording, setIsRecording] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    // Handle file selection
    const handleFileSelect = useCallback((files: FileList | null) => {
        if (!files) return;

        Array.from(files).forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const data = e.target?.result as string;
                const newAttachment: InputAttachment = {
                    id: crypto.randomUUID(),
                    type: file.type.startsWith('image/') ? 'image' : 'file',
                    data,
                    name: file.name,
                    preview: file.type.startsWith('image/') ? data : undefined
                };
                setAttachments(prev => [...prev, newAttachment]);
            };
            reader.readAsDataURL(file);
        });
    }, []);

    // Handle drag and drop
    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        handleFileSelect(e.dataTransfer.files);
    }, [handleFileSelect]);

    // Handle voice recording
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                audioChunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const reader = new FileReader();
                reader.onload = (e) => {
                    const data = e.target?.result as string;
                    const newAttachment: InputAttachment = {
                        id: crypto.randomUUID(),
                        type: 'audio',
                        data,
                        name: `Recording ${new Date().toLocaleTimeString()}`
                    };
                    setAttachments(prev => [...prev, newAttachment]);
                };
                reader.readAsDataURL(audioBlob);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
        } catch (error) {
            console.error('Failed to start recording:', error);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    // Handle screenshot capture
    const captureScreenshot = async () => {
        try {
            const canvas = document.querySelector('canvas');
            if (canvas) {
                const dataUrl = canvas.toDataURL('image/png');
                const newAttachment: InputAttachment = {
                    id: crypto.randomUUID(),
                    type: 'screenshot',
                    data: dataUrl,
                    name: `Whiteboard Screenshot`,
                    preview: dataUrl
                };
                setAttachments(prev => [...prev, newAttachment]);
            }
        } catch (error) {
            console.error('Failed to capture screenshot:', error);
        }
    };

    // Remove attachment
    const removeAttachment = (id: string) => {
        setAttachments(prev => prev.filter(a => a.id !== id));
    };

    // Submit handler
    const handleSubmit = () => {
        if (text.trim() || attachments.length > 0) {
            onSubmit(text.trim(), attachments);
            setText('');
            setAttachments([]);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <div className="w-full">
            {/* Attachments Preview */}
            {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 p-3 border-b border-[var(--border)]">
                    {attachments.map(attachment => (
                        <div
                            key={attachment.id}
                            className="relative group flex items-center gap-2 px-3 py-2 bg-[var(--background-secondary)] rounded-xl border border-[var(--border)]"
                        >
                            {attachment.type === 'image' || attachment.type === 'screenshot' ? (
                                <div className="w-10 h-10 rounded-lg overflow-hidden">
                                    <img
                                        src={attachment.preview}
                                        alt={attachment.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ) : attachment.type === 'audio' ? (
                                <div className="w-10 h-10 rounded-lg bg-[var(--primary-light)] flex items-center justify-center">
                                    <Mic className="w-5 h-5 text-[var(--primary)]" />
                                </div>
                            ) : (
                                <div className="w-10 h-10 rounded-lg bg-[var(--card)] flex items-center justify-center">
                                    <FileText className="w-5 h-5" />
                                </div>
                            )}
                            <span className="text-sm max-w-[100px] truncate">{attachment.name}</span>
                            <button
                                onClick={() => removeAttachment(attachment.id)}
                                className="absolute -top-2 -right-2 w-5 h-5 bg-[var(--error)] text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Main Input Area */}
            <div
                className={`relative flex items-end gap-3 p-4 ${isDragging ? 'bg-[var(--primary-light)] border-2 border-dashed border-[var(--primary)]' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                {/* Attachment Buttons */}
                <div className="flex items-center gap-1">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,.pdf,.txt,.md"
                        multiple
                        className="hidden"
                        onChange={(e) => handleFileSelect(e.target.files)}
                    />

                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="btn btn-ghost btn-icon"
                        title="Upload image or file"
                    >
                        <Upload className="w-5 h-5" />
                    </button>

                    <button
                        onClick={captureScreenshot}
                        className="btn btn-ghost btn-icon"
                        title="Capture whiteboard"
                    >
                        <Camera className="w-5 h-5" />
                    </button>

                    <button
                        onClick={isRecording ? stopRecording : startRecording}
                        className={`btn btn-icon ${isRecording ? 'btn-error animate-pulse' : 'btn-ghost'}`}
                        title={isRecording ? 'Stop recording' : 'Start voice recording'}
                    >
                        {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </button>
                </div>

                {/* Text Input */}
                <div className="flex-1 relative">
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder={placeholder}
                        disabled={isLoading}
                        rows={1}
                        className="w-full resize-none bg-[var(--background-secondary)] border border-[var(--border)] rounded-2xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent min-h-[48px] max-h-[120px]"
                        style={{ height: 'auto' }}
                    />

                    {/* Submit Button */}
                    <button
                        onClick={handleSubmit}
                        disabled={isLoading || (!text.trim() && attachments.length === 0)}
                        className="absolute right-2 bottom-2 w-8 h-8 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all"
                    >
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Sparkles className="w-4 h-4" />
                        )}
                    </button>
                </div>
            </div>

            {/* Drag Overlay */}
            {isDragging && (
                <div className="absolute inset-0 bg-[var(--primary)]/10 flex items-center justify-center pointer-events-none z-10">
                    <div className="flex items-center gap-3 px-6 py-4 bg-[var(--card)] rounded-2xl shadow-lg border border-[var(--primary)]">
                        <ImageIcon className="w-6 h-6 text-[var(--primary)]" />
                        <span className="font-medium">Drop files here</span>
                    </div>
                </div>
            )}

            {/* Recording Indicator */}
            {isRecording && (
                <div className="absolute top-0 left-0 right-0 py-2 bg-[var(--error)]/10 text-[var(--error)] text-center text-sm font-medium flex items-center justify-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[var(--error)] animate-pulse" />
                    Recording... Click mic to stop
                </div>
            )}
        </div>
    );
};

export default InputFusion;
