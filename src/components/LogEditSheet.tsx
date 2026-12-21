import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { EMOTIONS, ObservationLog } from '../types';
import { BottomSheet } from './BottomSheet';

interface LogEditSheetProps {
  log: ObservationLog | null;
  onClose: () => void;
  onSave: (
    logId: string,
    patch: { rawText: string; emotions: string[]; createdAt: string; clearReframe?: boolean }
  ) => void;
}

function toTimeInputValue(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export const LogEditSheet: React.FC<LogEditSheetProps> = ({ log, onClose, onSave }) => {
  const [text, setText] = useState('');
  const [emotions, setEmotions] = useState<string[]>([]);
  const [timeStr, setTimeStr] = useState('12:00');

  useEffect(() => {
    if (!log) return;
    setText(log.reframedText || log.rawText);
    setEmotions(log.emotions);
    setTimeStr(toTimeInputValue(log.createdAt));
  }, [log]);

  if (!log) return null;

  const toggleEmotion = (id: string) => {
    setEmotions((prev) => (prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]));
  };

  const handleSave = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const [hh, mm] = timeStr.split(':').map(Number);
    const updatedDate = new Date(log.createdAt);
    if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
      updatedDate.setHours(hh, mm, 0, 0);
    }
    onSave(log.id, {
      rawText: trimmed,
      emotions,
      createdAt: updatedDate.toISOString(),
      clearReframe: Boolean(log.reframedText && trimmed !== log.reframedText),
    });
    onClose();
  };

  return (
    <BottomSheet open={Boolean(log)} onClose={onClose} title="기록 수정하기">
      <div className="space-y-4 pb-2">
        <div className="flex items-center justify-between rounded-xl bg-white border border-[#DFD5C7] px-3.5 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E]">
            <Clock className="w-4 h-4 text-[#C26D3A]" />
            <span>기록 시각</span>
          </span>
          <input
            type="time"
            value={timeStr}
            onChange={(e) => setTimeStr(e.target.value)}
            className="text-sm font-semibold text-[#292524] bg-transparent focus:outline-none"
          />
        </div>

        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-2xl bg-white border border-[#DFD5C7] p-3.5 text-sm leading-relaxed text-[#292524] focus:outline-none focus:border-[#C26D3A]"
        />

        <div className="flex flex-wrap gap-1.5">
          {EMOTIONS.map((em) => {
            const active = emotions.includes(em.id);
            return (
              <button
                key={em.id}
                type="button"
                onClick={() => toggleEmotion(em.id)}
                className={`px-2.5 py-1 rounded-full text-xs border transition ${
                  active
                    ? `${em.color} font-semibold ring-1 ring-current`
                    : 'bg-white text-[#57534E] border-[#E7DDD0]'
                }`}
              >
                {em.emoji} {em.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={!text.trim()}
          onClick={handleSave}
          className="w-full py-3.5 rounded-2xl bg-[#C26D3A] text-white text-sm font-semibold disabled:opacity-40"
        >
          수정 완료
        </button>
      </div>
    </BottomSheet>
  );
};
