// ============================================================
// 路由路径解析与匹配
//   路径 tokenizer / ranker 移植并精简自 Vue Router（MIT），
//   支持静态段、:param、:param?、:param*、:param+、自定义正则
//   与 /:pathMatch(.*)* 形式的 catch-all。
// ============================================================

interface PathToken {
  type: 0 | 1
  value: string
  regexp?: string
  repeatable?: boolean
  optional?: boolean
}

type PathSegment = PathToken[]

export interface PathParamKey {
  name: string
  repeatable: boolean
  optional: boolean
}

export interface PathParser {
  re: RegExp
  score: number[][]
  keys: PathParamKey[]
  parse(path: string): Record<string, string | string[]> | null
  stringify(params: Record<string, any>): string
}

export interface PathParserOptions {
  sensitive?: boolean
  strict?: boolean
}

const ROOT_TOKEN: PathToken = { type: 0, value: '' }
const VALID_PARAM_RE = /[a-zA-Z0-9_]/
const BASE_PARAM_PATTERN = '[^/]+?'
const REGEX_CHARS_RE = /[.+*?^${}()[\]/\\]/g

export function isAbsolutePath(path: string): boolean {
  return path[0] === '/'
}

/** 将路径拆成「段 → token」；静态内容为 type 0，参数为 type 1 */
export function tokenizePath(path: string): PathSegment[] {
  if (!path) return [[]]
  if (path === '/') return [[ROOT_TOKEN]]
  if (!isAbsolutePath(path)) {
    throw new Error(
      `[actview/router] 路由路径必须以 "/" 开头："${path}"`,
    )
  }

  let state = 0
  const tokens: PathSegment[] = []
  let segment: PathSegment | undefined
  let previousState = state
  let buffer = ''
  let customRe = ''
  let i = 0
  let char = ''

  function crash(message: string): never {
    throw new Error(
      `[actview/router] 路径解析失败 "${buffer}" (state ${state}): ${message}`,
    )
  }

  function finalizeSegment(): void {
    if (segment) tokens.push(segment)
    segment = []
  }

  function consumeBuffer(): void {
    if (!buffer) return
    if (state === 0) {
      segment!.push({ type: 0, value: buffer })
    } else if (state === 1 || state === 2 || state === 3) {
      if (
        segment!.length > 1 &&
        (char === '*' || char === '+')
      ) {
        crash(
          `可重复参数 (${buffer}) 必须独占一个路径段，例如 "/:ids+"`,
        )
      }
      segment!.push({
        type: 1,
        value: buffer,
        regexp: customRe,
        repeatable: char === '*' || char === '+',
        optional: char === '*' || char === '?',
      })
    } else {
      crash('无法消费路径缓冲区')
    }
    buffer = ''
  }

  while (i < path.length) {
    char = path[i++]

    switch (state) {
      case 0:
        if (char === '\\') {
          previousState = state
          state = 4
        } else if (char === '/') {
          if (buffer) consumeBuffer()
          finalizeSegment()
        } else if (char === ':') {
          consumeBuffer()
          state = 1
        } else {
          buffer += char
        }
        break

      case 4:
        buffer += char
        state = previousState
        break

      case 1:
        if (char === '(') {
          state = 2
        } else if (VALID_PARAM_RE.test(char)) {
          buffer += char
        } else {
          consumeBuffer()
          state = 0
          if (char !== '*' && char !== '?' && char !== '+') i--
        }
        break

      case 2:
        if (char === ')') {
          if (customRe[customRe.length - 1] === '\\') {
            customRe = customRe.slice(0, -1) + char
          } else {
            state = 3
          }
        } else {
          customRe += char
        }
        break

      case 3:
        consumeBuffer()
        state = 0
        if (char !== '*' && char !== '?' && char !== '+') i--
        customRe = ''
        break

      default:
        crash('未知解析状态')
    }
  }

  if (state === 2) {
    crash(`参数 "${buffer}" 的自定义正则未闭合`)
  }

  consumeBuffer()
  finalizeSegment()
  return tokens
}

function compareScoreArray(a: number[], b: number[]): number {
  let i = 0
  while (i < a.length && i < b.length) {
    const diff = b[i] - a[i]
    if (diff) return diff
    i++
  }
  if (a.length < b.length) {
    return a.length === 1 && a[0] === 80 ? -1 : 1
  }
  if (a.length > b.length) {
    return b.length === 1 && b[0] === 80 ? 1 : -1
  }
  return 0
}

