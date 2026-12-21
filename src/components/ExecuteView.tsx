import React, { useRef, useState } from 'react';
import {
  Check,
  Timer,
  Flame,
  ArrowRight,
  MessageSquarePlus,
  Undo2,
  Trash2,
  Sparkles,
  Pencil,
} from 'lucide-react';
import { EMOTIONS, ObservationLog, WeeklyPromise } from '../types';
import { QuickInputBar } from './QuickInputBar';
import { BottomSheet } from './BottomSheet';
import { triggerHaptic } from '../utils/haptics';

interface ExecuteViewProps {
  cycleNumber: number;
  currentDay: number;
  trustCount: number;
  promises: WeeklyPromise[];
  todayLogs: ObservationLog[];
  quickChips: string[];
  hapticEnabled: boolean;
  onCompletePromise: (promiseId: string, note?: string, emotions?: string[]) => void;
  onUndoPromise: (promiseId: string) => void;
  onOpenTenSec: (promise?: WeeklyPromise) => void;
  onAddLog: (payload: {
    rawText: string;
    reframedText?: string;
    emotions: string[];
    logType?: 'observation' | 'skip_reason';
  }) => void;
  onEditLog: (log: ObservationLog) => void;
  onDeleteLog: (id: string) => void;
  onUpdateQuickChips: (chips: string[]) => void;
  onShowInfo: (msg: string) => void;
  onOpenWrapup: () => void;
  onOpenPlanEdit: () => void;
}

