import Taro from '@tarojs/taro'
import { View, Text } from '@tarojs/components'
import { useState, useEffect, useRef, useCallback } from 'react'
import {
  emptyTencentAsrSliceState,
  mergeTencentAsrSlice,
  parseTencentAsrMessage,
  type TencentAsrSliceState,
} from '../../utils/tencentAsr'

const API_BASE = 'https://www.mianshidati.xyz'

/** 松手后等待服务端 final 结果的兜底上限 */
const FINAL_TIMEOUT = 2500

interface VoiceInputProps {
  onTextChange: (text: string) => void
  value: string
  placeholder?: string
}

/* ====== 内联样式（Taro 自定义组件样式不会被编译进 wxss，必须内联） ====== */

const STYLES = {
  container: { margin: '12px 0' } as React.CSSProperties,

  errorBox: {
    background: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    padding: '8px 12px',
    marginBottom: '8px',
    fontSize: '13px',
    color: '#ef4444',
  } as React.CSSProperties,

  retryText: {
    marginLeft: '8px',
    color: '#dc2626',
    textDecoration: 'underline',
    fontWeight: '500',
  } as React.CSSProperties,

  interimBox: {
    background: '#f0f9ff',
    border: '1px solid #bae6fd',
    borderRadius: '8px',
    padding: '10px 12px',
    marginBottom: '8px',
  } as React.CSSProperties,

  interimLabel: {
    fontSize: '12px',
    color: '#0284c7',
    fontWeight: '500',
    marginRight: '4px',
  } as React.CSSProperties,

  interimText: {
    fontSize: '14px',
    color: '#0c4a6e',
  } as React.CSSProperties,

  buttonBase: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '50px',
    borderRadius: '8px',
    border: '1px solid #e5e5e5',
  } as React.CSSProperties,

  buttonDefault: {
    background: '#f2f2f2',
  } as React.CSSProperties,

  buttonRecording: {
    background: '#3b82f6',
    borderColor: '#3b82f6',
  } as React.CSSProperties,

  buttonDisabled: {
    opacity: 0.6,
    background: '#e5e5e5',
  } as React.CSSProperties,

  buttonText: {
    fontSize: '18px',
    color: '#1a1a1a',
    fontWeight: '500',
    letterSpacing: '2px',
  } as React.CSSProperties,

  buttonTextRecording: {
    color: '#ffffff',
  } as React.CSSProperties,
}

