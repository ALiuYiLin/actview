// ============================================================
// props 解构的编译期响应式转换
//
//   const { variant = 'default', class: className, children, ...rest } = props
//
// setup 只执行一次，直接解构得到的是快照。这里在组件函数被 defineComponent
// 包装之前，把顶层 props 对象解构改写为 useProp/useProps 派生值，并把所有
// 对解构绑定的读取改写成对生成访问器的读取。
//
// 第一版范围：
//   - 仅自动编译的组件函数（由 defineComponentPlugin 调用）
//   - 仅函数体顶层的 const 对象解构
//   - 支持静态属性、别名、默认值、...rest
//   - 不支持嵌套解构、动态计算属性名、重新赋值
// ============================================================

import { types as t } from '@babel/core'

/** 允许出现在解构源外层的 TypeScript 表达式包装 */
const TS_EXPRESSION_WRAPPERS = new Set([
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
  'TSTypeAssertion',
])

interface DestructureDescriptor {
  kind: 'named' | 'rest'
  localName: string
  key: string
  cellId: t.Identifier
  paramId?: t.Identifier
  binding: any
  defaultValuePath?: any
  globalOrder: number
}

interface DestructurePlan {
  declarationPath: any
  declarationIndex: number
  descriptors: DestructureDescriptor[]
  named: DestructureDescriptor[]
  rest?: DestructureDescriptor
}

interface DeclarationEntry {
  plan?: DestructurePlan
  keepNode?: any
}

interface DeclarationGroup {
  declarationPath: any
  declarationIndex: number
  entries: DeclarationEntry[]
}

function getParameterName(parameter: any): string | null {
  if (!parameter) return null
  if (parameter.type === 'Identifier') return parameter.name
  if (
    parameter.type === 'AssignmentPattern' &&
    parameter.left?.type === 'Identifier'
  ) {
    return parameter.left.name
  }
  return null
}

function isPropsReference(init: any, propsName: string): boolean {
  let current = init

  while (current && TS_EXPRESSION_WRAPPERS.has(current.type)) {
    current = current.expression
  }

  return current?.type === 'Identifier' && current.name === propsName
}

function isTypePosition(path: any): boolean {
  let current = path

  while (current) {
    if (
      (typeof current.isTSType === 'function' && current.isTSType()) ||
      (typeof current.isTSTypeAnnotation === 'function' &&
        current.isTSTypeAnnotation())
    ) {
      return true
    }
    current = current.parentPath
  }

  return false
}

function unsupportedPatternError(path: any, componentName: string): Error {
  return path.buildCodeFrameError(
    `[actview] 组件 ${componentName} 的 props 解构仅支持 ` +
      `顶层 const { 属性: 别名 = 默认值, ...rest } = props。\n` +
      `嵌套解构、动态计算属性名或非标识符绑定请改用 props.xxx、useProp 或 useProps。`,
  )
}

function readonlyError(
  path: any,
  componentName: string,
  localName: string,
): Error {
  return path.buildCodeFrameError(
    `[actview] 组件 ${componentName} 的 props 解构绑定 "${localName}" 不能被重新赋值。\n` +
      `props 解构得到的是只读响应式绑定；需要可变状态时请使用独立的 ref/reactive。`,
  )
}

function forwardDefaultError(
  path: any,
  componentName: string,
  localName: string,
  referencedName: string,
): Error {
  return path.buildCodeFrameError(
    `[actview] 组件 ${componentName} 的 props 解构默认值（${localName}）` +
      `不能引用自身或后面的绑定 "${referencedName}"。\n` +
      `请调整解构顺序，或改用 useProp/useProps。`,
  )
}

function readStaticKey(propPath: any): string {
  const node = propPath.node
  const keyNode = node.key

  if (node.computed) {
    if (keyNode.type === 'StringLiteral' || keyNode.type === 'NumericLiteral') {
      return String(keyNode.value)
    }
    throw unsupportedPatternError(propPath, '')
  }

  if (keyNode.type === 'Identifier') return keyNode.name
  if (keyNode.type === 'StringLiteral' || keyNode.type === 'NumericLiteral') {
    return String(keyNode.value)
  }

  throw unsupportedPatternError(propPath, '')
}

