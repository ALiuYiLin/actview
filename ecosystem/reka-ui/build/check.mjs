import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { execSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import esbuild from 'esbuild'

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, 'package.json'), 'utf8'))

const BANNED_PACKAGE_PATTERNS = [
  /^vue$/,
  /^@vue\//,
  /^@vueuse\//,
  /^@floating-ui\/vue$/,
  /^@tanstack\/vue-virtual$/,
  /^nuxt$/,
  /^@nuxt\//,
]

const FAMILIES = {
  accordion: { directory: 'Accordion', budgetKB: 15 },
  'alert-dialog': {
    directory: 'AlertDialog',
    budgetKB: 10,
    allowed: ['AlertDialog', 'Dialog'],
  },
  'aspect-ratio': { directory: 'AspectRatio', budgetKB: 8 },
  avatar: { directory: 'Avatar', budgetKB: 8 },
  checkbox: { directory: 'Checkbox', budgetKB: 14 },
  collapsible: { directory: 'Collapsible', budgetKB: 8 },
  dialog: { directory: 'Dialog', budgetKB: 30 },
  'hover-card': { directory: 'HoverCard', budgetKB: 20 },
  label: { directory: 'Label', budgetKB: 8 },
  progress: { directory: 'Progress', budgetKB: 8 },
  popover: { directory: 'Popover', budgetKB: 20 },
  'radio-group': { directory: 'RadioGroup', budgetKB: 12 },
  separator: { directory: 'Separator', budgetKB: 8 },
  switch: { directory: 'Switch', budgetKB: 8 },
  tabs: { directory: 'Tabs', budgetKB: 18 },
  toggle: { directory: 'Toggle', budgetKB: 8 },
  'toggle-group': { directory: 'ToggleGroup', budgetKB: 12 },
  toolbar: {
    directory: 'Toolbar',
    budgetKB: 18,
    allowed: ['Toolbar', 'ToggleGroup', 'Separator'],
  },
  tooltip: { directory: 'Tooltip', budgetKB: 20 },
  'visually-hidden': { directory: 'VisuallyHidden', budgetKB: 8 },
  autocomplete: {
    directory: 'Autocomplete',
    budgetKB: 26,
    allowed: ['Autocomplete', 'Combobox', 'Listbox'],
  },
  combobox: {
    directory: 'Combobox',
    budgetKB: 25,
    allowed: ['Combobox', 'Listbox'],
  },
  'context-menu': { directory: 'ContextMenu', budgetKB: 22 },
  'dropdown-menu': { directory: 'DropdownMenu', budgetKB: 22 },
  field: {
    directory: 'Field',
    budgetKB: 10,
    allowed: ['Field', 'Form', 'Label'],
  },
  form: {
    directory: 'Form',
    budgetKB: 6,
    allowed: ['Form', 'Field'],
  },
  listbox: { directory: 'Listbox', budgetKB: 10 },
  menubar: { directory: 'Menubar', budgetKB: 24 },
  'pin-input': {
    directory: 'PinInput',
    budgetKB: 8,
    allowed: ['PinInput', 'VisuallyHidden'],
  },
  'scroll-area': { directory: 'ScrollArea', budgetKB: 10 },
  select: { directory: 'Select', budgetKB: 22 },
  slider: { directory: 'Slider', budgetKB: 9 },
  toast: {
    directory: 'Toast',
    budgetKB: 24,
    allowed: ['Toast', 'VisuallyHidden'],
  },
}

