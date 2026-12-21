import React, { useMemo, useState } from 'react';
import { Search, Trash2, Sparkles, Timer, Pencil } from 'lucide-react';
import { EMOTIONS, ObservationLog } from '../types';
import { HorizontalScrollRow } from './HorizontalScrollRow';

interface RecordsTabProps {
  logs: ObservationLog[];
  onEditLog: (log: ObservationLog) => void;
  onDeleteLog: (id: string) => void;
}

export const RecordsTab: React.FC<RecordsTabProps> = ({ logs, onEditLog, onDeleteLog }) => {
  const [query, setQuery] = useState('');
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [onlyTenSec, setOnlyTenSec] = useState(false);

  const filtered = useMemo(() => {
    return [...logs]
      .reverse()
      .filter((log) => {
        if (onlyTenSec && log.logType !== 'ten_sec_stop') return false;
        if (selectedEmotion && !log.emotions.includes(selectedEmotion)) return false;
        if (query.trim()) {
          const q = query.trim().toLowerCase();
          const target = `${log.rawText} ${log.reframedText ?? ''}`.toLowerCase();
          if (!target.includes(q)) return false;
        }
        return true;
      });
  }, [logs, query, selectedEmotion, onlyTenSec]);

  const groupedByDate = useMemo(() => {
    const groups: { dateKey: string; label: string; items: ObservationLog[] }[] = [];
    const map = new Map<string, { dateKey: string; label: string; items: ObservationLog[] }>();
    for (const log of filtered) {
      const d = new Date(log.createdAt);
      const dateKey = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      let group = map.get(dateKey);
      if (!group) {
        const label = d.toLocaleDateString('ko-KR', {
          month: 'long',
          day: 'numeric',
          weekday: 'short',
        });
        group = { dateKey, label, items: [] };
        map.set(dateKey, group);
        groups.push(group);
      }
      group.items.push(log);
    }
    return groups;
  }, [filtered]);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <header className="px-5 pt-safe pb-3 border-b border-[#EDE6DC] bg-[#FAF7F2] space-y-2.5">
        <div className="pt-2 flex items-center justify-between">
          <h1 className="text-lg font-bold text-[#292524]">내 관찰 기록</h1>
          <span className="text-xs text-[#78716C]">총 {filtered.length}건</span>
        </div>

        {/* 검색창 */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="행동, 상황, 생각 검색..."
            className="w-full rounded-xl bg-white border border-[#DFD5C7] pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#C26D3A]"
          />
        </div>

        {/* 필터 칩 */}
        <HorizontalScrollRow className="gap-1.5">
          <button
            type="button"
            onClick={() => setOnlyTenSec((v) => !v)}
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border ${
              onlyTenSec
                ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] font-semibold'
                : 'bg-white text-[#57534E] border-[#E7DDD0]'
            }`}
          >
            <Timer className="w-3 h-3" />
            <span>10초 룰만</span>
          </button>
          {EMOTIONS.map((em) => {
            const active = selectedEmotion === em.id;
            return (
              <button
                key={em.id}
                type="button"
                onClick={() => setSelectedEmotion(active ? null : em.id)}
                className={`shrink-0 px-2.5 py-1 rounded-full text-xs border ${
                  active ? `${em.color} font-semibold` : 'bg-white text-[#57534E] border-[#E7DDD0]'
                }`}
              >
                {em.emoji} {em.label}
              </button>
            );
          })}
        </HorizontalScrollRow>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {groupedByDate.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#A8A29E]">
            조건에 맞는 기록이 아직 없어요.
          </div>
        ) : (
          groupedByDate.map((group) => (
            <div key={group.dateKey} className="space-y-2.5">
              <div className="sticky top-0 z-10 inline-flex items-center px-2.5 py-1 rounded-full bg-[#EFE9DF]/95 backdrop-blur text-[11px] font-bold text-[#6B5E51]">
                {group.label}
              </div>
              {group.items.map((log) => {
                const timeStr = new Date(log.createdAt).toLocaleTimeString('ko-KR', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                });
                return (
                  <div
                    key={log.id}
                    className="rounded-2xl bg-white border border-[#EDE6DC] px-4 py-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#A8A29E]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-[#78716C]">Day {log.dayNumber}</span>
                        <span>·</span>
                        <span>{timeStr}</span>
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
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#35594A]">
                          <Sparkles className="w-3 h-3" />
                          <span>판단 → 관찰로 변환됨</span>
                        </div>
                        <p className="text-sm text-[#292524] leading-relaxed">{log.reframedText}</p>
                      </div>
                    ) : (
                      <p className="text-sm text-[#292524] leading-relaxed whitespace-pre-wrap">
                        {log.rawText}
                      </p>
                    )}

                    {log.emotions.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {log.emotions.map((emId) => {
                          const info = EMOTIONS.find((e) => e.id === emId);
                          return (
                            <span
                              key={emId}
                              className={`px-2 py-0.5 rounded-full text-[11px] border ${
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
          ))
        )}
      </div>
    </div>
  );
};
