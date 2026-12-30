// ============================================================
// 组件函数转换：defineComponent 包装、setup 风格守卫、早退 return 包装
// ============================================================

import { types as t } from '@babel/core'

/**
 * 判断并包装组件函数，返回 defineComponent(...) 调用节点；非组件返回 null。
 * 支持的组件函数形态（__setup 契约，仅简写组件——组件嵌套方案已废弃）：
 *   1. 直接 return JSX（简写）：function X() { return <JSX/> }
 *   2. 直接 return _jsx(...)（JSX 已被 rolldown/esbuild 降级）
 *   3. return null 结尾（条件渲染收尾）
 * 处理：
 *   - 形态 1/2：最后 return 包成 () => <JSX>（__setup 返回 render 函数）
 *   - 形态 3：return () => null
 *   - 箭头函数 expression body（() => <JSX>）：包成 { return () => <JSX> }
 * 报错：setup 风格（return 渲染函数）直接编译报错（带代码帧）——见
 *   buildSetupStyleError；fnPath 用于错误定位。
 */
export function wrapComponentFn(fn: any, name?: string, fnPath?: any): any | null {
  const body = fn.body
  const isExprBody = !t.isBlockStatement(body)
  let last: any = null
  let ret: any
  if (isExprBody) {
    // 箭头函数 expression body：body 就是返回值
    ret = body
  } else {
    const stmts = body.body
    if (stmts.length === 0) return null
    last = stmts[stmts.length - 1]
    if (!t.isReturnStatement(last)) return null
    ret = last.argument
    if (ret == null) return null
  }

  const isJsx = t.isJSXElement(ret) || t.isJSXFragment(ret)
  // esbuild/rolldown automatic runtime 已把 JSX 转成 _jsx()/_jsxs() 调用
  // （rolldown-vite 的 rust 转换先于 enforce:'pre' 插件执行时，Babel 收到
  //   的是转换后代码；同样视为组件，包裹 defineComponent）
  const isJsxCall =
    t.isCallExpression(ret) && t.isIdentifier(ret.callee) && /^_?jsx/.test(ret.callee.name)
  // 结尾 return null：条件渲染组件（`if (c) return <JSX/>; return null`）
  // 的合法收尾，__setup 返回 () => null 渲染空（与早退 return null 一致）
  const isNullRet = t.isNullLiteral(ret)
  // 结尾 return 三元/逻辑表达式：`return cond ? <A/> : null` / `return cond && <A/>`
  // （React 惯例条件渲染；任一分支含 JSX/_jsx/null 即视为渲染返回）
  const isCondRet = isRenderExpr(ret)
  // 设计约束（2026-08）：只支持简写组件（最后 return JSX / _jsx / null / 三元渲染）。
  // setup 风格（return 渲染函数）编译期直接报错（带代码帧定位）：组件嵌套方案
  // 已废弃（bug 多），「静默放过」会把错误拖到运行时才暴露（render is not a function）。
  // 误报控制：
  //   - 具名组件（进入本函数前已按 PascalCase 过滤）→ 一律报错；
  //   - 匿名默认导出 → 仅当闭包内含 JSX / _jsx 调用（确属渲染闭包）才报错，
  //     纯回调工厂等非渲染场景放过。
  if (!isJsx && !isJsxCall && !isNullRet && !isCondRet) {
    const returnsFn =
      t.isArrowFunctionExpression(ret) || t.isFunctionExpression(ret)
    if (returnsFn && (name !== undefined || containsRenderNode(ret))) {
      throw buildSetupStyleError(fnPath, name)
    }
    return null
  }

  // return JSX → return () => JSX（__setup 返回 render 函数）
  if (isExprBody) {
    // () => <JSX>  →  () => { return () => <JSX> }
    fn.body = t.blockStatement([
      t.returnStatement(t.arrowFunctionExpression([], ret)),
    ])
  } else if (isJsx || isJsxCall || isCondRet) {
    last.argument = t.arrowFunctionExpression([], ret)
  } else if (isNullRet) {
    // return null → return () => null（渲染空）
    last.argument = t.arrowFunctionExpression([], t.nullLiteral())
  }

  // 统一函数形态：defineComponent(fn, name)，props 全量进 setup（TS 类型保证形状）
  // name 从变量名传递（避免内层函数名被 Babel 重命名如 Child2）
  const args = [fn]
  if (name) args.push(t.stringLiteral(name))
  return t.callExpression(t.identifier('defineComponent'), args)
}

/**
 * 编译期守卫：组件体内「非末尾」的直接 return 渲染函数（箭头/函数表达式，
 * 如 `if (!user) return () => <Login/>`）即废弃 setup 风格——立即报错。
 * 末尾 return 放行：由 wrapComponentFn 按简写/渲染内容规则裁决并包装
 * （匿名默认导出的纯回调工厂也靠这一层宽容放行）。
 * 必须先于 wrapComponentFn 调用：包装与组件函数共享 AST 节点并原地改写
 * 最后的 return，改写后无法区分源码闭包与插件生成物。
 */
