export interface ReframeSuggestion {
  matchedKeyword: string;
  factPart: string;
  thoughtPart: string;
  reframedText: string;
}

const CRISIS_PATTERNS: RegExp[] = [
  /자살/,
  /죽고\s*싶|죽어버리|죽을래|죽고싶/,
  /자해/,
  /살기\s*싫|살고\s*싶지\s*않|사라지고\s*싶/,
  /극단적\s*선택|뛰어내리/,
];

/**
 * 자해·자살 등 위기 신호를 감지합니다. (단순 판단 변환 대신 즉시 전문가 도움 안내 표시)
 */
export function detectCrisis(rawText: string): boolean {
  const trimmed = rawText.trim();
  if (!trimmed) return false;
  return CRISIS_PATTERNS.some((p) => p.test(trimmed));
}

const JUDGMENT_PATTERNS: { pattern: RegExp; label: string }[] = [
  { pattern: /게으르|게을러|게으른|나태/, label: '게으르다' },
  { pattern: /쓰레기|폐급|인간\s*실격/, label: '쓰레기다' },
  { pattern: /병신|등신|머저리|찐따|찌질|호구|루저/, label: '자기 비하' },
  { pattern: /한심하|한심해|한심한|답답하|답답해/, label: '한심하다' },
  { pattern: /왜\s*이럴까|왜\s*이래|왜\s*이모양|왜\s*살|이거밖에/, label: '자책' },
  { pattern: /의지박약|의지가\s*없|끈기가\s*없/, label: '의지가 없다' },
  { pattern: /망했|망했다|노답|답\s*없|글러먹/, label: '망했다' },
  { pattern: /멍청|바보|쓸모\s*없|가치\s*없|무능|재능\s*없/, label: '부족하다' },
  { pattern: /최악|형편없|못\s*해먹|못났|못난|구리다|구려/, label: '최악이다' },
  { pattern: /자기혐오|자책|실패자|패배자/, label: '자책' },
  { pattern: /난\s*안\s*돼|나는\s*안\s*돼|할\s*수\s*없어|역시\s*난/, label: '나는 안 된다' },
];

/**
 * 자기 비난·단정 표현을 감지하고, 판단을 뺀 관찰 데이터 문장으로 변환 제안합니다.
 */
export function detectJudgment(rawText: string): ReframeSuggestion | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  // 이미 "~라는 생각이 들었다" 형태로 쓴 경우 재제안하지 않음
  if (/생각이\s*들었|생각이\s*든다|느낌이\s*들었/.test(trimmed)) {
    return null;
  }

  let matched: { pattern: RegExp; label: string } | null = null;
  for (const item of JUDGMENT_PATTERNS) {
    if (item.pattern.test(trimmed)) {
      matched = item;
      break;
    }
  }
  if (!matched) return null;

  // 문장 분리 (마침표, 느낌표, 물음표, 줄바꿈 기준)
  const sentences = trimmed
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const factSentences: string[] = [];
  const judgmentSentences: string[] = [];

  for (const sentence of sentences) {
    const hasJudgment = JUDGMENT_PATTERNS.some((p) => p.pattern.test(sentence));
    if (hasJudgment) {
      judgmentSentences.push(sentence.replace(/[.!?]+$/, ''));
    } else {
      factSentences.push(sentence);
    }
  }

  const factPart = factSentences.join(' ');
  const thoughtCore = judgmentSentences.join(', ') || trimmed.replace(/[.!?]+$/, '');
  const thoughtPart = `'${thoughtCore}'라는 생각이 들었다.`;

  const reframedText = factPart
    ? `${factPart} 그리고 ${thoughtPart}`
    : thoughtPart;

  return {
    matchedKeyword: matched.label,
    factPart,
    thoughtPart,
    reframedText,
  };
}
