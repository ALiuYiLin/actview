// ============================================================
// 组件函数转换：严格单 return + JSX 字面量校验
// ============================================================

import { types as t } from '@babel/core'
import { transformReactivePropsDestructure } from './props-destructure.ts'

/** 只接受源码中的 JSX 元素 / JSX Fragment，不接受调用表达式或类型断言包装 */
function isDirectJSX(node: any): node is t.JSXElement | t.JSXFragment {
  return t.isJSXElement(node) || t.isJSXFragment(node)
}

/** 收集函数自身的 return；嵌套函数中的 return 不计入 */
function collectOwnReturns(fnPath: any): any[] {
  const returns: any[] = []
  fnPath.traverse({
    ReturnStatement(retPath: any) {
      if (retPath.getFunctionParent() === fnPath) {
        returns.push(retPath.node)
      }
    },
  })
  return returns
}

function buildShapeError(fnPath: any, name: string, detail: string): Error {
  const message =
    `[actview] 组件 ${name} 必须只包含一个末尾 return，且 return 参数必须直接是 JSX 字面量（<JSX /> 或 <></>）。\n` +
    `${detail}\n` +
    `条件渲染请写在 JSX 内：\n` +
    `    return <>{condition ? <A /> : <B />}</>\n`
  try {
    return fnPath.buildCodeFrameError(message)
  } catch {
    return new Error(message)
  }
}

/**
 * 校验并包装组件函数，返回 defineComponent(fn, name) 调用节点。
 * 调用方只传入受支持的三种声明形态；body 不满足严格规则时直接编译报错。
 */
export function wrapComponentFn(fn: any, name: string, fnPath: any): any {
  const body = fn.body
  if (!t.isBlockStatement(body)) {
    throw buildShapeError(fnPath, name, '组件函数必须是块体函数。')
  }

  const stmts = body.body
  const last = stmts[stmts.length - 1]
  if (!t.isReturnStatement(last)) {
    throw buildShapeError(
      fnPath,
      name,
      '函数体最后一条语句必须是 return <JSX />。',
    )
  }

  const ownReturns = collectOwnReturns(fnPath)
  if (ownReturns.length !== 1) {
    throw buildShapeError(
      fnPath,
      name,
      `函数自身存在 ${ownReturns.length} 个 return；只允许一个末尾 return。`,
    )
  }

  const jsxReturn = last.argument
  if (!isDirectJSX(jsxReturn)) {
    throw buildShapeError(
      fnPath,
      name,
      'return 的参数不是 JSX 元素或 JSX Fragment；三元表达式、逻辑表达式、null、变量、函数调用、_jsx()/jsx() 调用及类型断言都不允许。',
    )
  }

  // setup 顶层的 props 解构：先把解构绑定改写成响应式读取，再把 JSX
  // 移入 render 闭包。转换只作用于白名单内的组件函数。
  transformReactivePropsDestructure(fnPath, name)

  // return <JSX /> → return () => <JSX />（__setup 返回 render 函数）
  last.argument = t.arrowFunctionExpression([], jsxReturn)

  return t.callExpression(t.identifier('defineComponent'), [
    fn,
    t.stringLiteral(name),
  ])
}
