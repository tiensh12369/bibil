import React, { useEffect, useRef, useState } from 'react';
import { X, Flame } from 'lucide-react';
import { EMOTIONS, WeeklyPromise } from '../types';
import { triggerHaptic } from '../utils/haptics';
import { CampfireGlow } from './CampfireGlow';

interface TenSecTimerModalProps {
  open: boolean;
  promise?: WeeklyPromise;
  hapticEnabled: boolean;
  onClose: () => void;
  onSaveStop: (payload: {
    promiseId?: string;
    durationSec: number;
    note: string;
    emotions: string[];
  }) => void;
}

type Stage = 'ready' | 'running' | 'done' | 'log';

export const TenSecTimerModal: React.FC<TenSecTimerModalProps> = ({
  open,
  promise,
  hapticEnabled,
  onClose,
  onSaveStop,
}) => {
  const [stage, setStage] = useState<Stage>('ready');
  const [elapsed, setElapsed] = useState(0);
  const [stoppedAt, setStoppedAt] = useState(10);
  const [note, setNote] = useState('');
  const [emotions, setEmotions] = useState<string[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setStage('ready');
      setElapsed(0);
      setStoppedAt(10);
      setNote('');
      setEmotions([]);
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }
  }, [open]);

  useEffect(() => {
    if (stage !== 'running') return;

    // Wake Lock (지원 브라우저에서만 화면 꺼짐 방지)
    let wakeLock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    nav.wakeLock?.request('screen').then((lock) => {
      wakeLock = lock;
    }).catch(() => {});

    const started = Date.now();
    timerRef.current = window.setInterval(() => {
      const sec = Math.floor((Date.now() - started) / 1000);
      if (sec >= 10) {
        setElapsed(10);
        setStoppedAt(10);
        setStage('done');
        triggerHaptic([30, 50, 40], hapticEnabled);
        if (timerRef.current) window.clearInterval(timerRef.current);
      } else {
        setElapsed(sec);
      }
    }, 150);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      wakeLock?.release().catch(() => {});
    };
  }, [stage, hapticEnabled]);

  if (!open) return null;

  const remaining = Math.max(0, 10 - elapsed);

  const handleStopNow = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    const sec = Math.max(1, elapsed);
    setStoppedAt(sec);
    triggerHaptic(22, hapticEnabled);
    setStage('log');
  };

  const toggleEmotion = (id: string) => {
    triggerHaptic(10, hapticEnabled);
    setEmotions((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const handleConfirmLog = () => {
    triggerHaptic(25, hapticEnabled);
    onSaveStop({
      promiseId: promise?.id,
      durationSec: stoppedAt,
      note,
      emotions,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-[#1C1917] text-[#FAF7F2]">
      <div className="w-full max-w-[430px] h-[100dvh] flex flex-col justify-between px-6 pt-safe pb-safe">
        {/* 상단 바 */}
        <div className="flex items-center justify-between pt-3">
          <div className="inline-flex items-center gap-1.5 text-xs text-[#D6CCC0]">
            <Flame className="w-4 h-4 text-[#FBBF24]" />
            <span>10초 룰</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-2 -mr-2 rounded-full text-[#A8A29E] active:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 중앙 본문 */}
        <div className="my-auto text-center space-y-6">
          {promise && (
            <div className="inline-block px-3.5 py-1.5 rounded-full bg-white/10 text-xs font-medium text-[#FDE68A]">
              {promise.title}
            </div>
          )}

          {stage === 'ready' && (
            <div className="space-y-4">
              <div className="text-6xl font-bold tracking-tight text-[#FAF7F2]">10초</div>
              <p className="text-[15px] leading-relaxed text-[#D6CCC0]">
                지금 죽어도 하기 싫어도 괜찮아요.
                <br />딱 10초만 해보고 바로 멈출게요.
              </p>
              <p className="text-xs text-[#A8A29E]">
                더 하려고 애쓰지 마세요. 10초를 버틴 것만으로 충분해요.
              </p>
            </div>
          )}

          {stage === 'running' && (
            <div className="space-y-4">
              <div className="text-7xl font-bold tabular-nums text-[#FBBF24]">{remaining}</div>
              <p className="text-sm text-[#D6CCC0]">
                {elapsed}초째 버티는 중... 중간에 멈춰도 괜찮아요
              </p>
              <div className="w-56 mx-auto h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#FBBF24] transition-all duration-200"
                  style={{ width: `${(elapsed / 10) * 100}%` }}
                />
              </div>
            </div>
          )}

          {stage === 'done' && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <CampfireGlow size="lg" intensity={8} />
              </div>
              <h2 className="text-2xl font-bold">10초 완료! 멋있어요.</h2>
              <p className="text-sm leading-relaxed text-[#D6CCC0]">
                하기 싫은데도 나를 위해 10초를 해냈어요.
                <br />
                죄책감 없이 지금 과감하게 멈춰도 됩니다.
              </p>
            </div>
          )}

          {stage === 'log' && (
            <div className="text-left space-y-4">
              <div className="text-center space-y-1">
                <span className="inline-block px-3 py-1 rounded-full bg-[#35594A] text-xs font-semibold">
                  {stoppedAt}초 버티고 멋지게 멈춤
                </span>
                <p className="text-xs text-[#A8A29E]">
                  버티는 동안 어떤 마음이었나요? 욕을 적어도 돼요.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 justify-center">
                {EMOTIONS.map((em) => {
                  const active = emotions.includes(em.id);
                  return (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => toggleEmotion(em.id)}
                      className={`px-2.5 py-1 rounded-full text-xs border transition ${
                        active
                          ? 'bg-[#FDE68A] text-[#292524] border-[#FDE68A] font-semibold'
                          : 'bg-white/5 text-[#D6CCC0] border-white/15'
                      }`}
                    >
                      {em.emoji} {em.label}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="예: 진짜 하기 싫어서 욕 나왔는데 10초 하고 멈추니까 오히려 후련함"
                className="w-full rounded-2xl bg-white/10 border border-white/15 p-3.5 text-sm text-white placeholder:text-[#A8A29E] focus:outline-none focus:border-[#FBBF24]"
              />
            </div>
          )}
        </div>

        {/* 하단 엄지 영역 버튼 */}
        <div className="pb-5 space-y-2.5">
          {stage === 'ready' && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(18, hapticEnabled);
                setStage('running');
              }}
              className="w-full py-4 rounded-2xl bg-[#FBBF24] text-[#1C1917] font-bold text-[15px] active:scale-[0.99] transition"
            >
              10초 시작하기
            </button>
          )}

          {stage === 'running' && (
            <button
              type="button"
              onClick={handleStopNow}
              className="w-full py-4 rounded-2xl bg-white/15 text-[#FAF7F2] font-semibold text-[15px] active:bg-white/25"
            >
              지금 멈추기 ({Math.max(1, elapsed)}초 기록)
            </button>
          )}

          {stage === 'done' && (
            <>
              <button
                type="button"
                onClick={() => setStage('log')}
                className="w-full py-4 rounded-2xl bg-[#FBBF24] text-[#1C1917] font-bold text-[15px] active:scale-[0.99]"
              >
                10초 성공! 멋지게 여기서 멈추기
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 text-xs text-[#A8A29E]"
              >
                괜찮아서 조금 더 해볼게요 (닫기)
              </button>
            </>
          )}

          {stage === 'log' && (
            <button
              type="button"
              onClick={handleConfirmLog}
              className="w-full py-4 rounded-2xl bg-[#35594A] text-white font-semibold text-[15px] active:scale-[0.99]"
            >
              신뢰 적립하고 기록 남기기 (+1)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
