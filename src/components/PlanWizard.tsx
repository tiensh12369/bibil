import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Minus, Sparkles, AlertCircle, Trash2 } from 'lucide-react';
import { EMOTIONS, ObservationLog } from '../types';
import { summarizeLogs } from '../utils/analytics';
import { BottomSheet } from './BottomSheet';

interface DraftPromise {
  id: string;
  title: string;
  baselineCount: number;
  targetCount: number;
  hadDiscomfortCheck: boolean;
}

function getObjectParticle(text: string): '을' | '를' {
  const trimmed = text.trim();
  if (!trimmed) return '를';
  const lastCode = trimmed.charCodeAt(trimmed.length - 1);
  if (lastCode >= 0xac00 && lastCode <= 0xd7a3) {
    return (lastCode - 0xac00) % 28 !== 0 ? '을' : '를';
  }
  return '를';
}

interface PlanWizardProps {
  logs: ObservationLog[];
  onBack: () => void;
  onOpenAI: () => void;
  onConfirmPlan: (
    items: {
      title: string;
      baselineCount: number;
      targetCount: number;
      hadDiscomfortCheck: boolean;
    }[]
  ) => void;
}

export const PlanWizard: React.FC<PlanWizardProps> = ({
  logs,
  onBack,
  onOpenAI,
  onConfirmPlan,
}) => {
  const summary = useMemo(() => summarizeLogs(logs), [logs]);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [drafts, setDrafts] = useState<DraftPromise[]>(() => {
    if (summary.baselineCandidates.length > 0) {
      return summary.baselineCandidates.slice(0, 3).map((c, idx) => ({
        id: `draft-${idx}`,
        title: c.title,
        baselineCount: c.count,
        targetCount: c.count,
        hadDiscomfortCheck: false,
      }));
    }
    return [
      {
        id: 'draft-default-1',
        title: '하루 1번 밥 챙겨 먹기',
        baselineCount: 3,
        targetCount: 3,
        hadDiscomfortCheck: false,
      },
      {
        id: 'draft-default-2',
        title: '밖에 나가서 10분 걷기',
        baselineCount: 1,
        targetCount: 1,
        hadDiscomfortCheck: false,
      },
    ];
  });

  const [newTitle, setNewTitle] = useState('');
  const [newBaseline, setNewBaseline] = useState(1);
  const [discomfortTarget, setDiscomfortTarget] = useState<DraftPromise | null>(null);

  const handleIncrement = (item: DraftPromise) => {
    if (item.targetCount >= 7) return;
    // 지난주 기준(baselineCount)을 넘기려 할 때 거부감 체크 게이트 발동!
    if (item.targetCount >= item.baselineCount && !item.hadDiscomfortCheck) {
      setDiscomfortTarget(item);
      return;
    }
    setDrafts((prev) =>
      prev.map((d) => (d.id === item.id ? { ...d, targetCount: Math.min(7, d.targetCount + 1) } : d))
    );
  };

  const handleDecrement = (item: DraftPromise) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === item.id ? { ...d, targetCount: Math.max(0, d.targetCount - 1) } : d))
    );
  };

  const handleAddDraft = () => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    setDrafts((prev) => [
      ...prev,
      {
        id: `draft-${Date.now()}`,
        title: trimmed,
        baselineCount: newBaseline,
        targetCount: newBaseline,
        hadDiscomfortCheck: false,
      },
    ]);
    setNewTitle('');
    setNewBaseline(1);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#FAF7F2]">
      {/* 상단 헤더 */}
      <header className="px-5 pt-safe pb-3 border-b border-[#EDE6DC]">
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => (step === 1 ? onBack() : setStep((step - 1) as 1 | 2))}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#78716C] py-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{step === 1 ? '관찰로 돌아가기' : '이전'}</span>
          </button>
          <span className="text-xs font-bold text-[#35594A]">파악 · 계획 ({step}/3)</span>
        </div>
        <div className="mt-2.5 flex gap-1.5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition ${
                s <= step ? 'bg-[#35594A]' : 'bg-[#E7DDD0]'
              }`}
            />
          ))}
        </div>
      </header>

      {/* 본문 */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
        {step === 1 && (
          <>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-[#292524]">지난 7일, 나만의 데이터</h2>
              <p className="text-xs leading-relaxed text-[#78716C]">
                조금 슬퍼져도 괜찮아요. 아무에게도 말하지 않은 감정까지 담긴, 오롯이 나만 가질 수 있는
                정확한 데이터예요.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-white border border-[#EDE6DC] p-3.5 text-center">
                <div className="text-2xl font-bold text-[#C26D3A]">{summary.totalLogs}</div>
                <div className="text-[11px] text-[#78716C] mt-0.5">관찰 기록</div>
              </div>
              <div className="rounded-2xl bg-white border border-[#EDE6DC] p-3.5 text-center">
                <div className="text-2xl font-bold text-[#35594A]">{summary.activeDays}일</div>
                <div className="text-[11px] text-[#78716C] mt-0.5">기록한 날</div>
              </div>
              <div className="rounded-2xl bg-white border border-[#EDE6DC] p-3.5 text-center">
                <div className="text-2xl font-bold text-[#292524]">{summary.reframedCount}</div>
                <div className="text-[11px] text-[#78716C] mt-0.5">판단 멈춤</div>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#EDE6DC] p-4 space-y-3">
              <h3 className="text-sm font-semibold text-[#292524]">자주 느낀 감정</h3>
              {summary.emotionStats.length === 0 ? (
                <p className="text-xs text-[#A8A29E]">감정 태그가 아직 없어요. 다음 주엔 감정 칩도 콕 눌러보세요.</p>
              ) : (
                <div className="space-y-2.5">
                  {summary.emotionStats.slice(0, 5).map((stat) => {
                    const info = EMOTIONS.find((e) => e.id === stat.emotion);
                    return (
                      <div key={stat.emotion} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-[#292524]">
                            {info?.emoji} {stat.emotion}
                          </span>
                          <span className="text-[#78716C]">
                            {stat.count}회 ({stat.ratio}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F3EDE4] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#C26D3A]"
                            style={{ width: `${stat.ratio}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-[#292524]">감정과 행동의 연결고리</h2>
              <p className="text-xs leading-relaxed text-[#78716C]">
                내가 어떤 감정일 때 어떤 행동을 하는지 알면, 자책 대신 이해하고 대처할 수 있게 돼요.
              </p>
            </div>

            {summary.patterns.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#EDE6DC] p-5 text-center text-xs text-[#78716C]">
                감정 태그가 붙은 기록이 더 쌓이면 패턴이 자동으로 정리돼요.
              </div>
            ) : (
              <div className="space-y-3">
                {summary.patterns.map((p) => {
                  const info = EMOTIONS.find((e) => e.id === p.emotion);
                  return (
                    <div key={p.emotion} className="rounded-2xl bg-white border border-[#EDE6DC] p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            info?.color ?? 'bg-[#F3EDE4] text-[#57534E] border-[#E7DDD0]'
                          }`}
                        >
                          {info?.emoji} {p.emotion}일 때
                        </span>
                        <span className="text-[11px] text-[#A8A29E]">{p.count}회</span>
                      </div>
                      <ul className="space-y-1.5 text-xs text-[#57534E]">
                        {p.sampleActivities.map((act, idx) => (
                          <li key={idx} className="leading-relaxed">
                            • {act}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={onOpenAI}
              className="w-full rounded-2xl bg-[#F3EDE4] border border-[#DFD5C7] p-4 flex items-center justify-between text-left active:bg-[#E7DDD0]"
            >
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A5226]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI에게 1주차 패턴 중간 분석 맡기기</span>
                </div>
                <p className="text-[11px] text-[#78716C]">
                  인앱 분석 또는 프롬프트 원클릭 복사로 깊이 들여다볼 수 있어요
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#9A5226] shrink-0" />
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-[#292524]">2주차 약속: 지난주 그대로만</h2>
              <p className="text-xs leading-relaxed text-[#78716C]">
                이상과 현실의 갭이 클 때 멘탈이 흔들려요. 이번 7일은{' '}
                <strong className="text-[#292524]">지난주에 실제로 해낸 수준 그대로</strong>를
                약속으로 삼아 신뢰를 쌓아봐요.
              </p>
            </div>

            <div className="space-y-2.5">
              {drafts.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#EDE6DC] p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#292524]">{item.title}</p>
                      <p className="text-[11px] text-[#78716C]">
                        지난주 실제: 주 {item.baselineCount}회
                        {item.targetCount === 0 && ' · 이번 주엔 쉬어가기'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDrafts((prev) => prev.filter((d) => d.id !== item.id))}
                      aria-label="약속 삭제"
                      className="p-1 text-[#C4B9AC]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-[#F3EDE4]">
                    <span className="text-xs text-[#57534E]">이번 주 약속 횟수</span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleDecrement(item)}
                        aria-label="횟수 줄이기"
                        className="w-8 h-8 rounded-xl bg-[#F3EDE4] flex items-center justify-center active:bg-[#E7DDD0]"
                      >
                        <Minus className="w-4 h-4 text-[#57534E]" />
                      </button>
                      <span className="w-12 text-center text-sm font-bold text-[#292524]">
                        주 {item.targetCount}회
                      </span>
                      <button
                        type="button"
                        onClick={() => handleIncrement(item)}
                        aria-label="횟수 늘리기"
                        className="w-8 h-8 rounded-xl bg-[#F3EDE4] flex items-center justify-center active:bg-[#E7DDD0]"
                      >
                        <Plus className="w-4 h-4 text-[#57534E]" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 직접 약속 추가 */}
            <div className="rounded-2xl bg-[#F3EDE4]/70 p-3.5 space-y-2.5">
              <p className="text-xs font-semibold text-[#57534E]">직접 약속 추가하기 (지난주 기준)</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="예: 밤 12시 전에 눕기"
                  className="flex-1 rounded-xl bg-white border border-[#DFD5C7] px-3 py-2 text-xs focus:outline-none focus:border-[#C26D3A]"
                />
                <select
                  value={newBaseline}
                  onChange={(e) => setNewBaseline(Number(e.target.value))}
                  className="rounded-xl bg-white border border-[#DFD5C7] px-2 py-2 text-xs text-[#57534E]"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <option key={n} value={n}>
                      주 {n}회
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddDraft}
                  className="px-3 py-2 rounded-xl bg-[#292524] text-white text-xs font-semibold"
                >
                  추가
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* 하단 CTA */}
      <div className="px-5 pt-3 pb-safe border-t border-[#EDE6DC] bg-[#FAF7F2]">
        {step < 3 ? (
          <button
            type="button"
            onClick={() => setStep((step + 1) as 2 | 3)}
            className="w-full py-4 rounded-2xl bg-[#292524] text-white text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            <span>다음 단계로</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={drafts.length === 0}
            onClick={() =>
              onConfirmPlan(
                drafts.map(({ title, baselineCount, targetCount, hadDiscomfortCheck }) => ({
                  title,
                  baselineCount,
                  targetCount,
                  hadDiscomfortCheck,
                }))
              )
            }
            className="w-full py-4 rounded-2xl bg-[#35594A] text-white text-sm font-semibold disabled:opacity-40 active:scale-[0.99]"
          >
            이 약속으로 2주차 실행 시작하기
          </button>
        )}
      </div>

      {/* 거부감 체크 게이트 바텀시트 */}
      <BottomSheet
        open={Boolean(discomfortTarget)}
        onClose={() => setDiscomfortTarget(null)}
        title="잠깐! 거부감이 0.001%라도 드나요?"
      >
        {discomfortTarget && (
          <div className="space-y-4 pb-2">
            <div className="rounded-2xl bg-[#FEF3C7]/60 border border-[#FDE68A] p-3.5 flex gap-2.5 text-xs text-[#92400E] leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                <strong>{discomfortTarget.title}</strong>
                {getObjectParticle(discomfortTarget.title)} 지난주({discomfortTarget.baselineCount}
                회)보다 늘리려고 해요. 부담감이 조금이라도 생기면 뇌가 멈춰버려요.
              </p>
            </div>
            <p className="text-xs text-[#57534E] leading-relaxed">
              늘리는 건 <strong>"더 하고 싶어서 미쳐 죽을 것 같을 때"</strong>만 해도 늦지 않아요.
              지금 솔직한 마음이 어떤가요?
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setDiscomfortTarget(null)}
                className="w-full py-3.5 rounded-2xl bg-[#35594A] text-white text-sm font-semibold"
              >
                조금이라도 부담돼요 (주 {discomfortTarget.baselineCount}회 유지)
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrafts((prev) =>
                    prev.map((d) =>
                      d.id === discomfortTarget.id
                        ? {
                            ...d,
                            targetCount: Math.min(7, d.targetCount + 1),
                            hadDiscomfortCheck: true,
                          }
                        : d
                    )
                  );
                  setDiscomfortTarget(null);
                }}
                className="w-full py-3 rounded-2xl bg-white border border-[#E7DDD0] text-[#57534E] text-xs font-medium"
              >
                진짜 더 하고 싶어요! (못 채워도 좋은 데이터로 인정하고 +1)
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
