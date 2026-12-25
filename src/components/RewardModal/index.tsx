import { View, Text } from '@tarojs/components'
import type { RewardSummary } from '../../utils/practiceReward'

/** 组件样式统一用内联（Taro 不编译组件独立 SCSS） */
export default function RewardModal({
  summary,
  onClose,
}: {
  summary: RewardSummary | null
  onClose: () => void
}) {
  if (!summary) return null

  let pointsText = ''
  if (summary.pending) {
    pointsText = '学习点发放中…'
  } else if (summary.pointsEarned !== null) {
    if (summary.pointsEarned > 0) {
      pointsText = `学习点 +${summary.pointsEarned}（当前余额 ${summary.pointsBalance}）`
    } else if (summary.capped) {
      pointsText = '今日练习学习点已达上限'
    } else {
      pointsText = '本次练习学习点已计入'
    }
  } else if (!summary.pending) {
    pointsText = '学习点发放失败，可稍后重试'
  }

  return (
    <View
      onClick={onClose}
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 32px',
        zIndex: 9999,
      }}
    >
      <View
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '320px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          padding: '40px 32px 32px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
        }}
      >
        <View style={{ textAlign: 'center' }}>
          <Text style={{ fontSize: '56px', lineHeight: '68px' }}>🎉</Text>
          <Text style={{ display: 'block', fontSize: '18px', fontWeight: 'bold', color: '#1e293b', marginTop: '12px' }}>
            练习完成，奖励已到账
          </Text>
          <View style={{ marginTop: '24px' }}>
            <View style={{ backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '12px', padding: '16px', marginBottom: '12px' }}>
              <Text style={{ fontSize: '14px', fontWeight: '500', color: '#065f46' }}>
                今日任务：{summary.count} / {summary.target} 次
              </Text>
            </View>
            {pointsText ? (
              <View style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '16px' }}>
                <Text style={{ fontSize: '14px', fontWeight: '500', color: '#92400e' }}>{pointsText}</Text>
              </View>
            ) : null}
          </View>
        </View>
        <View
          onClick={onClose}
          style={{ marginTop: '24px', backgroundColor: '#2563eb', borderRadius: '12px', padding: '14px', textAlign: 'center' }}
        >
          <Text style={{ color: '#ffffff', fontSize: '15px', fontWeight: '500' }}>继续</Text>
        </View>
      </View>
    </View>
  )
}
