import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, PhoneCall, HeartHandshake, Zap, Plus, X } from 'lucide-react';
import { EMOTIONS } from '../types';
import { detectCrisis, detectJudgment, ReframeSuggestion } from '../utils/reframe';
import { BottomSheet } from './BottomSheet';
import { HorizontalScrollRow } from './HorizontalScrollRow';
import { triggerHaptic } from '../utils/haptics';

interface QuickInputBarProps {
  quickChips: string[];
  hapticEnabled: boolean;
  placeholder?: string;
  onUpdateQuickChips?: (chips: string[]) => void;
  onSubmit: (payload: { rawText: string; reframedText?: string; emotions: string[] }) => void;
}

export const QuickInputBar: React.FC<QuickInputBarProps> = ({
  quickChips,
  hapticEnabled,
  placeholder = '지금 뭘 했나요? 기분·욕도 괜찮아요',
  onUpdateQuickChips,
  onSubmit,
}) => {
  const [text, setText] = useState('');
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [showQuickChips, setShowQuickChips] = useState(false);
  const [editChipsOpen, setEditChipsOpen] = useState(false);
  const [newChipText, setNewChipText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  }, [text]);
  const [pendingReframe, setPendingReframe] = useState<{
    rawText: string;
    emotions: string[];
    suggestion: ReframeSuggestion;
  } | null>(null);
  const [pendingCrisis, setPendingCrisis] = useState<{
    rawText: string;
    emotions: string[];
  } | null>(null);

  const toggleEmotion = (id: string) => {
    triggerHaptic(10, hapticEnabled);
    setSelectedEmotions((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const appendQuickChip = (chip: string) => {
    triggerHaptic(10, hapticEnabled);
    setText((prev) => (prev.trim() ? `${prev.trim()} · ${chip}` : chip));
  };

  const finalizeSubmit = (rawText: string, emotions: string[], reframedText?: string) => {
    triggerHaptic(16, hapticEnabled);
    onSubmit({ rawText, reframedText, emotions });
    setText('');
    setSelectedEmotions([]);
    setPendingReframe(null);
    setPendingCrisis(null);
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed && selectedEmotions.length === 0) return;

    const finalText = trimmed || `지금 기분: ${selectedEmotions.join(', ')}`;

    if (detectCrisis(finalText)) {
      triggerHaptic([20, 40, 20], hapticEnabled);
      setPendingCrisis({
        rawText: finalText,
        emotions: selectedEmotions.length > 0 ? selectedEmotions : ['우울'],
      });
      return;
    }

    const suggestion = detectJudgment(finalText);
    if (suggestion) {
      setPendingReframe({
        rawText: finalText,
        emotions: selectedEmotions,
        suggestion,
      });
      return;
    }
    finalizeSubmit(finalText, selectedEmotions);
  };

  return (
    <>
      <div className="border-t border-[#E7DDD0] bg-[#FAF7F2]/95 backdrop-blur px-3.5 pt-2.5 pb-2.5">
        {/* 감정 칩 */}
        <HorizontalScrollRow className="gap-1.5 pb-2">
          {EMOTIONS.map((em) => {
            const active = selectedEmotions.includes(em.id);
            return (
              <button
                key={em.id}
                type="button"
                onClick={() => toggleEmotion(em.id)}
                className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                  active
                    ? `${em.color} ring-1 ring-current`
                    : 'bg-white text-[#57534E] border-[#E7DDD0]'
                }`}
              >
                <span>{em.emoji}</span>
                <span>{em.label}</span>
              </button>
            );
          })}
        </HorizontalScrollRow>

        {/* 원탭 상황 퀵칩 (토글로 접고 펴기 가능 + 우측 ✎ 편집 버튼 고정) */}
        {showQuickChips && (
          <div className="flex items-center gap-1.5 pb-2">
            <div className="flex-1 min-w-0">
              <HorizontalScrollRow className="gap-1.5">
                {quickChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => appendQuickChip(chip)}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-[#F3EDE4] text-[#6B5E51] text-[11px] font-medium active:bg-[#E7DDD0]"
                  >
                    + {chip}
                  </button>
                ))}
              </HorizontalScrollRow>
            </div>
            {onUpdateQuickChips && (
              <button
                type="button"
                onClick={() => setEditChipsOpen(true)}
                className="shrink-0 px-2.5 py-1 rounded-lg border border-dashed border-[#C4B9AC] text-[#78716C] text-[11px] font-medium active:bg-[#F3EDE4]"
              >
                ✎ 편집
              </button>
            )}
          </div>
        )}

        {/* 입력창 */}
        <form onSubmit={handleSend} className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(10, hapticEnabled);
              setShowQuickChips((v) => !v);
            }}
            aria-label="빠른 상황 문구 열기"
            title="빠른 상황 문구"
            className={`shrink-0 w-10 h-10 rounded-2xl border flex items-center justify-center transition ${
              showQuickChips
                ? 'bg-[#FDE68A]/70 border-[#F59E0B] text-[#92400E]'
                : 'bg-white border-[#DFD5C7] text-[#78716C]'
            }`}
          >
            <Zap className="w-4 h-4" />
          </button>
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={placeholder}
            className="flex-1 resize-none max-h-24 no-scrollbar rounded-2xl bg-white border border-[#DFD5C7] px-3.5 py-2.5 text-[14px] leading-snug text-[#292524] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#C26D3A]"
          />
          <button
            type="submit"
            disabled={!text.trim() && selectedEmotions.length === 0}
            aria-label="기록 남기기"
            className="shrink-0 w-10 h-10 rounded-2xl bg-[#C26D3A] text-white flex items-center justify-center disabled:opacity-35 active:scale-95 transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* S03. 비판단 변환 바텀시트 */}
      <BottomSheet
        open={Boolean(pendingReframe)}
        onClose={() => {
          if (pendingReframe) {
            finalizeSubmit(pendingReframe.rawText, pendingReframe.emotions);
          }
        }}
        title="잠깐, 판단 대신 관찰 데이터로 남길까요?"
      >
        {pendingReframe && (
          <div className="space-y-4 pb-2">
            <p className="text-xs leading-relaxed text-[#78716C]">
              스스로를 판단하면 데이터가 왜곡되고 나랑 멀어져요. 부정적인 생각이 드는 것도
              자연스러운 감정이니, <strong className="text-[#292524]">'그런 생각이 들었다'</strong>로
              바꿔 기록해 둘 수 있어요.
            </p>

            <div className="rounded-2xl bg-[#F3EDE4]/70 p-3.5 space-y-1">
              <span className="text-[11px] font-medium text-[#78716C]">내가 쓴 원문</span>
              <p className="text-sm text-[#57534E]">{pendingReframe.rawText}</p>
            </div>

            <div className="rounded-2xl bg-[#E6EFE9] border border-[#C5DDD0] p-3.5 space-y-1.5">
              <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#35594A]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>관찰 데이터 변환 제안</span>
              </div>
              <p className="text-sm font-medium text-[#1F3A2E] leading-relaxed">
                {pendingReframe.suggestion.reframedText}
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  finalizeSubmit(
                    pendingReframe.rawText,
                    pendingReframe.emotions,
                    pendingReframe.suggestion.reframedText
                  )
                }
                className="w-full py-3.5 rounded-2xl bg-[#35594A] text-white text-sm font-semibold active:scale-[0.99]"
              >
                관찰 데이터로 저장하기
              </button>
              <button
                type="button"
                onClick={() => finalizeSubmit(pendingReframe.rawText, pendingReframe.emotions)}
                className="w-full py-3 rounded-2xl bg-white border border-[#E7DDD0] text-[#57534E] text-sm font-medium active:bg-[#F3EDE4]"
              >
                그냥 원문대로 저장하기
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
      {/* 위기 신호 감지 시 전문가 도움 안내 바텀시트 */}
      <BottomSheet
        open={Boolean(pendingCrisis)}
        onClose={() => setPendingCrisis(null)}
        title="지금 많이 힘드시죠. 혼자 버티지 않아도 돼요."
      >
        {pendingCrisis && (
          <div className="space-y-4 pb-2">
            <div className="rounded-2xl bg-[#E8EEF5] border border-[#CBD8E6] p-4 space-y-2 text-xs leading-relaxed text-[#243B53]">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#102A43]">
                <HeartHandshake className="w-4 h-4" />
                <span>전문가의 도움을 받는 것도 아주 훌륭한 전략이에요</span>
              </div>
              <p>
                너무 한계까지 밀어붙이며 혼자 고통 속에 있지 않아도 괜찮습니다.
                지금 당장 마음을 털어놓을 수 있는 24시간 무료 상담 창구가 열려 있어요.
              </p>
            </div>

            <div className="space-y-2">
              <a
                href="tel:109"
                className="w-full py-3.5 px-4 rounded-2xl bg-[#35594A] text-white text-sm font-bold flex items-center justify-between active:scale-[0.99]"
              >
                <span className="inline-flex items-center gap-2">
                  <PhoneCall className="w-4 h-4" />
                  <span>자살예방 상담전화 109</span>
                </span>
                <span className="text-xs font-medium opacity-90">24시간 무료</span>
              </a>
              <a
                href="tel:1577-0199"
                className="w-full py-3 px-4 rounded-2xl bg-white border border-[#DFD5C7] text-[#292524] text-xs font-semibold flex items-center justify-between active:bg-[#F3EDE4]"
              >
                <span className="inline-flex items-center gap-2">
                  <PhoneCall className="w-3.5 h-3.5 text-[#35594A]" />
                  <span>정신건강 상담전화 1577-0199</span>
                </span>
                <span className="text-[11px] text-[#78716C]">24시간</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => finalizeSubmit(pendingCrisis.rawText, pendingCrisis.emotions)}
              className="w-full py-2.5 text-xs text-[#78716C] underline"
            >
              지금 든 마음만 조용히 기록해 두기
            </button>
          </div>
        )}
      </BottomSheet>
      {/* 나만의 상황 퀵칩 편집 바텀시트 */}
      <BottomSheet
        open={editChipsOpen}
        onClose={() => setEditChipsOpen(false)}
        title="나만의 빠른 문구 편집"
      >
        <div className="space-y-4 pb-2">
          <p className="text-xs text-[#78716C]">
            자주 하는 행동을 넣어두면 탭 한 번으로 1초 만에 기록할 수 있어요.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={newChipText}
              onChange={(e) => setNewChipText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newChipText.trim() && onUpdateQuickChips) {
                  e.preventDefault();
                  const next = newChipText.trim();
                  if (!quickChips.includes(next)) {
                    onUpdateQuickChips([...quickChips, next]);
                  }
                  setNewChipText('');
                }
              }}
              placeholder="예: 커피 마심, 릴스 봄, 낮잠"
              className="flex-1 rounded-xl bg-white border border-[#DFD5C7] px-3 py-2.5 text-xs focus:outline-none focus:border-[#C26D3A]"
            />
            <button
              type="button"
              onClick={() => {
                const next = newChipText.trim();
                if (!next || !onUpdateQuickChips) return;
                if (!quickChips.includes(next)) {
                  onUpdateQuickChips([...quickChips, next]);
                }
                setNewChipText('');
              }}
              className="px-3.5 py-2.5 rounded-xl bg-[#C26D3A] text-white text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>추가</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {quickChips.map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F3EDE4] text-[#57534E] text-xs font-medium"
              >
                <span>{chip}</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateQuickChips?.(quickChips.filter((c) => c !== chip))
                  }
                  aria-label={`${chip} 삭제`}
                  className="text-[#A8A29E] hover:text-[#991B1B]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </BottomSheet>
    </>
  );
};
