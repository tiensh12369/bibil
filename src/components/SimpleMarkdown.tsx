import React from 'react';

interface SimpleMarkdownProps {
  text: string;
  className?: string;
}

function renderInlineBold(line: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[#292524]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export const SimpleMarkdown: React.FC<SimpleMarkdownProps> = ({ text, className = '' }) => {
  const lines = text.split('\n');

  return (
    <div className={`space-y-2 text-[13px] leading-relaxed text-[#44403C] ${className}`}>
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith('### ')) {
          return (
            <h4 key={idx} className="text-[14px] font-bold text-[#292524] pt-2 first:pt-0">
              {renderInlineBold(line.slice(4))}
            </h4>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <h3 key={idx} className="text-[15px] font-bold text-[#292524] pt-2 first:pt-0">
              {renderInlineBold(line.slice(3))}
            </h3>
          );
        }
        if (/^[-*•]\s+/.test(line)) {
          return (
            <div key={idx} className="flex gap-2 pl-1">
              <span className="text-[#C26D3A] font-bold">•</span>
              <p className="flex-1">{renderInlineBold(line.replace(/^[-*•]\s+/, ''))}</p>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(line)) {
          const match = line.match(/^(\d+\.)\s+(.*)$/);
          if (match) {
            return (
              <div key={idx} className="flex gap-2 pl-1">
                <span className="text-[#35594A] font-semibold">{match[1]}</span>
                <p className="flex-1">{renderInlineBold(match[2])}</p>
              </div>
            );
          }
        }
        if (line === '---') {
          return <hr key={idx} className="border-[#EDE6DC] my-2" />;
        }

        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
};
