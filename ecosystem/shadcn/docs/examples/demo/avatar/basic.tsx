import { Avatar, AvatarFallback, AvatarImage } from '@actview/shadcn'
import './basic.scoped.css'

export default function AvatarBasic() {
  return (
    <div class="sd-docs-demo-row">
      <Avatar>
        <AvatarImage src="/favicon.svg" alt="ActView" />
        <AvatarFallback>AV</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>小</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>明</AvatarFallback>
      </Avatar>
    </div>
  )
}
