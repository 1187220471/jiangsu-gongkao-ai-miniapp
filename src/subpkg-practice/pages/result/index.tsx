import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import './index.scss'
import { getScoreColor, getScoreLevel } from '../../../utils/scoreStyle'
import RewardModal from '../../../components/RewardModal'
import { getActiveRewardTask, type RewardSummary } from '../../../utils/practiceReward'

interface EvaluationResult {
  score: number
  evaluation: string
  improvedAnswer: string
  dimensions?: {
    key: string
    label: string
    score: number
    max: number
  }[]
}

export default function Result() {
  const router = useRouter()
  const [result, setResult] = useState<EvaluationResult | null>(null)
  const [reward, setReward] = useState<RewardSummary | null>(null)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const key = router.params.key || 'latest'
    const storageKey = `practiceResult:${key}`
    const data = Taro.getStorageSync(storageKey) as EvaluationResult | ''
    if (data && typeof data === 'object' && typeof data.score === 'number') {
      Taro.removeStorageSync(storageKey)
      setResult(data)
    } else {
      setLoadError('结果数据不存在或已查看')
    }

    const rewardKey = `practiceReward:${key}`
    const storedReward = Taro.getStorageSync(rewardKey) as RewardSummary | ''
    if (storedReward && typeof storedReward === 'object') {
      setReward(storedReward)
      const active = storedReward?.taskKey ? getActiveRewardTask(storedReward.taskKey) : null
      if (active) {
        active.then((r) => {
          setReward(r)
          Taro.removeStorageSync(rewardKey)
        })
      } else {
        Taro.removeStorageSync(rewardKey)
      }
    }
  }, [router.params.key])

  if (!result) {
    return (
      <View className='result-page'>
        <Text className='loading-text'>{loadError || '加载中...'}</Text>
      </View>
    )
  }

  return (
    <>
      <ScrollView className='result-page' scrollY>
      {/* 总分 */}
      <View className='score-section'>
        <View className='score-circle' style={{ borderColor: getScoreColor(result.score) }}>
          <Text className='score-number' style={{ color: getScoreColor(result.score) }}>
            {result.score}
          </Text>
          <Text className='score-total'>/100</Text>
        </View>
        <Text className='score-level' style={{ color: getScoreColor(result.score) }}>
          {getScoreLevel(result.score)}
        </Text>
      </View>

      {/* 维度得分 */}
      {result.dimensions && result.dimensions.length > 0 && (
        <View className='dimensions-section'>
          <Text className='section-title'>维度得分</Text>
          {result.dimensions.map((dim, index) => {
            const pct = dim.max > 0 ? Math.min(100, Math.max(0, (dim.score / dim.max) * 100)) : 0
            return (
              <View key={index} className='dimension-item'>
                <View className='dimension-header'>
                  <Text className='dimension-name'>{dim.label}</Text>
                  <Text className='dimension-score' style={{ color: getScoreColor(dim.score, dim.max) }}>
                    {dim.score}/{dim.max}分
                  </Text>
                </View>
                <View className='dimension-bar-bg'>
                  <View
                    className='dimension-bar-fill'
                    style={{
                      width: `${pct}%`,
                      background: getScoreColor(dim.score, dim.max),
                    }}
                  />
                </View>
              </View>
            )
          })}
        </View>
      )}

      {/* AI点评 */}
      <View className='evaluation-section'>
        <Text className='section-title'>AI点评</Text>
        <View className='evaluation-card'>
          <Text className='evaluation-text'>{result.evaluation}</Text>
        </View>
      </View>

      {/* 改进版答案 */}
      {result.improvedAnswer && (
        <View className='improved-section'>
          <Text className='section-title'>改进版答案</Text>
          <View className='improved-card'>
            <Text className='improved-text'>{result.improvedAnswer}</Text>
          </View>
        </View>
      )}

      {/* 底部按钮 */}
      <View className='footer'>
        <View className='action-btn primary' onClick={() => Taro.navigateBack()}>
          <Text className='action-text'>继续练习</Text>
        </View>
      </View>
      </ScrollView>
      <RewardModal summary={reward} onClose={() => setReward(null)} />
    </>
  )
}
