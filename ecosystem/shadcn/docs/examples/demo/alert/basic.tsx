import { Alert, AlertDescription, AlertTitle } from '@actview/shadcn'
import './basic.scoped.css'

export default function AlertBasic() {
  return (
    <div class="sd-docs-demo">
      <Alert>
        <AlertTitle>更新完成</AlertTitle>
        <AlertDescription>
          新的主题配置已经应用到当前工作区。
        </AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <AlertTitle>部署失败</AlertTitle>
        <AlertDescription>
          构建日志中存在未解决的错误，请修复后重试。
        </AlertDescription>
      </Alert>
    </div>
  )
}
