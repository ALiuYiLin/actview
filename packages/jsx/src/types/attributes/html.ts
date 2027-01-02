// ============================================================
// ARIA / HTML 通用属性与各 HTML 元素专属属性
// ============================================================

import type { VNodeChildren } from '../vnode.js'
import type { DOMAttributes, EventHandler } from './events.js'

// ============================================================
// ARIA 属性
// ============================================================

export interface AriaAttributes {
  [key: `aria-${string}`]: string | number | boolean | undefined
}

// ============================================================
// HTML 通用属性（无宽索引签名 —— 自定义属性请用 data-*）
// ============================================================

/**
 * class 值（运行时 normalizeClass 语义，对齐 Vue）：
 *   字符串原样；数组递归展平；对象取 truthy 键；null/undefined/false 跳过。
 *  class / className 属性统一接受该形态。
 */
export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | Record<string, any>

export interface HTMLAttributes extends AriaAttributes, DOMAttributes {
  children?: VNodeChildren
  key?: string | number | null
  ref?: any
  id?: string
  class?: ClassValue
  className?: ClassValue
  style?: string | Record<string, string | number | undefined>
  title?: string
  // 全局属性
  dir?: string
  lang?: string
  hidden?: boolean
  draggable?: boolean | 'true' | 'false'
  tabIndex?: number
  /** 小写别名（HTML 属性名；运行时 setProp 按 attribute 原样设置） */
  tabindex?: number | string
  accessKey?: string
  contentEditable?: boolean | 'true' | 'false' | 'plaintext-only'
  spellCheck?: boolean
  /** 全局属性 autocapitalize（HTML 小写） */
  autocapitalize?: string
  /** Safari 私有属性（HTML 小写） */
  autocorrect?: string
  /** 虚拟键盘动作提示（HTML 小写属性） */
  enterkeyhint?: string
  /** 小写别名（HTML 属性名） */
  spellcheck?: boolean | string
  role?: string
  slot?: string
  translate?: 'yes' | 'no'
  // ---- 对齐 React HTMLAttributes 补全 ----
  /** 移动端虚拟键盘类型提示（Living Standard） */
  inputMode?:
    'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search'
  /** CSP nonce */
  nonce?: string
  /** 指定自定义内置元素（Living Standard） */
  is?: string
  /** 惰性元素（现代属性） */
  inert?: boolean
  /** 旧版 contextmenu */
  contextMenu?: string
  radioGroup?: string
  /** 驼峰标准名（React 命名；小写 autocapitalize 历史兼容） */
  autoCapitalize?: string
  autoCorrect?: string
  enterKeyHint?: string
  autoSave?: string
  // microdata
  itemID?: string
  itemProp?: string
  itemRef?: string
  itemScope?: boolean
  itemType?: string
  // RDFa
  about?: string
  datatype?: string
  inlist?: any
  prefix?: string
  property?: string
  resource?: string
  typeof?: string
  vocab?: string
  // 非标准
  color?: string
  results?: number
  security?: string
  unselectable?: 'on' | 'off'
  // 杂项
  wmode?: string
  profile?: string
  icon?: string
  mediaGroup?: string
  manifest?: string
  credentialless?: boolean
  /** React 语义：dangerouslySetInnerHTML（渲染层 setProp 透传） */
  dangerouslySetInnerHTML?: { __html: string }
  [key: `data-${string}`]: unknown
}

// ============================================================
// 各元素专属属性
// ============================================================

export interface AnchorHTMLAttributes extends HTMLAttributes {
  href?: string
  target?: string
  /** overloaded 布尔：true→裸属性、false→移除、字符串→值（对齐 React） */
  download?: string | boolean
  rel?: string
  hreflang?: string
  /** 驼峰标准名（React 命名；hreflang 小写历史兼容） */
  hrefLang?: string
  referrerPolicy?: string
  type?: string
  ping?: string
}

export interface ImgHTMLAttributes extends HTMLAttributes {
  src?: string
  alt?: string
  width?: number | string
  height?: number | string
  loading?: 'eager' | 'lazy'
  decoding?: 'async' | 'sync' | 'auto'
  srcSet?: string
  crossOrigin?: string
  referrerPolicy?: string
  sizes?: string
  useMap?: string
}

