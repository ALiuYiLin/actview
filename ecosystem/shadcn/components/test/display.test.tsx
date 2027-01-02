import { afterEach, describe, expect, it } from 'vitest'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  AspectRatio,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Progress,
  ProgressIndicator,
  ScrollArea,
  ScrollAreaViewport,
  Separator,
  Skeleton,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
} from '@actview/shadcn'
import { cleanupMounted, mountView } from './render'

afterEach(() => {
  cleanupMounted()
})

function CustomBadge(props: any) {
  const { class: className, children, ...rest } = props
  return (
    <span {...rest} class={['custom-badge', className]}>
      {children}
    </span>
  )
}

function CustomLink(props: any) {
  const { class: className, children, ...rest } = props
  return (
    <a {...rest} class={['custom-link', className]}>
      {children}
    </a>
  )
}

function CustomBox(props: any) {
  const { class: className, children, ...rest } = props
  return (
    <section {...rest} class={['custom-box', className]}>
      {children}
    </section>
  )
}

describe('display components', () => {
  it('applies scopedId as a scope attribute on pure HTML components', () => {
    const { host } = mountView(() => (
      <div>
        <Button scopedId="data-v-scope-test">保存</Button>
        <Skeleton scopedId="data-v-scope-test" class="line" />
        <Card scopedId="data-v-scope-test">卡片</Card>
        <Breadcrumb scopedId="data-v-scope-test">
          <BreadcrumbList scopedId="data-v-scope-test">
            <BreadcrumbItem scopedId="data-v-scope-test">
              <BreadcrumbLink scopedId="data-v-scope-test" href="/">
                首页
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    ))

    for (const selector of [
      'button.sd-button',
      '.sd-skeleton',
      '.sd-card',
      '.sd-breadcrumb',
    ]) {
      const element = host.querySelector(selector)!
      expect(element.hasAttribute('data-v-scope-test')).toBe(true)
      expect(element.hasAttribute('scopedid')).toBe(false)
    }
  })

  it('renders Alert with variant slots and destructive styling hook', () => {
    const { host } = mountView(() => (
      <Alert variant="destructive" class="custom-alert">
        <AlertTitle>部署失败</AlertTitle>
        <AlertDescription>请检查构建日志。</AlertDescription>
      </Alert>
    ))

    const alert = host.querySelector('.sd-alert')!
    expect(alert.getAttribute('role')).toBe('alert')
    expect(alert.getAttribute('data-slot')).toBe('alert')
    expect(alert.getAttribute('data-variant')).toBe('destructive')
    expect(alert.classList.contains('custom-alert')).toBe(true)
    expect(host.querySelector('[data-slot="alert-title"]')!.textContent).toBe(
      '部署失败',
    )
    expect(
      host.querySelector('[data-slot="alert-description"]')!.textContent,
    ).toBe('请检查构建日志。')
  })

  it('supports as and asChild on Alert and its parts', () => {
    const { host } = mountView(() => (
      <div>
        <Alert
          as="aside"
          variant="destructive"
          class="alert-from-as"
          data-testid="alert-as"
          scopedId="data-v-alert"
        >
          <AlertTitle as="h2" data-testid="alert-title-as">
            失败
          </AlertTitle>
          <AlertDescription as="p" data-testid="alert-description-as">
            详情
          </AlertDescription>
        </Alert>
        <Alert asChild class="alert-as-child-outer">
          <a href="/status" data-testid="alert-link" class="alert-from-child">
            查看状态
          </a>
        </Alert>
        <Alert asChild>
          <CustomBox data-testid="alert-custom">自定义提示</CustomBox>
        </Alert>
      </div>
    ))

    const alert = host.querySelector<HTMLElement>('[data-testid="alert-as"]')!
    expect(alert.tagName).toBe('ASIDE')
    expect(alert.getAttribute('role')).toBe('alert')
    expect(alert.getAttribute('data-slot')).toBe('alert')
    expect(alert.getAttribute('data-variant')).toBe('destructive')
    expect(alert.classList.contains('sd-alert')).toBe(true)
    expect(alert.classList.contains('alert-from-as')).toBe(true)
    expect(alert.hasAttribute('data-v-alert')).toBe(true)

    const title = host.querySelector<HTMLElement>(
      '[data-testid="alert-title-as"]',
    )!
    expect(title.tagName).toBe('H2')
    expect(title.getAttribute('data-slot')).toBe('alert-title')
    expect(title.classList.contains('sd-alert-title')).toBe(true)
    const description = host.querySelector<HTMLElement>(
      '[data-testid="alert-description-as"]',
    )!
    expect(description.tagName).toBe('P')
    expect(description.getAttribute('data-slot')).toBe('alert-description')
    expect(description.classList.contains('sd-alert-description')).toBe(true)

    const link = host.querySelector<HTMLAnchorElement>(
      '[data-testid="alert-link"]',
    )!
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/status')
    expect(link.getAttribute('role')).toBe('alert')
    expect(link.getAttribute('data-slot')).toBe('alert')
    expect(link.classList.contains('sd-alert')).toBe(true)
    expect(link.classList.contains('alert-as-child-outer')).toBe(true)
    expect(link.classList.contains('alert-from-child')).toBe(true)

    const custom = host.querySelector<HTMLElement>(
      '[data-testid="alert-custom"]',
    )!
    expect(custom.tagName).toBe('SECTION')
    expect(custom.getAttribute('role')).toBe('alert')
    expect(custom.classList.contains('sd-alert')).toBe(true)
    expect(custom.classList.contains('custom-box')).toBe(true)
  })

  it('renders Badge variants with semantic slots and merged classes', () => {
    const { host } = mountView(() => (
      <div>
        <Badge variant="secondary" class="custom-badge">
          Beta
        </Badge>
        <Badge variant="outline">Outline</Badge>
      </div>
    ))

    const badges = host.querySelectorAll('.sd-badge')
    expect(badges).toHaveLength(2)
    expect(badges[0].getAttribute('data-slot')).toBe('badge')
    expect(badges[0].getAttribute('data-variant')).toBe('secondary')
    expect(badges[0].className).toBe('sd-badge custom-badge')
    expect(badges[1].getAttribute('data-variant')).toBe('outline')
  })

  it('supports Badge asChild with native and custom children and as polymorphism', () => {
    const { host } = mountView(() => (
      <div>
        <Badge
          asChild
          variant="outline"
          class="from-badge"
          scopedId="data-v-badge"
        >
          <a href="/new" data-testid="badge-link" class="from-child">
            New
          </a>
        </Badge>
        <Badge as="a" href="/old" data-testid="badge-as-link">
          Old
        </Badge>
        <Badge asChild>
          <CustomBadge data-testid="badge-custom">Custom</CustomBadge>
        </Badge>
      </div>
    ))

    const link = host.querySelector<HTMLAnchorElement>(
      '[data-testid="badge-link"]',
    )!
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/new')
    expect(link.getAttribute('data-slot')).toBe('badge')
    expect(link.getAttribute('data-variant')).toBe('outline')
    expect(link.hasAttribute('data-v-badge')).toBe(true)
    expect(link.classList.contains('sd-badge')).toBe(true)
    expect(link.classList.contains('from-badge')).toBe(true)
    expect(link.classList.contains('from-child')).toBe(true)

    const asLink = host.querySelector<HTMLAnchorElement>(
      '[data-testid="badge-as-link"]',
    )!
    expect(asLink.tagName).toBe('A')
    expect(asLink.getAttribute('href')).toBe('/old')
    expect(asLink.getAttribute('data-slot')).toBe('badge')
    expect(asLink.classList.contains('sd-badge')).toBe(true)

    const custom = host.querySelector<HTMLElement>(
      '[data-testid="badge-custom"]',
    )!
    expect(custom.tagName).toBe('SPAN')
    expect(custom.getAttribute('data-slot')).toBe('badge')
    expect(custom.getAttribute('data-variant')).toBe('default')
    expect(custom.classList.contains('sd-badge')).toBe(true)
    expect(custom.classList.contains('custom-badge')).toBe(true)
  })

  it('renders Breadcrumb semantics and all slots', () => {
    const { host } = mountView(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">首页</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>/</BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator>/</BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>组件</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ))

    const nav = host.querySelector('nav')!
    expect(nav.getAttribute('aria-label')).toBe('breadcrumb')
    expect(nav.getAttribute('data-slot')).toBe('breadcrumb')
    expect(nav.querySelector('[data-slot="breadcrumb-list"]')!.tagName).toBe(
      'OL',
    )
    expect(
      nav.querySelector('[data-slot="breadcrumb-link"]')!.getAttribute('href'),
    ).toBe('/')
    expect(
      nav
        .querySelector('[data-slot="breadcrumb-page"]')!
        .getAttribute('aria-current'),
    ).toBe('page')
    expect(
      nav.querySelectorAll('[data-slot="breadcrumb-separator"]'),
    ).toHaveLength(2)
    expect(
      nav
        .querySelector('[data-slot="breadcrumb-separator"]')!
        .getAttribute('aria-hidden'),
    ).toBe('true')
    expect(
      nav.querySelector('[data-slot="breadcrumb-ellipsis"]')!.textContent,
    ).toBe('…')
  })

  it('supports BreadcrumbLink asChild and as polymorphism', () => {
    const { host } = mountView(() => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild class="from-link" scopedId="data-v-link">
              <CustomLink
                href="/docs"
                data-testid="crumb-custom"
                class="from-child"
              >
                文档
              </CustomLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink
              as="button"
              type="button"
              data-testid="crumb-button"
            >
              操作
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <a href="/native" data-testid="crumb-native" class="from-child">
                原生
              </a>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ))

    const custom = host.querySelector<HTMLAnchorElement>(
      '[data-testid="crumb-custom"]',
    )!
    expect(custom.tagName).toBe('A')
    expect(custom.getAttribute('href')).toBe('/docs')
    expect(custom.getAttribute('data-slot')).toBe('breadcrumb-link')
    expect(custom.hasAttribute('data-v-link')).toBe(true)
    expect(custom.classList.contains('sd-breadcrumb-link')).toBe(true)
    expect(custom.classList.contains('from-link')).toBe(true)
    expect(custom.classList.contains('from-child')).toBe(true)
    expect(custom.classList.contains('custom-link')).toBe(true)

    const button = host.querySelector<HTMLButtonElement>(
      '[data-testid="crumb-button"]',
    )!
    expect(button.tagName).toBe('BUTTON')
    expect(button.getAttribute('type')).toBe('button')
    expect(button.getAttribute('data-slot')).toBe('breadcrumb-link')
    expect(button.classList.contains('sd-breadcrumb-link')).toBe(true)

    const native = host.querySelector<HTMLAnchorElement>(
      '[data-testid="crumb-native"]',
    )!
    expect(native.tagName).toBe('A')
    expect(native.getAttribute('href')).toBe('/native')
    expect(native.getAttribute('data-slot')).toBe('breadcrumb-link')
    expect(native.classList.contains('sd-breadcrumb-link')).toBe(true)
    expect(native.classList.contains('from-child')).toBe(true)
  })

  it('supports as and asChild on the remaining Breadcrumb parts', () => {
    const { host } = mountView(() => (
      <div>
        <Breadcrumb
          as="div"
          aria-label="文档路径"
          class="breadcrumb-from-as"
          scopedId="data-v-breadcrumb"
          data-testid="breadcrumb-as"
        >
          <BreadcrumbList
            as="div"
            data-testid="breadcrumb-list-as"
            class="list-from-as"
          >
            <BreadcrumbItem as="div" data-testid="breadcrumb-item-as">
              <BreadcrumbLink href="/docs">文档</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator as="span" />
            <BreadcrumbItem>
              <BreadcrumbPage as="strong" data-testid="breadcrumb-page-as">
                当前页
              </BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbEllipsis
              as="button"
              type="button"
              data-testid="breadcrumb-ellipsis-as"
            />
          </BreadcrumbList>
        </Breadcrumb>
        <Breadcrumb asChild>
          <CustomBox data-testid="breadcrumb-custom" aria-label="自定义路径">
            <BreadcrumbList>
              <BreadcrumbItem asChild>
                <a
                  href="/item"
                  data-testid="breadcrumb-item-link"
                  class="item-from-child"
                >
                  项目
                </a>
              </BreadcrumbItem>
            </BreadcrumbList>
          </CustomBox>
        </Breadcrumb>
      </div>
    ))

    const root = host.querySelector<HTMLElement>(
      '[data-testid="breadcrumb-as"]',
    )!
    expect(root.tagName).toBe('DIV')
    expect(root.getAttribute('aria-label')).toBe('文档路径')
    expect(root.getAttribute('data-slot')).toBe('breadcrumb')
    expect(root.classList.contains('sd-breadcrumb')).toBe(true)
    expect(root.classList.contains('breadcrumb-from-as')).toBe(true)
    expect(root.hasAttribute('data-v-breadcrumb')).toBe(true)

    const list = host.querySelector<HTMLElement>(
      '[data-testid="breadcrumb-list-as"]',
    )!
    expect(list.tagName).toBe('DIV')
    expect(list.getAttribute('data-slot')).toBe('breadcrumb-list')
    expect(list.classList.contains('sd-breadcrumb-list')).toBe(true)
    expect(list.classList.contains('list-from-as')).toBe(true)
    const item = host.querySelector<HTMLElement>(
      '[data-testid="breadcrumb-item-as"]',
    )!
    expect(item.tagName).toBe('DIV')
    expect(item.getAttribute('data-slot')).toBe('breadcrumb-item')
    expect(item.classList.contains('sd-breadcrumb-item')).toBe(true)

    const page = host.querySelector<HTMLElement>(
      '[data-testid="breadcrumb-page-as"]',
    )!
    expect(page.tagName).toBe('STRONG')
    expect(page.getAttribute('role')).toBe('link')
    expect(page.getAttribute('aria-disabled')).toBe('true')
    expect(page.getAttribute('aria-current')).toBe('page')
    expect(page.getAttribute('data-slot')).toBe('breadcrumb-page')

    const separator = host.querySelector<HTMLElement>(
      '[data-slot="breadcrumb-separator"]',
    )!
    expect(separator.tagName).toBe('SPAN')
    expect(separator.getAttribute('role')).toBe('presentation')
    expect(separator.getAttribute('aria-hidden')).toBe('true')
    expect(separator.textContent).toBe('/')

    const ellipsis = host.querySelector<HTMLElement>(
      '[data-testid="breadcrumb-ellipsis-as"]',
    )!
    expect(ellipsis.tagName).toBe('BUTTON')
    expect(ellipsis.getAttribute('data-slot')).toBe('breadcrumb-ellipsis')
    expect(ellipsis.textContent).toBe('…')

    const custom = host.querySelector<HTMLElement>(
      '[data-testid="breadcrumb-custom"]',
    )!
    expect(custom.tagName).toBe('SECTION')
    expect(custom.getAttribute('aria-label')).toBe('自定义路径')
    expect(custom.getAttribute('data-slot')).toBe('breadcrumb')
    expect(custom.classList.contains('sd-breadcrumb')).toBe(true)
    expect(custom.classList.contains('custom-box')).toBe(true)
    const itemLink = host.querySelector<HTMLAnchorElement>(
      '[data-testid="breadcrumb-item-link"]',
    )!
    expect(itemLink.tagName).toBe('A')
    expect(itemLink.getAttribute('href')).toBe('/item')
    expect(itemLink.getAttribute('data-slot')).toBe('breadcrumb-item')
    expect(itemLink.classList.contains('sd-breadcrumb-item')).toBe(true)
    expect(itemLink.classList.contains('item-from-child')).toBe(true)
  })

  it('renders every Card part with its slot hook', () => {
    const { host } = mountView(() => (
      <Card>
        <CardHeader>
          <CardTitle>订阅</CardTitle>
          <CardDescription>按月计费</CardDescription>
          <CardAction>操作</CardAction>
        </CardHeader>
        <CardContent>内容</CardContent>
        <CardFooter>底部</CardFooter>
      </Card>
    ))

    for (const slot of [
      'card',
      'card-header',
      'card-title',
      'card-description',
      'card-action',
      'card-content',
      'card-footer',
    ]) {
      expect(
        host
          .querySelector(`[data-slot="${slot}"]`)!
          .classList.contains(`sd-${slot}`),
      ).toBe(true)
    }
    expect(host.querySelector('[data-slot="card-title"]')!.textContent).toBe(
      '订阅',
    )
  })

  it('supports as and asChild on Card and every Card part', () => {
    const { host } = mountView(() => (
      <div>
        <Card
          as="article"
          data-testid="card-as"
          class="card-from-as"
          scopedId="data-v-card"
        >
          <CardHeader as="header" data-testid="card-header-as">
            <CardTitle as="h2" data-testid="card-title-as">
              方案
            </CardTitle>
            <CardDescription as="p" data-testid="card-description-as">
              说明
            </CardDescription>
            <CardAction as="aside" data-testid="card-action-as">
              操作
            </CardAction>
          </CardHeader>
          <CardContent as="section" data-testid="card-content-as">
            内容
          </CardContent>
          <CardFooter as="footer" data-testid="card-footer-as">
            底部
          </CardFooter>
        </Card>
        <Card asChild class="card-as-child-outer">
          <a href="/pricing" data-testid="card-link" class="card-from-child">
            查看套餐
          </a>
        </Card>
        <Card asChild>
          <CustomBox data-testid="card-custom">自定义卡片</CustomBox>
        </Card>
      </div>
    ))

    for (const [testId, tag, slot] of [
      ['card-as', 'ARTICLE', 'card'],
      ['card-header-as', 'HEADER', 'card-header'],
      ['card-title-as', 'H2', 'card-title'],
      ['card-description-as', 'P', 'card-description'],
      ['card-action-as', 'ASIDE', 'card-action'],
      ['card-content-as', 'SECTION', 'card-content'],
      ['card-footer-as', 'FOOTER', 'card-footer'],
    ] as const) {
      const element = host.querySelector<HTMLElement>(
        `[data-testid="${testId}"]`,
      )!
      expect(element.tagName).toBe(tag)
      expect(element.getAttribute('data-slot')).toBe(slot)
      expect(element.classList.contains(`sd-${slot}`)).toBe(true)
    }
    const card = host.querySelector<HTMLElement>('[data-testid="card-as"]')!
    expect(card.classList.contains('card-from-as')).toBe(true)
    expect(card.hasAttribute('data-v-card')).toBe(true)

    const link = host.querySelector<HTMLAnchorElement>(
      '[data-testid="card-link"]',
    )!
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/pricing')
    expect(link.getAttribute('data-slot')).toBe('card')
    expect(link.classList.contains('sd-card')).toBe(true)
    expect(link.classList.contains('card-as-child-outer')).toBe(true)
    expect(link.classList.contains('card-from-child')).toBe(true)

    const custom = host.querySelector<HTMLElement>(
      '[data-testid="card-custom"]',
    )!
    expect(custom.tagName).toBe('SECTION')
    expect(custom.classList.contains('sd-card')).toBe(true)
    expect(custom.classList.contains('custom-box')).toBe(true)
  })

  it('renders Input, Textarea and Label with native attributes', () => {
    const { host } = mountView(() => (
      <div>
        <Label for="name">名称</Label>
        <Input
          id="name"
          placeholder="请输入名称"
          disabled
          class="custom-input"
        />
        <Textarea placeholder="备注" rows={3} class="custom-textarea" />
      </div>
    ))

    const input = host.querySelector('input')!
    expect(input.getAttribute('data-slot')).toBe('input')
    expect(input.id).toBe('name')
    expect(input.placeholder).toBe('请输入名称')
    expect(input.disabled).toBe(true)
    expect(input.className).toBe('sd-input custom-input')

    const textarea = host.querySelector('textarea')!
    expect(textarea.getAttribute('data-slot')).toBe('textarea')
    expect(textarea.getAttribute('rows')).toBe('3')
    expect(textarea.className).toBe('sd-textarea custom-textarea')

    const label = host.querySelector('label')!
    expect(label.getAttribute('for')).toBe('name')
    expect(label.getAttribute('data-slot')).toBe('label')
  })

  it('renders Skeleton, Separator, AspectRatio and Avatar slots', () => {
    const { host } = mountView(() => (
      <div>
        <Skeleton class="skeleton-line" />
        <Separator orientation="vertical" />
        <AspectRatio ratio={16 / 9}>
          <div>媒体</div>
        </AspectRatio>
        <Avatar>
          <AvatarImage src="/missing-avatar.png" alt="头像" />
          <AvatarFallback>AV</AvatarFallback>
        </Avatar>
      </div>
    ))

    const skeleton = host.querySelector('.sd-skeleton')!
    expect(skeleton.getAttribute('data-slot')).toBe('skeleton')
    expect(skeleton.classList.contains('skeleton-line')).toBe(true)

    const separator = host.querySelector('.sd-separator')!
    expect(separator.getAttribute('data-slot')).toBe('separator')
    expect(separator.getAttribute('data-orientation')).toBe('vertical')

    const ratio = host.querySelector('.sd-aspect-ratio')!
    expect(ratio.getAttribute('data-slot')).toBe('aspect-ratio')
    expect((ratio as HTMLElement).style.paddingBottom).toBeTruthy()

    expect(
      host
        .querySelector('[data-slot="avatar"]')!
        .classList.contains('sd-avatar'),
    ).toBe(true)
    expect(
      host.querySelector('[data-slot="avatar-fallback"]')!.textContent,
    ).toBe('AV')
  })

  it('supports AspectRatio content polymorphism and function children', () => {
    const { host } = mountView(() => (
      <div>
        <AspectRatio
          ratio={2}
          as="section"
          class="ratio-outer"
          data-testid="aspect-section"
        >
          <span>内容</span>
        </AspectRatio>
        <AspectRatio
          asChild
          class="ratio-as-child-outer"
          scopedId="data-v-ratio"
        >
          <a href="/media" data-testid="aspect-link" class="ratio-child">
            媒体
          </a>
        </AspectRatio>
        <AspectRatio ratio={1}>
          {({ aspect }) => (
            <div data-testid="aspect-function">{Math.round(aspect)}</div>
          )}
        </AspectRatio>
        <AspectRatio asChild>
          <CustomBox data-testid="aspect-custom">自定义</CustomBox>
        </AspectRatio>
      </div>
    ))

    const outer = host.querySelector<HTMLElement>('.ratio-outer')!
    expect(outer.tagName).toBe('DIV')
    expect(outer.getAttribute('data-slot')).toBe('aspect-ratio')
    expect(outer.style.paddingBottom).toBe('50%')
    const section = host.querySelector<HTMLElement>(
      '[data-testid="aspect-section"]',
    )!
    expect(section.tagName).toBe('SECTION')
    expect(section.classList.contains('sd-aspect-ratio-content')).toBe(true)
    expect(section.parentElement).toBe(outer)

    const childOuter = host.querySelector<HTMLElement>('.ratio-as-child-outer')!
    expect(childOuter.hasAttribute('data-v-ratio')).toBe(true)
    const link = host.querySelector<HTMLAnchorElement>(
      '[data-testid="aspect-link"]',
    )!
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/media')
    expect(link.classList.contains('sd-aspect-ratio-content')).toBe(true)
    expect(link.classList.contains('ratio-child')).toBe(true)
    expect(link.parentElement).toBe(childOuter)

    expect(
      host.querySelector('[data-testid="aspect-function"]')!.textContent,
    ).toBe('100')
    const custom = host.querySelector<HTMLElement>(
      '[data-testid="aspect-custom"]',
    )!
    expect(custom.tagName).toBe('SECTION')
    expect(custom.classList.contains('sd-aspect-ratio-content')).toBe(true)
    expect(custom.classList.contains('custom-box')).toBe(true)
  })

  it('renders Progress with accessible value and indicator styling hook', () => {
    const { host } = mountView(() => (
      <Progress modelValue={40}>
        <ProgressIndicator />
      </Progress>
    ))

    const root = host.querySelector('[role="progressbar"]')!
    expect(root.getAttribute('data-slot')).toBe('progress')
    expect(root.getAttribute('aria-valuenow')).toBe('40')
    const indicator = host.querySelector('[data-slot="progress-indicator"]')!
    expect(indicator.classList.contains('sd-progress-indicator')).toBe(true)
  })

  it('renders ScrollArea root and viewport slots', () => {
    const { host } = mountView(() => (
      <ScrollArea type="always" class="scroll-demo">
        <ScrollAreaViewport>
          <div style={{ height: '400px' }}>滚动内容</div>
        </ScrollAreaViewport>
      </ScrollArea>
    ))

    const root = host.querySelector('.sd-scroll-area')!
    expect(root.getAttribute('data-slot')).toBe('scroll-area')
    expect(root.classList.contains('scroll-demo')).toBe(true)
    const viewport = host.querySelector('[data-slot="scroll-area-viewport"]')!
    expect(viewport.classList.contains('sd-scroll-area-viewport')).toBe(true)
    expect(viewport.textContent).toContain('滚动内容')
  })

  it('renders Table with container and all semantic slots', () => {
    const { host } = mountView(() => (
      <Table>
        <TableCaption>成员列表</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>姓名</TableHead>
            <TableHead>角色</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ada</TableCell>
            <TableCell>维护者</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>共 1 人</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    ))

    expect(
      host
        .querySelector('[data-slot="table-container"]')!
        .classList.contains('sd-table-container'),
    ).toBe(true)
    expect(host.querySelector('table')!.getAttribute('data-slot')).toBe('table')
    expect(host.querySelectorAll('thead tr')).toHaveLength(1)
    expect(host.querySelectorAll('tbody tr')).toHaveLength(1)
    expect(host.querySelectorAll('tfoot tr')).toHaveLength(1)
    expect(host.querySelector('th')!.className).toBe('sd-table-head')
    expect(host.querySelectorAll('td')[0].className).toBe('sd-table-cell')
    expect(host.querySelector('td')!.textContent).toBe('Ada')
    expect(host.querySelector('tfoot td')!.getAttribute('colspan')).toBe('2')
    expect(host.querySelector('caption')!.textContent).toBe('成员列表')
  })
})
