import { View, Text, Button, Image, Picker } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState, useEffect, createContext, useContext } from 'react'
import './index.scss'
import iconMicrophone from '../../assets/icons/microphone.png'
import iconScroll from '../../assets/icons/scroll.png'
import iconNewspaper from '../../assets/icons/newspaper.png'
import iconClock from '../../assets/icons/clock.png'
import pandaReading from '../../assets/images/panda-reading-120.png'
import pandaWriting from '../../assets/images/panda-writing-120.png'
import pandaThumbsup from '../../assets/images/panda-thumbsup-120.png'
import { getDailyTask, getTaskHint, getMascotStage, setDailyTaskTarget } from '../../utils/dailyTask'
import { SHOW_MATERIALS, SHOW_NEWS } from '../../utils/features'
import type { DailyTaskState } from '../../utils/dailyTask'
import { fetchSupplyBalance, fetchAllCollection } from '../../utils/supply'
import { request } from '../../utils/request'
import { getCollectionImageUrl } from '../../utils/collectionAssets'
import { THEME_META, type SupplyCategory } from '../../utils/theme'
import { fetchTodayFocus } from '../../utils/focus'
import {
  DEFAULT_EXAMS,
  formatExamDate,
  getBeijingDateString,
  getCustomExam,
  getExamCountdown,
  saveCustomExam,
  clearCustomExam,
  type ExamItem,
} from '../../utils/examCountdown'

