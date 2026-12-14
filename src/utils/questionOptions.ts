/**
 * 出题偏好选项（与 Web 端 practice 页 / questionAngles.json 保持同口径）。
 *
 * 小程序只取 key 与 label，不展示 hint；改选项时两端需同步。
 */

export type AskMode = 'random' | 'basic' | 'advanced'
export type Stance = 'random' | 'positive' | 'problem'

/** 问法：进阶约多少由服务端按题型的 advancedRate 决定，不是硬性比例 */
export const ASK_MODE_OPTIONS: ReadonlyArray<{ key: AskMode; label: string }> = [
  { key: 'random', label: '随机（推荐）' },
  { key: 'basic', label: '基础' },
  { key: 'advanced', label: '进阶' },
]

/** 题目取向 */
export const STANCE_OPTIONS: ReadonlyArray<{ key: Stance; label: string }> = [
  { key: 'random', label: '随机（推荐）' },
  { key: 'positive', label: '正向肯定' },
  { key: 'problem', label: '问题导向' },
]

/** 设问角度：仅在选中「进阶」问法时生效 */
export const ANGLE_OPTIONS: ReadonlyArray<{ key: string; label: string }> = [
  { key: 'comprehensive', label: '综合' },
  { key: 'social_governance', label: '社会治理' },
  { key: 'policy_making', label: '政策制定' },
  { key: 'policy_execution', label: '政策执行' },
  { key: 'law_enforcement', label: '现场执法' },
  { key: 'mass_work', label: '群众工作' },
  { key: 'public_opinion', label: '舆论引导' },
  { key: 'rule_of_law', label: '法治思维' },
  { key: 'economy', label: '经济视角' },
  { key: 'livelihood', label: '民生视角' },
  { key: 'cadre_style', label: '干部作风' },
]
