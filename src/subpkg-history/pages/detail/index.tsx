import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { request } from '../../../utils/request'
import { useState, useEffect } from 'react'
import './index.scss'
import { getScoreColor, getScoreLevel } from '../../../utils/scoreStyle'

interface RecordDetail {
  id: string
  questionType: string
  question: string
  userAnswer: string
  referenceAnswer: string
  evaluation: string
  improvedAnswer: string
  score: number | null
  maxScore?: number | null
  createdAt: string
}

const TYPE_MAP: Record<string, string> = {
  comprehensive: '综合分析',
  planning: '组织管理',
  emergency: '应急应变',
  interpersonal: '人际关系',
  self: '自我认知',
  simulation: '情景模拟',
  material: '材料题',
  social: '社会现象',
  attitude: '态度观点',
  organize: '组织管理',
  relationship: '人际关系',
  situational: '情景模拟',
  zhenti: '真题',
}

export default function HistoryDetail() {
  const router = useRouter()
  const id = router.params.id

  const [record, setRecord] = useState<RecordDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDetail()
  }, [id])

  const fetchDetail = async () => {
    setLoading(true)
    try {
      // 正常从列表进入：直接读点击时缓存的完整记录（不依赖分页接口 pageSize 上限）
      const cached = Taro.getStorageSync('historyDetailCache') as RecordDetail | ''
      if (cached && typeof cached === 'object' && String(cached.id) === String(id)) {
        Taro.removeStorageSync('historyDetailCache')
        setRecord(cached)
        return
      }

      // 直接打开详情页 / 缓存失效：服务端 pageSize 上限为 20，按页查找直到命中
      let page = 1
      let totalPages = 1
      do {
        const data = await request({
          url: '/api/history',
          data: { page, pageSize: 20 },
        })
        const found = (data.records || []).find((r: RecordDetail) => String(r.id) === String(id))
        if (found) {
          setRecord(found)
          return
        }
        totalPages = Number(data.totalPages) || 1
        page += 1
      } while (page <= totalPages)
      Taro.showToast({ title: '记录不存在', icon: 'none' })
    } catch (err) {
      console.error('获取记录失败:', err)
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <View className='history-detail-page'>
        <Text className='loading-text'>加载中...</Text>
      </View>
    )
  }

  if (!record) {
    return (
      <View className='history-detail-page'>
        <Text className='loading-text'>记录不存在</Text>
      </View>
    )
  }

  return (
    <ScrollView className='history-detail-page' scrollY>
      {/* 题目 */}
      <View className='question-card'>
        <View className='question-header'>
          <Text className='question-type'>
            {TYPE_MAP[record.questionType] || record.questionType || '练习'}
          </Text>
          <Text className='question-score' style={{ color: getScoreColor(record.score, record.maxScore) }}>
            {record.score !== null && record.score !== undefined ? `${record.score}分 · ${getScoreLevel(record.score, record.maxScore)}` : '未批改'}
          </Text>
        </View>
        <Text className='question-text'>{record.question}</Text>
      </View>

      {/* 我的答案 */}
      <View className='answer-section'>
        <Text className='section-title'>📝 我的答案</Text>
        <View className='answer-card'>
          <Text className='answer-text'>{record.userAnswer || '无作答内容'}</Text>
        </View>
      </View>

      {/* AI点评 */}
      {record.evaluation && (
        <View className='evaluation-section'>
          <Text className='section-title'>📊 AI点评</Text>
          <View className='evaluation-card'>
            <Text className='evaluation-text'>{record.evaluation}</Text>
          </View>
        </View>
      )}

      {/* 改进版答案 */}
      {record.improvedAnswer && (
        <View className='improved-section'>
          <Text className='section-title'>✨ 改进版答案</Text>
          <View className='improved-card'>
            <Text className='improved-text'>{record.improvedAnswer}</Text>
          </View>
        </View>
      )}

      {/* 参考答案 */}
      {record.referenceAnswer && (
        <View className='reference-section'>
          <Text className='section-title'>✅ 参考答案</Text>
          <View className='reference-card'>
            <Text className='reference-text'>{record.referenceAnswer}</Text>
          </View>
        </View>
      )}

      {/* 底部按钮 */}
      <View className='footer'>
        <View className='action-btn primary' onClick={() => Taro.navigateBack()}>
          <Text className='action-text'>返回列表</Text>
        </View>
      </View>
    </ScrollView>
  )
}
