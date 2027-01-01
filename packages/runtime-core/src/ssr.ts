// ============================================================
// SSR 序列化协议 — 结果与相邻文本节点边界
// ============================================================

/**
 * SSR 节点序列化结果。
 * startsWithText / endsWithText 表示在同一个 DOM 父级下，输出内容的首个、
 * 最后一个真实节点是否为文本节点；空输出（html === ''）不参与边界判断。
 */
export interface SsrSerializedNode {
  html: string
  startsWithText: boolean
  endsWithText: boolean
}

/** 相邻文本节点之间的 SSR 注释分隔符。 */
export const SSR_TEXT_SEPARATOR = '<!-- -->'

/** SSR_TEXT_SEPARATOR 解析为 DOM Comment 后的 data 值（hydration 匹配用）。 */
export const SSR_TEXT_SEPARATOR_DATA = ' '

/**
 * 拼接同一 DOM 父级下的 SSR 序列化结果。
 * 当前一个结果以文本结尾、后一个结果以文本开头时插入分隔注释；
 * 空结果不产生边界，也不影响首尾节点类型。
 */
export function joinSsrSerializedNodes(
  parts: SsrSerializedNode[],
): SsrSerializedNode {
  let html = ''
  let startsWithText = false
  let endsWithText = false
  let hasOutput = false
  let previousEndsWithText = false

  for (const part of parts) {
    if (!part || part.html === '') continue

    if (hasOutput && previousEndsWithText && part.startsWithText) {
      html += SSR_TEXT_SEPARATOR
    }
    if (!hasOutput) {
      startsWithText = part.startsWithText
      hasOutput = true
    }

    html += part.html
    endsWithText = part.endsWithText
    previousEndsWithText = part.endsWithText
  }

  return { html, startsWithText, endsWithText }
}
