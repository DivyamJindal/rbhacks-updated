'use client';
import React, { useState, useRef, useEffect } from 'react';
import {
  Plus, Minus, ChevronLeft, ChevronRight, Download, Play, Pause,
  MessageSquare, Sparkles, Wand2, Palette, PenTool, Calculator,
  BookOpen, Send, Menu, X, Volume2, VolumeX, Trash2, ExternalLink, Library, GitBranch, History, Gamepad2
} from 'lucide-react';
import MathContent from '@/components/MathContent';
import SocraticMode from '@/components/SocraticMode';
import SnippetLibrary from '@/components/SnippetLibrary';
import ConceptGraph from '@/components/ConceptGraph';
import DifficultySelector from '@/components/DifficultySelector';
import SessionReplay from '@/components/SessionReplay';
import InteractiveRenderer from '@/components/InteractiveRenderer';
import { StreakCounter, LevelBadge, XPBar } from '@/components/gamification/GamificationWidgets';
import { DailyGoalsTracker } from '@/components/gamification/DailyGoalsTracker';
import { useGamification } from '@/contexts/GamificationContext';
// html2pdf is imported dynamically to avoid SSR issues

// Types
interface Message {
  id: number;
  text: string | React.ReactNode;
  isBot: boolean;
  timestamp?: Date;
}

interface Space {
  id: string;
  name: string;
  icon: string;
}

