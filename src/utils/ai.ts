import { Cycle, ObservationLog, WeeklyPromise } from '../types';

export function buildAIAnalysisPrompt(params: {
  cycle: Cycle;
  logs: ObservationLog[];
  promises: WeeklyPromise[];
  scope: 'week1' | 'full14';
}): string {
  const { cycle, logs, promises, scope } = params;
  const scopeLabel = scope === 'week1' ? '1주차(관찰 7일)' : '14일 전체 루프(관찰+실행)';

  const sortedLogs = [...logs].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const logLines = sortedLogs
    .map((log) => {
      const time = new Date(log.createdAt).toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const emotionStr = log.emotions.length > 0 ? `[감정: ${log.emotions.join(', ')}]` : '';
      const typeStr =
        log.logType === 'ten_sec_stop'
          ? `[10초 룰 ${log.durationSec ?? 10}초 버팀]`
          : log.logType === 'execution'
            ? '[약속 실행]'
            : log.logType === 'skip_reason'
              ? '[못 한 이유 관찰]'
              : '[관찰]';
      const content = log.reframedText
        ? `${log.reframedText} (원문: ${log.rawText})`
        : log.rawText;
      return `- Day ${log.dayNumber} (${time}) ${typeStr} ${emotionStr} ${content}`;
    })
    .join('\n');

  const promiseLines =
    promises.length > 0
      ? promises
          .map(
            (p) =>
              `- ${p.title}: 지난주 기준 ${p.baselineCount}회 → 목표 ${p.targetCount}회 / 완료 ${p.completedCount}회 + 10초 룰 ${p.tenSecCount}회`
          )
          .join('\n')
      : '- (관찰 기간이라 아직 세운 약속 없음)';

  return `당신은 사용자를 절대 판단하거나 훈계하지 않고, 다정하고 객관적인 관찰자 시점으로 '스스로와 친해지기(비빌구석)'를 돕는 동반자입니다.

[분석 원칙 - 반드시 지킬 것]
1. 채찍질, 훈계, "더 열심히 하세요", "의지를 가지세요" 같은 판단·압박 표현을 절대 쓰지 마세요.
2. 계획을 못 지켰거나 10초만 하고 멈춘 기록도 실패가 아니라 '소중한 관찰 데이터'와 '나를 돌본 증거'로 해석하세요.
3. 따뜻하지만 과장되지 않은 담백한 한국어 존댓말로 작성하세요.
4. 기록에 장기적인 우울·무기력 신호가 반복된다면, 마지막에 "혼자 버티지 말고 전문가의 도움을 받아보는 것도 훌륭한 전략"이라는 부드러운 안내를 덧붙이세요.

[사용자 ${cycle.cycleNumber}회차 ${scopeLabel} 데이터]
- 누적 신뢰 포인트(약속·10초 실행): ${cycle.trustCount}회
- 고성능 주간 여부: ${cycle.isHighPerformanceWeek ? '예 (방전 주의 필요)' : '아니오'}

[약속 현황]
${promiseLines}

[관찰 및 실행 기록 (${sortedLogs.length}건)]
${logLines || '- 아직 기록이 없습니다.'}

---
위 데이터를 바탕으로 아래 4가지 섹션으로 리포트를 작성해 주세요:

### 1. 숨은 감정-행동 패턴
(특정 감정일 때 자주 나타나는 행동이나 상황의 연결고리를 구체적 기록을 인용해 2~3가지 짚어주세요.)

### 2. 자기 비난이 올라온 순간
(스스로를 판단하거나 자책한 순간이 있다면 어떤 상황이었는지 사실 위주로 정리하고, 판단 없이 이해할 수 있게 풀어주세요.)

### 3. 내가 나를 지켜낸 증거 (비빌 구석 하이라이트)
(10초만 버틴 순간, 하기 싫은데도 솔직하게 감정을 적은 순간 등 스스로를 챙긴 장면을 짚어 칭찬해 주세요.)

### 4. 다음 주 현실 제안 & 맞춤 보상 아이디어
(기록에 드러난 실제 컨디션과 취향을 반영해, 무리하지 않는 다음 주 제안과 의미 있는 보상 아이디어를 추천해 주세요.)`;
}

export async function runGeminiAnalysis(apiKey: string, prompt: string): Promise<string> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('Gemini API 키가 설정되어 있지 않습니다.');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(cleanKey)}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    }),
  });

  if (!res.ok) {
    let message = `API 요청 실패 (${res.status})`;
    try {
      const errJson = await res.json();
      if (errJson?.error?.message) {
        message = errJson.error.message;
      }
    } catch {
      // ignore parse error
    }
    throw new Error(message);
  }

  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('AI 응답이 비어 있습니다. 잠시 후 다시 시도해 주세요.');
  }
  return text.trim();
}
