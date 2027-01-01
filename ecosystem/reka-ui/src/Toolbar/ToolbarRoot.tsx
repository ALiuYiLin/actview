import {
  computed,
  defineComponent,
} from 'actview'
import { createElement } from '@actview/jsx'
import { RovingFocusGroup } from '../internal/rovingFocus'
import type { PrimitiveProps } from '../internal/primitive'
import { ToolbarContext } from './context'
import type { ToolbarContextValue } from './context'

export interface ToolbarRootProps extends PrimitiveProps {
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  loop?: boolean
}

export const ToolbarRoot = defineComponent(function ToolbarRoot(
  props: ToolbarRootProps,
) {
  const orientation = computed<'horizontal' | 'vertical'>(() =>
    props.orientation === 'vertical' ? 'vertical' : 'horizontal',
  )
  const dir = computed<'ltr' | 'rtl'>(() => props.dir ?? 'ltr')
  const context: ToolbarContextValue = { orientation, dir }

  return () => {
    const {
      as = 'div',
      asChild = false,
      orientation: _orientation,
      dir: _dir,
      loop,
      children,
      ...rest
    } = props
    const toolbar = (
      <RovingFocusGroup
        {...rest}
        as={as}
        asChild={asChild}
        role="toolbar"
        aria-orientation={orientation.value}
        orientation={orientation.value}
        dir={dir.value}
        loop={loop === true}
        noActiveItem={() => true}
      >
        {children}
      </RovingFocusGroup>
    )
    return createElement(ToolbarContext.Provider, {
      value: context,
      children: toolbar,
    })
  }
}, 'ToolbarRoot')