const Home = () => {
  // State
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hey there! 👋 I'm your AI study buddy. Ask me anything or use commands like @lovelace for explanations, @magick for animated videos, @easel to analyze your whiteboard, or @socrates for guided learning!",
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [currentPlayingMessageId, setCurrentPlayingMessageId] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [notes, setNotes] = useState('');
  const [spaces, setSpaces] = useState<Space[]>([
    { id: '1', name: 'Algebra', icon: '📐' },
    { id: '2', name: 'Geometry', icon: '🔷' },
    { id: '3', name: 'Calculus', icon: '📈' }
  ]);
  const [currentSpace, setCurrentSpace] = useState<Space>(spaces[0]);
  const [inputMessage, setInputMessage] = useState('');
  const [newSpaceName, setNewSpaceName] = useState('');
  const [showAddSpace, setShowAddSpace] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isWhiteboardVisible, setIsWhiteboardVisible] = useState(true);
  const [isNotesVisible, setIsNotesVisible] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentColor, setCurrentColor] = useState('#1a1a2e');
  const [currentSize, setCurrentSize] = useState(2);
  const [audioRef, setAudioRef] = useState<HTMLAudioElement | null>(null);
  const [socraticMode, setSocraticMode] = useState<{ active: boolean; topic: string }>({ active: false, topic: '' });
  const [isSnippetLibraryOpen, setIsSnippetLibraryOpen] = useState(false);
  const [lastBotMessage, setLastBotMessage] = useState<string>('');
  const [isConceptGraphOpen, setIsConceptGraphOpen] = useState(false);
  const [isSessionReplayOpen, setIsSessionReplayOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Colors for drawing
  const drawingColors = ['#1a1a2e', '#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * 2;
      canvas.height = rect.height * 2;

      const context = canvas.getContext('2d');
      if (context) {
        context.scale(2, 2);
        context.lineCap = 'round';
        context.lineJoin = 'round';
        context.strokeStyle = currentColor;
        context.lineWidth = currentSize;
        contextRef.current = context;

        // Fill with white background
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [isWhiteboardVisible]);

  // Update drawing settings
  useEffect(() => {
    if (contextRef.current) {
      contextRef.current.strokeStyle = currentColor;
      contextRef.current.lineWidth = currentSize;
    }
  }, [currentColor, currentSize]);

  // Drawing functions
  const startDrawing = ({ nativeEvent }: React.MouseEvent) => {
    if (!contextRef.current) return;
    const { offsetX, offsetY } = nativeEvent;
    contextRef.current.beginPath();
    contextRef.current.moveTo(offsetX, offsetY);
    setIsDrawing(true);
  };

  const finishDrawing = () => {
    if (!contextRef.current) return;
    contextRef.current.closePath();
    setIsDrawing(false);
  };

  const draw = ({ nativeEvent }: React.MouseEvent) => {
    if (!isDrawing || !contextRef.current) return;
    const { offsetX, offsetY } = nativeEvent;
    contextRef.current.lineTo(offsetX, offsetY);
    contextRef.current.stroke();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (canvas && context) {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
  };

  // Progress Bar Component
  const ProgressBar = () => (
    <div className="w-full max-w-md mx-auto">
      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{ width: `${loadingProgress}%` }}
        />
      </div>
      <p className="text-xs text-center mt-2 text-[var(--foreground-muted)]">
        Thinking... {loadingProgress}%
      </p>
    </div>
  );

  // Handle sending messages
  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      text: inputMessage,
      isBot: false,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputMessage;
    setInputMessage('');

    // @lovelace - AI explanations
    if (currentInput.toLowerCase().startsWith('@lovelace')) {
      const prompt = currentInput.slice('@lovelace'.length).trim();
      try {
        setIsLoading(true);
        setLoadingProgress(0);

        const loadingInterval = setInterval(() => {
          setLoadingProgress(prev => Math.min(prev + 10, 90));
        }, 500);

        const response = await fetch('http://localhost:5001/api/explanation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });

        clearInterval(loadingInterval);
        setLoadingProgress(100);

        const data = await response.json();
        if (data.response) {
          setLastBotMessage(data.response); // Track for @save command
          const formattedResponse = <MathContent content={data.response} />;
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            text: formattedResponse,
            isBot: true,
            timestamp: new Date()
          }]);
        }
      } catch (error) {
        console.error('Error:', error);
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: '❌ Sorry, I encountered an error. Please try again.',
          isBot: true,
          timestamp: new Date()
        }]);
      } finally {
        setIsLoading(false);
        setLoadingProgress(0);
      }
    }
    // @magick - Video generation
    else if (currentInput.toLowerCase().startsWith('@magick')) {
      const prompt = currentInput.slice('@magick'.length).trim();
      try {
        setIsLoading(true);
        setLoadingProgress(0);

        const loadingInterval = setInterval(() => {
          setLoadingProgress(prev => Math.min(prev + 5, 90));
        }, 1000);

        const response = await fetch('http://localhost:5001/api/magick', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });

        clearInterval(loadingInterval);
        setLoadingProgress(100);

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Failed to generate visualization');
        }

        if (data.response?.video) {
          const videoData = data.response.video;
          const videoType = data.response.type;
          const videoSrc = `data:${videoType};base64,${videoData}`;
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            text: (
              <div className="space-y-3">
                <video
                  controls
                  className="w-full rounded-lg shadow-lg"
                  style={{ maxWidth: '100%' }}
                >
                  <source src={videoSrc} type={videoType} />
                  Your browser does not support the video tag.
                </video>
                {data.response.script && (
                  <details className="text-sm">
                    <summary className="cursor-pointer text-[var(--foreground-muted)] hover:text-[var(--foreground)]">
                      View Script
                    </summary>
                    <p className="mt-2 p-3 bg-[var(--background-secondary)] rounded-lg">
                      {data.response.script}
                    </p>
                  </details>
                )}
              </div>
            ),
            isBot: true,
            timestamp: new Date()
          }]);
        } else if (data.response?.script) {
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            text: <MathContent content={`**Narration Script:**\n\n${data.response.script}`} />,
            isBot: true,
            timestamp: new Date()
          }]);
        }
      } catch (error) {
        console.error('Error:', error);
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: '❌ Sorry, video generation failed. Please try again.',
          isBot: true,
          timestamp: new Date()
        }]);
      } finally {
        setIsLoading(false);
        setLoadingProgress(0);
      }
    }
    // @easel - Whiteboard analysis
    else if (currentInput.toLowerCase().startsWith('@easel')) {
      const prompt = currentInput.slice('@easel'.length).trim();
      const canvas = canvasRef.current;
      if (canvas) {
        try {
          setIsLoading(true);
          setLoadingProgress(0);

          const loadingInterval = setInterval(() => {
            setLoadingProgress(prev => Math.min(prev + 10, 90));
          }, 500);

          const dataUrl = canvas.toDataURL('image/png');
          const base64Data = dataUrl.split(',')[1];

          const response = await fetch('http://localhost:5001/api/vision', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              image: base64Data,
              prompt: prompt || 'Analyze this mathematical expression and provide a solution'
            })
          });

          clearInterval(loadingInterval);
          setLoadingProgress(100);

          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.error || 'Failed to analyze image');
          }

          if (data.response) {
            const formattedResponse = <MathContent content={data.response} />;
            setMessages(prev => [...prev, {
              id: prev.length + 1,
              text: formattedResponse,
              isBot: true,
              timestamp: new Date()
            }]);
          }
        } catch (error) {
          console.error('Error:', error);
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            text: '❌ Sorry, I couldn\'t analyze the whiteboard. Please try again.',
            isBot: true,
            timestamp: new Date()
          }]);
        } finally {
          setIsLoading(false);
          setLoadingProgress(0);
        }
      } else {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: '📝 Please open the whiteboard panel first to use @easel.',
          isBot: true,
          timestamp: new Date()
        }]);
      }
    }
    // @socrates - Socratic Mode (guided learning)
    else if (currentInput.toLowerCase().startsWith('@socrates')) {
      const topic = currentInput.slice('@socrates'.length).trim();
      if (topic) {
        setSocraticMode({ active: true, topic });
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: `🧠 Starting Socratic Mode for: "${topic}"`,
          isBot: true,
          timestamp: new Date()
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: '📝 Please provide a topic to learn about. Usage: @socrates <topic>\nExample: @socrates What is the derivative of x²?',
          isBot: true,
          timestamp: new Date()
        }]);
      }
    }
    // @save - Save last bot message as snippet
    else if (currentInput.toLowerCase().startsWith('@save')) {
      const title = currentInput.slice('@save'.length).trim();
      if (lastBotMessage) {
        // Call global addSnippet function from SnippetLibrary
        const addSnippetFn = (window as unknown as { addSnippet?: (s: { title: string; content: string; spaceId: string; tags: string[]; source: 'lovelace' | 'magick' | 'easel' | 'manual' }) => void }).addSnippet;
        if (addSnippetFn) {
          addSnippetFn({
            title: title || 'Saved Explanation',
            content: lastBotMessage,
            spaceId: currentSpace.id,
            tags: [currentSpace.name],
            source: 'lovelace'
          });
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            text: `📚 Saved to Snippet Library: "${title || 'Saved Explanation'}"`,
            isBot: true,
            timestamp: new Date()
          }]);
        } else {
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            text: '⚠️ Snippet Library not ready. Please try again.',
            isBot: true,
            timestamp: new Date()
          }]);
        }
      } else {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: '⚠️ No recent explanation to save. Ask me something first!',
          isBot: true,
          timestamp: new Date()
        }]);
      }
    }
    // @snippets - Open snippet library
    else if (currentInput.toLowerCase() === '@snippets') {
      setIsSnippetLibraryOpen(true);
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        text: '📖 Opening Snippet Library...',
        isBot: true,
        timestamp: new Date()
      }]);
    }
    // @connect - Add concept to graph or open concept graph
    else if (currentInput.toLowerCase().startsWith('@connect')) {
      const concept = currentInput.slice('@connect'.length).trim();
      if (concept) {
        // Add concept to the graph
        const addConceptFn = (window as unknown as { addConcept?: (label: string) => void }).addConcept;
        if (addConceptFn) {
          addConceptFn(concept);
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            text: `🔗 Added concept: "${concept}" to your knowledge graph!`,
            isBot: true,
            timestamp: new Date()
          }]);
        } else {
          // Open graph first so addConcept becomes available
          setIsConceptGraphOpen(true);
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            text: `🔗 Opening Concept Threads... Add "${concept}" manually.`,
            isBot: true,
            timestamp: new Date()
          }]);
        }
      } else {
        // Just open the concept graph
        setIsConceptGraphOpen(true);
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: '🧵 Opening Concept Threads...',
          isBot: true,
          timestamp: new Date()
        }]);
      }
    }
    // @replay - Open session replay
    else if (currentInput.toLowerCase() === '@replay') {
      setIsSessionReplayOpen(true);
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        text: '🎬 Opening Study Session Replay...',
        isBot: true,
        timestamp: new Date()
      }]);
    }
    // @interactive - Generate interactive simulations
    else if (currentInput.toLowerCase().startsWith('@interactive')) {
      const topic = currentInput.slice('@interactive'.length).trim();
      if (topic) {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: <InteractiveRenderer topic={topic} />,
          isBot: true,
          timestamp: new Date()
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: '🎮 Please provide a topic for the interactive! Usage: @interactive <topic>\nExample: @interactive How do moon phases work?',
          isBot: true,
          timestamp: new Date()
        }]);
      }
    }
    // Regular message - also send to AI
    else {
      try {
        setIsLoading(true);
        setLoadingProgress(0);

        const loadingInterval = setInterval(() => {
          setLoadingProgress(prev => Math.min(prev + 10, 90));
        }, 500);

        const response = await fetch('http://localhost:5001/api/explanation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: currentInput })
        });

        clearInterval(loadingInterval);
        setLoadingProgress(100);

        const data = await response.json();
        if (data.response) {
          const formattedResponse = <MathContent content={data.response} />;
          setMessages(prev => [...prev, {
            id: prev.length + 1,
            text: formattedResponse,
            isBot: true,
            timestamp: new Date()
          }]);
        }
      } catch (error) {
        console.error('Error:', error);
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: '❌ Sorry, I encountered an error. Please try again.',
          isBot: true,
          timestamp: new Date()
        }]);
      } finally {
        setIsLoading(false);
        setLoadingProgress(0);
      }
    }
  };

  // Text to Speech
  const togglePlayPause = async (messageId: number, text: string | React.ReactNode) => {
    if (currentPlayingMessageId === messageId && isPlaying) {
      if (audioRef) {
        audioRef.pause();
        setIsPlaying(false);
        setCurrentPlayingMessageId(null);
      }
    } else {
      try {
        if (audioRef) {
          audioRef.pause();
        }

        setCurrentPlayingMessageId(messageId);
        setIsPlaying(true);

        let plainText = '';
        if (React.isValidElement(text)) {
          if ((text as any).props?.content) {
            plainText = (text as any).props.content;
          }
        } else {
          plainText = String(text);
        }

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = plainText;
        plainText = tempDiv.textContent || tempDiv.innerText;

        const response = await fetch('http://localhost:5001/api/speech', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: plainText })
        });

        const data = await response.json();
        if (data.response) {
          const audio = new Audio(`data:audio/mp3;base64,${data.response}`);
          setAudioRef(audio);

          audio.onended = () => {
            setIsPlaying(false);
            setCurrentPlayingMessageId(null);
            setAudioRef(null);
          };

          audio.play();
        }
      } catch (error) {
        console.error('Error playing audio:', error);
        setIsPlaying(false);
        setCurrentPlayingMessageId(null);
      }
    }
  };

  // Space management
  const handleSpaceChange = (space: Space) => {
    setCurrentSpace(space);
    setMessages([{
      id: 1,
      text: `Welcome to ${space.icon} ${space.name}! What would you like to learn today?`,
      isBot: true,
      timestamp: new Date()
    }]);
  };

  const handleAddSpace = () => {
    if (newSpaceName.trim() && !spaces.find(s => s.name === newSpaceName)) {
      const icons = ['📚', '🧮', '🔬', '🎨', '💡', '🌟', '🎯', '📊'];
      const newSpace: Space = {
        id: Date.now().toString(),
        name: newSpaceName,
        icon: icons[Math.floor(Math.random() * icons.length)]
      };
      setSpaces(prev => [...prev, newSpace]);
      setNewSpaceName('');
      setShowAddSpace(false);
    }
  };

  const handleDeleteSpace = (spaceId: string) => {
    if (spaces.length > 1) {
      setSpaces(prev => prev.filter(s => s.id !== spaceId));
      if (currentSpace.id === spaceId) {
        setCurrentSpace(spaces.find(s => s.id !== spaceId) || spaces[0]);
      }
    }
  };

  // Download PDF
  const downloadPDF = async () => {
    const element = document.createElement('div');
    element.style.padding = '40px';
    element.style.fontFamily = 'Inter, sans-serif';

    const messageContent = messages.map(msg => {
      let messageText = typeof msg.text === 'string' ? msg.text : '';
      if (React.isValidElement(msg.text) && (msg.text as any).props?.content) {
        messageText = (msg.text as any).props.content;
      }
      return `
        <div style="margin: 16px 0; padding: 16px; background: ${msg.isBot ? '#f8f9fa' : '#6366f1'}; color: ${msg.isBot ? '#1a1a2e' : '#ffffff'}; border-radius: 12px;">
          <strong>${msg.isBot ? '🤖 AI' : '👤 You'}:</strong>
          <div style="margin-top: 8px;">${messageText}</div>
        </div>
      `;
    }).join('');

    element.innerHTML = `
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="font-size: 28px; color: #1a1a2e; margin: 0;">📚 Study Notes</h1>
        <p style="color: #6b7280; margin-top: 8px;">${currentSpace.icon} ${currentSpace.name}</p>
      </div>
      <div>${messageContent}</div>
      ${notes ? `
        <div style="margin-top: 32px; padding: 16px; background: #f8f9fa; border-radius: 12px;">
          <h2 style="font-size: 18px; color: #1a1a2e; margin: 0 0 12px 0;">📝 Personal Notes</h2>
          <div style="color: #1a1a2e;">${notes}</div>
        </div>
      ` : ''}
    `;

    // Dynamic import for html2pdf to avoid SSR issues
    const html2pdf = (await import('html2pdf.js')).default;
    html2pdf()
      .set({
        margin: 10,
        filename: `${currentSpace.name}_notes.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      })
      .from(element)
      .save();
  };

  // Open Desmos
  const openDesmos = () => {
    window.open('https://www.desmos.com/calculator', 'Desmos', 'width=900,height=700');
  };

  return (
    <div className="flex h-screen bg-[var(--background)] overflow-hidden">
      {/* Header - New tCubed Design */}
      <header className="fixed top-0 left-0 right-0 h-14 bg-[var(--card)] border-b border-[var(--border)] z-30 flex items-center px-4">
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="p-2 rounded-lg hover:bg-[var(--background-secondary)] transition-colors lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Logo */}
        <div className="flex items-center gap-3 ml-2 lg:ml-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold gradient-text">tCubed</h1>
        </div>

        {/* XP Progress Bar - Center */}
        <div className="hidden md:flex items-center gap-4 mx-auto">
          <StreakCounter />
          <div className="flex items-center gap-3">
            <LevelBadge />
            <XPBar />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={() => setIsWhiteboardVisible(!isWhiteboardVisible)}
            className={`p-2 rounded-lg transition-colors ${isWhiteboardVisible ? 'bg-[var(--primary-light)] text-[var(--primary)]' : 'hover:bg-[var(--background-secondary)]'}`}
            title="Toggle Whiteboard"
          >
            <PenTool className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIsNotesVisible(!isNotesVisible)}
            className={`p-2 rounded-lg transition-colors ${isNotesVisible ? 'bg-[var(--primary-light)] text-[var(--primary)]' : 'hover:bg-[var(--background-secondary)]'}`}
            title="Toggle Notes"
          >
            <BookOpen className="w-5 h-5" />
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center text-white text-sm font-semibold ml-1 cursor-pointer hover:scale-105 transition-transform">
            D
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`
        fixed lg:relative top-14 left-0 h-[calc(100vh-3.5rem)] z-20
        ${isSidebarCollapsed ? '-translate-x-full lg:translate-x-0 lg:w-0' : 'translate-x-0 w-64'}
        bg-[var(--card)] border-r border-[var(--border)]
        transition-all duration-300 ease-in-out
      `}>
        <div className={`p-4 h-full flex flex-col ${isSidebarCollapsed ? 'lg:hidden' : ''}`}>
          {/* Spaces Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[var(--foreground-muted)] uppercase tracking-wider">Spaces</h2>
            <button
              onClick={() => setShowAddSpace(!showAddSpace)}
              className="p-1.5 rounded-lg hover:bg-[var(--background-secondary)] transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add Space Input */}
          {showAddSpace && (
            <div className="mb-4 animate-slide-down">
              <input
                type="text"
                value={newSpaceName}
                onChange={(e) => setNewSpaceName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddSpace()}
                placeholder="New space name..."
                className="input text-sm"
                autoFocus
              />
              <div className="flex gap-2 mt-2">
                <button onClick={handleAddSpace} className="btn btn-primary text-sm flex-1 py-2">
                  Add
                </button>
                <button onClick={() => setShowAddSpace(false)} className="btn btn-ghost text-sm py-2">
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Spaces List */}
          <div className="flex-1 overflow-y-auto space-y-1 stagger-children">
            {spaces.map(space => (
              <div
                key={space.id}
                className={`
                  group flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all
                  ${currentSpace.id === space.id
                    ? 'bg-[var(--primary-light)] text-[var(--primary)]'
                    : 'hover:bg-[var(--background-secondary)]'
                  }
                `}
                onClick={() => handleSpaceChange(space)}
              >
                <span className="text-lg">{space.icon}</span>
                <span className="flex-1 font-medium truncate">{space.name}</span>
                {spaces.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSpace(space.id);
                    }}
                    className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--error)] hover:text-white transition-all"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Daily Goals - From Gamification Context */}
          <DailyGoalsTracker />

          {/* Quick Commands */}
          <div className="mt-4 pt-4 border-t border-[var(--border)]">
            <p className="text-xs font-semibold text-[var(--foreground-muted)] mb-2">Quick Commands</p>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2 text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer transition-colors">
                <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
                <code className="command-badge">@lovelace</code>
              </div>
              <div className="flex items-center gap-2 text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer transition-colors">
                <Wand2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                <code className="command-badge">@magick</code>
              </div>
              <div className="flex items-center gap-2 text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer transition-colors">
                <Palette className="w-3.5 h-3.5 text-[var(--secondary)]" />
                <code className="command-badge">@easel</code>
              </div>
              <div className="flex items-center gap-2 text-[var(--foreground-muted)] hover:text-[var(--foreground)] cursor-pointer transition-colors">
                <Gamepad2 className="w-3.5 h-3.5 text-purple-500" />
                <code className="command-badge">@interactive</code>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {!isSidebarCollapsed && (
        <div
          className="fixed inset-0 bg-black/50 z-10 lg:hidden"
          onClick={() => setIsSidebarCollapsed(true)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 flex mt-14 overflow-hidden">
        {/* Chat Section */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chat Header */}
          <div className="h-14 border-b border-[var(--border)] flex items-center px-6 bg-[var(--card)]">
            <div className="flex items-center gap-3">
              <span className="text-xl">{currentSpace.icon}</span>
              <div>
                <h2 className="font-semibold">{currentSpace.name}</h2>
                <p className="text-xs text-[var(--foreground-muted)]">{messages.length} messages</p>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <DifficultySelector userId="default" />
              <button
                onClick={downloadPDF}
                className="btn btn-ghost text-sm"
                title="Download as PDF"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </button>
            </div>
          </div>

          {/* Socratic Mode Overlay */}
          {socraticMode.active && (
            <div className="absolute inset-0 bg-[var(--background)] z-10 flex flex-col">
              <SocraticMode
                topic={socraticMode.topic}
                onClose={() => setSocraticMode({ active: false, topic: '' })}
                onComplete={(explanation) => {
                  setSocraticMode({ active: false, topic: '' });
                  setMessages(prev => [...prev, {
                    id: prev.length + 1,
                    text: <MathContent content={explanation} />,
                    isBot: true,
                    timestamp: new Date()
                  }]);
                }}
              />
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex ${message.isBot ? 'justify-start' : 'justify-end'} animate-slide-up`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className={`
                  max-w-[85%] lg:max-w-[70%] p-4 
                  ${message.isBot
                    ? 'message-ai'
                    : 'message-user'
                  }
                `}>
                  <div className="prose prose-sm max-w-none">
                    {message.text}
                  </div>
                  {message.isBot && (
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[var(--border)]">
                      <button
                        onClick={() => togglePlayPause(message.id, message.text)}
                        className="flex items-center gap-1.5 text-xs text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors"
                        title={currentPlayingMessageId === message.id && isPlaying ? 'Pause' : 'Read aloud'}
                      >
                        {currentPlayingMessageId === message.id && isPlaying
                          ? <VolumeX className="w-3.5 h-3.5" />
                          : <Volume2 className="w-3.5 h-3.5" />
                        }
                        {currentPlayingMessageId === message.id && isPlaying ? 'Stop' : 'Listen'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start animate-slide-up">
                <div className="message-ai max-w-[85%] lg:max-w-[70%] p-4">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <ProgressBar />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input - Glassmorphism Style */}
          <div className="p-4 border-t border-[var(--border)] bg-[var(--glass-bg)] backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                  placeholder="Ask anything... (try @lovelace, @magick, @interactive)"
                  className="glass-input w-full py-3 px-4 pr-12 text-sm"
                  disabled={isLoading}
                />
              </div>
              <button
                onClick={handleSendMessage}
                disabled={isLoading || !inputMessage.trim()}
                className="btn btn-primary h-11 px-5 shadow-lg shadow-emerald-500/20"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-3 text-xs text-[var(--foreground-muted)]">
                <span className="flex items-center gap-1">
                  <kbd className="kbd">Enter</kbd> to send
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="kbd">@</kbd> for commands
                </span>
              </div>
              <span className="text-[10px] text-[var(--primary)] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-pulse"></span>
                Powered by Gemini
              </span>
            </div>
          </div>
        </div>

        {/* Whiteboard Section */}
        {isWhiteboardVisible && (
          <div className="w-80 lg:w-96 border-l border-[var(--border)] bg-[var(--card)] flex flex-col animate-slide-in-left">
            <div className="h-14 border-b border-[var(--border)] flex items-center justify-between px-4">
              <h3 className="font-semibold flex items-center gap-2">
                <PenTool className="w-4 h-4 text-[var(--primary)]" />
                Canvas
              </h3>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearCanvas}
                  className="btn btn-ghost btn-icon"
                  title="Clear canvas"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={openDesmos}
                  className="btn btn-ghost btn-icon"
                  title="Open Desmos"
                >
                  <Calculator className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsWhiteboardVisible(false)}
                  className="btn btn-ghost btn-icon"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Drawing Tools */}
            <div className="p-3 border-b border-[var(--border)] flex items-center gap-3">
              <div className="flex items-center gap-1">
                {drawingColors.map(color => (
                  <button
                    key={color}
                    onClick={() => setCurrentColor(color)}
                    className={`w-6 h-6 rounded-full transition-transform ${currentColor === color ? 'ring-2 ring-offset-2 ring-[var(--primary)] scale-110' : 'hover:scale-110'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <div className="h-6 w-px bg-[var(--border)]" />
              <div className="flex items-center gap-1">
                {[2, 4, 8].map(size => (
                  <button
                    key={size}
                    onClick={() => setCurrentSize(size)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${currentSize === size ? 'bg-[var(--primary-light)]' : 'hover:bg-[var(--background-secondary)]'}`}
                  >
                    <div
                      className="rounded-full bg-current"
                      style={{ width: size * 2, height: size * 2 }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Canvas */}
            <div className="flex-1 p-3">
              <div className="relative w-full h-full bg-white rounded-lg overflow-hidden shadow-inner border border-[var(--border)]">
                <canvas
                  ref={canvasRef}
                  onMouseDown={startDrawing}
                  onMouseUp={finishDrawing}
                  onMouseLeave={finishDrawing}
                  onMouseMove={draw}
                  className="absolute inset-0 w-full h-full cursor-crosshair"
                />
              </div>
            </div>

            <div className="p-3 border-t border-[var(--border)]">
              <p className="text-xs text-[var(--foreground-muted)] text-center">
                Draw your problem, then use <strong>@easel</strong> to analyze
              </p>
            </div>
          </div>
        )}

        {/* Notes Section */}
        {isNotesVisible && (
          <div className="w-64 lg:w-72 border-l border-[var(--border)] bg-[var(--card)] flex flex-col animate-slide-in-left">
            <div className="h-14 border-b border-[var(--border)] flex items-center justify-between px-4">
              <h3 className="font-semibold flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[var(--accent)]" />
                Notes
              </h3>
              <button
                onClick={() => setIsNotesVisible(false)}
                className="btn btn-ghost btn-icon"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 p-3">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Take notes here... 📝"
                className="w-full h-full resize-none bg-transparent border-none outline-none text-sm leading-relaxed"
              />
            </div>
          </div>
        )}
      </main>

      {/* Snippet Library Modal */}
      <SnippetLibrary
        spaceId={currentSpace.id}
        onInsertToNotes={(content: string) => setNotes(prev => prev + '\n\n' + content)}
        isOpen={isSnippetLibraryOpen}
        onClose={() => setIsSnippetLibraryOpen(false)}
      />

      {/* Concept Graph Modal */}
      <ConceptGraph
        spaceId={currentSpace.id}
        isOpen={isConceptGraphOpen}
        onClose={() => setIsConceptGraphOpen(false)}
      />

      {/* Session Replay Modal */}
      <SessionReplay
        spaceId={currentSpace.id}
        isOpen={isSessionReplayOpen}
        onClose={() => setIsSessionReplayOpen(false)}
      />
    </div>
  );
};

export default Home;
