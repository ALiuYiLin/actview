import { defineComponent } from 'actview';
import { toPascalCase } from './shared';
import Icon from './Icon';
import type { IconNode, LucideIcon, LucideProps } from './types';

/**
 * Create an ActView Lucide icon component.
 *
 * Keeping the factory in a `.tsx` file lets the build use ActView's JSX
 * transform, while the resulting component is still a precompiled
 * `defineComponent` object so consumers do not need a compiler plugin to use
 * the generated icons.
 */
const createLucideIcon = (
  iconName: string,
  iconNode: IconNode,
): LucideIcon => {
  const Component = defineComponent(
    (props: LucideProps) => () => (
      <Icon {...props} name={iconName} iconNode={iconNode} />
    ),
    toPascalCase(iconName),
  );

  return Component as unknown as LucideIcon;
};

export default createLucideIcon;
