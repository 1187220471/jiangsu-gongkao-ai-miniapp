/**
 * 评分展示的统一规则（与 Web 端 src/lib/scoreStyle.ts 口径一致）：
 * 绿 ≥80、黄 ≥60、红 <60。
 * 注意：news.tsx 的新闻相关度是 10 分制配色，不适用本函数，单独保留。
 */
export function getScoreColor(score: number | null | undefined): string {
  if (score === null || score === undefined) return '#94a3b8'
  if (score >= 80) return '#10b981'
  if (score >= 60) return '#f59e0b'
  return '#ef4444'
}

export function getScoreLevel(score: number | null | undefined): string {
  if (score === null || score === undefined) return '未批改'
  if (score >= 80) return '优秀'
  if (score >= 60) return '良好'
  return '待提升'
}
