import '@actview/jsx'

// Blueprint theme components use Vue-style lowercase event names and the
// optional scopedId prop. The ActView runtime already normalizes on* event
// names to lowercase; widen the intrinsic attribute type for these theme
// components without changing the framework package.
declare module '@actview/jsx' {
  interface HTMLAttributes {
    scopedId?: string
    [key: string]: any
  }
}
