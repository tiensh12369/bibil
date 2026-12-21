import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles, Trash2, X, Pencil } from 'lucide-react';
import { EMOTIONS, ObservationLog } from '../types';
import { QuickInputBar } from './QuickInputBar';
import { CampfireGlow } from './CampfireGlow';

interface ObserveViewProps {
  cycleNumber: number;
  currentDay: number;
  logs: ObservationLog[];
  quickChips: string[];
  hapticEnabled: boolean;
  onAddLog: (payload: { rawText: string; reframedText?: string; emotions: string[] }) => void;
  onEditLog: (log: ObservationLog) => void;
  onDeleteLog: (id: string) => void;
  onUpdateQuickChips: (chips: string[]) => void;
  onRestartDay1: () => void;
  onOpenPlanWizard: () => void;
}

const DAILY_GUIDES = [
  '열심히 살지 마세요. 지금 있는 그대로가 가장 정확한 데이터예요.',
  '행동뿐만 아니라 사소한 기분·감정도 같이 남겨두면 패턴이 보여요.',
  '판단을 멈춰야 진짜 내가 보입니다. "게으르다" 대신 "그렇게 생각했다"로.',
  '무슨 기분인지 모르겠으면 그냥 "모르겠음"을 눌러도 충분해요.',
  '누워서 폰만 보며 기록해도 괜찮아요. 접근성이 제일 중요하니까요.',
  '기록이 쌓일수록 내가 어떤 감정에 약한지 조금씩 드러나기 시작해요.',
  '7일 관찰 마지막 날! 이제 나만의 데이터로 2주차 약속을 만들어 볼까요?',
];

export const ObserveView: React.FC<ObserveViewProps> = ({
  cycleNumber,
  currentDay,
  logs,
  quickChips,
  hapticEnabled,
  onAddLog,
  onEditLog,
  onDeleteLog,
  onUpdateQuickChips,
  onRestartDay1,
  onOpenPlanWizard,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [restartPromptDismissed, setRestartPromptDismissed] = useState(false);
  const todayLogs = logs.filter((l) => l.dayNumber === currentDay);
  const showBanner = currentDay >= 7 && !bannerDismissed;
  const showRestartDay1Prompt = currentDay >= 2 && logs.length === 0 && !restartPromptDismissed;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [todayLogs.length]);

  const guide = DAILY_GUIDES[Math.min(Math.max(currentDay - 1, 0), DAILY_GUIDES.length - 1)];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* 상단 컴팩트 헤더 */}
      <header className="px-5 pt-safe pb-3 border-b border-[#EDE6DC] bg-[#FAF7F2]">
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-[#FDE68A]/60 text-[#92400E] text-xs font-bold">
              관찰 {currentDay}/7일
            </span>
            {cycleNumber > 1 && (
              <span className="text-[11px] font-medium text-[#A8A29E]">{cycleNumber}번째 루프</span>
            )}
            <span className="text-xs text-[#78716C]">총 {logs.length}건</span>
          </div>
          {((currentDay < 7 && logs.length >= 3) || (currentDay >= 7 && bannerDismissed)) && (
            <button
              type="button"
              onClick={onOpenPlanWizard}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#35594A] text-white text-xs font-semibold active:scale-95 transition"
            >
              <span>파악·계획</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <p className="mt-2 text-[13px] leading-snug text-[#57534E]">{guide}</p>
      </header>

      {/* 중앙 채팅형 타임라인 */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {showRestartDay1Prompt && (
          <div className="rounded-2xl bg-white border border-[#DFD5C7] p-4 space-y-2.5 shadow-[0_1px_2px_rgba(41,37,36,0.03)]">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#292524]">
                아직 첫 기록이 없어요. 오늘을 Day 1로 시작할까요?
              </p>
              <p className="text-[11px] leading-relaxed text-[#78716C]">
                아무것도 안 적은 날도 괜찮은 데이터지만, 오늘부터 새로 1일차로 시작하셔도 좋아요.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onRestartDay1}
                className="py-2 rounded-xl bg-[#C26D3A] text-white text-xs font-semibold active:scale-[0.99]"
              >
                오늘을 Day 1로 시작
              </button>
              <button
                type="button"
                onClick={() => setRestartPromptDismissed(true)}
                className="py-2 rounded-xl bg-[#F3EDE4] text-[#57534E] text-xs font-medium active:bg-[#E7DDD0]"
              >
                Day {currentDay}로 이어가기
              </button>
            </div>
          </div>
        )}

        {showBanner && (
          <div className="rounded-2xl bg-[#E6EFE9] border border-[#C5DDD0] p-4 flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#35594A]">7일 관찰이 모였어요!</p>
              <p className="text-xs text-[#35594A]/80 mt-0.5">
                오늘 더 기록하거나, 준비됐을 때 2주차 약속을 세워볼까요?
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenPlanWizard}
                className="px-3 py-2 rounded-xl bg-[#35594A] text-white text-xs font-semibold"
              >
                시작하기
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="배너 닫고 오늘 더 관찰하기"
                className="p-1.5 rounded-lg text-[#35594A]/70 active:bg-[#C5DDD0]/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {todayLogs.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <CampfireGlow size="md" intensity={logs.length} />
            <p className="text-sm font-medium text-[#57534E]">
              Day {currentDay} 모닥불 앞, 잠복 수사 대기 중
            </p>
            <p className="text-xs text-[#8C8277] leading-relaxed">
              방금 일어난 일, 먹은 것, 스쳐간 기분을
              <br />
              아래에서 1초 만에 남겨보세요.
            </p>
          </div>
        ) : (
          todayLogs.map((log) => {
            const time = new Date(log.createdAt).toLocaleTimeString('ko-KR', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            });
            return (
              <div
                key={log.id}
                className="group rounded-2xl bg-white border border-[#EDE6DC] px-4 py-3 shadow-[0_1px_2px_rgba(41,37,36,0.03)]"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-medium text-[#A8A29E]">{time}</span>
                  <div className="flex items-center gap-0.5 -mr-1">
                    <button
                      type="button"
                      onClick={() => onEditLog(log)}
                      aria-label="수정"
                      className="p-1 text-[#C4B9AC] hover:text-[#57534E]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteLog(log.id)}
                      aria-label="삭제"
                      className="p-1 text-[#C4B9AC] hover:text-[#991B1B]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {log.reframedText ? (
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#35594A]">
                      <Sparkles className="w-3 h-3" />
                      <span>관찰 데이터로 변환됨</span>
                    </div>
                    <p className="text-[14px] leading-relaxed text-[#292524]">
                      {log.reframedText}
                    </p>
                    <p className="text-[11px] text-[#A8A29E] line-through">{log.rawText}</p>
                  </div>
                ) : (
                  <p className="text-[14px] leading-relaxed text-[#292524] whitespace-pre-wrap">
                    {log.rawText}
                  </p>
                )}

                {log.emotions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {log.emotions.map((emId) => {
                      const info = EMOTIONS.find((e) => e.id === emId);
                      return (
                        <span
                          key={emId}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border ${
                            info?.color ?? 'bg-[#F3EDE4] text-[#57534E] border-[#E7DDD0]'
                          }`}
                        >
                          <span>{info?.emoji}</span>
                          <span>{emId}</span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 하단 고정 입력 바 */}
      <QuickInputBar
        quickChips={quickChips}
        hapticEnabled={hapticEnabled}
        onUpdateQuickChips={onUpdateQuickChips}
        onSubmit={onAddLog}
      />
    </div>
  );
};
