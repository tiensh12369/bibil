import React, { useMemo, useState } from 'react';
import { Gift, Sparkles, RotateCcw, PauseCircle, AlertTriangle, Check } from 'lucide-react';
import { Cycle, REWARD_SUGGESTIONS, WeeklyPromise } from '../types';
import { evaluateWrapupBranch } from '../utils/analytics';

interface WrapupViewProps {
  cycle: Cycle;
  promises: WeeklyPromise[];
  onToggleHighPerf: (value: boolean) => void;
  onAddReward: (title: string, meaningNote: string) => void;
  onOpenAI: () => void;
  onStartNextCycle: () => void;
  onPauseCycle: () => void;
}

export const WrapupView: React.FC<WrapupViewProps> = ({
  cycle,
  promises,
  onToggleHighPerf,
  onAddReward,
  onOpenAI,
  onStartNextCycle,
  onPauseCycle,
}) => {
  const branch = useMemo(
    () => evaluateWrapupBranch(promises, cycle.isHighPerformanceWeek),
    [promises, cycle.isHighPerformanceWeek]
  );

  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardMeaning, setRewardMeaning] = useState('');
  const [rewardSaved, setRewardSaved] = useState(false);

  const handleSaveReward = () => {
    if (!rewardTitle.trim()) return;
    onAddReward(rewardTitle, rewardMeaning);
    setRewardSaved(true);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#FAF7F2]">
      <header className="px-5 pt-safe pb-3 border-b border-[#EDE6DC]">
        <div className="pt-2 flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-full bg-[#FDE68A]/70 text-[#92400E] text-xs font-bold">
            14일 루프 마무리
          </span>
          <span className="text-xs font-semibold text-[#35594A]">지킨 약속 {cycle.trustCount}번</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
        {/* 고성능 주간 자가 체크 */}
        <label className="flex items-center justify-between gap-3 rounded-2xl bg-white border border-[#EDE6DC] px-4 py-3 cursor-pointer">
          <div>
            <p className="text-xs font-semibold text-[#292524]">
              이번 주 갑자기 할 일이 확 늘어서 몰아쳤나요?
            </p>
            <p className="text-[11px] text-[#78716C]">고성능 주간 방전 예방 가이드를 켜드려요</p>
          </div>
          <input
            type="checkbox"
            checked={cycle.isHighPerformanceWeek}
            onChange={(e) => onToggleHighPerf(e.target.checked)}
            className="w-5 h-5 accent-[#C26D3A]"
          />
        </label>

        {/* 분기별 피드백 카드 */}
        {branch === 'high_perf' && (
          <div className="rounded-2xl bg-[#FFEDD5] border border-[#FED7AA] p-4 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A3412]">
              <AlertTriangle className="w-4 h-4" />
              <span>고성능 주간 방전 경보!</span>
            </div>
            <p className="text-sm font-semibold text-[#7C2D12]">
              기반이 탄탄해져서 다 해내셨네요. 하지만 딱 1주일만!
            </p>
            <p className="text-xs leading-relaxed text-[#9A3412]/90">
              고성능 다음 주가 가장 위험한 구간이에요. 지치거나 우울한 신호가 미약하게라도 오면
              절대 무시하지 말고 다음 주 목표를 대폭 낮추세요. 그리고 오늘은 꼭 정성껏 보상해 주세요.
            </p>
          </div>
        )}

        {branch === 'achieved' && (
          <div className="rounded-2xl bg-[#E6EFE9] border border-[#C5DDD0] p-4 space-y-1.5">
            <p className="text-xs font-bold text-[#35594A]">14일 루프 완주 🎉</p>
            <p className="text-sm font-semibold text-[#1F3A2E]">
              약속을 지키느라 긴장하고 애썼어요. 꼭 보상을 해줘야 학습이 돼요!
            </p>
            <p className="text-xs leading-relaxed text-[#35594A]/85">
              끝내고 나면 "아 뭐야" 하고 넘기기 쉬운데, 그러면 스스로가 서운해해요.
              의도를 담아 의미를 부여하며 나를 챙겨주세요.
            </p>
          </div>
        )}

        {branch === 'missed' && (
          <div className="rounded-2xl bg-[#F3EDE4] border border-[#DFD5C7] p-4 space-y-1.5">
            <p className="text-xs font-bold text-[#6B5E51]">아주 소중한 데이터가 쌓였어요</p>
            <p className="text-sm font-semibold text-[#292524]">
              다 못 지켰다고 나를 판단할 하등의 이유가 없어요.
            </p>
            <p className="text-xs leading-relaxed text-[#57534E]">
              못 지킨 실제 수행치를 기준으로 다음 주 목표를 가볍게 낮추면 됩니다.
              아무것도 못 했다면 다음 주도 아무것도 안 하기로 하고, 이유만 관찰해 봐요.
            </p>
          </div>
        )}

        {/* 보상 의식 카드 */}
        <div className="rounded-2xl bg-white border border-[#EDE6DC] p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-sm font-bold text-[#292524]">
            <Gift className="w-4 h-4 text-[#C26D3A]" />
            <span>나에게 의미 부여하며 보상하기</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {REWARD_SUGGESTIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setRewardTitle(item);
                  setRewardSaved(false);
                }}
                className="px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#E7DDD0] text-[11px] text-[#57534E] active:bg-[#F3EDE4]"
              >
                {item}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={rewardTitle}
            onChange={(e) => {
              setRewardTitle(e.target.value);
              setRewardSaved(false);
            }}
            placeholder="보상 내용 (예: 혼자 야무지게 데이트하기)"
            className="w-full rounded-xl bg-[#FAF7F2] border border-[#DFD5C7] px-3 py-2.5 text-xs focus:outline-none focus:border-[#C26D3A]"
          />
          <input
            type="text"
            value={rewardMeaning}
            onChange={(e) => {
              setRewardMeaning(e.target.value);
              setRewardSaved(false);
            }}
            placeholder="의미 한 줄 (예: 노력한 나를 위해 깨끗한 공간을 선물해)"
            className="w-full rounded-xl bg-[#FAF7F2] border border-[#DFD5C7] px-3 py-2.5 text-xs focus:outline-none focus:border-[#C26D3A]"
          />
          <button
            type="button"
            disabled={!rewardTitle.trim() || rewardSaved}
            onClick={handleSaveReward}
            className="w-full py-2.5 rounded-xl bg-[#C26D3A] text-white text-xs font-semibold disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            {rewardSaved ? (
              <>
                <Check className="w-4 h-4" />
                <span>보상함에 저장했어요</span>
              </>
            ) : (
              <span>이 보상, 나를 위해 기록해 두기</span>
            )}
          </button>
        </div>

        {/* AI 심층 분석 CTA */}
        <button
          type="button"
          onClick={onOpenAI}
          className="w-full rounded-2xl bg-[#292524] text-[#FAF7F2] p-4 flex items-center justify-between text-left active:scale-[0.99] transition shadow-sm"
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FDE68A]">
              <Sparkles className="w-4 h-4" />
              <span>AI에게 14일 기록 분석 맡기기</span>
            </div>
            <p className="text-xs text-[#D6CCC0]">
              감정-행동 패턴, 자책 트리거, 나를 지켜낸 증거를 정리해 드려요
            </p>
          </div>
        </button>

        {/* 다음 루프 / 쉬어가기 */}
        <div className="grid grid-cols-2 gap-2.5 pt-1 pb-4">
          <button
            type="button"
            onClick={onStartNextCycle}
            className="py-3.5 rounded-2xl bg-[#35594A] text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.99]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>새 14일 루프 시작</span>
          </button>
          <button
            type="button"
            onClick={onPauseCycle}
            className="py-3.5 rounded-2xl bg-white border border-[#DFD5C7] text-[#57534E] text-xs font-semibold flex items-center justify-center gap-1.5 active:bg-[#F3EDE4]"
          >
            <PauseCircle className="w-4 h-4" />
            <span>잠시 쉬어가기</span>
          </button>
        </div>
      </div>
    </div>
  );
};
