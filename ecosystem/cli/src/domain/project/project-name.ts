const VALID_PROJECT_NAME = /^[a-z0-9][a-z0-9._-]*$/
const RESERVED_NAMES = new Set(['node_modules', 'favicon.ico'])

export function validateProjectName(name: string): string | undefined {
  if (!name) return '项目名称不能为空'
  if (name !== name.trim()) return '项目名称不能以空白字符开头或结尾'
  if (name.length > 214) return '项目名称不能超过 214 个字符'
  if (!VALID_PROJECT_NAME.test(name)) {
    return '项目名称只能包含小写字母、数字、点、下划线和连字符，且必须以字母或数字开头'
  }
  if (RESERVED_NAMES.has(name)) return `"${name}" 是保留名称，请换一个项目名称`
  return undefined
}