/** 分数越高路径越具体；用于在多个可匹配记录中选中正确的一条 */
export function comparePathParserScore(
  a: PathParser,
  b: PathParser,
): number {
  let i = 0
  const aScore = a.score
  const bScore = b.score

  while (i < aScore.length && i < bScore.length) {
    const comp = compareScoreArray(aScore[i], bScore[i])
    if (comp) return comp
    i++
  }

  if (Math.abs(bScore.length - aScore.length) === 1) {
    const last = (score: number[][]): number =>
      score.length > 0 ? score[score.length - 1][score[score.length - 1].length - 1] : 0
    if (last(aScore) < 0) return 1
    if (last(bScore) < 0) return -1
  }

  return bScore.length - aScore.length
}

/** 将 tokenized 路径编译为可执行的正则解析器 */
export function tokensToParser(
  segments: PathSegment[],
  extraOptions: PathParserOptions = {},
): PathParser {
  const options = {
    sensitive: false,
    strict: false,
    start: true,
    end: true,
    ...extraOptions,
  }
  const score: number[][] = []
  let pattern = options.start ? '^' : ''
  const keys: PathParamKey[] = []

  for (const segment of segments) {
    const segmentScores: number[] = segment.length ? [] : [90]

    if (options.strict && !segment.length) pattern += '/'

    for (let tokenIndex = 0; tokenIndex < segment.length; tokenIndex++) {
      const token = segment[tokenIndex]
      let subSegmentScore =
        40 + (options.sensitive ? 0.25 : 0)

      if (token.type === 0) {
        if (!tokenIndex) pattern += '/'
        pattern += token.value.replace(
          REGEX_CHARS_RE,
          '\\$&',
        )
        subSegmentScore += 40
      } else {
        const { value, repeatable, optional, regexp } = token
        keys.push({
          name: value,
          repeatable: !!repeatable,
          optional: !!optional,
        })

        const re = regexp || BASE_PARAM_PATTERN
        if (re !== BASE_PARAM_PATTERN) {
          subSegmentScore += 10
          try {
            new RegExp(`(${re})`)
          } catch (error: any) {
            throw new Error(
              `[actview/router] 参数 "${value}" 的自定义正则无效（${re}）：${
                error?.message ?? error
              }`,
            )
          }
        }

        let subPattern = repeatable
          ? `((?:${re})(?:/(?:${re}))*)`
          : `(${re})`

        if (!tokenIndex) {
          subPattern =
            optional && segment.length < 2
              ? `(?:/${subPattern})`
              : '/' + subPattern
        }
        if (optional) subPattern += '?'
        pattern += subPattern

        subSegmentScore += 20
        if (optional) subSegmentScore += -8
        if (repeatable) subSegmentScore += -20
        if (re === '.*') subSegmentScore += -50
      }

      segmentScores.push(subSegmentScore)
    }

    score.push(segmentScores)
  }

  if (options.strict && options.end) {
    const i = score.length - 1
    score[i][score[i].length - 1] += 0.7000000000000001
  }

  if (!options.strict) pattern += '/?'
  if (options.end) pattern += '$'
  else if (options.strict && !pattern.endsWith('/')) {
    pattern += '(?:/|$)'
  }

  const re = new RegExp(pattern, options.sensitive ? '' : 'i')

  function parse(
    path: string,
  ): Record<string, string | string[]> | null {
    const match = path.match(re)
    if (!match) return null

    const params: Record<string, string | string[]> = {}
    for (let i = 1; i < match.length; i++) {
      const value = match[i] || ''
      const key = keys[i - 1]
      if (!key) continue
      params[key.name] =
        value && key.repeatable ? value.split('/') : value
    }
    return params
  }

  function stringify(params: Record<string, any>): string {
    let path = ''
    let avoidDuplicatedSlash = false

    for (const segment of segments) {
      if (!avoidDuplicatedSlash || !path.endsWith('/')) path += '/'
      avoidDuplicatedSlash = false

      for (const token of segment) {
        if (token.type === 0) {
          path += token.value
        } else {
          const { value, repeatable, optional } = token
          const param = value in params ? params[value] : ''
          if (Array.isArray(param) && !repeatable) {
            throw new Error(
              `[actview/router] 参数 "${value}" 传入了数组，但它不是可重复参数（* 或 +）`,
            )
          }
          const text = Array.isArray(param)
            ? param.join('/')
            : param

          if (!text) {
            if (optional) {
              if (segment.length < 2) {
                if (path.endsWith('/')) path = path.slice(0, -1)
                else avoidDuplicatedSlash = true
              }
            } else {
              throw new Error(
                `[actview/router] 缺少必需的路由参数 "${value}"`,
              )
            }
          }
          path += text
        }
      }
    }

    return path || '/'
  }

  return { re, score, keys, parse, stringify }
}

/** 将完整路径直接编译为解析器 */
export function parsePath(
  path: string,
  options?: PathParserOptions,
): PathParser {
  return tokensToParser(tokenizePath(path), options)
}