export interface InputHTMLAttributes extends HTMLAttributes {
  type?:
    | 'text'
    | 'password'
    | 'email'
    | 'number'
    | 'checkbox'
    | 'radio'
    | 'file'
    | 'submit'
    | 'reset'
    | 'button'
    | 'range'
    | 'date'
    | 'time'
    | 'color'
    | 'hidden'
    | 'search'
    | 'tel'
    | 'url'
    | 'month'
    | 'week'
    | 'datetime-local'
  value?: string | number | readonly string[]
  checked?: boolean
  disabled?: boolean
  placeholder?: string
  readonly?: boolean
  readOnly?: boolean
  required?: boolean
  name?: string
  accept?: string
  /** React 语义：defaultChecked 走 property（非受控默认选中，对齐 React InputHTMLAttributes） */
  defaultChecked?: boolean
  multiple?: boolean
  min?: number | string
  max?: number | string
  step?: number | string
  minLength?: number
  maxLength?: number
  autoFocus?: boolean
  autoComplete?: string
  /** 小写别名（HTML 属性名） */
  autocomplete?: string
  pattern?: string
  size?: number
  /** 表单关联属性（<input form="..."> 合法） */
  form?: string
  /** React 语义：defaultValue 走 property（PD-23） */
  defaultValue?: string | number | readonly string[]
  /** type=image 的资源地址 */
  src?: string
  /** type=image 的替代文本 */
  alt?: string
  /** type=image 的渲染尺寸 */
  height?: number | string
  width?: number | string
  /** 移动端媒体捕获（https://www.w3.org/TR/html-media-capture/） */
  capture?: boolean | 'user' | 'environment'
  /** 关联 <datalist> 的 id */
  list?: string
  /** form* 覆盖属性（对齐 React InputHTMLAttributes） */
  formAction?: string
  formEncType?: string
  formMethod?: string
  formNoValidate?: boolean
  formTarget?: string
  /** 跨域策略（type=image / CORS 场景） */
  crossOrigin?: string
  /** 表单控件方向性（dir=auto 场景，Living Standard） */
  dirName?: string
  /** 虚拟键盘动作提示（驼峰标准名） */
  enterKeyHint?: string
}

export interface TextareaHTMLAttributes extends HTMLAttributes {
  value?: string
  rows?: number
  cols?: number
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  readOnly?: boolean
  required?: boolean
  name?: string
  maxLength?: number
  minLength?: number
  autoFocus?: boolean
  autoComplete?: string
  wrap?: string
  dirName?: string
  /** React 语义：defaultValue 走 property（非受控默认值） */
  defaultValue?: string
  /** 表单关联属性（<textarea form="..."> 合法） */
  form?: string
}

export interface SelectHTMLAttributes extends HTMLAttributes {
  value?: string | readonly string[]
  multiple?: boolean
  disabled?: boolean
  required?: boolean
  name?: string
  size?: number
  autoFocus?: boolean
  autoComplete?: string
  /** React 语义：defaultValue 走 property（非受控默认值） */
  defaultValue?: string | readonly string[]
  /** 表单关联属性（<select form="..."> 合法） */
  form?: string
}

export interface OptionHTMLAttributes extends HTMLAttributes {
  value?: string | number
  selected?: boolean
  disabled?: boolean
  label?: string
}

export interface ButtonHTMLAttributes extends HTMLAttributes {
  type?: 'submit' | 'reset' | 'button'
  disabled?: boolean
  name?: string
  value?: string
  autoFocus?: boolean
  // 表单关联属性（对齐 React ButtonHTMLAttributes：<button form="..."> 合法）
  form?: string
  formAction?: string
  formEncType?: string
  formMethod?: string
  formNoValidate?: boolean
  formTarget?: string
  // Popover API（现代按钮属性）
  popoverTarget?: string
  popoverTargetAction?: 'toggle' | 'show' | 'hide'
}

export interface FormHTMLAttributes extends HTMLAttributes {
  action?: string
  method?: 'get' | 'post'
  target?: string
  noValidate?: boolean
  encType?: string
  /** React 语义：acceptCharset（HTML 属性 accept-charset） */
  acceptCharset?: string
  name?: string
  autoComplete?: string
  rel?: string
}

export interface LabelHTMLAttributes extends HTMLAttributes {
  htmlFor?: string
  /** 小写别名（HTML 属性名） */
  for?: string
  form?: string
}

export interface MediaHTMLAttributes extends HTMLAttributes {
  src?: string
  controls?: boolean
  autoPlay?: boolean
  loop?: boolean
  muted?: boolean
  preload?: 'none' | 'metadata' | 'auto'
  poster?: string
  crossOrigin?: string
  /** 媒体控件列表（现代属性） */
  controlsList?: string
  /** 画中画禁用 */
  disablePictureInPicture?: boolean
  /** 远程播放禁用 */
  disableRemotePlayback?: boolean
  /** 内联播放（iOS 全屏抑制） */
  playsInline?: boolean
}

export interface TableHTMLAttributes extends HTMLAttributes {
  colSpan?: number
  rowSpan?: number
  headers?: string
  scope?: string
  cellPadding?: number | string
  cellSpacing?: number | string
  summary?: string
}

export interface MetaHTMLAttributes extends HTMLAttributes {
  charset?: string
  content?: string
  httpEquiv?: string
  name?: string
  media?: string
}