const FAMILY_ENTRIES = {
  accordion:
    "export { AccordionRoot, AccordionItem, AccordionHeader, AccordionTrigger, AccordionContent } from '@actview/reka-ui/accordion'",
  'alert-dialog':
    "export { AlertDialogRoot, AlertDialogTrigger, AlertDialogPortal, AlertDialogOverlay, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from '@actview/reka-ui/alert-dialog'",
  'aspect-ratio': "export { AspectRatio } from '@actview/reka-ui/aspect-ratio'",
  avatar:
    "export { AvatarRoot, AvatarImage, AvatarFallback } from '@actview/reka-ui/avatar'",
  checkbox:
    "export { CheckboxRoot, CheckboxGroupRoot, CheckboxIndicator } from '@actview/reka-ui/checkbox'",
  collapsible:
    "export { CollapsibleRoot, CollapsibleTrigger, CollapsibleContent } from '@actview/reka-ui/collapsible'",
  dialog:
    "export { DialogRoot, DialogTrigger, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogDescription, DialogClose } from '@actview/reka-ui/dialog'",
  'hover-card':
    "export { HoverCardRoot, HoverCardTrigger, HoverCardPortal, HoverCardContent, HoverCardArrow } from '@actview/reka-ui/hover-card'",
  label: "export { Label } from '@actview/reka-ui/label'",
  progress:
    "export { ProgressRoot, ProgressIndicator } from '@actview/reka-ui/progress'",
  popover:
    "export { PopoverRoot, PopoverTrigger, PopoverAnchor, PopoverPortal, PopoverContent, PopoverArrow, PopoverClose } from '@actview/reka-ui/popover'",
  'radio-group':
    "export { RadioGroupRoot, RadioGroupItem, RadioGroupIndicator } from '@actview/reka-ui/radio-group'",
  separator: "export { Separator } from '@actview/reka-ui/separator'",
  switch:
    "export { SwitchRoot, SwitchThumb } from '@actview/reka-ui/switch'",
  tabs:
    "export { TabsRoot, TabsList, TabsTrigger, TabsContent, TabsIndicator } from '@actview/reka-ui/tabs'",
  toggle: "export { Toggle } from '@actview/reka-ui/toggle'",
  'toggle-group':
    "export { ToggleGroupRoot, ToggleGroupItem } from '@actview/reka-ui/toggle-group'",
  toolbar:
    "export { ToolbarRoot, ToolbarButton, ToolbarLink, ToolbarSeparator, ToolbarToggleGroup, ToolbarToggleItem } from '@actview/reka-ui/toolbar'",
  tooltip:
    "export { TooltipProvider, TooltipRoot, TooltipTrigger, TooltipPortal, TooltipContent, TooltipArrow } from '@actview/reka-ui/tooltip'",
  'visually-hidden':
    "export { VisuallyHidden, VisuallyHiddenInput } from '@actview/reka-ui/visually-hidden'",
  autocomplete:
    "export { AutocompleteRoot, AutocompleteInput, AutocompleteTrigger, AutocompletePortal, AutocompleteContent, AutocompleteViewport, AutocompleteItem, AutocompleteItemIndicator, AutocompleteEmpty, AutocompleteGroup, AutocompleteLabel, AutocompleteSeparator, AutocompleteArrow } from '@actview/reka-ui/autocomplete'",
  combobox:
    "export { ComboboxRoot, ComboboxAnchor, ComboboxInput, ComboboxTrigger, ComboboxCancel, ComboboxPortal, ComboboxContent, ComboboxViewport, ComboboxItem, ComboboxItemIndicator, ComboboxEmpty, ComboboxGroup, ComboboxLabel, ComboboxSeparator, ComboboxArrow } from '@actview/reka-ui/combobox'",
  'context-menu':
    "export { ContextMenuRoot, ContextMenuTrigger, ContextMenuPortal, ContextMenuContent, ContextMenuItem, ContextMenuCheckboxItem, ContextMenuRadioGroup, ContextMenuRadioItem, ContextMenuItemIndicator, ContextMenuSeparator, ContextMenuLabel, ContextMenuGroup, ContextMenuSub, ContextMenuSubTrigger, ContextMenuSubContent, ContextMenuArrow } from '@actview/reka-ui/context-menu'",
  'dropdown-menu':
    "export { DropdownMenuRoot, DropdownMenuTrigger, DropdownMenuPortal, DropdownMenuContent, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuItemIndicator, DropdownMenuSeparator, DropdownMenuLabel, DropdownMenuGroup, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuArrow, DropdownMenuFilter } from '@actview/reka-ui/dropdown-menu'",
  field:
    "export { FieldRoot, FieldControl, FieldLabel, FieldDescription, FieldError, FieldValidity } from '@actview/reka-ui/field'",
  form: "export { FormRoot } from '@actview/reka-ui/form'",
  listbox:
    "export { ListboxRoot, ListboxContent, ListboxItem, ListboxItemIndicator, ListboxFilter, ListboxGroup, ListboxGroupLabel } from '@actview/reka-ui/listbox'",
  menubar:
    "export { MenubarRoot, MenubarMenu, MenubarTrigger, MenubarPortal, MenubarContent, MenubarItem, MenubarCheckboxItem, MenubarRadioGroup, MenubarRadioItem, MenubarItemIndicator, MenubarSeparator, MenubarLabel, MenubarGroup, MenubarSub, MenubarSubTrigger, MenubarSubContent, MenubarArrow } from '@actview/reka-ui/menubar'",
  'pin-input':
    "export { PinInputRoot, PinInputInput } from '@actview/reka-ui/pin-input'",
  'scroll-area':
    "export { ScrollAreaRoot, ScrollAreaViewport, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaCorner, ScrollAreaScrollbarGlimpse } from '@actview/reka-ui/scroll-area'",
  select:
    "export { SelectRoot, SelectTrigger, SelectPortal, SelectContent, SelectViewport, SelectItem, SelectItemText, SelectItemIndicator, SelectValue, SelectGroup, SelectLabel, SelectSeparator, SelectIcon, SelectArrow, SelectScrollUpButton, SelectScrollDownButton } from '@actview/reka-ui/select'",
  slider:
    "export { SliderRoot, SliderTrack, SliderRange, SliderThumb } from '@actview/reka-ui/slider'",
  toast:
    "export { ToastProvider, ToastRoot, ToastTitle, ToastDescription, ToastAction, ToastClose, ToastViewport, ToastPortal, ToastPositioner, ToastArrow } from '@actview/reka-ui/toast'",
}

