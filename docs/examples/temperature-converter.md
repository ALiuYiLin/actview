---
description: 温度转换示例：用可写 computed 在摄氏与华氏之间双向换算。
---

# 温度转换 {#temperature-converter}

用可写 `computed` 在两个输入框之间做双向换算：修改摄氏，华氏自动更新；修改华氏，通过 setter 反写摄氏。

## 在线体验

真实运行的组件——修改任意一个输入框，另一个自动换算：

:::demo 摄氏与华氏双向换算：两个受控的 `number` 输入框，任意一侧修改都会同步另一侧
demo/temperature-converter
:::

## 要点

- 状态只有一个数据源 `celsius`；华氏是 `computed({ get, set })` 派生的可写计算属性；
- 读取 `fahrenheit.value` 时执行 `get`，写入 `fahrenheit.value` 时执行 `set`，由 `set` 反写 `celsius.value`；
- 输入框同时绑定 `value` 和 `onInput`，保持受控；`e.target.value` 是字符串，用 `Number()` 转换；
- 换算结果四舍五入到两位小数，避免浮点误差在输入框中显示为长小数；空值或非法输入按 `0` 处理。

## 相关文档

- [计算属性](../guide/essentials/computed)：缓存、只读与可写 computed
- [表单绑定](../guide/essentials/forms)：受控输入