export interface LinkHTMLAttributes extends HTMLAttributes {
  href?: string
  rel?: string
  type?: string
  media?: string
  as?: string
  crossOrigin?: string
  integrity?: string
  disabled?: boolean
  /** 资源加载优先级（现代属性） */
  fetchPriority?: 'high' | 'low' | 'auto'
  /** 驼峰标准名 */
  hrefLang?: string
  imageSizes?: string
  imageSrcSet?: string
  referrerPolicy?: string
  sizes?: string
}

export interface IframeHTMLAttributes extends HTMLAttributes {
  src?: string
  name?: string
  width?: number | string
  height?: number | string
  allow?: string
  allowFullScreen?: boolean
  loading?: 'eager' | 'lazy'
  sandbox?: string
  title?: string
  /** 旧式透明背景 */
  allowTransparency?: boolean
  frameBorder?: number | string
  marginHeight?: number
  marginWidth?: number
  referrerPolicy?: string
  scrolling?: string
  /** 旧式无缝嵌入（已废弃但仍有类型） */
  seamless?: boolean
  /** 内联文档（srcdoc） */
  srcDoc?: string
}

export interface AreaHTMLAttributes extends HTMLAttributes {
  href?: string
  target?: string
  alt?: string
  coords?: string
  shape?: string
  rel?: string
  /** overloaded 布尔：true→裸属性、false→移除、字符串→值（对齐 React） */
  download?: string | boolean
  /** 驼峰标准名 */
  hrefLang?: string
  type?: string
}

export interface OlHTMLAttributes extends HTMLAttributes {
  reversed?: boolean
  start?: number
  type?: string
}

export interface ProgressHTMLAttributes extends HTMLAttributes {
  value?: number
  max?: number
}

export interface MeterHTMLAttributes extends HTMLAttributes {
  value?: number
  min?: number
  max?: number
  low?: number
  high?: number
  optimum?: number
  /** 表单关联属性（<meter form="..."> 合法） */
  form?: string
}

export interface TimeHTMLAttributes extends HTMLAttributes {
  dateTime?: string
  /** 小写别名（HTML 属性名） */
  datetime?: string
}

export interface DelHTMLAttributes extends HTMLAttributes {
  cite?: string
  dateTime?: string
}

export interface InsHTMLAttributes extends HTMLAttributes {
  cite?: string
  dateTime?: string
}

export interface BlockquoteHTMLAttributes extends HTMLAttributes {
  cite?: string
}

export interface QuoteHTMLAttributes extends HTMLAttributes {
  cite?: string
}

// ============================================================
// 补齐无专属声明的元素（对齐 React HTMLAttributes 家族）
// ============================================================

export interface DialogHTMLAttributes extends HTMLAttributes {
  open?: boolean
  /** 对话框关闭请求（Esc） */
  onCancel?: EventHandler<Event>
  /** 对话框关闭后 */
  onClose?: EventHandler<Event>
}

export interface DetailsHTMLAttributes extends HTMLAttributes {
  open?: boolean
  /** 折叠状态切换 */
  onToggle?: EventHandler<Event>
}

export interface ScriptHTMLAttributes extends HTMLAttributes {
  async?: boolean
  charSet?: string
  crossOrigin?: string
  defer?: boolean
  integrity?: string
  /** ES 模块旁路（经典脚本） */
  noModule?: boolean
  referrerPolicy?: string
  src?: string
  type?: string
}

export interface ObjectHTMLAttributes extends HTMLAttributes {
  classID?: string
  data?: string
  form?: string
  height?: number | string
  name?: string
  type?: string
  useMap?: string
  width?: number | string
}

export interface ColHTMLAttributes extends HTMLAttributes {
  span?: number
  width?: number | string
}

export interface TrackHTMLAttributes extends HTMLAttributes {
  default?: boolean
  kind?: string
  label?: string
  src?: string
  srcLang?: string
}

export interface SourceHTMLAttributes extends HTMLAttributes {
  height?: number | string
  media?: string
  sizes?: string
  src?: string
  srcSet?: string
  type?: string
  width?: number | string
}

export interface StyleHTMLAttributes extends HTMLAttributes {
  media?: string
  nonce?: string
  scoped?: boolean
  type?: string
}

export interface HtmlHTMLAttributes extends HTMLAttributes {
  manifest?: string
}

export interface DataHTMLAttributes extends HTMLAttributes {
  value?: string | number | readonly string[]
}

export interface LiHTMLAttributes extends HTMLAttributes {
  value?: number | string
}

export interface OptgroupHTMLAttributes extends HTMLAttributes {
  disabled?: boolean
  label?: string
}

export interface OutputHTMLAttributes extends HTMLAttributes {
  form?: string
  htmlFor?: string
  name?: string
}

export interface ParamHTMLAttributes extends HTMLAttributes {
  name?: string
  value?: string | number | readonly string[]
}

export interface MapHTMLAttributes extends HTMLAttributes {
  name?: string
}

export interface MenuHTMLAttributes extends HTMLAttributes {
  type?: string
}
