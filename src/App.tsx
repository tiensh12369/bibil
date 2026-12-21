import { useEffect, useState } from 'react';
import { Flame, BookOpen, Compass, PlayCircle } from 'lucide-react';
import { ObservationLog, WeeklyPromise } from './types';
import { useBibilStore } from './store/useBibilStore';
import { Onboarding } from './components/Onboarding';
import { ObserveView } from './components/ObserveView';
import { PlanWizard } from './components/PlanWizard';
import { ExecuteView } from './components/ExecuteView';
import { WrapupView } from './components/WrapupView';
import { TenSecTimerModal } from './components/TenSecTimerModal';
import { AIAnalysisSheet } from './components/AIAnalysisSheet';
import { LogEditSheet } from './components/LogEditSheet';
import { CampfireGlow } from './components/CampfireGlow';
import { RecordsTab } from './components/RecordsTab';
import { PatternsTab } from './components/PatternsTab';

type Tab = 'today' | 'records' | 'patterns';

export function App() {
  const store = useBibilStore();
  const [tab, setTab] = useState<Tab>('today');
  const [tenSecTarget, setTenSecTarget] = useState<{ open: boolean; promise?: WeeklyPromise }>({
    open: false,
  });
  const [aiSheet, setAiSheet] = useState<{ open: boolean; scope: 'week1' | 'full14' }>({
    open: false,
    scope: 'full14',
  });
  const [editingLog, setEditingLog] = useState<ObservationLog | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const theme = store.state.settings.theme ?? 'light';
    document.documentElement.dataset.theme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#1E1A17' : '#FAF7F2');
    }
  }, [store.state.settings.theme]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  if (!store.state.hasOnboarded) {
    return (
      <div className="min-h-[100dvh] flex justify-center bg-[#EFE9DF]">
        <div className="w-full max-w-[430px] shadow-xl bg-[#FAF7F2]">
          <Onboarding
            onStart={() => {
              store.completeOnboarding();
              setTab('today');
            }}
            onLoadDemo={() => {
              store.loadDemoData();
              setTab('today');
              showToast('7일차 체험 데이터를 불러왔어요!');
            }}
          />
        </div>
      </div>
    );
  }

  const renderTodayContent = () => {
    const phase = store.activeCycle.phase;

    if (phase === 'paused') {
      return (
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center space-y-4">
          <CampfireGlow size="lg" intensity={2} />
          <h2 className="text-lg font-bold text-[#292524]">잠시 쉬어가고 있어요</h2>
          <p className="text-xs leading-relaxed text-[#78716C]">
            마음이 힘들 때는 아무것도 안 해도 괜찮아요.
            <br />
            준비됐을 때 언제든 다시 불을 피우면 됩니다.
          </p>
          <button
            type="button"
            onClick={() => store.setCyclePhase(store.currentDay <= 7 ? 'observe' : 'execute')}
            className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-[#35594A] text-white text-xs font-bold"
          >
            <PlayCircle className="w-4 h-4" />
            <span>다시 루프 이어가기</span>
          </button>
        </div>
      );
    }

    if (phase === 'plan') {
      return (
        <PlanWizard
          logs={store.activeLogs}
          onBack={() => store.setCyclePhase('observe')}
          onOpenAI={() => setAiSheet({ open: true, scope: 'week1' })}
          onConfirmPlan={(items) => {
            store.saveWeek2Promises(items);
            showToast('2주차 실행 모드가 시작됐어요!');
          }}
        />
      );
    }

    if (phase === 'execute') {
      return (
        <ExecuteView
          cycleNumber={store.activeCycle.cycleNumber}
          currentDay={store.currentDay}
          trustCount={store.activeCycle.trustCount}
          promises={store.activePromises}
          todayLogs={store.activeLogs.filter((l) => l.dayNumber === store.currentDay)}
          quickChips={store.state.settings.customQuickChips}
          hapticEnabled={store.state.settings.hapticEnabled}
          onCompletePromise={(id, note, emotions) => {
            store.completePromise(id, note, emotions);
            showToast('나와의 약속을 지켰어요! +1');
          }}
          onUndoPromise={(id) => {
            store.undoPromiseCompletion(id);
            showToast('최근 완료 1회를 되돌렸어요');
          }}
          onOpenTenSec={(promise) => setTenSecTarget({ open: true, promise })}
          onAddLog={(payload) => {
            store.addLog(payload);
            showToast('오늘 메모에 남겼어요');
          }}
          onEditLog={(log) => setEditingLog(log)}
          onDeleteLog={store.deleteLog}
          onUpdateQuickChips={(customQuickChips) =>
            store.updateSettings({ customQuickChips })
          }
          onShowInfo={(msg) => showToast(msg)}
          onOpenWrapup={() => store.setCyclePhase('wrapup')}
          onOpenPlanEdit={() => store.setCyclePhase('plan')}
        />
      );
    }

    if (phase === 'wrapup') {
      return (
        <WrapupView
          cycle={store.activeCycle}
          promises={store.activePromises}
          onToggleHighPerf={store.toggleHighPerformanceWeek}
          onAddReward={(title, meaning) => {
            store.addReward(title, meaning);
            showToast('나를 위한 보상을 기록했어요 🎁');
          }}
          onOpenAI={() => setAiSheet({ open: true, scope: 'full14' })}
          onStartNextCycle={() => {
            store.startNextCycle();
            showToast('새로운 14일 루프 1주차가 시작됐어요!');
          }}
          onPauseCycle={() => store.setCyclePhase('paused')}
        />
      );
    }

    return (
      <ObserveView
        cycleNumber={store.activeCycle.cycleNumber}
        currentDay={store.currentDay}
        logs={store.activeLogs}
        quickChips={store.state.settings.customQuickChips}
        hapticEnabled={store.state.settings.hapticEnabled}
        onAddLog={(payload) => store.addLog(payload)}
        onEditLog={(log) => setEditingLog(log)}
        onDeleteLog={store.deleteLog}
        onUpdateQuickChips={(customQuickChips) =>
          store.updateSettings({ customQuickChips })
        }
        onRestartDay1={() => {
          store.restartObserveFromToday();
          showToast('오늘을 Day 1로 새로 시작했어요!');
        }}
        onOpenPlanWizard={() => store.setCyclePhase('plan')}
      />
    );
  };

  return (
    <div className="min-h-[100dvh] flex justify-center bg-[#EFE9DF]">
      <div className="relative w-full max-w-[430px] h-[100dvh] flex flex-col bg-[#FAF7F2] shadow-2xl overflow-hidden">
        {/* 토스트 (헤더 버튼과 겹치지 않도록 하단 내비게이션 바로 위에 배치) */}
        {toast && (
          <div className="pointer-events-none fixed bottom-20 left-1/2 -translate-x-1/2 z-50 max-w-[360px] w-max px-4 py-2.5 rounded-full bg-[#292524] text-[#FAF7F2] text-xs font-medium shadow-lg text-center">
            {toast}
          </div>
        )}

        {/* 메인 탭 콘텐츠 */}
        {tab === 'today' && renderTodayContent()}
        {tab === 'records' && (
          <RecordsTab
            logs={store.state.logs}
            onEditLog={(log) => setEditingLog(log)}
            onDeleteLog={store.deleteLog}
          />
        )}
        {tab === 'patterns' && (
          <PatternsTab
            cycle={store.activeCycle}
            currentDay={store.currentDay}
            logs={store.activeLogs}
            rewards={store.state.rewards}
            aiReports={store.state.aiReports}
            settings={store.state.settings}
            onUpdateSettings={store.updateSettings}
            onTogglePause={() =>
              store.setCyclePhase(
                store.activeCycle.phase === 'paused'
                  ? store.currentDay <= 7
                    ? 'observe'
                    : 'execute'
                  : 'paused'
              )
            }
            onSetSimulatedDay={(day) => {
              store.setSimulatedDay(day);
              setTab('today');
              showToast(`Day ${day} 화면으로 이동했어요`);
            }}
            onOpenAI={() =>
              setAiSheet({ open: true, scope: store.currentDay <= 7 ? 'week1' : 'full14' })
            }
            onLoadDemo={() => {
              store.loadDemoData();
              setTab('today');
              showToast('7일 체험 데이터를 불러왔어요!');
            }}
            onExportJson={store.exportJson}
            onImportJson={store.importJson}
            onResetAll={() => {
              store.resetAllData();
              setTab('today');
            }}
          />
        )}

        {/* 하단 3탭 내비게이션 */}
        <nav className="shrink-0 border-t border-[#E7DDD0] bg-[#FAF7F2] px-4 pt-1.5 pb-safe">
          <div className="grid grid-cols-3">
            {[
              { id: 'today' as Tab, label: '오늘', icon: Flame },
              { id: 'records' as Tab, label: '기록', icon: BookOpen },
              { id: 'patterns' as Tab, label: '내 패턴', icon: Compass },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex flex-col items-center justify-center py-1.5 gap-0.5 transition ${
                    active ? 'text-[#C26D3A]' : 'text-[#A8A29E]'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.8} />
                  <span className={`text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* S06. 10초 타이머 풀스크린 모달 */}
        <TenSecTimerModal
          open={tenSecTarget.open}
          promise={tenSecTarget.promise}
          hapticEnabled={store.state.settings.hapticEnabled}
          onClose={() => setTenSecTarget({ open: false })}
          onSaveStop={({ promiseId, durationSec, note, emotions }) => {
            store.recordTenSecStop(promiseId, durationSec, note, emotions);
            showToast(`${durationSec}초를 지켰어요! 정말 멋있어요 (+1)`);
          }}
        />

        {/* S09. AI 심층 분석 바텀시트 */}
        <AIAnalysisSheet
          open={aiSheet.open}
          onClose={() => setAiSheet((prev) => ({ ...prev, open: false }))}
          cycle={store.activeCycle}
          logs={store.activeLogs}
          promises={store.activePromises}
          scope={aiSheet.scope}
          apiKey={store.state.settings.geminiApiKey}
          onSaveApiKey={(geminiApiKey) => store.updateSettings({ geminiApiKey })}
          onSaveReport={(scope, markdown) => {
            store.saveAIReport(scope, markdown);
            showToast('AI 리포트를 내 패턴 탭에 저장했어요');
          }}
        />
        {/* 기록 수정 바텀시트 */}
        <LogEditSheet
          log={editingLog}
          onClose={() => setEditingLog(null)}
          onSave={(id, patch) => {
            store.updateLog(id, patch);
            showToast('기록을 수정했어요');
          }}
        />
      </div>
    </div>
  );
}

export default App;