function parsePlan(
  declaratorPath: any,
  declarationPath: any,
  declarationIndex: number,
  propsName: string,
  componentName: string,
  nextGlobalOrder: () => number,
  fnScope: any,
): DestructurePlan | null {
  const idPath = declaratorPath.get('id')

  if (
    !idPath.isObjectPattern() ||
    !isPropsReference(declaratorPath.node.init, propsName)
  ) {
    return null
  }

  const descriptors: DestructureDescriptor[] = []
  const properties = idPath.get('properties')

  for (let index = 0; index < properties.length; index += 1) {
    const propPath = properties[index]

    if (propPath.isRestElement()) {
      if (index !== properties.length - 1) {
        throw unsupportedPatternError(propPath, componentName)
      }

      const argumentPath = propPath.get('argument')
      if (!argumentPath.isIdentifier()) {
        throw unsupportedPatternError(propPath, componentName)
      }

      const localName = argumentPath.node.name
      const binding = fnScope.getBinding(localName)
      if (!binding) throw unsupportedPatternError(propPath, componentName)

      descriptors.push({
        kind: 'rest',
        localName,
        key: '',
        cellId: fnScope.generateUidIdentifier(localName),
        binding,
        globalOrder: nextGlobalOrder(),
      })
      continue
    }

    if (!propPath.isObjectProperty()) {
      throw unsupportedPatternError(propPath, componentName)
    }

    let key: string
    try {
      key = readStaticKey(propPath)
    } catch {
      throw unsupportedPatternError(propPath, componentName)
    }

    let valuePath = propPath.get('value')
    let defaultValuePath: any

    if (valuePath.isAssignmentPattern()) {
      defaultValuePath = valuePath.get('right')
      valuePath = valuePath.get('left')
    }

    if (!valuePath.isIdentifier()) {
      throw unsupportedPatternError(propPath, componentName)
    }

    const localName = valuePath.node.name
    const binding = fnScope.getBinding(localName)
    if (!binding) throw unsupportedPatternError(propPath, componentName)

    descriptors.push({
      kind: 'named',
      localName,
      key,
      cellId: fnScope.generateUidIdentifier(localName),
      paramId: fnScope.generateUidIdentifier(`${localName}Value`),
      binding,
      defaultValuePath,
      globalOrder: nextGlobalOrder(),
    })
  }

  if (descriptors.length === 0) return null

  return {
    declarationPath,
    declarationIndex,
    descriptors,
    named: descriptors.filter((descriptor) => descriptor.kind === 'named'),
    rest: descriptors.find((descriptor) => descriptor.kind === 'rest'),
  }
}

function validateDefaultReferences(
  plans: DestructurePlan[],
  componentName: string,
): void {
  const bindings = new Map<any, DestructureDescriptor>()

  for (const plan of plans) {
    for (const descriptor of plan.descriptors) {
      bindings.set(descriptor.binding, descriptor)
    }
  }

  for (const plan of plans) {
    for (const descriptor of plan.descriptors) {
      for (const violation of descriptor.binding.constantViolations ?? []) {
        throw readonlyError(violation, componentName, descriptor.localName)
      }

      const defaultValuePath = descriptor.defaultValuePath
      if (!defaultValuePath) continue

      const check = (identifierPath: any): void => {
        if (!identifierPath.isReferencedIdentifier()) return
        if (isTypePosition(identifierPath)) return

        const targetBinding = identifierPath.scope.getBinding(
          identifierPath.node.name,
        )
        const target = targetBinding ? bindings.get(targetBinding) : undefined

        if (target && target.globalOrder >= descriptor.globalOrder) {
          throw forwardDefaultError(
            identifierPath,
            componentName,
            descriptor.localName,
            target.localName,
          )
        }
      }

      // traverse 不访问根节点：默认值本身就是一个标识符时要单独检查。
      if (!defaultValuePath.isFunction() && !defaultValuePath.isClass()) {
        check(defaultValuePath)
      }

      if (defaultValuePath.isFunction() || defaultValuePath.isClass()) {
        continue
      }

      defaultValuePath.traverse({
        Function(path: any) {
          path.skip()
        },
        Class(path: any) {
          path.skip()
        },
        Identifier(path: any) {
          check(path)
        },
        JSXIdentifier(path: any) {
          check(path)
        },
      })
    }
  }
}

