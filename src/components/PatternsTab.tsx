import React, { useMemo, useRef, useState } from 'react';
import {
  Gift,
  Sparkles,
  PauseCircle,
  PlayCircle,
  Download,
  Upload,
  FlaskConical,
  KeyRound,
  RotateCcw,
  Moon,
  Sun,
} from 'lucide-react';
import {
  AIAnalysisReport,
  AppSettings,
  Cycle,
  EMOTIONS,
  ObservationLog,
  RewardRecord,
} from '../types';
import { summarizeLogs } from '../utils/analytics';
import { SimpleMarkdown } from './SimpleMarkdown';

interface PatternsTabProps {
  cycle: Cycle;
  currentDay: number;
  logs: ObservationLog[];
  rewards: RewardRecord[];
  aiReports: AIAnalysisReport[];
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onTogglePause: () => void;
  onSetSimulatedDay: (day: number | undefined) => void;
  onOpenAI: () => void;
  onLoadDemo: () => void;
  onExportJson: () => string;
  onImportJson: (json: string) => void;
  onResetAll: () => void;
}

export const PatternsTab: React.FC<PatternsTabProps> = ({
  cycle,
  currentDay,
  logs,
  rewards,
  aiReports,
  settings,
  onUpdateSettings,
  onTogglePause,
  onSetSimulatedDay,
  onOpenAI,
  onLoadDemo,
  onExportJson,
  onImportJson,
  onResetAll,
}) => {
  const summary = useMemo(() => summarizeLogs(logs), [logs]);
  const [apiKeyDraft, setApiKeyDraft] = useState(settings.geminiApiKey);
  const [savedNotice, setSavedNotice] = useState('');
  const [selectedStripDay, setSelectedStripDay] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const dayDots = useMemo(() => {
    const emotionDotColors: Record<string, string> = {
      편안: '#5C8374',
      기쁨: '#F59E0B',
      긴장: '#EA580C',
      귀찮음: '#A8A29E',
      우울: '#64748B',
      짜증: '#DC2626',
      불안: '#9333EA',
      모르겠음: '#9CA3AF',
    };
    return Array.from({ length: 14 }, (_, idx) => {
      const day = idx + 1;
      const dayLogs = logs.filter((l) => l.dayNumber === day);
      const counts = new Map<string, number>();
      for (const l of dayLogs) {
        for (const em of l.emotions) {
          counts.set(em, (counts.get(em) ?? 0) + 1);
        }
      }
      const topEmotion = Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
      const info = EMOTIONS.find((e) => e.id === topEmotion);
      return {
        day,
        count: dayLogs.length,
        topEmotion,
        emoji: info?.emoji,
        color: topEmotion
          ? emotionDotColors[topEmotion] ?? '#C26D3A'
          : dayLogs.length > 0
            ? '#C26D3A'
            : undefined,
      };
    });
  }, [logs]);

  const handleSaveKey = () => {
    onUpdateSettings({ geminiApiKey: apiKeyDraft.trim() });
    setSavedNotice('API 키를 기기에 저장했어요.');
    setTimeout(() => setSavedNotice(''), 2000);
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([onExportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bibil-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onImportJson(String(reader.result));
        setSavedNotice('백업을 복원했어요.');
        setTimeout(() => setSavedNotice(''), 2000);
      } catch (err) {
        alert(err instanceof Error ? err.message : '복원에 실패했습니다.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <header className="px-5 pt-safe pb-3 border-b border-[#EDE6DC] bg-[#FAF7F2]">
        <div className="pt-2 flex items-center justify-between">
          <h1 className="text-lg font-bold text-[#292524]">내 패턴 · 비빌구석</h1>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              aria-label="밤 모드 전환"
              title="밤·침대용 다크 모드"
              className="p-2 rounded-full bg-[#F3EDE4] text-[#57534E] active:scale-95 transition"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#FBBF24]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenAI}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#292524] text-[#FDE68A] text-xs font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI 분석</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {savedNotice && (
          <div className="rounded-xl bg-[#E6EFE9] text-[#35594A] px-3.5 py-2 text-xs font-medium text-center">
            {savedNotice}
          </div>
        )}

        {/* 죄책감 없는 휴식 모드 */}
        <div className="rounded-2xl bg-white border border-[#EDE6DC] p-4 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-[#292524]">
              {cycle.phase === 'paused' ? '지금은 쉬어가는 중이에요' : '마음이 힘들 땐 안 해도 돼요'}
            </p>
            <p className="text-[11px] text-[#78716C]">
              이런 방법이 있다는 것만 알아도 숨통이 트여요. 언제든 일시정지할 수 있어요.
            </p>
          </div>
          <button
            type="button"
            onClick={onTogglePause}
            className={`shrink-0 px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1 ${
              cycle.phase === 'paused'
                ? 'bg-[#35594A] text-white'
                : 'bg-[#F3EDE4] text-[#57534E]'
            }`}
          >
            {cycle.phase === 'paused' ? (
              <>
                <PlayCircle className="w-4 h-4" />
                <span>다시 시작</span>
              </>
            ) : (
              <>
                <PauseCircle className="w-4 h-4" />
                <span>쉬어가기</span>
              </>
            )}
          </button>
        </div>

        {/* 14일 감정 도트 스트립 */}
        <section className="rounded-2xl bg-white border border-[#EDE6DC] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#292524]">14일 감정 흐름 한눈에 보기</h2>
            <span className="text-[11px] text-[#A8A29E]">{cycle.cycleNumber}번째 루프</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-medium text-[#A8A29E] px-0.5">
              <span>1주차 관찰 (Day 1~7)</span>
              <span>2주차 실행 (Day 8~14)</span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {dayDots.map((d) => {
                const isToday = d.day === currentDay;
                const isSelected = selectedStripDay === d.day;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setSelectedStripDay(isSelected ? null : d.day)}
                    className={`flex flex-col items-center gap-1 py-1.5 rounded-xl transition ${
                      isSelected
                        ? 'bg-[#F3EDE4] ring-1 ring-[#C26D3A]'
                        : isToday
                          ? 'bg-[#FAF7F2]'
                          : ''
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] transition ${
                        !d.color
                          ? isToday
                            ? 'bg-[#F3EDE4] border-[1.5px] border-dashed border-[#C26D3A]'
                            : 'bg-[#F3EDE4] border border-[#E7DDD0]'
                          : ''
                      }`}
                      style={
                        d.color
                          ? {
                              backgroundColor: `${d.color}22`,
                              border: `1.5px solid ${d.color}`,
                            }
                          : undefined
                      }
                    >
                      {d.emoji ? d.emoji : d.count > 0 ? '•' : ''}
                    </div>
                    <span
                      className={`text-[10px] ${
                        isToday ? 'font-bold text-[#C26D3A]' : 'text-[#A8A29E]'
                      }`}
                    >
                      {d.day}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedStripDay !== null && (
            <div className="rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs text-[#57534E] flex items-center justify-between">
              {(() => {
                const info = dayDots[selectedStripDay - 1];
                return info.count > 0 ? (
                  <span>
                    <strong>Day {info.day}</strong> · 기록 {info.count}건
                    {info.topEmotion ? ` · 대표 감정: ${info.emoji} ${info.topEmotion}` : ''}
                  </span>
                ) : (
                  <span>
                    <strong>Day {info.day}</strong> · 아직 기록이 없어요
                  </span>
                );
              })()}
            </div>
          )}
        </section>

        {/* 감정-행동 패턴 요약 */}
        <section className="rounded-2xl bg-white border border-[#EDE6DC] p-4 space-y-3">
          <h2 className="text-sm font-bold text-[#292524]">감정별 행동 패턴</h2>
          {summary.patterns.length === 0 ? (
            <p className="text-xs text-[#A8A29E]">감정 태그가 담긴 기록이 쌓이면 여기에 정리돼요.</p>
          ) : (
            <div className="space-y-2.5">
              {summary.patterns.map((p) => {
                const info = EMOTIONS.find((e) => e.id === p.emotion);
                return (
                  <div key={p.emotion} className="rounded-xl bg-[#FAF7F2] p-3 space-y-1">
                    <div className="text-xs font-semibold text-[#292524]">
                      {info?.emoji} {p.emotion} ({p.count}회)
                    </div>
                    <p className="text-xs text-[#57534E] leading-relaxed">
                      • {p.sampleActivities[0]}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 저장된 AI 리포트 */}
        <section className="rounded-2xl bg-white border border-[#EDE6DC] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#292524] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#C26D3A]" />
              <span>AI 분석 리포트 보관함</span>
            </h2>
            <span className="text-xs text-[#A8A29E]">{aiReports.length}건</span>
          </div>
          {aiReports.length === 0 ? (
            <p className="text-xs text-[#A8A29E]">
              7일차나 14일차 마지막에 AI에게 분석을 맡기면 여기에 보관돼요.
            </p>
          ) : (
            <div className="space-y-2.5">
              {aiReports.map((rep) => (
                <details
                  key={rep.id}
                  className="rounded-xl bg-[#FAF7F2] border border-[#EDE6DC] p-3"
                >
                  <summary className="text-xs font-semibold text-[#292524] cursor-pointer">
                    {rep.scope === 'week1' ? '1주차 중간 분석' : '14일 심층 분석'} ·{' '}
                    {new Date(rep.createdAt).toLocaleDateString('ko-KR')}
                  </summary>
                  <div className="mt-2.5">
                    <SimpleMarkdown text={rep.rawMarkdown} />
                  </div>
                </details>
              ))}
            </div>
          )}
        </section>

        {/* 보상함 */}
        <section className="rounded-2xl bg-white border border-[#EDE6DC] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#292524] flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-[#C26D3A]" />
              <span>내가 나를 챙겨준 보상함</span>
            </h2>
            <span className="text-xs text-[#A8A29E]">{rewards.length}건</span>
          </div>
          {rewards.length === 0 ? (
            <p className="text-xs text-[#A8A29E]">
              14일차 회고에서 나에게 의미를 담아 보상을 기록하면 여기에 쌓여요.
            </p>
          ) : (
            <div className="space-y-2">
              {rewards.map((r) => (
                <div key={r.id} className="rounded-xl bg-[#FAF7F2] p-3">
                  <p className="text-xs font-bold text-[#292524]">{r.title}</p>
                  <p className="text-[11px] text-[#78716C] mt-0.5">{r.meaningNote}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* AI API 키 설정 */}
        <section className="rounded-2xl bg-white border border-[#EDE6DC] p-4 space-y-2.5">
          <h2 className="text-sm font-bold text-[#292524] flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-[#35594A]" />
            <span>Gemini API 키 (선택)</span>
          </h2>
          <p className="text-[11px] text-[#78716C]">
            키가 없어도 프롬프트 원클릭 복사로 무료 분석이 가능해요. 키를 넣으면 앱 안에서 바로 분석됩니다.
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              value={apiKeyDraft}
              onChange={(e) => setApiKeyDraft(e.target.value)}
              placeholder="AIza..."
              className="flex-1 rounded-xl bg-[#FAF7F2] border border-[#DFD5C7] px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={handleSaveKey}
              className="px-3.5 py-2 rounded-xl bg-[#35594A] text-white text-xs font-semibold"
            >
              저장
            </button>
          </div>
        </section>

        {/* 14일 루프 체험 / 데이터 관리 (접이식) */}
        <details className="rounded-2xl bg-[#F3EDE4]/80 border border-[#DFD5C7] p-4 group">
          <summary className="list-none cursor-pointer flex items-center justify-between text-xs font-bold text-[#6B5E51]">
            <span className="inline-flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4" />
              <span>체험 · 데이터 관리 ({cycle.cycleNumber}번째 루프 · Day {currentDay})</span>
            </span>
            <span className="text-[11px] font-medium text-[#8C8277] group-open:hidden">열기</span>
            <span className="text-[11px] font-medium text-[#8C8277] hidden group-open:inline">접기</span>
          </summary>

          <div className="mt-3.5 space-y-3">
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { label: 'Day 1\n관찰', day: 1 },
                { label: 'Day 7\n파악', day: 7 },
                { label: 'Day 8\n실행', day: 8 },
                { label: 'Day 14\n회고', day: 14 },
              ].map((item) => (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => onSetSimulatedDay(item.day)}
                  className={`py-2 rounded-xl text-[11px] font-semibold whitespace-pre-line border ${
                    currentDay === item.day
                      ? 'bg-[#292524] text-white border-[#292524]'
                      : 'bg-white text-[#57534E] border-[#DFD5C7]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={onLoadDemo}
                className="px-3 py-2 rounded-xl bg-white border border-[#DFD5C7] text-[11px] font-semibold text-[#57534E]"
              >
                7일 체험 데이터 불러오기
              </button>
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="px-3 py-2 rounded-xl bg-white border border-[#DFD5C7] text-[11px] font-semibold text-[#57534E] inline-flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>백업</span>
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-3 py-2 rounded-xl bg-white border border-[#DFD5C7] text-[11px] font-semibold text-[#57534E] inline-flex items-center gap-1"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>복원</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={handleFileImport}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('모든 기록을 초기화하고 처음부터 시작할까요?')) {
                    onResetAll();
                  }
                }}
                className="px-3 py-2 rounded-xl bg-white border border-[#FECACA] text-[11px] font-semibold text-[#991B1B] inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>초기화</span>
              </button>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
};