const ROOT_EXPORTS = {
  Accordion: 'AccordionRoot',
  AlertDialog: 'AlertDialogRoot',
  AspectRatio: 'AspectRatio',
  Avatar: 'AvatarRoot',
  Checkbox: 'CheckboxRoot',
  Collapsible: 'CollapsibleRoot',
  Dialog: 'DialogRoot',
  HoverCard: 'HoverCardRoot',
  Label: 'Label',
  Progress: 'ProgressRoot',
  Popover: 'PopoverRoot',
  RadioGroup: 'RadioGroupRoot',
  Separator: 'Separator',
  Switch: 'SwitchRoot',
  Tabs: 'TabsRoot',
  Toggle: 'Toggle',
  ToggleGroup: 'ToggleGroupRoot',
  Toolbar: 'ToolbarRoot',
  Tooltip: 'TooltipRoot',
  VisuallyHidden: 'VisuallyHidden',
  Autocomplete: 'AutocompleteRoot',
  Combobox: 'ComboboxRoot',
  ContextMenu: 'ContextMenuRoot',
  DropdownMenu: 'DropdownMenuRoot',
  Field: 'FieldRoot',
  Form: 'FormRoot',
  Listbox: 'ListboxRoot',
  Menubar: 'MenubarRoot',
  PinInput: 'PinInputRoot',
  ScrollArea: 'ScrollAreaRoot',
  Select: 'SelectRoot',
  Slider: 'SliderRoot',
  Toast: 'ToastProvider',
}

const FRAMEWORK_EXTERNALS = [
  'actview',
  '@actview/jsx',
  '@actview/jsx/*',
  '@actview/reactivity',
  '@actview/reactivity/*',
  '@actview/runtime-core',
  '@actview/runtime-core/*',
  '@actview/runtime-dom',
  '@actview/runtime-dom/*',
  '@actview/shared',
  '@actview/shared/*',
  '@actview/components',
  '@actview/components/*',
  '@actview/server-renderer',
  '@actview/server-renderer/*',
]

