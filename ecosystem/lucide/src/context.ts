import {
  computed,
  createContext,
  defineComponent,
  useContext,
} from 'actview';
import type { ComputedRef } from 'actview';
import { createElement } from '@actview/jsx';
import type { VNodeChildren } from '@actview/jsx';

export interface LucideConfig {
  size: number;
  color: string;
  strokeWidth: number;
  absoluteStrokeWidth: boolean;
  class: string;
}

/** `useLucideContext()` 返回的上下文读取器；在渲染函数中读取 `.value`。 */
export type LucideContextValue = ComputedRef<LucideConfig>;

export const DEFAULT_CONFIG: LucideConfig = {
  size: 24,
  color: 'currentColor',
  strokeWidth: 2,
  absoluteStrokeWidth: false,
  class: '',
};

export interface LucideProviderProps {
  children?: VNodeChildren;
  size?: number;
  color?: string;
  strokeWidth?: number;
  absoluteStrokeWidth?: boolean;
  class?: string;
}

const LucideContext = createContext<
  LucideContextValue | undefined
>(undefined);

/**
 * Provide default Lucide icon props to all descendant icons.
 *
 * @example
 * ```tsx
 * <LucideProvider size={32} color="red">
 *   <Camera />
 * </LucideProvider>
 * ```
 */
export const LucideProvider = defineComponent(
  (props: LucideProviderProps) => {
    const context = computed<LucideConfig>(() => ({
      size: props.size ?? DEFAULT_CONFIG.size,
      color: props.color ?? DEFAULT_CONFIG.color,
      strokeWidth:
        props.strokeWidth ?? DEFAULT_CONFIG.strokeWidth,
      absoluteStrokeWidth:
        props.absoluteStrokeWidth ??
        DEFAULT_CONFIG.absoluteStrokeWidth,
      class: props.class ?? DEFAULT_CONFIG.class,
    }));

    return () =>
      createElement(LucideContext.Provider, {
        value: context,
        children: props.children,
      });
  },
  'LucideProvider',
);

/**
 * Read the Lucide context inside a component setup.
 * Returns a reactive ref, or `undefined` when no `LucideProvider` is present.
 * Read `.value` in the render function to keep reactivity.
 */
export function useLucideContext():
  | LucideContextValue
  | undefined {
  return useContext(LucideContext);
}