// 全局登录状态
interface AuthContextType {
  isLoggedIn: boolean
  user: { id: string; username: string; nickname: string | null } | null
  token: string | null
  login: (token: string, user: any) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextType>({
  isLoggedIn: false,
  user: null,
  token: null,
  login: () => {},
  logout: () => {},
})

export function useAuth() {
  return useContext(AuthContext)
}

const TARGET_PRESETS = [1, 3, 5, 10]

interface CollectionItem {
  id: number
  name: string
  rarity: string
  imageUrl: string
  collected: boolean
  isEquipped: boolean
  obtainedAt: string | null
}

export default function Index() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loggingIn, setLoggingIn] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [dailyTask, setDailyTask] = useState<DailyTaskState>({ count: 0, target: 3, completed: false, date: '', progress: 0 })
  const [showTargetPicker, setShowTargetPicker] = useState(false)
  const [supplyBalance, setSupplyBalance] = useState(0)
  const [equippedItem, setEquippedItem] = useState<{ id: number; name: string; imageUrl: string; rarity: string; category?: string } | null>(null)
  const [showMascotPicker, setShowMascotPicker] = useState(false)
  const [collectionItems, setCollectionItems] = useState<CollectionItem[]>([])
  const [pickerLoading, setPickerLoading] = useState(false)
  const [todayFocusMinutes, setTodayFocusMinutes] = useState(0)
  const [lastTheme, setLastTheme] = useState<SupplyCategory>('pixelPet')
  const [customExam, setCustomExam] = useState<ExamItem | null>(null)
  const [showExamPicker, setShowExamPicker] = useState(false)
  const [draftExamDate, setDraftExamDate] = useState('')
  const [examNow, setExamNow] = useState(() => new Date())

  // 检查本地登录状态 + 每日任务
  useEffect(() => {
    const storedToken = Taro.getStorageSync('token')
    const storedUser = Taro.getStorageSync('user')
    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(storedUser)
      setIsLoggedIn(true)
    }
    setDailyTask(getDailyTask())
    setLoading(false)

    const savedTheme = (Taro.getStorageSync('lastSupplyTheme') as SupplyCategory) || 'pixelPet'
    setLastTheme(savedTheme)

    const savedExam = getCustomExam()
    setCustomExam(savedExam)
    setDraftExamDate(savedExam?.date || getBeijingDateString())

    // 获取学习点余额和已装备伙伴
    if (storedToken) {
      fetchSupplyBalance()
        .then((data) => {
          setSupplyBalance(data.balance)
          if (data.equippedItem) {
            setEquippedItem(data.equippedItem)
          }
        })
        .catch((err) => console.error('获取学习点失败:', err))

      fetchAllCollection()
    }

    // 获取今日专注时长
    if (storedToken) {
      fetchTodayFocus()
        .then((data) => setTodayFocusMinutes(data.totalMinutes || 0))
        .catch((err) => console.error('获取今日专注失败:', err))
    }
  }, [])

  useDidShow(() => {
    setExamNow(new Date())
  })

  useEffect(() => {
    const timer = setInterval(() => setExamNow(new Date()), 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  // 根据完成比例切换 mascot（0-32% 阅读 / 33-65% 写作 / 66%+ 点赞）
  const stage = getMascotStage(dailyTask.progress)
  const pandaMascot = stage === 2 ? pandaThumbsup : stage === 1 ? pandaWriting : pandaReading
  const displayedExams = customExam ? [customExam] : DEFAULT_EXAMS

  const login = (newToken: string, newUser: any) => {
    Taro.setStorageSync('token', newToken)
    Taro.setStorageSync('user', newUser)
    setToken(newToken)
    setUser(newUser)
    setIsLoggedIn(true)
  }

  const logout = () => {
    Taro.removeStorageSync('token')
    Taro.removeStorageSync('user')
    setToken(null)
    setUser(null)
    setIsLoggedIn(false)
  }

  const handleLogin = async () => {
    if (loggingIn) return
    setLoggingIn(true)
    try {
      const { code } = await Taro.login()
      console.log('获取到 code:', code)

      const res = await Taro.request({
        url: 'https://www.mianshidati.xyz/api/auth/wechat-login',
        method: 'POST',
        data: { code },
        timeout: 15000,
      })

      console.log('后端返回:', res.data)

      if (res.data.token) {
        login(res.data.token, res.data.user)
        Taro.showToast({ title: '登录成功', icon: 'success' })
      } else {
        console.error('登录失败:', res.data)
        Taro.showToast({ title: res.data.error || '登录失败', icon: 'none' })
      }
    } catch (err: any) {
      console.error('登录失败:', err)
      const raw = String(err?.errMsg || err?.message || '')
      const timedOut = raw.toLowerCase().indexOf('timeout') >= 0
      Taro.showToast({
        title: timedOut ? '登录超时，请重试' : '登录失败',
        icon: 'none',
      })
    } finally {
      setLoggingIn(false)
    }
  }

  const handleNavigate = (route: string, isTab: boolean) => {
    if (isTab) {
      Taro.switchTab({ url: route })
    } else {
      Taro.navigateTo({ url: route })
    }
  }

  const handleStartPractice = () => {
    Taro.switchTab({ url: '/pages/interview/interview' })
  }

  const handleGoSupply = () => {
    Taro.navigateTo({ url: `/subpkg-supply/pages/draw/index?category=${lastTheme}` })
  }

  const handlePickTheme = (c: SupplyCategory, e: any) => {
    e.stopPropagation()
    setLastTheme(c)
    Taro.setStorageSync('lastSupplyTheme', c)
    Taro.navigateTo({ url: `/subpkg-supply/pages/draw/index?category=${c}` })
  }

  const handleGoFocus = () => {
    Taro.navigateTo({ url: '/subpkg-focus/pages/timer/index' })
  }

  const handleGoMaterials = () => {
    Taro.setStorageSync('newsDefaultView', 'material')
    Taro.switchTab({ url: '/pages/news/news' })
  }

  // 内容板块（要闻/素材）在小程序端隐藏时，引导用户复制网页版网址
  const handleCopyWeb = () => {
    Taro.setClipboardData({
      data: 'https://mianshidati.xyz',
      success: () => {
        Taro.showToast({ title: '网页版网址已复制', icon: 'none' })
      },
    })
  }

  const fetchCollection = async () => {
    try {
      const data = await fetchAllCollection()
      setCollectionItems(data.items as CollectionItem[])
    } catch (err) {
      console.error('获取图鉴失败:', err)
    }
  }

  const handleEquip = async (itemId: number | null) => {
    if (pickerLoading) return
    setPickerLoading(true)
    try {
      await request({
        url: '/api/supply/collection/equip',
        method: 'POST',
        data: { itemId },
      })
      const data = await fetchSupplyBalance()
      setSupplyBalance(data.balance)
      setEquippedItem(data.equippedItem || null)
      setShowMascotPicker(false)
      Taro.showToast({
        title: itemId ? '已设为首页展示' : '已恢复默认熊猫',
        icon: 'none',
      })
      // 同步更新 collection 中的 isEquipped
      setCollectionItems((prev) =>
        prev.map((item) => ({ ...item, isEquipped: item.id === itemId }))
      )
    } catch (err) {
      Taro.showToast({
        title: err instanceof Error ? err.message : '操作失败',
        icon: 'none',
      })
    } finally {
      setPickerLoading(false)
    }
  }

  const handleOpenMascotPicker = () => {
    setShowMascotPicker(true)
    if (collectionItems.length === 0 && token) {
      fetchCollection()
    }
  }

  const handleSetTarget = (n: number) => {
    const state = setDailyTaskTarget(n)
    setDailyTask(state)
    setShowTargetPicker(false)
  }

  const handleOpenExamPicker = () => {
    setDraftExamDate(customExam?.date || getBeijingDateString())
    setShowExamPicker(true)
  }

  const handleSaveExam = () => {
    const exam = saveCustomExam(draftExamDate)
    if (!exam) {
      Taro.showToast({ title: '请选择有效日期', icon: 'none' })
      return
    }
    setCustomExam(exam)
    setShowExamPicker(false)
    Taro.showToast({ title: '考试日期已保存', icon: 'none' })
  }

  const handleResetExam = () => {
    clearCustomExam()
    setCustomExam(null)
    setDraftExamDate(getBeijingDateString())
    setShowExamPicker(false)
    Taro.showToast({ title: '已恢复默认考试', icon: 'none' })
  }

  const modules = [
    {
      title: 'AI 面试训练',
      icon: iconMicrophone,
      color: '#eef2f8',
      textColor: '#4a5568',
      stats: '200+真题',
      route: '/pages/interview/interview',
      isTab: true,
    },
    {
      title: '申论真题训练',
      icon: iconScroll,
      color: '#eef8f2',
      textColor: '#4a5560',
      stats: '97题',
      route: '/pages/shenlun/shenlun',
      isTab: true,
    },
    ...(SHOW_NEWS
      ? [
          {
            title: '每日政务要闻',
            icon: iconNewspaper,
            color: '#f8f4ee',
            textColor: '#555048',
            stats: '每日更新',
            route: '/pages/news/news',
            isTab: true,
          },
        ]
      : []),
    ...(SHOW_MATERIALS
      ? [
          {
            title: '每周素材积累',
            icon: iconNewspaper,
            color: '#eef6f8',
            textColor: '#4a5560',
            stats: '每周更新',
            route: '/pages/news/news',
            isTab: true,
            view: 'material',
          },
        ]
      : []),
    {
      title: '练习记录',
      icon: iconClock,
      color: '#f4eef8',
      textColor: '#504a55',
      stats: '查看历史',
      route: '/subpkg-history/pages/list/index',
      isTab: false,
    },
  ]

  const stats = [
    { num: '200+', label: '面试真题' },
    { num: '97', label: '申论题目' },
    { num: '7', label: '面试题型' },
    { num: 'AI', label: '智能批改' },
  ]

  if (loading) {
    return (
      <View className='index'>
        <View className='loading'>
          <Text>加载中...</Text>
        </View>
      </View>
    )
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, token, login, logout }}>
      <View className='index'>
        {/* 顶部 Hero 卡片 */}
        <View className='hero-card'>
          <View className='hero-header'>
            <View className='hero-brand'>
              <Text className='hero-title'>申面智能小助手</Text>
              <Text className='hero-subtitle'>你的个人备考助手</Text>
            </View>
            {!isLoggedIn ? (
              <Button
                className='login-pill'
                onClick={handleLogin}
                loading={loggingIn}
                disabled={loggingIn}
              >
                {loggingIn ? '登录中...' : '登录'}
              </Button>
            ) : (
              <View className='user-pill'>
                <Text className='user-pill-text'>{user?.nickname || user?.username || '我'}</Text>
              </View>
            )}
          </View>

          <View className='hero-body'>
            <View
              className={`hero-mascot-wrap ${equippedItem?.rarity === 'rare' ? 'rare-shimmer' : ''}`}
              onClick={handleOpenMascotPicker}
            >
                {equippedItem ? (
                <Image
                  className='hero-mascot'
                  src={getCollectionImageUrl(equippedItem.imageUrl)}
                  mode='aspectFit'
                />
              ) : (
                <Image className='hero-mascot' src={pandaMascot} mode='aspectFit' />
              )}
            </View>
            <View className='hero-info'>
              <View className='streak-badge'>
                <Text className='streak-text'>连续打卡 1 天</Text>
              </View>
              <View className='hero-stats-row'>
                <View className='hero-stat-mini'>
                  <Text className='hero-stat-num'>{dailyTask.count}</Text>
                  <Text className='hero-stat-label'>今日练习</Text>
                </View>
                <View className='hero-stat-mini target-col'>
                  <View className='target-header'>
                    <Text className='hero-stat-num'>{dailyTask.progress}%</Text>
                    <Text className='target-gear' onClick={(e) => { e.stopPropagation(); setShowTargetPicker(true) }}>⚙</Text>
                  </View>
                  <Text className='hero-stat-label'>今日目标</Text>
                </View>
              </View>
            </View>
          </View>

          <View className='progress-track'>
            <View className='progress-fill' style={{ width: `${dailyTask.progress}%` }} />
          </View>

          <Text className='task-hint'>{getTaskHint(dailyTask.count, dailyTask.target)}</Text>

          <Button className='start-btn' onClick={handleStartPractice}>
            开始练习
          </Button>
        </View>

        {/* 考试倒计时 */}
        <View className='exam-countdown-card'>
          <View className='exam-countdown-header'>
            <View>
              <Text className='exam-countdown-title'>考试倒计时</Text>
              <Text className='exam-countdown-subtitle'>按北京时间自然日计算</Text>
            </View>
            <Text className='exam-countdown-setting' onClick={handleOpenExamPicker}>设置</Text>
          </View>
          <View className='exam-countdown-list'>
            {displayedExams.map((exam) => {
              const countdown = getExamCountdown(exam, examNow)
              return (
                <View key={exam.id} className='exam-countdown-item' onClick={handleOpenExamPicker}>
                  <View className='exam-countdown-info'>
                    <Text className='exam-countdown-name'>{exam.name}</Text>
                    <Text className='exam-countdown-date'>{formatExamDate(exam.date)}</Text>
                  </View>
                  <Text className={`exam-countdown-value exam-countdown-${countdown.status}`}>
                    {countdown.displayText}
                  </Text>
                </View>
              )
            })}
          </View>
        </View>

        {/* 补给站入口 */}
        <View className='supply-entry' onClick={handleGoSupply}>
          <View className='supply-entry-left'>
            <Text className='supply-entry-icon'>🎁</Text>
            <View className='supply-entry-info'>
              <Text className='supply-entry-title'>补给站</Text>
              <View className='supply-entry-themes'>
                {(['pixelPet', 'nbaStar'] as SupplyCategory[]).map((c) => (
                  <View
                    key={c}
                    className={`supply-theme-chip ${lastTheme === c ? 'active' : ''}`}
                    onClick={(e) => handlePickTheme(c, e)}
                  >
                    <Text className='theme-chip-icon'>{THEME_META[c].icon}</Text>
                    <Text className='theme-chip-label'>{THEME_META[c].label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
          <View className='supply-entry-right'>
            <Text className='supply-entry-points'>{supplyBalance} 点</Text>
            <Text className='supply-entry-arrow'>→</Text>
          </View>
        </View>

        {/* 专注入口 */}
        <View className='supply-entry' onClick={handleGoFocus}>
          <View className='supply-entry-left'>
            <Text className='supply-entry-icon'>⏱️</Text>
            <View className='supply-entry-info'>
              <Text className='supply-entry-title'>专注台</Text>
              <Text className='supply-entry-subtitle'>30/60 分钟专注，赢学习点</Text>
            </View>
          </View>
          <View className='supply-entry-right'>
            <Text className='supply-entry-points'>今日 {todayFocusMinutes} 分钟</Text>
            <Text className='supply-entry-arrow'>→</Text>
          </View>
        </View>

        {/* 每周素材积累入口 */}
        {SHOW_MATERIALS && (
          <View className='supply-entry' onClick={handleGoMaterials}>
            <View className='supply-entry-left'>
              <Text className='supply-entry-icon'>📚</Text>
              <View className='supply-entry-info'>
                <Text className='supply-entry-title'>每周素材积累</Text>
                <Text className='supply-entry-subtitle'>时评精选 · 论点结构 · 金句摘录</Text>
              </View>
            </View>
            <View className='supply-entry-right'>
              <Text className='supply-entry-points'>每周更新</Text>
              <Text className='supply-entry-arrow'>→</Text>
            </View>
          </View>
        )}

        {/* 训练模块 */}
        <View className='section'>
          <Text className='section-title'>训练模块</Text>
          <View className='modules-grid'>
            {modules.map((module) => (
              <View
                key={module.route}
                className='module-card'
                onClick={() => {
                  if (module.view) {
                    Taro.setStorageSync('newsDefaultView', module.view)
                  }
                  handleNavigate(module.route, module.isTab)
                }}
              >
                <View className='module-card-main'>
                  <View className='module-icon' style={{ background: module.color }}>
                    <Image className='module-icon-img' src={module.icon} mode='aspectFit' />
                  </View>
                  <View className='module-card-info'>
                    <Text className='module-card-title'>{module.title}</Text>
                    <Text className='module-card-stats' style={{ color: module.textColor }}>
                      {module.stats}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
          {(!SHOW_NEWS || !SHOW_MATERIALS) && (
            <View className='web-hint' onClick={handleCopyWeb}>
              <Text className='web-hint-text'>
                每日政务新闻更新和文章素材积累模块，可至网页端查看（点击复制网址）
              </Text>
            </View>
          )}
        </View>

        {/* 数据概览 */}
        <View className='section'>
          <Text className='section-title'>数据概览</Text>
          <View className='stats-grid'>
            {stats.map((stat) => (
              <View key={stat.label} className='stat-card'>
                <Text className='stat-num'>{stat.num}</Text>
                <Text className='stat-label'>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 底部 */}
        <View className='footer'>
          <Text className='footer-text'>个人备考工具 · 非经营性</Text>
        </View>

        {/* 目标设置弹层 */}
        {showTargetPicker && (
          <View className='target-picker-overlay' onClick={() => setShowTargetPicker(false)}>
            <View className='target-picker' onClick={(e) => e.stopPropagation()}>
              <View className='target-picker-header'>
                <Text className='target-picker-title'>设置今日目标</Text>
                <Text className='target-picker-close' onClick={() => setShowTargetPicker(false)}>✕</Text>
              </View>
              <View className='target-presets'>
                {TARGET_PRESETS.map((n) => (
                  <View
                    key={n}
                    className={`target-preset ${dailyTask.target === n ? 'target-preset-active' : ''}`}
                    onClick={() => handleSetTarget(n)}
                  >
                    <Text className='target-preset-text'>{n} 次</Text>
                  </View>
                ))}
              </View>
              <Text className='target-picker-hint'>预设次数，点击即生效</Text>
            </View>
          </View>
        )}

        {/* 考试日期设置弹层 */}
        {showExamPicker && (
          <View className='exam-picker-overlay' onClick={() => setShowExamPicker(false)}>
            <View className='exam-picker' onClick={(e) => e.stopPropagation()}>
              <View className='exam-picker-header'>
                <Text className='exam-picker-title'>设置考试日期</Text>
                <Text className='exam-picker-close' onClick={() => setShowExamPicker(false)}>✕</Text>
              </View>
              <Text className='exam-picker-hint'>设置后将显示“我的考试”，替换默认考试日期</Text>
              <Picker
                mode='date'
                value={draftExamDate}
                onChange={(e) => setDraftExamDate(e.detail.value)}
              >
                <View className='exam-picker-date-trigger'>
                  <Text className='exam-picker-date-label'>考试日期</Text>
                  <Text className='exam-picker-date-value'>{formatExamDate(draftExamDate)}</Text>
                </View>
              </Picker>
              <View className='exam-picker-actions'>
                <Button className='exam-picker-reset' onClick={handleResetExam}>恢复默认</Button>
                <Button className='exam-picker-save' onClick={handleSaveExam}>保存设置</Button>
              </View>
            </View>
          </View>
        )}

        {/* 伙伴装备选择器弹层 */}
        {showMascotPicker && (
          <View className='mascot-picker-overlay' onClick={() => setShowMascotPicker(false)}>
            <View className='mascot-picker' onClick={(e) => e.stopPropagation()}>
              <View className='mascot-picker-header'>
                <Text className='mascot-picker-title'>选择在首页展示的伙伴</Text>
                <Text className='mascot-picker-close' onClick={() => setShowMascotPicker(false)}>✕</Text>
              </View>

              <View className='mascot-picker-grid'>
                {/* 默认熊猫 */}
                <View
                  className={`mascot-picker-item ${!equippedItem ? 'mascot-picker-item-active' : ''}`}
                  onClick={() => handleEquip(null)}
                >
                  <Image
                    className='mascot-picker-img'
                    src={pandaReading}
                    mode='aspectFit'
                  />
                  <Text className='mascot-picker-name'>默认熊猫</Text>
                  {!equippedItem && <Text className='mascot-picker-badge'>展示中</Text>}
                </View>

                {/* 已收集物品 */}
                {collectionItems
                  .filter((item) => item.collected)
                  .map((item) => (
                    <View
                      key={item.id}
                      className={`mascot-picker-item ${item.isEquipped ? 'mascot-picker-item-active' : ''} ${item.rarity === 'rare' ? 'mascot-picker-item-rare' : ''}`}
                      onClick={() => handleEquip(item.id)}
                    >
                      <Image
                        className='mascot-picker-img'
                        src={getCollectionImageUrl(item.imageUrl)}
                        mode='aspectFit'
                      />
                      <Text className='mascot-picker-name'>{item.name}</Text>
                      {item.isEquipped && <Text className='mascot-picker-badge'>展示中</Text>}
                    </View>
                  ))}
              </View>

              {collectionItems.filter((i) => i.collected).length === 0 && (
                <View className='mascot-picker-empty'>
                  <Text className='mascot-picker-empty-text'>还没有收集到物品，去补给站抽取吧</Text>
                </View>
              )}
            </View>
          </View>
        )}
      </View>
    </AuthContext.Provider>
  )
}
