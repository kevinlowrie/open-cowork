const DEFAULT_SUMMARY_MAX_LENGTH = 48;

function normalizeTitlePart(value: string): string {
  return value
    .trim()
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function stripSchedulePrefix(value: string): string {
  return value.replace(/^\s*\[(?:定时任务|Scheduled Task)\]\s*/, '').trim();
}

export function summarizeSchedulePrompt(
  prompt: string,
  maxLength: number = DEFAULT_SUMMARY_MAX_LENGTH,
  language: 'en' | 'zh' = 'en'
): string {
  const normalizedPrompt = normalizeTitlePart(prompt);
  if (!normalizedPrompt) {
    return language === 'zh' ? '未命名任务' : 'Untitled Task';
  }
  if (!Number.isFinite(maxLength) || maxLength <= 0) {
    return normalizedPrompt;
  }
  if (normalizedPrompt.length <= maxLength) {
    return normalizedPrompt;
  }
  return `${normalizedPrompt.slice(0, Math.max(1, maxLength - 3))}...`;
}

export function buildScheduledTaskTitle(
  titleOrSummary: string,
  language: 'en' | 'zh' = 'en'
): string {
  const normalized = normalizeTitlePart(stripSchedulePrefix(titleOrSummary));
  const summary = normalized || (language === 'zh' ? '未命名任务' : 'Untitled Task');
  const prefix = language === 'zh' ? '[定时任务]' : '[Scheduled Task]';
  return `${prefix} ${summary}`;
}

export function buildScheduledTaskFallbackTitle(
  prompt: string,
  language: 'en' | 'zh' = 'en'
): string {
  return buildScheduledTaskTitle(
    summarizeSchedulePrompt(prompt, DEFAULT_SUMMARY_MAX_LENGTH, language),
    language
  );
}
