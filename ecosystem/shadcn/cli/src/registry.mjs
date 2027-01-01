export const DEFAULT_THEME = 'luma'

export const components = {
  button: {
    file: 'Button.tsx',
    sourceDir: 'button',
    css: 'button.css',
    dependencies: ['actview', '@actview/jsx'],
  },
  dialog: {
    file: 'Dialog.tsx',
    sourceDir: 'dialog',
    css: 'dialog.css',
    dependencies: ['actview', '@actview/jsx', '@actview/reka-ui'],
  },
}
