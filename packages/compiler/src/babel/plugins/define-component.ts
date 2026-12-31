// ============================================================
// Babel 插件入口：defineComponentPlugin
//   只识别白名单内的函数声明形态，且 body 必须是单个末尾 return + 直接 JSX：
//   1. function App() / export function App()
//   2. const App = function () { return <JSX /> }
//   3. export default function App() { return <JSX /> }
// ============================================================

import { types as t } from '@babel/core'
import { wrapComponentFn } from './component-transform.ts'

const COMPONENT_NAME_RE = /^[A-Z]/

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
        if (!node.id) return
        const name = node.id.name
        if (!COMPONENT_NAME_RE.test(name)) return
        if (node.async || node.generator) return
        // 默认导出由 ExportDefaultDeclaration 处理，避免重复包装
        if (path.parentPath?.isExportDefaultDeclaration()) return

        // 函数声明 → 匿名函数表达式（组件名从变量名传递）
        const fn = t.functionExpression(null, node.params, node.body, false, false)
        if (node.typeParameters) fn.typeParameters = node.typeParameters

        const call = wrapComponentFn(fn, name, path)
        hasTransformed = true
        path.replaceWith(
          t.variableDeclaration('const', [
            t.variableDeclarator(node.id, call),
          ]),
        )
      },

      VariableDeclarator(path: any) {
        const node = path.node
        const id = node.id
        if (!t.isIdentifier(id) || !COMPONENT_NAME_RE.test(id.name)) return

        const declaration = path.parentPath?.node
        if (!t.isVariableDeclaration(declaration) || declaration.kind !== 'const') return
        // 只支持 const App = function；export const 不在白名单
        if (path.parentPath?.parentPath?.isExportNamedDeclaration()) return

        const init = node.init
        if (!t.isFunctionExpression(init)) return
        if (init.async || init.generator) return

        const initPath = path.get('init')
        const call = wrapComponentFn(init, id.name, initPath)
        hasTransformed = true
        node.init = call
      },

      ExportDefaultDeclaration(path: any) {
        const decl = path.node.declaration
        // 只支持具名函数声明；匿名函数、函数表达式、箭头函数均不处理
        if (!t.isFunctionDeclaration(decl) || !decl.id) return
        const name = decl.id.name
        if (!COMPONENT_NAME_RE.test(name)) return
        if (decl.async || decl.generator) return

        // 保留函数名，保证默认导出函数内部的自引用
        const fn = t.functionExpression(decl.id, decl.params, decl.body, false, false)
        if (decl.typeParameters) fn.typeParameters = decl.typeParameters

        const declPath = path.get('declaration')
        const call = wrapComponentFn(fn, name, declPath)
        hasTransformed = true
        path.node.declaration = call
      },
    },
  }
}
