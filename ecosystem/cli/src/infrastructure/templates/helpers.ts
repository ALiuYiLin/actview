interface HelperRegistry {
  registerHelper(name: string, helper: (...args: any[]) => any): void
}

export function registerTemplateHelpers(handlebars: HelperRegistry): void {
  handlebars.registerHelper(
    'eq',
    (left: unknown, right: unknown) => left === right,
  )
}