function findUsableActviewImport(programPath: any): any | null {
  for (const statementPath of programPath.get('body')) {
    if (!statementPath.isImportDeclaration()) continue
    if (statementPath.node.source.value !== 'actview') continue
    if (statementPath.node.importKind === 'type') continue
    if (
      statementPath.node.specifiers.some(
        (specifier: any) => specifier.type === 'ImportNamespaceSpecifier',
      )
    ) {
      continue
    }
    return statementPath
  }

  return null
}

function ensureHelperImport(
  programPath: any,
  importedName: 'useProp' | 'useProps',
): t.Identifier {
  for (const statementPath of programPath.get('body')) {
    if (!statementPath.isImportDeclaration()) continue
    if (statementPath.node.source.value !== 'actview') continue
    if (statementPath.node.importKind === 'type') continue

    for (const specifier of statementPath.node.specifiers) {
      if (
        specifier.type === 'ImportSpecifier' &&
        specifier.importKind !== 'type' &&
        specifier.imported.type === 'Identifier' &&
        specifier.imported.name === importedName
      ) {
        return t.cloneNode(specifier.local)
      }
    }
  }

  const local = programPath.scope.generateUidIdentifier(importedName)
  const specifier = t.importSpecifier(
    t.cloneNode(local),
    t.identifier(importedName),
  )
  const targetImport = findUsableActviewImport(programPath)

  if (targetImport) {
    targetImport.node.specifiers.push(specifier)
  } else {
    programPath.unshiftContainer(
      'body',
      t.importDeclaration([specifier], t.stringLiteral('actview')),
    )
  }

  return local
}

function replaceBindingReferences(descriptor: DestructureDescriptor): void {
  const references = [...descriptor.binding.referencePaths]

  for (const referencePath of references) {
    if (isTypePosition(referencePath)) continue

    if (referencePath.node.type === 'JSXIdentifier') {
      referencePath.replaceWith(
        t.jsxMemberExpression(
          t.jsxIdentifier(descriptor.cellId.name),
          t.jsxIdentifier('value'),
        ),
      )
      continue
    }

    if (!referencePath.isIdentifier()) continue

    const parentPath = referencePath.parentPath
    if (
      parentPath?.isObjectProperty?.() &&
      parentPath.node.shorthand &&
      referencePath.key === 'value'
    ) {
      parentPath.node.shorthand = false
    }

    referencePath.replaceWith(
      t.memberExpression(t.cloneNode(descriptor.cellId), t.identifier('value')),
    )
  }
}

function buildNormalizer(
  descriptor: DestructureDescriptor,
): t.ArrowFunctionExpression | undefined {
  if (!descriptor.defaultValuePath || !descriptor.paramId) return undefined

  const param = t.identifier(descriptor.paramId.name)

  return t.arrowFunctionExpression(
    [
      t.assignmentPattern(
        param,
        t.cloneNode(descriptor.defaultValuePath.node, true),
      ),
    ],
    t.identifier(descriptor.paramId.name),
  )
}

