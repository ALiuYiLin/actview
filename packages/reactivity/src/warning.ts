export function warn(msg: string, ...args: any[]): void {
  console.warn(`[actview] ${msg}`, ...args)
}
