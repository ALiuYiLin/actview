// ============================================================
// 事件类型与 DOM 事件属性
// ============================================================

// ============================================================
// 事件类型
// ============================================================

/** 表单事件 — target 上带 value/checked 等输入属性 */
export interface FormEvent extends Event {
  target: EventTarget & {
    value: string
    checked: boolean
  }
}

/**
 * 事件处理器通用形状（原生 DOM 事件，无合成事件包装）。
 * 用「方法双变」技巧（bivarianceHack，对齐 React）：TS 函数参数逆变检查下
 * `(e: MouseEvent) => void` 不能赋给 `(e: Event) => void`；方法参数按双变
 * 检查，放宽容器的赋值方向、保留 E 的精确类型（窄事件 handler 可赋给宽事件
 * prop；运行时 DOM 派发保证事件与声明元素匹配，实践中安全）。
 */
export type EventHandler<E extends Event = Event> = {
  bivarianceHack(event: E): void
}['bivarianceHack']

// ============================================================
// DOM 事件（全量常用，含 capture 变体）
// ============================================================

export interface DOMAttributes {
  // 鼠标
  onClick?: EventHandler<MouseEvent>
  onDblClick?: EventHandler<MouseEvent>
  onMouseDown?: EventHandler<MouseEvent>
  onMouseUp?: EventHandler<MouseEvent>
  onMouseMove?: EventHandler<MouseEvent>
  onMouseEnter?: EventHandler<MouseEvent>
  onMouseLeave?: EventHandler<MouseEvent>
  onMouseOver?: EventHandler<MouseEvent>
  onMouseOut?: EventHandler<MouseEvent>
  onContextMenu?: EventHandler<MouseEvent>
  // 键盘
  onKeyDown?: EventHandler<KeyboardEvent>
  onKeyUp?: EventHandler<KeyboardEvent>
  onKeyPress?: EventHandler<KeyboardEvent>
  // 焦点
  onFocus?: EventHandler<FocusEvent>
  onBlur?: EventHandler<FocusEvent>
  onFocusIn?: EventHandler<FocusEvent>
  onFocusOut?: EventHandler<FocusEvent>
  // 表单
  onInput?: EventHandler<FormEvent>
  onChange?: EventHandler<FormEvent>
  onSubmit?: EventHandler<FormEvent>
  onReset?: EventHandler<FormEvent>
  onInvalid?: EventHandler<FormEvent>
  onSelect?: EventHandler<FormEvent>
  onSearch?: EventHandler<FormEvent>
  // 剪贴板
  onCopy?: EventHandler<ClipboardEvent>
  onCut?: EventHandler<ClipboardEvent>
  onPaste?: EventHandler<ClipboardEvent>
  // 拖拽
  onDrag?: EventHandler<DragEvent>
  onDragStart?: EventHandler<DragEvent>
  onDragEnd?: EventHandler<DragEvent>
  onDragOver?: EventHandler<DragEvent>
  onDragEnter?: EventHandler<DragEvent>
  onDragLeave?: EventHandler<DragEvent>
  onDrop?: EventHandler<DragEvent>
  // 指针
  onPointerDown?: EventHandler<PointerEvent>
  onPointerUp?: EventHandler<PointerEvent>
  onPointerMove?: EventHandler<PointerEvent>
  onPointerEnter?: EventHandler<PointerEvent>
  onPointerLeave?: EventHandler<PointerEvent>
  // 触摸
  onTouchStart?: EventHandler<TouchEvent>
  onTouchEnd?: EventHandler<TouchEvent>
  onTouchMove?: EventHandler<TouchEvent>
  onTouchCancel?: EventHandler<TouchEvent>
  // 滚动 / 滚轮
  onScroll?: EventHandler<Event>
  /** passive 修饰符（actview 事件系统小写后缀解析） */
  onScrollPassive?: EventHandler<Event>
  onWheel?: EventHandler<WheelEvent>
  // 媒体 / 资源
  onLoad?: EventHandler<Event>
  onError?: EventHandler<Event>
  onAbort?: EventHandler<Event>
  onCanPlay?: EventHandler<Event>
  onEnded?: EventHandler<Event>
  onLoadedData?: EventHandler<Event>
  onPause?: EventHandler<Event>
  onPlay?: EventHandler<Event>
  onPlaying?: EventHandler<Event>
  onProgress?: EventHandler<Event>
  onTimeUpdate?: EventHandler<Event>
  onVolumeChange?: EventHandler<Event>
  onWaiting?: EventHandler<Event>
  // 动画 / 过渡
  onAnimationStart?: EventHandler<AnimationEvent>
  onAnimationEnd?: EventHandler<AnimationEvent>
  onTransitionEnd?: EventHandler<TransitionEvent>
  // capture 变体（主要事件）
  onClickCapture?: EventHandler<MouseEvent>
  onMouseDownCapture?: EventHandler<MouseEvent>
  onMouseUpCapture?: EventHandler<MouseEvent>
  onKeyDownCapture?: EventHandler<KeyboardEvent>
  onKeyUpCapture?: EventHandler<KeyboardEvent>
  onFocusCapture?: EventHandler<FocusEvent>
  onBlurCapture?: EventHandler<FocusEvent>
  onChangeCapture?: EventHandler<FormEvent>
  onInputCapture?: EventHandler<FormEvent>
  onSubmitCapture?: EventHandler<FormEvent>
  onScrollCapture?: EventHandler<Event>
  // 小写形式（历史兼容；运行时 parseEventKey 统一 toLowerCase，全量对齐驼峰版）
  onclick?: EventHandler<MouseEvent>
  ondblclick?: EventHandler<MouseEvent>
  onmousedown?: EventHandler<MouseEvent>
  onmouseup?: EventHandler<MouseEvent>
  onmousemove?: EventHandler<MouseEvent>
  onmouseenter?: EventHandler<MouseEvent>
  onmouseleave?: EventHandler<MouseEvent>
  onmouseover?: EventHandler<MouseEvent>
  onmouseout?: EventHandler<MouseEvent>
  oncontextmenu?: EventHandler<MouseEvent>
  onkeydown?: EventHandler<KeyboardEvent>
  onkeyup?: EventHandler<KeyboardEvent>
  onkeypress?: EventHandler<KeyboardEvent>
  onfocus?: EventHandler<FocusEvent>
  onblur?: EventHandler<FocusEvent>
  onfocusin?: EventHandler<FocusEvent>
  onfocusout?: EventHandler<FocusEvent>
  oninput?: EventHandler<FormEvent>
  onchange?: EventHandler<FormEvent>
  onsubmit?: EventHandler<FormEvent>
  onreset?: EventHandler<FormEvent>
  oninvalid?: EventHandler<FormEvent>
  onselect?: EventHandler<FormEvent>
  onsearch?: EventHandler<FormEvent>
  oncopy?: EventHandler<ClipboardEvent>
  oncut?: EventHandler<ClipboardEvent>
  onpaste?: EventHandler<ClipboardEvent>
  ondrag?: EventHandler<DragEvent>
  ondragstart?: EventHandler<DragEvent>
  ondragend?: EventHandler<DragEvent>
  ondragover?: EventHandler<DragEvent>
  ondragenter?: EventHandler<DragEvent>
  ondragleave?: EventHandler<DragEvent>
  ondrop?: EventHandler<DragEvent>
  onpointerdown?: EventHandler<PointerEvent>
  onpointerup?: EventHandler<PointerEvent>
  onpointermove?: EventHandler<PointerEvent>
  onpointerenter?: EventHandler<PointerEvent>
  onpointerleave?: EventHandler<PointerEvent>
  ontouchstart?: EventHandler<TouchEvent>
  ontouchend?: EventHandler<TouchEvent>
  ontouchmove?: EventHandler<TouchEvent>
  ontouchcancel?: EventHandler<TouchEvent>
  onscroll?: EventHandler<Event>
  onwheel?: EventHandler<WheelEvent>
  onload?: EventHandler<Event>
  onerror?: EventHandler<Event>
  onabort?: EventHandler<Event>
  oncanplay?: EventHandler<Event>
  onended?: EventHandler<Event>
  onloadeddata?: EventHandler<Event>
  onpause?: EventHandler<Event>
  onplay?: EventHandler<Event>
  onplaying?: EventHandler<Event>
  onprogress?: EventHandler<Event>
  ontimeupdate?: EventHandler<Event>
  onvolumechange?: EventHandler<Event>
  onwaiting?: EventHandler<Event>
  onanimationstart?: EventHandler<AnimationEvent>
  onanimationend?: EventHandler<AnimationEvent>
  ontransitionend?: EventHandler<TransitionEvent>
}