export const ExecuteView: React.FC<ExecuteViewProps> = ({
  cycleNumber,
  currentDay,
  trustCount,
  promises,
  todayLogs,
  quickChips,
  hapticEnabled,
  onCompletePromise,
  onUndoPromise,
  onOpenTenSec,
  onAddLog,
  onEditLog,
  onDeleteLog,
  onUpdateQuickChips,
  onShowInfo,
  onOpenWrapup,
  onOpenPlanEdit,
}) => {
  const [completingPromise, setCompletingPromise] = useState<WeeklyPromise | null>(null);
  const [completeNote, setCompleteNote] = useState('');
  const [completeEmotions, setCompleteEmotions] = useState<string[]>([]);

  const [skipPromise, setSkipPromise] = useState<WeeklyPromise | null>(null);
  const [skipNote, setSkipNote] = useState('');
  const [skipEmotions, setSkipEmotions] = useState<string[]>([]);

  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (promise: WeeklyPromise, e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx > 65) {
      triggerHaptic(18, hapticEnabled);
      setCompletingPromise(promise);
    } else if (dx < -65) {
      triggerHaptic(18, hapticEnabled);
      onOpenTenSec(promise);
    }
  };

  const confirmComplete = () => {
    if (!completingPromise) return;
    triggerHaptic(22, hapticEnabled);
    onCompletePromise(completingPromise.id, completeNote, completeEmotions);
    setCompletingPromise(null);
    setCompleteNote('');
    setCompleteEmotions([]);
  };

  const confirmSkipReason = () => {
    if (!skipPromise) return;
    triggerHaptic(14, hapticEnabled);
    onAddLog({
      rawText: `[${skipPromise.title}] 오늘은 못 함 — ${
        skipNote.trim() || '이유는 잘 모르겠지만 그냥 안 했다.'
      }`,
      emotions: skipEmotions,
      logType: 'skip_reason',
    });
    setSkipPromise(null);
    setSkipNote('');
    setSkipEmotions([]);
  };

  const execDay = Math.max(1, currentDay - 7);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* 상단 헤더 */}
      <header className="px-5 pt-safe pb-3 border-b border-[#EDE6DC] bg-[#FAF7F2]">
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-[#E6EFE9] text-[#35594A] text-xs font-bold">
              실행 {execDay}/7일
            </span>
            {cycleNumber > 1 && (
              <span className="text-[11px] font-medium text-[#A8A29E]">{cycleNumber}번째</span>
            )}
            <button
              type="button"
              onClick={() =>
                onShowInfo('약속 완료와 10초 룰로 나를 지켜낸 누적 횟수예요. 끊기지 않아요!')
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C26D3A] active:opacity-70"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>지킨 약속 {trustCount}번</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenWrapup}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold active:scale-95 transition ${
              currentDay >= 14
                ? 'bg-[#292524] text-white'
                : 'bg-[#F3EDE4] text-[#78716C] border border-[#E7DDD0]'
            }`}
          >
            <span>14일 회고</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className="mt-2 text-[12px] text-[#78716C]">
          이번 주만큼은 나와의 약속을 맨 위에 둬요. 죽어도 하기 싫으면 <strong>10초만</strong> 하고 멈추세요!
        </p>
      </header>

      {/* 중앙 약속 리스트 */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {promises.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#EDE6DC] p-6 text-center space-y-3">
            <p className="text-sm font-medium text-[#57534E]">아직 이번 주 약속이 없어요.</p>
            <button
              type="button"
              onClick={onOpenPlanEdit}
              className="px-4 py-2.5 rounded-xl bg-[#35594A] text-white text-xs font-semibold"
            >
              지난주 데이터로 약속 정하기
            </button>
          </div>
        ) : (
          promises.map((promise) => {
            const totalDone = promise.completedCount + promise.tenSecCount;
            const target = Math.max(promise.targetCount, 0);
            const pct = target > 0 ? Math.min(100, Math.round((totalDone / target) * 100)) : 100;

            return (
              <div
                key={promise.id}
                onTouchStart={handleTouchStart}
                onTouchEnd={(e) => handleTouchEnd(promise, e)}
                className="rounded-2xl bg-white border border-[#EDE6DC] p-4 space-y-3 shadow-[0_1px_2px_rgba(41,37,36,0.03)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[15px] font-bold text-[#292524]">{promise.title}</h3>
                    <p className="text-xs text-[#78716C] mt-0.5">
                      {target === 0
                        ? '이번 주는 쉬어가기 약속'
                        : `목표 주 ${target}회 · 완료 ${promise.completedCount}회 · 10초 룰 ${promise.tenSecCount}회`}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {promise.completedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic(12, hapticEnabled);
                          onUndoPromise(promise.id);
                        }}
                        title="최근 완료 1회 되돌리기"
                        aria-label="최근 완료 1회 되돌리기"
                        className="p-1.5 rounded-xl text-[#A8A29E] active:bg-[#F3EDE4]"
                      >
                        <Undo2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSkipPromise(promise)}
                      title="못 한 이유 관찰하기"
                      aria-label="못 한 이유 관찰하기"
                      className="p-1.5 rounded-xl text-[#A8A29E] active:bg-[#F3EDE4]"
                    >
                      <MessageSquarePlus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {target > 0 && (
                  <div className="h-1.5 rounded-full bg-[#F3EDE4] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#35594A] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(16, hapticEnabled);
                      setCompletingPromise(promise);
                    }}
                    className="py-2.5 rounded-xl bg-[#E6EFE9] text-[#28483B] text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <Check className="w-4 h-4" />
                    <span>약속 지켰어요</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(16, hapticEnabled);
                      onOpenTenSec(promise);
                    }}
                    className="py-2.5 rounded-xl bg-[#FEF3C7] text-[#92400E] text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <Timer className="w-4 h-4" />
                    <span>10초만 하기</span>
                  </button>
                </div>
              </div>
            );
          })
        )}

        {/* 자유 10초 타이머 카드 */}
        <button
          type="button"
          onClick={() => onOpenTenSec(undefined)}
          className="w-full rounded-2xl border border-dashed border-[#D6CCC0] bg-[#FAF7F2] px-4 py-3 flex items-center justify-between text-xs text-[#78716C] active:bg-[#F3EDE4]"
        >
          <span>약속에 없어도 지금 너무 하기 싫은 일이 있나요?</span>
          <span className="font-bold text-[#C26D3A]">자유 10초 룰 →</span>
        </button>

        <p className="text-center text-[11px] text-[#A8A29E] pt-1">
          팁: 약속 카드를 오른쪽 스와이프(완료) · 왼쪽 스와이프(10초만)
        </p>

        {/* 오늘 남긴 실행·감정 메모 */}
        {todayLogs.length > 0 && (
          <div className="pt-3 space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-bold text-[#78716C]">
                오늘 남긴 메모 ({todayLogs.length})
              </span>
            </div>
            {[...todayLogs].reverse().map((log) => {
              const time = new Date(log.createdAt).toLocaleTimeString('ko-KR', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              });
              return (
                <div
                  key={log.id}
                  className="rounded-2xl bg-white/90 border border-[#EDE6DC] px-3.5 py-2.5 space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] text-[#A8A29E]">
                    <div className="flex items-center gap-1.5">
                      <span>{time}</span>
                      {log.logType === 'ten_sec_stop' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] font-semibold">
                          {log.durationSec ?? 10}초 룰
                        </span>
                      )}
                      {log.logType === 'execution' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#E6EFE9] text-[#35594A] font-semibold">
                          약속 지킴
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onEditLog(log)}
                        aria-label="수정"
                        className="p-1 text-[#C4B9AC]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLog(log.id)}
                        aria-label="삭제"
                        className="p-1 text-[#C4B9AC]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {log.reframedText ? (
                    <div className="space-y-0.5">
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#35594A]">
                        <Sparkles className="w-3 h-3" />
                        <span>판단 → 관찰로 변환됨</span>
                      </div>
                      <p className="text-[13px] text-[#292524] leading-relaxed">
                        {log.reframedText}
                      </p>
                    </div>
                  ) : (
                    <p className="text-[13px] text-[#292524] leading-relaxed whitespace-pre-wrap">
                      {log.rawText}
                    </p>
                  )}

                  {log.emotions.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {log.emotions.map((emId) => {
                        const info = EMOTIONS.find((e) => e.id === emId);
                        return (
                          <span
                            key={emId}
                            className={`px-2 py-0.5 rounded-full text-[10px] border ${
                              info?.color ?? 'bg-[#F3EDE4] text-[#57534E] border-[#E7DDD0]'
                            }`}
                          >
                            {info?.emoji} {emId}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 하단 빠른 감정 메모 바 */}
      <QuickInputBar
        quickChips={quickChips}
        hapticEnabled={hapticEnabled}
        placeholder="실행하며 든 감정·메모 (욕도 괜찮아요)"
        onUpdateQuickChips={onUpdateQuickChips}
        onSubmit={(payload) => onAddLog(payload)}
      />

      {/* 약속 완료 감정 기록 바텀시트 */}
      <BottomSheet
        open={Boolean(completingPromise)}
        onClose={() => setCompletingPromise(null)}
        title="약속을 지켰어요! 지금 기분은 어때요?"
      >
        {completingPromise && (
          <div className="space-y-4 pb-2">
            <p className="text-xs text-[#78716C]">
              <strong className="text-[#292524]">{completingPromise.title}</strong> — 해내고 나니
              별 느낌이 없어도, 뿌듯해도, 귀찮았어도 다 좋아요.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {EMOTIONS.map((em) => {
                const active = completeEmotions.includes(em.id);
                return (
                  <button
                    key={em.id}
                    type="button"
                    onClick={() =>
                      setCompleteEmotions((prev) =>
                        prev.includes(em.id) ? prev.filter((x) => x !== em.id) : [...prev, em.id]
                      )
                    }
                    className={`px-2.5 py-1 rounded-full text-xs border ${
                      active ? `${em.color} font-semibold` : 'bg-white border-[#E7DDD0] text-[#57534E]'
                    }`}
                  >
                    {em.emoji} {em.label}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={completeNote}
              onChange={(e) => setCompleteNote(e.target.value)}
              placeholder="한 줄 메모 (비워둬도 돼요)"
              className="w-full rounded-xl bg-white border border-[#DFD5C7] px-3.5 py-3 text-sm focus:outline-none focus:border-[#35594A]"
            />
            <button
              type="button"
              onClick={confirmComplete}
              className="w-full py-3.5 rounded-2xl bg-[#35594A] text-white text-sm font-semibold"
            >
              신뢰 적립하고 완료하기 (+1)
            </button>
          </div>
        )}
      </BottomSheet>

      {/* 못 한 이유 관찰 바텀시트 */}
      <BottomSheet
        open={Boolean(skipPromise)}
        onClose={() => setSkipPromise(null)}
        title="못 한 데는 분명 이유가 있어요"
      >
        {skipPromise && (
          <div className="space-y-4 pb-2">
            <p className="text-xs text-[#78716C] leading-relaxed">
              그 이유가 얼마나 타당한지는 판단하지 마세요. 라면 먹고 졸렸든, 그냥 놀고 싶었든
              있는 그대로 적으면 엄청 좋은 데이터가 돼요.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {EMOTIONS.map((em) => {
                const active = skipEmotions.includes(em.id);
                return (
                  <button
                    key={em.id}
                    type="button"
                    onClick={() =>
                      setSkipEmotions((prev) =>
                        prev.includes(em.id) ? prev.filter((x) => x !== em.id) : [...prev, em.id]
                      )
                    }
                    className={`px-2.5 py-1 rounded-full text-xs border ${
                      active ? `${em.color} font-semibold` : 'bg-white border-[#E7DDD0] text-[#57534E]'
                    }`}
                  >
                    {em.emoji} {em.label}
                  </button>
                );
              })}
            </div>
            <textarea
              rows={3}
              value={skipNote}
              onChange={(e) => setSkipNote(e.target.value)}
              placeholder="예: 오후 3시에 하려다 괜히 불안해서 유튜브 봤다. 노니까 개꿀맛이었다."
              className="w-full rounded-xl bg-white border border-[#DFD5C7] p-3 text-sm focus:outline-none focus:border-[#C26D3A]"
            />
            <button
              type="button"
              onClick={confirmSkipReason}
              className="w-full py-3.5 rounded-2xl bg-[#292524] text-white text-sm font-semibold"
            >
              판단 없이 데이터로 남기기
            </button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
