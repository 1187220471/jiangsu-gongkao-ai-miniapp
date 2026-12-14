/**
 * 面试题型的唯一真相源（小程序端）
 *
 * 与 Web 端 `daijinli-web/src/data/interviewTypes.ts` 保持同构。
 * 两端跨仓库无共享机制，因此各存一份：新增/改名题型必须两端同时改
 * （见 CLAUDE.md 审查清单第 8 条）。
 *
 * 注意：申论题型是另一套分类，不在此文件。
 * 小程序端不用 Object.fromEntries，避免低版本基础库兼容问题。
 */

export const INTERVIEW_TYPES = [
  { key: 'social', label: '社会现象类' },
  { key: 'attitude', label: '态度观点类' },
  { key: 'organize', label: '组织管理类' },
  { key: 'emergency', label: '应急应变类' },
  { key: 'relationship', label: '人际关系类' },
  { key: 'self', label: '自我认知类' },
  { key: 'situational', label: '情景模拟类' },
] as const

export type InterviewType = (typeof INTERVIEW_TYPES)[number]['key']

/** 英文 id → 中文名；未知类型兜底为「社会现象类」（与 Web 端一致） */
export function interviewTypeLabel(type: string): string {
  const hit = INTERVIEW_TYPES.find((t) => t.key === type)
  return hit ? hit.label : INTERVIEW_TYPES[0].label
}
