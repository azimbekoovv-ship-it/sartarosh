import { normalizeQuestion } from "@/lib/format";
import type { QaEntry } from "@/types/cms";

const STOP_WORDS = new Set([
  "как",
  "что",
  "где",
  "есть",
  "ли",
  "у",
  "вас",
  "вы",
  "ваш",
  "ваша",
  "ваши",
  "в",
  "на",
  "по",
  "и",
  "а",
  "или",
  "подскажите",
  "скажите",
  "пожалуйста",
  "можно",
  "сколько",
  "нужно",
  "для",
  "стоит",
  "стоимость",
  "цена",
  "при",
  "до",
  "с",
  "к",
  "о",
  "об",
  "про",
]);

function extractContentTokens(text: string): string[] {
  return normalizeQuestion(text)
    .split(" ")
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
}

function tokenMatches(queryToken: string, candidateTokens: string[]): boolean {
  const qStem = queryToken.length >= 5 ? queryToken.slice(0, 5) : queryToken;
  return candidateTokens.some((cand) => {
    if (cand === queryToken) return true;
    const cStem = cand.length >= 5 ? cand.slice(0, 5) : cand;
    return cand.startsWith(qStem) || queryToken.startsWith(cStem);
  });
}

/**
 * Ищет релевантный ответ в базе знаний админки.
 * Возвращает null, если совпадение недостаточно уверенное (чтобы вопрос ушёл AI-агенту).
 */
export function findBestQaMatch(
  question: string,
  entries: QaEntry[]
): QaEntry | null {
  const normQuery = normalizeQuestion(question);
  if (!normQuery) return null;

  const activeEntries = entries.filter((e) => e.isActive);

  // 1. Точное совпадение нормализованного вопроса
  for (const entry of activeEntries) {
    const normEntry =
      entry.normalizedQuestion || normalizeQuestion(entry.question);
    if (normEntry === normQuery) {
      return entry;
    }
  }

  // 2. Прямое вхождение длинной фразы (>= 14 символов)
  for (const entry of activeEntries) {
    const normEntry =
      entry.normalizedQuestion || normalizeQuestion(entry.question);
    if (
      normQuery.length >= 14 &&
      normEntry.length >= 14 &&
      (normEntry.includes(normQuery) || normQuery.includes(normEntry))
    ) {
      return entry;
    }
  }

  // 3. Токенно-основное сопоставление по вопросу и ключевым словам
  const queryTokens = extractContentTokens(question);
  if (queryTokens.length === 0) return null;

  let best: { entry: QaEntry; score: number; coverage: number } | null = null;

  for (const entry of activeEntries) {
    const entryTokens = Array.from(
      new Set([
        ...extractContentTokens(entry.question),
        ...extractContentTokens(entry.keywords),
      ])
    );

    if (entryTokens.length === 0) continue;

    let matches = 0;
    for (const qToken of queryTokens) {
      if (tokenMatches(qToken, entryTokens)) {
        matches += 1;
      }
    }

    const coverage = matches / queryTokens.length;
    const strongShortQueryMatch =
      queryTokens.length <= 2 && matches >= 1 && coverage >= 0.5;
    const strongLongQueryMatch = matches >= 2 && coverage >= 0.5;

    if (strongShortQueryMatch || strongLongQueryMatch) {
      if (
        !best ||
        matches > best.score ||
        (matches === best.score && coverage > best.coverage)
      ) {
        best = { entry, score: matches, coverage };
      }
    }
  }

  return best?.entry ?? null;
}
