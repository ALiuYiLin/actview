import '../styles/components/VPSidebarItem.scoped.css'
import { computed, onMounted, ref, watch } from 'actview'
import type { DefaultTheme } from 'vitepress-actview/theme'
import { useSidebarItemControl } from '../composables/sidebar'
import { decode } from '../support/sidebar'
import { VPLink } from './VPLink'
export interface VPSidebarItemProps {
  item: DefaultTheme.SidebarItem
  depth: number
}
export function VPSidebarItem(props: VPSidebarItemProps) {
  const {
    collapsed,
    collapsible,
    isLink,
    isActiveLink,
    hasActiveLink,
    hasChildren,
    toggle,
  } = useSidebarItemControl(computed(() => props.item))
  const itemRole = computed(() => (isLink.value ? undefined : 'button'))
  const textEl = ref<HTMLElement | null>(null)
  const classes = computed(() =>
    [
      `level-${props.depth}`,
      collapsible.value ? 'collapsible' : '',
      collapsed.value ? 'collapsed' : '',
      isLink.value ? 'is-link' : '',
      isActiveLink.value ? 'is-active' : '',
      hasActiveLink.value ? 'has-active' : '',
    ]
      .filter(Boolean)
      .join(' '),
  )
  const decodedText = () => decode(props.item.text ?? '')
  const applyText = () => {
    if (textEl.value) textEl.value.innerHTML = decodedText()
  }
  onMounted(applyText)
  watch(() => props.item.text, applyText, {
    flush: 'post',
  })
  const onItemInteraction = (e: MouseEvent | KeyboardEvent) => {
    if ('key' in e && e.key !== 'Enter') return
    !props.item.link && toggle()
  }
  const onCaretClick = () => {
    props.item.link && toggle()
  }
  const onCaretKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onCaretClick()
    }
  }
  const rootAttrs = () => ({
    class: ['VPSidebarItem', classes.value].join(' '),
  })
  const renderTextTag = () => {
    const text = decodedText()
    const attrs = {
      ref: textEl,
      class: 'text',
    }
    const tag =
      !hasChildren.value || props.depth + 2 === 7 ? 'p' : `h${props.depth + 2}`
    if (tag === 'h2') return <h2 {...attrs}>{text}</h2>
    if (tag === 'h3') return <h3 {...attrs}>{text}</h3>
    if (tag === 'h4') return <h4 {...attrs}>{text}</h4>
    if (tag === 'h5') return <h5 {...attrs}>{text}</h5>
    if (tag === 'h6') return <h6 {...attrs}>{text}</h6>
    return <p {...attrs}>{text}</p>
  }
  const renderContent = () => (
    <>
      {props.item.text ? (
        <div
          class="item"
          role={itemRole.value}
          {...(props.item.items
            ? {
                onclick: onItemInteraction,
                onkeydown: onItemInteraction,
                tabindex: 0,
              }
            : {})}
        >
          <div class="indicator" />
          {props.item.link ? (
            <VPLink
              tag={isLink.value ? 'a' : 'div'}
              class="link"
              href={props.item.link}
              rel={props.item.rel}
              target={props.item.target}
            >
              {renderTextTag()}
            </VPLink>
          ) : (
            renderTextTag()
          )}
          {props.item.collapsed != null &&
          props.item.items &&
          props.item.items.length ? (
            <div
              class="caret"
              role="button"
              aria-label="toggle section"
              onclick={onCaretClick}
              onkeydown={onCaretKeydown}
              tabindex="0"
            >
              <span class="vpi-chevron-right caret-icon" />
            </div>
          ) : null}
        </div>
      ) : null}
      {props.item.items && props.item.items.length && props.depth < 5 ? (
        <div class="items">
          {props.item.items.map((i) => (
            <VPSidebarItem key={i.text} item={i} depth={props.depth + 1} />
          ))}
        </div>
      ) : null}
    </>
  )
  return (
    <>
      {hasChildren.value ? (
        <section {...rootAttrs()}>{renderContent()}</section>
      ) : (
        <div {...rootAttrs()}>{renderContent()}</div>
      )}
    </>
  )
}
