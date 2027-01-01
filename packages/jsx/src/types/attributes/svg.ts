// ============================================================
// SVG 属性
// ============================================================

import type { VNodeChildren } from '../vnode.js'
import type { DOMAttributes } from './events.js'
import type { AriaAttributes, ClassValue } from './html.js'

// ============================================================
// SVG 属性
// ============================================================

export interface SVGAttributes extends AriaAttributes, DOMAttributes {
  children?: VNodeChildren
  /** SVG 元素同样接受 class（className 别名语义） */
  class?: ClassValue
  id?: string
  lang?: string
  style?: string | Record<string, string | number | undefined>
  // ---- 几何 / 坐标 ----
  viewBox?: string
  d?: string
  path?: string
  points?: string
  cx?: number | string
  cy?: number | string
  r?: number | string
  rx?: number | string
  ry?: number | string
  x?: number | string
  y?: number | string
  x1?: number | string
  y1?: number | string
  x2?: number | string
  y2?: number | string
  dx?: number | string
  dy?: number | string
  fx?: number | string
  fy?: number | string
  width?: number | string
  height?: number | string
  refX?: number | string
  refY?: number | string
  targetX?: number | string
  targetY?: number | string
  pointsAtX?: number | string
  pointsAtY?: number | string
  pointsAtZ?: number | string
  // ---- 数值参数 ----
  opacity?: number | string
  fillOpacity?: number | string
  strokeOpacity?: number | string
  floodOpacity?: number | string
  stopOpacity?: number | string
  strokeWidth?: number | string
  strokeMiterlimit?: number | string
  xHeight?: number | string
  capHeight?: number | string
  accentHeight?: number | string
  ascent?: number | string
  descent?: number | string
  unitsPerEm?: number | string
  stemh?: number | string
  stemv?: number | string
  horizAdvX?: number | string
  horizOriginX?: number | string
  vertAdvY?: number | string
  vertOriginX?: number | string
  vertOriginY?: number | string
  u1?: number | string
  u2?: number | string
  k?: number | string
  k1?: number | string
  k2?: number | string
  k3?: number | string
  k4?: number | string
  rotate?: number | string
  scale?: number | string
  numOctaves?: number | string
  stdDeviation?: number | string
  amplitude?: number | string
  exponent?: number | string
  slope?: number | string
  intercept?: number | string
  surfaceScale?: number | string
  diffuseConstant?: number | string
  specularConstant?: number | string
  specularExponent?: number | string
  offset?: number | string
  startOffset?: number | string
  tableValues?: string
  z?: number | string
  // ---- 描边 / 填充 / 绘制 ----
  fill?: string
  stroke?: string
  strokeLinecap?: string
  strokeLinejoin?: string
  strokeDasharray?: string
  strokeDashoffset?: string
  fillRule?: string
  clipPath?: string
  clipRule?: string
  clipPathUnits?: string
  transform?: string
  transformOrigin?: string
  preserveAspectRatio?: string
  mask?: string
  maskUnits?: string
  maskContentUnits?: string
  maskType?: string
  // ---- 渐变 / 滤镜 ----
  gradientUnits?: string
  gradientTransform?: string
  spreadMethod?: string
  stopColor?: string
  floodColor?: string
  lightingColor?: string
  colorInterpolation?: string
  colorInterpolationFilters?: string
  colorProfile?: string
  colorRendering?: string
  filter?: string
  filterRes?: string
  filterUnits?: string
  primitiveUnits?: string
  in?: string
  in2?: string
  result?: string
  mode?: string
  operator?: string
  edgeMode?: string
  divisor?: number | string
  kernelMatrix?: string
  kernelUnitLength?: string
  seed?: number | string
  // ---- 图案 / 标记 ----
  patternUnits?: string
  patternContentUnits?: string
  patternTransform?: string
  markerEnd?: string
  markerHeight?: number | string
  markerMid?: string
  markerStart?: string
  markerWidth?: number | string
  markerUnits?: string
  // ---- 字体 / 文本 ----
  fontFamily?: string
  fontSize?: number | string
  fontSizeAdjust?: string
  fontStretch?: string
  fontStyle?: string
  fontVariant?: string
  fontWeight?: string
  glyphName?: string
  glyphOrientationHorizontal?: string
  glyphOrientationVertical?: string
  glyphRef?: string
  arabicForm?: string
  mathematical?: string
  vAlphabetic?: string
  vHanging?: string
  vIdeographic?: string
  vMathematical?: string
  overlinePosition?: string
  overlineThickness?: string
  underlinePosition?: string
  underlineThickness?: string
  strikethroughPosition?: string
  strikethroughThickness?: string
  textAnchor?: string
  textDecoration?: string
  textLength?: number | string
  textRendering?: string
  letterSpacing?: string
  wordSpacing?: string
  writingMode?: string
  direction?: string
  unicode?: string
  unicodeBidi?: string
  unicodeRange?: string
  // ---- 渲染 ----
  pointerEvents?: string
  shapeRendering?: string
  imageRendering?: string
  vectorEffect?: string
  paintOrder?: string
  display?: string
  visibility?: string
  overflow?: string
  cursor?: string
  clip?: string
  enableBackground?: string
  renderingIntent?: string
  // ---- 动画 ----
  begin?: string
  dur?: string
  end?: string
  repeatCount?: string
  repeatDur?: string
  restart?: string
  calcMode?: string
  keyTimes?: string
  keySplines?: string
  keyPoints?: string
  from?: string
  to?: string
  by?: string
  values?: string
  accumulate?: string
  additive?: string
  attributeName?: string
  attributeType?: string
  autoReverse?: boolean | string
  allowReorder?: boolean | string
  externalResourcesRequired?: boolean | string
  preserveAlpha?: boolean | string
  // ---- 元数据 / 通用 ----
  orientation?: string
  origin?: string
  version?: string
  contentScriptType?: string
  contentStyleType?: string
  systemLanguage?: string
  requiredExtensions?: string
  requiredFeatures?: string
  zoomAndPan?: string
  local?: string
  lengthAdjust?: string
  max?: number | string
  min?: number | string
  media?: string
  method?: string
  name?: string
  target?: string
  type?: string
  color?: string
  about?: string
  datatype?: string
  inlist?: any
  prefix?: string
  property?: string
  resource?: string
  'typeof'?: string
  vocab?: string
  results?: number
  security?: string
  unselectable?: 'on' | 'off'
  // ---- xlink / xml ----
  href?: string
  xlinkHref?: string
  xlinkActuate?: string
  xlinkArcrole?: string
  xlinkRole?: string
  xlinkShow?: string
  xlinkTitle?: string
  xlinkType?: string
  xmlBase?: string
  xmlLang?: string
  xmlSpace?: string
  xmlns?: string
  xmlnsXlink?: string
  [key: `data-${string}`]: unknown
}

