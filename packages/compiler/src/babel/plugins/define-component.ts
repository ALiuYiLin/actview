// ============================================================
// Babel 插件入口：defineComponentPlugin
//   function X() { return <JSX /> }
//   → const X = defineComponent(function() { return () => <JSX /> })
// ============================================================

import { types as t } from '@babel/core'
import {
  assertNoSetupStyleEarlyReturns,
  wrapComponentFn,
  wrapEarlyReturns,
} from './component-transform.ts'

export default function defineComponentPlugin() {
  let hasTransformed = false

  return {
    visitor: {
      Program: {
        enter() {
          // babel 缓存函数插件实例（同引用复用）：每次 transform 必须重置状态
          hasTransformed = false
        },
        exit(path: any) {
          if (!hasTransformed) return
          // 检查是否已有 defineComponent 导入
          const alreadyImported = path.node.body.some(
            (n: any) =>
              t.isImportDeclaration(n) &&
              n.specifiers.some(
                (s: any) => s.imported?.name === 'defineComponent',
              ),
          )
          // 添加 import { defineComponent } from 'actview'（放最后：与已有 import 共存）
          if (!alreadyImported) {
            path.node.body.unshift(
              t.importDeclaration(
                [t.importSpecifier(t.identifier('defineComponent'), t.identifier('defineComponent'))],
                t.stringLiteral('actview'),
              ),
            )
          }

        },
      },
      FunctionDeclaration(path: any) {
        const node = path.node
        // ---------- 1. 判断是不是组件 ----------
        if (!node.id) return
        const name = node.id.name
        // 首字母大写才是组件
        if (!/^[A-Z]/.test(name)) return

        // setup 风格早退守卫（先于包装：包装会原地改写末尾 return）
        assertNoSetupStyleEarlyReturns(path, name)

        // ---------- 2. 包装为 defineComponent（含 setup 风格） ----------
        // 组件名从变量名传递（内层函数匿名，避免 Babel 重命名内层函数）
        const fn = t.functionExpression(null, node.params, node.body, false, false)
        // 泛型组件（function Toggle<Value extends string>(props)）：
        // 保留 typeParameters，否则参数注解里的 Value 变成未声明标识符 → 坏 TS
        if (node.typeParameters) fn.typeParameters = node.typeParameters
        const wrapped = wrapComponentFn(fn, name, path)
        if (!wrapped) return
        const call = wrapped

        hasTransformed = true
        // 函数体内早退 return JSX/null → 包成 render 函数（替换前遍历原 path）
        wrapEarlyReturns(path)

        // ---------- 3. const X = defineComponent(...) ----------
        path.replaceWith(
          t.variableDeclaration('const', [
            t.variableDeclarator(node.id, call),
          ]),
        )
      },
      // 缺陷 2 修复：函数表达式 / 箭头函数组件
      //   const X = function (props) {...}
      //   const X = (props) => <JSX>  /  (props) => { ...; return function(){...} }
      VariableDeclarator(path: any) {
        const node = path.node
        const id = node.id
        if (!t.isIdentifier(id) || !/^[A-Z]/.test(id.name)) return
        const init = node.init
        const isFn =
          t.isFunctionExpression(init) || t.isArrowFunctionExpression(init)
        if (!isFn) return
        const initPath = path.get('init')
        // setup 风格早退守卫（先于包装：包装会原地改写末尾 return）
        assertNoSetupStyleEarlyReturns(initPath, id.name)
        // 手动 defineComponent 包装的跳过（init 是 call，非函数）
        const wrapped = wrapComponentFn(init, id.name, initPath)
        if (!wrapped) return
        const call = wrapped

        hasTransformed = true
        wrapEarlyReturns(initPath)

        node.init = call
      },
      ExportDefaultDeclaration(path: any) {
        const decl = path.node.declaration
        const isFn =
          t.isFunctionExpression(decl) ||
          t.isArrowFunctionExpression(decl) ||
          // export default function() {...}（匿名函数声明）
          t.isFunctionDeclaration(decl)
        if (!isFn) return
        // FunctionDeclaration 不是 Expression（CallExpression 参数类型不符），
        // 转成 FunctionExpression 再包装（共享 body，wrapComponentFn 改动生效）
        const fn = t.isFunctionDeclaration(decl)
          ? t.functionExpression(null, decl.params, decl.body, false, false)
          : decl
        // 保留泛型 typeParameters（export default function Toggle<Value>()）
        if (t.isFunctionDeclaration(decl) && decl.typeParameters) {
          ;(fn as any).typeParameters = decl.typeParameters
        }
        const declPath = path.get('declaration')
        // setup 风格早退守卫（先于包装：包装会原地改写末尾 return）
        assertNoSetupStyleEarlyReturns(declPath)
        const wrapped = wrapComponentFn(fn, undefined, path)
        if (!wrapped) return
        const call = wrapped

        hasTransformed = true
        wrapEarlyReturns(declPath)

        path.node.declaration = call
      },
    },
  }
}
