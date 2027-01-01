import { computed, ref } from 'actview'
import { defineStore } from '@actview/store'

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const double = computed(() => count.value * 2)

  function increment() {
    count.value += 1
  }

  function decrement() {
    count.value -= 1
  }

  function reset() {
    count.value = 0
  }

  return { count, double, increment, decrement, reset }
})
