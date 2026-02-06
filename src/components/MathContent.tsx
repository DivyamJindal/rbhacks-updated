import React from 'react';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomOneLight, atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs';

interface MathContentProps {
  content: string;
}

const MathContent: React.FC<MathContentProps> = ({ content }) => {
  // Split content into sections based on markdown-style headers
  const sections = content.split(/(?=^#{1,6}\s)/m);

  const renderLatex = (text: string) => {
    // Regular expression to match LaTeX expressions
    const latexRegex = /\\\[(.*?)\\\]|\\\((.*?)\\\)/gs;
    let lastIndex = 0;
    const elements: React.ReactNode[] = [];

    let match;
    while ((match = latexRegex.exec(text)) !== null) {
      // Add text before the LaTeX expression
      if (match.index > lastIndex) {
        const textBefore = text.slice(lastIndex, match.index);
        elements.push(
          <span key={`text-${lastIndex}`}>
            {renderMarkdownFormatting(textBefore)}
          </span>
        );
      }

      // Add the LaTeX expression
      const formula = match[1] || match[2];
      const isDisplayMode = match[0].startsWith('\\[');
      try {
        elements.push(
          isDisplayMode ?
            <div key={`block-${match.index}`} className="my-4 overflow-x-auto">
              <BlockMath>{formula}</BlockMath>
            </div> :
            <InlineMath key={`inline-${match.index}`}>{formula}</InlineMath>
        );
      } catch (e) {
        // If KaTeX fails, show the raw formula
        elements.push(
          <code key={`error-${match.index}`} className="px-1 py-0.5 bg-[var(--background-secondary)] rounded text-sm">
            {formula}
          </code>
        );
      }

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      elements.push(
        <span key={`text-end`}>
          {renderMarkdownFormatting(text.slice(lastIndex))}
        </span>
      );
    }

    return elements.length > 0 ? elements : text;
  };

  const renderMarkdownFormatting = (text: string) => {
    // Handle code blocks
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    let lastIndex = 0;
    const elements: React.ReactNode[] = [];
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        elements.push(renderInlineFormatting(text.slice(lastIndex, match.index)));
      }

      const language = match[1] || 'text';
      const code = match[2].trim();

      elements.push(
        <div key={`code-${match.index}`} className="my-4 rounded-lg overflow-hidden border border-[var(--border)]">
          <div className="flex items-center justify-between px-4 py-2 bg-[var(--background-tertiary)] border-b border-[var(--border)]">
            <span className="text-xs font-medium text-[var(--foreground-muted)]">{language}</span>
          </div>
          <SyntaxHighlighter
            language={language}
            style={atomOneLight}
            customStyle={{
              margin: 0,
              padding: '1rem',
              background: 'var(--background-secondary)',
              fontSize: '0.875rem',
            }}
          >
            {code}
          </SyntaxHighlighter>
        </div>
      );

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      elements.push(renderInlineFormatting(text.slice(lastIndex)));
    }

    return elements.length > 0 ? elements : renderInlineFormatting(text);
  };

  const renderInlineFormatting = (text: string) => {
    // Replace markdown formatting with React elements
    let result = text;

    // Bold text
    result = result.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Italic text
    result = result.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Inline code
    result = result.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 bg-[var(--background-secondary)] rounded text-sm font-mono">$1</code>');

    // Line breaks
    result = result.replace(/\n\n/g, '</p><p class="mb-3">');
    result = result.replace(/\n/g, '<br/>');

    return <span dangerouslySetInnerHTML={{ __html: result }} />;
  };

  const renderSection = (section: string, index: number) => {
    // Extract header and content
    const lines = section.trim().split('\n');
    const headerMatch = lines[0].match(/^(#{1,6})\s+(.*)$/);

    if (!headerMatch) {
      return <div key={`section-${index}`} className="mb-4">{renderLatex(section)}</div>;
    }

    const [, hashes, headerText] = headerMatch;
    const level = hashes.length;
    const sectionContent = lines.slice(1).join('\n');

    const headerClasses: Record<number, string> = {
      1: 'text-2xl font-bold mb-4 text-[var(--foreground)]',
      2: 'text-xl font-semibold mb-3 text-[var(--foreground)]',
      3: 'text-lg font-semibold mb-2 text-[var(--foreground)]',
      4: 'text-base font-medium mb-2 text-[var(--foreground)]',
      5: 'text-sm font-medium mb-2 text-[var(--foreground)]',
      6: 'text-sm font-medium mb-2 text-[var(--foreground-muted)]',
    };

    const HeaderTag = `h${level}` as keyof JSX.IntrinsicElements;

    return (
      <div key={`section-${index}`} className="mb-6">
        <HeaderTag className={headerClasses[level] || headerClasses[4]}>
          {headerText}
        </HeaderTag>
        <div className="text-[var(--foreground)] leading-relaxed">
          {renderLatex(sectionContent)}
        </div>
      </div>
    );
  };

  return (
    <div className="math-content">
      {sections.map((section, index) => renderSection(section, index))}
    </div>
  );
};

export default MathContent;