function assert(condition, message) {
  if (!condition) throw new Error(`[check] ${message}`)
}

function isBannedPackage(specifier) {
  return BANNED_PACKAGE_PATTERNS.some((pattern) => pattern.test(specifier))
}

function importSpecifiers(code) {
  const specifiers = []
  const pattern =
    /(?:from\s*|import\s*\(\s*|require\s*\(\s*)['"]([^'"]+)['"]/g
  let match
  while ((match = pattern.exec(code)) !== null) specifiers.push(match[1])
  return specifiers
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkFiles(full, out)
    else out.push(full)
  }
  return out
}

function checkDependencyPolicy() {
  const runtimeFields = [
    'dependencies',
    'optionalDependencies',
    'peerDependencies',
  ]
  for (const field of runtimeFields) {
    for (const name of Object.keys(pkg[field] ?? {})) {
      assert(!isBannedPackage(name), `banned ${field} entry: ${name}`)
    }
  }
  const dependencies = Object.keys(pkg.dependencies ?? {}).sort()
  assert(
    dependencies.length === 1 && dependencies[0] === '@floating-ui/dom',
    `unexpected runtime dependencies: ${dependencies.join(', ') || '(none)'}; only @floating-ui/dom is allowed`,
  )
  assert(
    Object.keys(pkg.optionalDependencies ?? {}).length === 0,
    'P1 must not add optional runtime dependencies',
  )
  const peers = Object.keys(pkg.peerDependencies ?? {}).sort()
  assert(
    peers.length === 2 &&
      peers[0] === '@actview/jsx' &&
      peers[1] === 'actview',
    `unexpected peerDependencies: ${peers.join(', ')}`,
  )

  const files = [
    ...walkFiles(path.join(pkgRoot, 'src')),
    ...walkFiles(path.join(pkgRoot, 'dist', 'esm')),
    ...walkFiles(path.join(pkgRoot, 'dist', 'types')),
  ]
  for (const file of files) {
    const code = fs.readFileSync(file, 'utf8')
    for (const specifier of importSpecifiers(code)) {
      assert(
        !isBannedPackage(specifier),
        `banned import "${specifier}" in ${path.relative(pkgRoot, file)}`,
      )
    }
  }
  console.log('[check] dependency and import policy ok')
}

function checkArtifacts() {
  const required = [
    'dist/esm/index.mjs',
    'dist/types/index.d.ts',
    'dist/types/Dialog/index.d.ts',
    'dist/types/Tabs/index.d.ts',
    'dist/types/Checkbox/index.d.ts',
    'README.md',
    'LICENSE',
  ]
  for (const relative of required) {
    assert(
      fs.existsSync(path.join(pkgRoot, relative)),
      `missing build artifact: ${relative}`,
    )
  }
  for (const [name, family] of Object.entries(FAMILIES)) {
    assert(
      pkg.exports?.[`./${name}`] === `./src/${family.directory}/index.ts`,
      `source export for ${name} is not wired`,
    )
    assert(
      pkg.publishConfig?.exports?.[`./${name}`]?.import ===
        `./dist/esm/${family.directory}/index.mjs`,
      `published ESM export for ${name} is not wired`,
    )
    assert(
      pkg.publishConfig?.exports?.[`./${name}`]?.types ===
        `./dist/types/${family.directory}/index.d.ts`,
      `published type export for ${name} is not wired`,
    )
  }
  assert(pkg.sideEffects === false, 'package must declare sideEffects: false')
  assert(pkg.type === 'module', 'package must be ESM')
  console.log('[check] build artifacts and export map ok')
}

function checkPublishManifest() {
  const raw = execSync('npm pack --dry-run --json --ignore-scripts', {
    cwd: pkgRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const report = JSON.parse(raw)
  const pack = report[0]
  assert(pack && Array.isArray(pack.files), 'npm pack returned no file list')

  const allowedExact = new Set(['package.json', 'README.md', 'LICENSE'])
  for (const file of pack.files) {
    const relative = file.path.replaceAll('\\', '/')
    assert(
      allowedExact.has(relative) || relative.startsWith('dist/'),
      `unexpected file in publish manifest: ${relative}`,
    )
    assert(!relative.endsWith('.map'), `source map published: ${relative}`)
  }
  for (const required of [
    'package.json',
    'README.md',
    'LICENSE',
    'dist/esm/index.mjs',
    'dist/types/index.d.ts',
  ]) {
    assert(
      pack.files.some((file) => file.path.replaceAll('\\', '/') === required),
      `publish manifest is missing ${required}`,
    )
  }
  console.log(
    `[check] publish manifest ok: ${pack.files.length} files, ${(pack.size / 1024).toFixed(1)} KB packed`,
  )
}

function installedPackage(tempRoot) {
  const installedRoot = path.join(
    tempRoot,
    'node_modules',
    '@actview',
    'reka-ui',
  )
  fs.mkdirSync(installedRoot, { recursive: true })
  fs.cpSync(path.join(pkgRoot, 'dist'), path.join(installedRoot, 'dist'), {
    recursive: true,
  })
  const installedPkg = {
    name: pkg.name,
    version: pkg.version,
    type: pkg.type,
    sideEffects: pkg.sideEffects,
    main: pkg.publishConfig.main,
    module: pkg.publishConfig.module,
    types: pkg.publishConfig.types,
    exports: pkg.publishConfig.exports,
    peerDependencies: pkg.peerDependencies,
    dependencies: pkg.dependencies ?? {},
  }
  fs.writeFileSync(
    path.join(installedRoot, 'package.json'),
    `${JSON.stringify(installedPkg, null, 2)}\n`,
  )
  const modulesRoot = path.join(tempRoot, 'node_modules')
  const seen = new Set()
  for (const dependency of Object.keys(pkg.dependencies ?? {})) {
    copyRuntimeDependencies(dependency, pkgRoot, modulesRoot, seen)
  }
  return tempRoot
}

async function bundleConsumer(code, resolveDir) {
  return esbuild.build({
    stdin: {
      contents: code,
      resolveDir,
      sourcefile: 'consumer-entry.js',
      loader: 'js',
    },
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    write: false,
    minify: true,
    treeShaking: true,
    metafile: true,
    outfile: 'consumer-out.js',
    external: FRAMEWORK_EXTERNALS,
    nodePaths: [path.join(pkgRoot, '..', '..', 'node_modules')],
    logLevel: 'silent',
  })
}

function gzipBytes(text) {
  return zlib.gzipSync(Buffer.from(text), { level: 9 }).length
}

function resolveDependencyDirectory(name, fromDirectory) {
  const req = createRequire(path.join(fromDirectory, 'package.json'))
  try {
    return path.dirname(
      req.resolve(`${name}/package.json`, { paths: [fromDirectory] }),
    )
  } catch {
    const entry = req.resolve(name, { paths: [fromDirectory] })
    let directory = path.dirname(entry)
    while (directory !== path.dirname(directory)) {
      const manifest = path.join(directory, 'package.json')
      if (fs.existsSync(manifest)) {
        const parsed = JSON.parse(fs.readFileSync(manifest, 'utf8'))
        if (parsed.name === name) return directory
      }
      directory = path.dirname(directory)
    }
    throw new Error(`cannot resolve runtime dependency ${name}`)
  }
}

function copyRuntimeDependencies(name, fromDirectory, modulesRoot, seen) {
  if (seen.has(name)) return
  seen.add(name)
  const directory = resolveDependencyDirectory(name, fromDirectory)
  const manifest = JSON.parse(
    fs.readFileSync(path.join(directory, 'package.json'), 'utf8'),
  )
  fs.cpSync(directory, path.join(modulesRoot, name), {
    recursive: true,
    dereference: true,
    filter: (source) =>
      !path.relative(directory, source).split(path.sep).includes('node_modules'),
  })
  for (const dependency of Object.keys(manifest.dependencies ?? {})) {
    copyRuntimeDependencies(dependency, directory, modulesRoot, seen)
  }
}

function familyNamesFromInputs(metafile) {
  const families = new Set()
  for (const [input, info] of Object.entries(metafile.inputs)) {
    if (!(info.bytesInOutput > 0)) continue
    const normalized = input.replaceAll('\\', '/')
    const match = normalized.match(
      /node_modules\/@actview\/reka-ui\/dist\/esm\/([^/]+)\//,
    )
    if (match && match[1] !== 'internal') families.add(match[1])
  }
  return families
}

function assertNoForeignInputs(metafile, allowedDirectories, label) {
  const allowed = Array.isArray(allowedDirectories)
    ? allowedDirectories
    : [allowedDirectories]
  for (const [input, info] of Object.entries(metafile.inputs)) {
    if (!(info.bytesInOutput > 0)) continue
    const normalized = input.replaceAll('\\', '/')
    assert(
      !/node_modules\/(?:vue|@vue|@vueuse|@floating-ui\/vue|@tanstack\/vue-virtual|nuxt|@nuxt)\//.test(
        normalized,
      ),
      `${label} pulled in a Vue-ecosystem module: ${normalized}`,
    )
  }
  const families = familyNamesFromInputs(metafile)
  const foreign = [...families].filter(
    (family) => !allowed.includes(family),
  )
  assert(
    foreign.length === 0,
    `${label} pulled in unrelated families: ${foreign.join(', ')}`,
  )
}

async function checkBundles() {
  const tempRoot = fs.mkdtempSync(
    path.join(os.tmpdir(), 'actview-reka-ui-check-'),
  )
  const measurements = {}
  try {
    installedPackage(tempRoot)

    for (const [name, family] of Object.entries(FAMILIES)) {
      const result = await bundleConsumer(FAMILY_ENTRIES[name], tempRoot)
      const output = result.outputFiles[0]
      const gzipByteCount = gzipBytes(output.text)
      const gzipSize = gzipByteCount / 1024
      assert(
        gzipSize <= family.budgetKB,
        `${name} is ${gzipSize.toFixed(1)} KB gzip, budget is ${family.budgetKB} KB`,
      )
      assertNoForeignInputs(
        result.metafile,
        family.allowed ?? family.directory,
        `${name} family entry`,
      )
      console.log(
        `[check] ${name}: ${gzipSize.toFixed(2)} KB gzip (budget ${family.budgetKB} KB)`,
      )
      measurements[name] = {
        gzipBytes: gzipByteCount,
        gzipKB: Number(gzipSize.toFixed(2)),
        budgetKB: family.budgetKB,
      }
    }

    for (const [name, family] of Object.entries(FAMILIES)) {
      const rootName = {
        ...ROOT_EXPORTS,
      }[family.directory]
      const result = await bundleConsumer(
        `export { ${rootName} } from '@actview/reka-ui'`,
        tempRoot,
      )
      assertNoForeignInputs(
        result.metafile,
        family.allowed ?? family.directory,
        `root import of ${rootName}`,
      )
      console.log(
        `[check] root tree-shaking isolates ${rootName} to ${family.directory}`,
      )
    }
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true })
  }
  return measurements
}

try {
  checkDependencyPolicy()
  checkArtifacts()
  checkPublishManifest()
  const measurements = await checkBundles()
  if (process.argv.includes('--update-baseline')) {
    fs.writeFileSync(
      path.join(pkgRoot, 'size-baseline.json'),
      `${JSON.stringify(
        {
          method:
            'Published-package consumer bundle via esbuild (bundle, minify, treeShaking; ActView peers external), gzip level 9.',
          entries: measurements,
        },
        null,
        2,
      )}\n`,
    )
    console.log('[check] size baseline updated')
  }
  console.log('[check] package verification passed')
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
