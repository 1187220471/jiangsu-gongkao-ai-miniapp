import { completeDailyTask } from './dailyTask'
import { earnPoints, type EarnType } from './supply'

export interface RewardSummary {
  count: number
  target: number
  pointsEarned: number | null
  pointsBalance: number | null
  pending: boolean
  capped?: boolean
  alreadyEarned?: boolean
  taskKey?: string
}

const activeRewardTasks = new Map<string, Promise<RewardSummary>>()

async function settle(type: EarnType, recordId: string, base: RewardSummary): Promise<RewardSummary> {
  try {
    const r = await earnPoints(type, `${type}:${recordId}`)
    return {
      ...base,
      pointsEarned: r.earned,
      pointsBalance: r.balance,
      pending: false,
      capped: r.capped,
      alreadyEarned: r.alreadyEarned,
    }
  } catch (err) {
    console.error('发放学习点失败:', err)
    return { ...base, pending: false }
  }
}

/** 同步完成每日任务计数并返回初始摘要，学习点请求在后台进行 */
export function startPracticeReward(type: EarnType, recordId: string): {
  initial: RewardSummary
  done: Promise<RewardSummary>
} {
  const dt = completeDailyTask()
  const taskKey = `${type}:${recordId}`
  const initial: RewardSummary = {
    count: dt.count,
    target: dt.target,
    pointsEarned: null,
    pointsBalance: null,
    pending: true,
    taskKey,
  }
  const task = settle(type, recordId, initial)
  activeRewardTasks.set(taskKey, task)
  void task.finally(() => activeRewardTasks.delete(taskKey))
  return { initial, done: task }
}

export function getActiveRewardTask(taskKey?: string): Promise<RewardSummary> | null {
  return taskKey ? activeRewardTasks.get(taskKey) ?? null : null
}
