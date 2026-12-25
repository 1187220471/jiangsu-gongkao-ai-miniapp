/**
 * 评分展示的统一规则（与 Web 端 src/lib/scoreStyle.ts 口径一致）：
 * 传入 maxScore 时按得分率折算；绿 ≥80、黄 ≥60、红 <60。
 * 注意：news.tsx 的新闻相关度是 10 分制配色，不适用本函数，单独保留。
 */
function toPercent(score: number | null | undefined, maxScore?: number | null): number | null {
  if (score === null || score === undefined) return null
  return maxScore && maxScore > 0 ? (score / maxScore) * 100 : score
}

export function getScoreColor(score: number | null | undefined, maxScore?: number | null): string {
  const pct = toPercent(score, maxScore)
  if (pct === null) return '#94a3b8'
  if (pct >= 80) return '#10b981'
  if (pct >= 60) return '#f59e0b'
  return '#ef4444'
}

export function getScoreLevel(score: number | null | undefined, maxScore?: number | null): string {
  const pct = toPercent(score, maxScore)
  if (pct === null) return '未批改'
  if (pct >= 80) return '优秀'
  if (pct >= 60) return '良好'
  return '待提升'
}