export function assertNoSetupStyleEarlyReturns(fnPath: any, name?: string): void {
  const body = fnPath.node.body
  if (!t.isBlockStatement(body)) return // 箭头 expression body 无语句级 return
  const stmts = body.body
  const trailing = stmts.length ? stmts[stmts.length - 1] : null
  fnPath.traverse({
    ReturnStatement(retPath: any) {
      if (retPath.getFunctionParent() !== fnPath) return // 嵌套函数归各自 visitor 管
      if (trailing && retPath.node === trailing) return
      const arg = retPath.node.argument
      if (t.isArrowFunctionExpression(arg) || t.isFunctionExpression(arg)) {
        throw buildSetupStyleError(retPath, name)
      }
    },
  })
}

/**
 * setup 风格（组件体内 return 渲染函数）的编译期报错——带代码帧定位。
 * fnPath 是报错节点的 NodePath（组件函数 / 早退 return 语句）；
 * name 用于提示是哪个组件，匿名场景给中性称呼。
 */
function buildSetupStyleError(fnPath: any, name?: string): Error {
  const label = name ? `组件 ${name}` : '组件函数'
  const msg =
    `[actview] 已废弃的 setup 风格：${label}体内 return 了渲染函数` +
    `（() => JSX / function () { JSX }）。\n` +
    `ActView 只支持简写组件——直接 return JSX，插件会自动包装 render 函数：\n\n` +
    `    ✗ function App() { return () => <div /> }\n` +
    `    ✓ function App() { return <div /> }\n`
  try {
    return fnPath.buildCodeFrameError(msg)
  } catch {
    return new Error(msg)
  }
}

/**
 * 节点子树内是否含渲染内容（JSX 元素/Fragment 或降级的 _jsx 系列调用）。
 * 用于「匿名默认导出 + return 函数」的误报控制：只有确属渲染闭包才报错，
 * 纯回调工厂（闭包内无任何 JSX）放过。通用键遍历（AST 节点无父引用、无环，
 * seen 仅作防御）。
 */
function containsRenderNode(node: any, seen: Set<any> = new Set()): boolean {
  if (!node || typeof node !== 'object' || seen.has(node)) return false
  seen.add(node)
  if (t.isJSXElement(node) || t.isJSXFragment(node)) return true
  if (
    t.isCallExpression(node) &&
    t.isIdentifier(node.callee) &&
    /^_?jsx/.test(node.callee.name)
  ) {
    return true
  }
  for (const k in node) {
    if (k === 'leadingComments' || k === 'trailingComments') continue
    const v = (node as any)[k]
    if (Array.isArray(v)) {
      if (v.some((c) => containsRenderNode(c, seen))) return true
    } else if (v !== null && typeof v === 'object') {
      if (containsRenderNode(v, seen)) return true
    }
  }
  return false
}

/**
 * 把组件函数体内所有「直接 return JSX / _jsx() / null」的语句包成 render 函数
 * （早退 return，可能在 if/switch/循环内部）——否则 __setup() 早退返回
 * 非函数 =》 instance.render is not a function。仅处理函数体自身的 return
 * （排除嵌套函数，子组件由各自的 visitor 处理）。
 */
export function wrapEarlyReturns(fnPath: any) {
  fnPath.traverse({
    ReturnStatement(innerPath: any) {
      if (innerPath.getFunctionParent() !== fnPath) return
      const arg = innerPath.node.argument
      if (arg == null) return
      const isStmtJsx = t.isJSXElement(arg) || t.isJSXFragment(arg)
      const isStmtJsxCall =
        t.isCallExpression(arg) &&
        t.isIdentifier(arg.callee) &&
        /^_?jsx/.test(arg.callee.name)
      const isStmtNull = t.isNullLiteral(arg)
      // 早退 return 三元/逻辑：`if (c) return cond ? <A/> : <B/>`
      const isStmtCond = isRenderExpr(arg)
      if (isStmtJsx || isStmtJsxCall || isStmtNull || isStmtCond) {
        innerPath.node.argument = t.arrowFunctionExpression([], arg)
      }
    },
  })
}

/**
 * 表达式是否含「渲染返回」内容——递归检查三元/逻辑表达式的分支：
 *   - JSXElement / JSXFragment（源码 JSX）
 *   - _jsx() / _jsxs() / _jsxDEV() 调用（JSX 已降级）
 *   - null 分支本身**不触发**：仅在三元中配合 JSX 分支时有效
 *     （`cond ? <A/> : null` 由 JSX 分支触发；`p.ok ? null : p.name`
 *     与 `a && null` 均保持不转换——组件不应返回裸值）
 * 例：`cond ? <A/> : null` ✓、`cond && <A/>` ✓、`a ? <A/> : <B/>` ✓、
 *     `x ? 1 : 2` ✗、`p.v ?? null` ✗、`a && null` ✗
 */
function isRenderExpr(expr: any): boolean {
  if (!expr) return false
  if (t.isJSXElement(expr) || t.isJSXFragment(expr)) return true
  if (
    t.isCallExpression(expr) &&
    t.isIdentifier(expr.callee) &&
    /^_?jsx/.test(expr.callee.name)
  ) {
    return true
  }
  if (t.isConditionalExpression(expr)) {
    // 三元：任一分支是渲染（JSX/_jsx）即触发；null 分支不单独触发
    return isRenderExpr(expr.consequent) || isRenderExpr(expr.alternate)
  }
  if (t.isLogicalExpression(expr)) {
    // `cond && <A/>`：左侧为条件、右侧渲染；`<A/> || <B/>`：双渲染兜底。
    // null 不参与（`a && null` 保持不转换）
    return isRenderExpr(expr.right) || isRenderExpr(expr.left)
  }
  return false
}