export default function VoiceInput({ onTextChange, placeholder = '按住 说话' }: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [interimText, setInterimText] = useState('')
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  const [initing, setIniting] = useState(true)

  const recorderRef = useRef<any>(null)
  const socketRef = useRef<any>(null)
  const recordingLockRef = useRef(false)
  const interimTextRef = useRef('')
  const resultAppliedRef = useRef(false)
  // 当前会话的分片合并状态与完整文本
  const sliceStateRef = useRef<TencentAsrSliceState>(emptyTencentAsrSliceState())
  const fullTextRef = useRef('')
  // 是否已收到服务端 final，避免重复提交
  const finalReceivedRef = useRef(false)
  const finalTimerRef = useRef<any>(null)
  // 录音是否已停止（用户松手），此时不再发送音频帧
  const stoppedRef = useRef(false)
  // socket 是否已连通；未连通期间的音频帧先缓存，连上后回放
  const socketOpenRef = useRef(false)
  const pendingFramesRef = useRef<ArrayBuffer[]>([])
  // 最新一次 finalize，供只注册一次的录音回调使用
  const finalizeRef = useRef<(text: string) => void>(() => {})

  /** 取腾讯云 WebSocket 签名 URL；SecretKey 不下发小程序 */
  const fetchSign = useCallback(async () => {
    setIniting(true)
    setError('')
    try {
      const token = Taro.getStorageSync('token')
      const res = await Taro.request({
        url: `${API_BASE}/api/voice/tencent-sign`,
        header: { Authorization: `Bearer ${token}` },
        timeout: 35000,
      })
      if (res.data && res.data.url) {
        setReady(true)
        setError('')
      } else {
        throw new Error(res.data?.error || '获取签名失败')
      }
    } catch (e: any) {
      console.error('获取语音签名失败:', e)
      setReady(false)
      setError(e?.message || '语音识别服务初始化失败，请检查网络后重试')
    } finally {
      setIniting(false)
    }
  }, [])

  useEffect(() => {
    fetchSign()
  }, [fetchSign])

  /** 提交最终文本（保持原有一次性回填语义） */
  const applyFinalText = useCallback((text: string) => {
    if (!text || resultAppliedRef.current) return
    onTextChange((prev) => prev + (prev ? ' ' : '') + text)
    resultAppliedRef.current = true
  }, [onTextChange])

  /** 收尾：提交文本、关闭 socket、复位状态 */
  const finalize = useCallback((text: string) => {
    if (finalTimerRef.current) {
      clearTimeout(finalTimerRef.current)
      finalTimerRef.current = null
    }
    finalReceivedRef.current = true
    applyFinalText(text)
    const task = socketRef.current
    socketRef.current = null
    socketOpenRef.current = false
    pendingFramesRef.current = []
    if (task) {
      try { task.close({ code: 1000 }) } catch (e) {}
    }
    setInterimText('')
    interimTextRef.current = ''
    setIsRecording(false)
    recordingLockRef.current = false
  }, [applyFinalText])

  useEffect(() => {
    finalizeRef.current = finalize
  }, [finalize])

  // 录音器回调只注册一次：小程序 RecorderManager 是单例，重复注册会让每帧回调多次
  useEffect(() => {
    const recorder = Taro.getRecorderManager()
    recorderRef.current = recorder

    const handleFrame = (res: any) => {
      if (stoppedRef.current) return
      if (!res.frameBuffer) return
      const task = socketRef.current
      if (task && socketOpenRef.current) {
        try {
          task.send({ data: res.frameBuffer })
        } catch (e) {
          console.error('发送音频帧失败:', e)
        }
      } else {
        // 签名/连接还没就绪，先攒着，onOpen 后按序回放
        pendingFramesRef.current.push(res.frameBuffer)
      }
    }

    const handleStart = () => setIsRecording(true)

    // 用户松手后 recorder 停止：通知服务端 end，等它返回最终结果
    const handleStop = () => {
      setIsRecording(false)
      const task = socketRef.current
      if (!task) {
        finalizeRef.current(fullTextRef.current || interimTextRef.current)
        return
      }
      if (!socketOpenRef.current) {
        // 还没连上，onOpen 里会补发 end
        return
      }
      try { task.send({ data: JSON.stringify({ type: 'end' }) }) } catch (e) {}
      // 兜底：万一服务端不回 final，用已识别内容收尾
      finalTimerRef.current = setTimeout(() => {
        finalizeRef.current(fullTextRef.current || interimTextRef.current)
      }, FINAL_TIMEOUT)
    }

    const handleError = (err: any) => {
      console.error('录音错误:', err)
      setError(`录音失败：${err?.message || '请重试'}`)
      setIsRecording(false)
      recordingLockRef.current = false
      stoppedRef.current = true
      const task = socketRef.current
      socketRef.current = null
      socketOpenRef.current = false
      pendingFramesRef.current = []
      if (task) {
        try { task.close({ code: 1000 }) } catch (e) {}
      }
    }

    recorder.onFrameRecorded(handleFrame)
    recorder.onStart(handleStart)
    recorder.onStop(handleStop)
    recorder.onError(handleError)

    return () => {
      try { recorder.stop() } catch (e) {}
      if (finalTimerRef.current) clearTimeout(finalTimerRef.current)
      const task = socketRef.current
      socketRef.current = null
      socketOpenRef.current = false
      pendingFramesRef.current = []
      if (task) {
        try { task.close({ code: 1000 }) } catch (e) {}
      }
    }
  }, [])

  const startRecording = useCallback(async () => {
    if (recordingLockRef.current) return

    if (!ready) {
      setError('语音识别服务未就绪，请稍后重试')
      return
    }

    setError('')
    recordingLockRef.current = true
    stoppedRef.current = false
    finalReceivedRef.current = false
    resultAppliedRef.current = false
    sliceStateRef.current = emptyTencentAsrSliceState()
    fullTextRef.current = ''
    interimTextRef.current = ''
    setInterimText('')

    try {
      const { authSetting } = await Taro.getSetting()
      if (!authSetting['scope.record']) {
        await Taro.authorize({ scope: 'scope.record' })
      }

      // 先开录音，避免等签名（1~2 秒）期间用户说的话被吞；帧先缓存
      recorderRef.current.start({
        duration: 600000,
        numberOfChannels: 1,
        sampleRate: 16000,
        format: 'PCM',
        frameSize: 8,
      })

      // 每次会话都要新的签名（voice_id 与过期时间都会变）
      const token = Taro.getStorageSync('token')
      const signRes = await Taro.request({
        url: `${API_BASE}/api/voice/tencent-sign`,
        header: { Authorization: `Bearer ${token}` },
        timeout: 35000,
      })
      const signData: any = signRes.data || {}
      if (!signData.url) {
        throw new Error(signData.error || '获取语音识别签名失败')
      }

      const task = await Taro.connectSocket({ url: signData.url })
      socketRef.current = task

      task.onMessage((msg: any) => {
        if (finalReceivedRef.current) return
        let data: any
        try {
          data = JSON.parse(msg.data)
        } catch (e) {
          return
        }
        const parsed = parseTencentAsrMessage(data)
        if (parsed.code && parsed.code !== 0) {
          setError(parsed.message || '语音识别失败，请重试')
          finalizeRef.current(fullTextRef.current || interimTextRef.current)
          return
        }
        if (parsed.text) {
          const merged = mergeTencentAsrSlice(sliceStateRef.current, parsed)
          sliceStateRef.current = merged.state
          fullTextRef.current = merged.fullText
          interimTextRef.current = merged.fullText
          setInterimText(merged.fullText)
        }
        if (parsed.final) {
          finalizeRef.current(fullTextRef.current || interimTextRef.current)
        }
      })

      task.onError((err: any) => {
        console.error('语音 WebSocket 错误:', err)
        if (finalReceivedRef.current) return
        setError('语音识别连接错误，请重试')
        finalizeRef.current(fullTextRef.current || interimTextRef.current)
      })

      task.onClose(() => {
        if (finalReceivedRef.current) return
        // 服务端在 final 后主动关闭属正常，此时用已识别内容收尾
        finalizeRef.current(fullTextRef.current || interimTextRef.current)
      })

      task.onOpen(() => {
        socketOpenRef.current = true
        // 回放连上之前攒下的音频帧
        const buffered = pendingFramesRef.current
        pendingFramesRef.current = []
        for (const frame of buffered) {
          try { task.send({ data: frame }) } catch (e) {}
        }
        // 用户已经松手了，直接收尾，避免白录
        if (stoppedRef.current) {
          try { task.send({ data: JSON.stringify({ type: 'end' }) }) } catch (e) {}
          finalTimerRef.current = setTimeout(() => {
            finalizeRef.current(fullTextRef.current || interimTextRef.current)
          }, FINAL_TIMEOUT)
        }
      })
    } catch (e: any) {
      console.error('启动录音失败:', e)
      setError(`启动录音失败：${e?.message || '请检查权限或网络'}`)
      setIsRecording(false)
      recordingLockRef.current = false
      stoppedRef.current = true
      try { recorderRef.current?.stop() } catch (err) {}
      const task = socketRef.current
      socketRef.current = null
      socketOpenRef.current = false
      pendingFramesRef.current = []
      if (task) {
        try { task.close({ code: 1000 }) } catch (err) {}
      }
    }
  }, [ready])

  const stopRecording = useCallback(() => {
    stoppedRef.current = true
    if (recorderRef.current) {
      recorderRef.current.stop()
    }
  }, [])

  const buttonText = isRecording
    ? '松开 结束'
    : initing
      ? '服务初始化中'
      : ready
        ? placeholder
        : '服务不可用，请重试'

  // 按钮样式合并
  const buttonStyle = {
    ...STYLES.buttonBase,
    ...(isRecording ? STYLES.buttonRecording : !ready ? STYLES.buttonDisabled : STYLES.buttonDefault),
  }

  const textStyle = {
    ...STYLES.buttonText,
    ...(isRecording ? STYLES.buttonTextRecording : {}),
  }

  return (
    <View style={STYLES.container}>
      {error && (
        <View style={STYLES.errorBox}>
          <Text>{error}</Text>
          {!ready && (
            <Text style={STYLES.retryText} onTap={fetchSign}>点击重试</Text>
          )}
        </View>
      )}

      {interimText && (
        <View style={STYLES.interimBox}>
          <Text style={STYLES.interimLabel}>识别中：</Text>
          <Text style={STYLES.interimText}>{interimText}</Text>
        </View>
      )}

      <View
        style={buttonStyle}
        onTouchStart={ready ? startRecording : undefined}
        onTouchEnd={stopRecording}
        onTouchCancel={stopRecording}
      >
        <Text style={textStyle}>{buttonText}</Text>
      </View>
    </View>
  )
}
