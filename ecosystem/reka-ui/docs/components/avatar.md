---
description: ActView 原生 Avatar：图片加载状态、Fallback、延迟显示与 asChild。
---

# Avatar 头像 {#avatar}

Avatar 由 Root、Image、Fallback 组成：图片加载完成前显示 Fallback，加载失败时继续显示 Fallback；加载状态通过 Context 在 Root 内共享。

:::demo 图片加载与失败回退
demo/avatar/basic
:::

## 用法

```tsx
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
} from '@actview/reka-ui/avatar'

<AvatarRoot>
  <AvatarImage src="/avatar.png" alt="Ada Lovelace" />
  <AvatarFallback>AL</AvatarFallback>
</AvatarRoot>
```

## API

### AvatarRoot

默认渲染 `<span>`，为 Image 与 Fallback 提供加载状态上下文。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` | `string` | `'span'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `children` | 节点 | - | 内容 |

### AvatarImage

默认渲染 `<img>`，并设置 `role="img"`。加载完成前图片节点通过 `display: none` 保留在 DOM 中继续加载，Fallback 负责占位。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | **必填** | 图片地址 |
| `alt` | `string` | - | 图片替代文本，普通 DOM 属性透传；建议提供 |
| `referrerPolicy` | `string` | - | 映射到 `referrerpolicy` |
| `crossOrigin` | `string` | - | 映射到 `crossorigin` |
| `onLoadingStatusChange` | `(status) => void` | - | 状态变化回调：`idle \| loading \| loaded \| error` |
| `as` | `string` | `'img'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |

行为：

- 初始状态为 `idle`；挂载后根据图片是否完成加载切换为 `loading`、`loaded` 或 `error`。
- `loaded` 时移除内部 `display: none`，并把状态写入 Root 上下文，使 Fallback 卸载。
- `src` 变化时重置为加载流程；图片卸载时 Root 状态回到 `idle`。
- 回调在 `idle` 时也会先触发一次，随后只在状态变化时触发。

### AvatarFallback

默认渲染 `<span>`。在图片状态不是 `loaded` 时渲染。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `delayMs` | `number` | - | 延迟多少毫秒后才允许显示，用于减少慢网下的闪烁；尚未加载完成时显示 |
| `as` | `string` | `'span'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |

`delayMs` 在客户端设置计时器，SSR 不会启动计时器；延迟结束前 Fallback 不渲染。图片加载失败（`error`）或卸载后继续保持 Fallback。

## 样式

组件不自带尺寸、圆形或层级样式。常见做法是让 Root 使用 `position: relative` 与固定尺寸，并让 Image 铺满：

```css
.avatar {
  position: relative;
  display: inline-flex;
  width: 56px;
  height: 56px;
  overflow: hidden;
  border-radius: 50%;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
```

## 服务端渲染与注意点

- SSR 初始输出 Fallback，图片带 `style="display:none"`，水合后由客户端加载状态接管。
- 图片的真实加载与错误依赖浏览器事件；没有 `src` 或空字符串时会进入 `error`。
- 提供有意义的 `alt`；装饰性头像可使用空字符串 `alt=""`。
- 组件内部使用实际的 `<img>` 节点监听加载，不创建额外 `window.Image()` 预加载器。
