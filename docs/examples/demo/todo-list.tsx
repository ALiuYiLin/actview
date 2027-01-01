import { computed, reactive, ref } from 'actview'

interface Todo {
  id: number
  text: string
  done: boolean
}

const panelStyle =
  'display:flex;flex-direction:column;gap:12px;padding:16px;' +
  'border:1px solid var(--vp-c-border);border-radius:8px;' +
  'background:var(--vp-c-bg-soft);color:var(--vp-c-text-1)'

const buttonStyle =
  'border:1px solid var(--vp-c-border);border-radius:6px;padding:6px 12px;' +
  'background:var(--vp-c-bg);color:var(--vp-c-text-1);cursor:pointer'

const inputStyle =
  'flex:1;min-width:0;padding:6px 10px;border:1px solid var(--vp-c-border);' +
  'border-radius:6px;background:var(--vp-c-bg);color:var(--vp-c-text-1)'

export default function TodoList() {
  const todos = reactive<Todo[]>([
    { id: 1, text: '学习 ActView', done: true },
    { id: 2, text: '写一个示例', done: false },
  ])
  const draft = ref('')
  let nextId = 3

  const remaining = computed(
    () => todos.filter((todo) => !todo.done).length,
  )

  function addTodo() {
    const text = draft.value.trim()
    if (!text) return
    todos.push({ id: nextId++, text, done: false })
    draft.value = ''
  }

  function removeTodo(id: number) {
    const index = todos.findIndex((todo) => todo.id === id)
    if (index !== -1) todos.splice(index, 1)
  }

  return (
    <div style={panelStyle}>
      <form
        style="display:flex;gap:8px"
        onSubmit={(e) => {
          e.preventDefault()
          addTodo()
        }}
      >
        <input
          style={inputStyle}
          value={draft.value}
          onInput={(e) => {
            draft.value = e.target.value
          }}
          placeholder="输入任务，回车或点击添加"
        />
        <button type="submit" style={buttonStyle}>
          添加
        </button>
      </form>

      <p style="margin:0;color:var(--vp-c-text-2);font-size:13px">
        剩余 {remaining.value} 项未完成
      </p>

      <ul style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px">
        {todos.map((todo) => (
          <li key={todo.id} style="display:flex;align-items:center;gap:8px">
            <input
              type="checkbox"
              checked={todo.done}
              onChange={(e) => {
                todo.done = e.target.checked
              }}
            />
            <span
              style={
                todo.done
                  ? 'flex:1;text-decoration:line-through;opacity:0.6'
                  : 'flex:1'
              }
            >
              {todo.text}
            </span>
            <button
              type="button"
              style={buttonStyle}
              onClick={() => {
                removeTodo(todo.id)
              }}
            >
              删除
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
