/**
 * 腾讯云实时语音识别 V2 的纯解析逻辑（与 Web 端 src/lib/tencentAsrShared.ts 同构）。
 *
 * 两个仓库无代码交叉，这里保留一份小程序专用副本；改动逻辑时两端需同步。
 * 小程序环境不使用 Object.fromEntries 等较新 API，避免低版本基础库不兼容。
 */

/** 大模型 2.0 引擎（按量计费、无免费额度） */
export const DEFAULT_TENCENT_ASR_ENGINE = '16k_zh_en_2.0'

/** 引擎是否属于大模型 2.0 */
export function isPaidEngine(engine: string): boolean {
  return /_2\.0$/.test(engine) || engine === 'bigmodel' || engine === 'hy_3.0'
}

export interface TencentAsrMessage {
  code: number
  message: string
  text: string
  final: boolean
  sliceType: number | null
  index: number | null
}

function textFromSentences(sentences: any): string {
  if (!sentences) return ''
  const list = Array.isArray(sentences) ? sentences : [sentences]
  return list.map((item: any) => item?.sentence || item?.text || '').filter(Boolean).join('')
}

function textFromResult(result: any): string {
  if (!result) return ''
  const list = Array.isArray(result) ? result : [result]
  return list.map((item: any) => item?.voice_text_str || item?.sentence || '').filter(Boolean).join('')
}

/**
 * 解析腾讯云 V2 的返回。
 * 普通模式是 result.voice_text_str；说话人分离模式可能是 result 数组或 sentences。
 */
export function parseTencentAsrMessage(data: any): TencentAsrMessage {
  const first = Array.isArray(data?.result) ? data.result[0] : data?.result
  return {
    code: Number(data?.code ?? 0),
    message: String(data?.message || ''),
    text: textFromSentences(data?.sentences) || textFromResult(data?.result),
    final: data?.final === 1,
    sliceType: typeof first?.slice_type === 'number' ? first.slice_type : null,
    index: typeof first?.index === 'number' ? first.index : null,
  }
}

export interface TencentAsrSliceState {
  completed: string
  slice: string
  index: number | null
}

export function emptyTencentAsrSliceState(): TencentAsrSliceState {
  return { completed: '', slice: '', index: null }
}

/**
 * 按腾讯云 V2 的 slice_type 合并文本：
 * - 新分片（slice_type=0 或 index 变化）重置当前分片，避免把上一片再拼一次；
 * - 同一分片内 voice_text_str 是累计值，只取增量；
 * - slice_type=2 时把当前分片固化到 completed。
 */
export function mergeTencentAsrSlice(
  state: TencentAsrSliceState,
  message: TencentAsrMessage,
): { state: TencentAsrSliceState; fullText: string; newPart: string } {
  if (!message.text) {
    return { state, fullText: state.completed + state.slice, newPart: '' }
  }

  const isNewSlice = message.sliceType === 0
    || (message.index !== null && state.index !== null && message.index !== state.index)
  const previousSlice = isNewSlice ? '' : state.slice
  let newPart = ''
  if (message.text.startsWith(previousSlice)) {
    newPart = message.text.slice(previousSlice.length)
  } else if (!previousSlice.startsWith(message.text)) {
    newPart = message.text
  }

  const fullText = state.completed + message.text
  if (message.sliceType === 2) {
    return {
      state: { completed: fullText, slice: '', index: null },
      fullText,
      newPart,
    }
  }
  return {
    state: { completed: state.completed, slice: message.text, index: message.index ?? state.index },
    fullText,
    newPart,
  }
}
