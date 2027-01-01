import { Switch, SwitchThumb } from '@actview/shadcn'
import './basic.scoped.css'

export default function SwitchBasic() {
  return (
    <div class="sd-docs-demo">
      <label class="sd-docs-demo-row">
        <Switch aria-label="接收版本更新" defaultValue={true}>
          <SwitchThumb />
        </Switch>
        <span>接收版本更新</span>
      </label>
      <label class="sd-docs-demo-row">
        <Switch aria-label="公开个人主页">
          <SwitchThumb />
        </Switch>
        <span>公开个人主页</span>
      </label>
    </div>
  )
}
