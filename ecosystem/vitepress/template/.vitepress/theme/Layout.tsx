import { defineComponent } from 'actview'
import { Content, useData } from '@actview/vitepress'

export default defineComponent({
  name: 'Layout',
  setup() {
    const data = useData()

    return () => (
      <div>
        <h1>{data.site.title}</h1>
        <p>{data.site.description}</p>
        <Content />
      </div>
    )
  }
})