function buildPlanStatements(
  plan: DestructurePlan,
  propsName: string,
  usePropId: t.Identifier | undefined,
  usePropsId: t.Identifier | undefined,
): t.Statement[] {
  const statements: t.Statement[] = []

  for (const descriptor of plan.named) {
    if (!usePropId) {
      throw new Error(
        '[actview] internal compiler error: useProp import missing',
      )
    }

    const args: any[] = [
      t.identifier(propsName),
      t.stringLiteral(descriptor.key),
    ]
    const normalizer = buildNormalizer(descriptor)
    if (normalizer) args.push(normalizer)

    statements.push(
      t.variableDeclaration('const', [
        t.variableDeclarator(
          t.cloneNode(descriptor.cellId),
          t.callExpression(t.cloneNode(usePropId), args),
        ),
      ]),
    )
  }

  if (plan.rest) {
    if (!usePropsId) {
      throw new Error(
        '[actview] internal compiler error: useProps import missing',
      )
    }

    const excludedKeys = [
      ...new Set(plan.named.map((descriptor) => descriptor.key)),
    ]
    const restMap = t.objectExpression(
      excludedKeys.map((key) =>
        t.objectProperty(
          t.stringLiteral(key),
          t.unaryExpression('void', t.numericLiteral(0), true),
          true,
        ),
      ),
    )
    const restValue = t.memberExpression(
      t.callExpression(t.cloneNode(usePropsId), [
        t.identifier(propsName),
        restMap,
      ]),
      t.identifier('rest'),
    )

    statements.push(
      t.variableDeclaration('const', [
        t.variableDeclarator(t.cloneNode(plan.rest.cellId), restValue),
      ]),
    )
  }

  return statements
}

/**
 * 在 defineComponent 包装组件函数前执行 props 解构的响应式转换。
 * 只处理该组件函数体顶层的 const 对象解构。
 */
export function transformReactivePropsDestructure(
  fnPath: any,
  componentName: string,
): void {
  const propsName = getParameterName(fnPath.node.params?.[0])
  if (!propsName) return

  const bodyPath = fnPath.get('body')
  if (!bodyPath.isBlockStatement()) return

  const statementPaths = bodyPath.get('body')
  const programPath = fnPath.findParent((path: any) => path.isProgram())
  if (!programPath) return

  const fnScope = fnPath.scope
  const plans: DestructurePlan[] = []
  const groups: DeclarationGroup[] = []
  let globalOrder = 0
  const nextGlobalOrder = (): number => {
    const order = globalOrder
    globalOrder += 1
    return order
  }

  for (
    let statementIndex = 0;
    statementIndex < statementPaths.length;
    statementIndex += 1
  ) {
    const statementPath = statementPaths[statementIndex]

    if (
      !statementPath.isVariableDeclaration() ||
      statementPath.node.kind !== 'const'
    ) {
      continue
    }

    const entries: DeclarationEntry[] = []
    let hasPlan = false

    for (const declaratorPath of statementPath.get('declarations')) {
      const plan = parsePlan(
        declaratorPath,
        statementPath,
        statementIndex,
        propsName,
        componentName,
        nextGlobalOrder,
        fnScope,
      )

      if (plan) {
        plans.push(plan)
        entries.push({ plan })
        hasPlan = true
      } else {
        entries.push({ keepNode: declaratorPath.node })
      }
    }

    if (hasPlan) {
      groups.push({
        declarationPath: statementPath,
        declarationIndex: statementIndex,
        entries,
      })
    }
  }

  if (plans.length === 0) return

  validateDefaultReferences(plans, componentName)

  const needsUseProp = plans.some((plan) => plan.named.length > 0)
  const needsUseProps = plans.some((plan) => Boolean(plan.rest))
  const usePropId = needsUseProp
    ? ensureHelperImport(programPath, 'useProp')
    : undefined
  const usePropsId = needsUseProps
    ? ensureHelperImport(programPath, 'useProps')
    : undefined

  for (const plan of plans) {
    for (const descriptor of plan.descriptors) {
      replaceBindingReferences(descriptor)
    }
  }

  const planStatements = new Map<DestructurePlan, t.Statement[]>()
  for (const plan of plans) {
    planStatements.set(
      plan,
      buildPlanStatements(plan, propsName, usePropId, usePropsId),
    )
  }

  // 逆序替换，保持前面语句的路径仍然有效。
  const sortedGroups = [...groups].sort(
    (a, b) => b.declarationIndex - a.declarationIndex,
  )

  for (const group of sortedGroups) {
    const statements: t.Statement[] = []

    for (const entry of group.entries) {
      if (entry.plan) {
        statements.push(...(planStatements.get(entry.plan) ?? []))
      } else if (entry.keepNode) {
        statements.push(t.variableDeclaration('const', [entry.keepNode]))
      }
    }

    group.declarationPath.replaceWithMultiple(statements)
  }
}
