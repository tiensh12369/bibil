import React, { useMemo, useState } from 'react';
import { Copy, Check, Share2, Sparkles, Loader2, KeyRound } from 'lucide-react';
import { Cycle, ObservationLog, WeeklyPromise } from '../types';
import { buildAIAnalysisPrompt, runGeminiAnalysis } from '../utils/ai';
import { BottomSheet } from './BottomSheet';
import { SimpleMarkdown } from './SimpleMarkdown';

interface AIAnalysisSheetProps {
  open: boolean;
  onClose: () => void;
  cycle: Cycle;
  logs: ObservationLog[];
  promises: WeeklyPromise[];
  scope: 'week1' | 'full14';
  apiKey: string;
  onSaveApiKey: (key: string) => void;
  onSaveReport: (scope: 'week1' | 'full14', markdown: string) => void;
}

export const AIAnalysisSheet: React.FC<AIAnalysisSheetProps> = ({
  open,
  onClose,
  cycle,
  logs,
  promises,
  scope,
  apiKey,
  onSaveApiKey,
  onSaveReport,
}) => {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [keyDraft, setKeyDraft] = useState(apiKey);

  const promptText = useMemo(
    () => buildAIAnalysisPrompt({ cycle, logs, promises, scope }),
    [cycle, logs, promises, scope]
  );

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('클립보드 복사에 실패했어요. 아래 텍스트를 직접 복사해 주세요.');
    }
  };

  const handleSharePrompt = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `비빌구석 ${cycle.cycleNumber}회차 AI 분석 프롬프트`,
          text: promptText,
        });
      } catch {
        // user cancelled share
      }
    } else {
      handleCopyPrompt();
    }
  };

  const handleRunInApp = async () => {
    const activeKey = (keyDraft || apiKey).trim();
    if (!activeKey) {
      setShowKeyInput(true);
      return;
    }
    if (activeKey !== apiKey) {
      onSaveApiKey(activeKey);
    }
    setLoading(true);
    setError(null);
    try {
      const markdown = await runGeminiAnalysis(activeKey, promptText);
      setResult(markdown);
      onSaveReport(scope, markdown);
    } catch (err) {
      setError(err instanceof Error ? err.message : '분석 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={scope === 'week1' ? '1주차 AI 중간 분석' : '14일 루프 AI 심층 분석'}
    >
      <div className="space-y-4 pb-3">
        <p className="text-xs leading-relaxed text-[#78716C]">
          훈계나 채찍질 없이, 내 기록({logs.length}건) 속{' '}
          <strong className="text-[#292524]">감정-행동 패턴 · 자책 트리거 · 나를 지켜낸 증거</strong>를
          따뜻하게 정리해 줘요.
        </p>

        {/* 방법 1: 원클릭 복사 / 공유 (무료) */}
        <div className="rounded-2xl bg-white border border-[#EDE6DC] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#292524]">
              방법 1. 평소 쓰는 AI 앱에 붙여넣기 (무료)
            </span>
          </div>
          <p className="text-[11px] text-[#78716C]">
            비판단 전용 프롬프트와 내 기록을 한 번에 복사해 Gemini · ChatGPT · Claude에 붙여넣으세요.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="py-2.5 rounded-xl bg-[#F3EDE4] text-[#292524] text-xs font-semibold flex items-center justify-center gap-1.5 active:bg-[#E7DDD0]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#35594A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '복사 완료!' : '프롬프트 복사'}</span>
            </button>
            <button
              type="button"
              onClick={handleSharePrompt}
              className="py-2.5 rounded-xl bg-[#F3EDE4] text-[#292524] text-xs font-semibold flex items-center justify-center gap-1.5 active:bg-[#E7DDD0]"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>모바일 공유</span>
            </button>
          </div>
        </div>

        {/* 방법 2: 앱 내 Gemini API 바로 분석 */}
        <div className="rounded-2xl bg-[#E6EFE9]/60 border border-[#C5DDD0] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#28483B]">방법 2. 앱 안에서 바로 AI 분석</span>
            <button
              type="button"
              onClick={() => setShowKeyInput((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] text-[#35594A] underline"
            >
              <KeyRound className="w-3 h-3" />
              <span>{apiKey ? 'API 키 변경' : 'Gemini 키 입력'}</span>
            </button>
          </div>

          {showKeyInput && (
            <div className="space-y-1.5">
              <input
                type="password"
                value={keyDraft}
                onChange={(e) => setKeyDraft(e.target.value)}
                placeholder="AIza... (이 기기 브라우저에만 안전하게 저장돼요)"
                className="w-full rounded-xl bg-white border border-[#C5DDD0] px-3 py-2 text-xs focus:outline-none focus:border-[#35594A]"
              />
            </div>
          )}

          <button
            type="button"
            disabled={loading || logs.length === 0}
            onClick={handleRunInApp}
            className="w-full py-3 rounded-xl bg-[#35594A] text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-[0.99]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>내 기록을 다정하게 읽는 중...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Gemini로 바로 분석 받기</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-[#FEE2E2] text-[#991B1B] px-3.5 py-2.5 text-xs">
            {error}
          </div>
        )}

        {/* 생성된 리포트 표시 */}
        {result && (
          <div className="rounded-2xl bg-white border border-[#EDE6DC] p-4 space-y-2">
            <div className="text-xs font-bold text-[#C26D3A]">
              AI 분석 리포트 (내 패턴 탭에 자동 저장됨)
            </div>
            <SimpleMarkdown text={result} />
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
