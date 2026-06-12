<template>
  <div>
    <h1 class="flex items-center gap-2">
      <Icon icon="mdi-light:home" /> Home Page
    </h1>
    <section class="mt-4">
      <h2 class="text-lg font-semibold">
        Todos
      </h2>
      <p
        v-if="error"
        class="text-red-600">
        Failed to load todos: {{ error }}
      </p>
      <ul
        v-else
        class="list-disc pl-6">
        <li
          v-for="todo in todos"
          :key="todo.id">
          <span :class="{ 'line-through': todo.completed }">{{ todo.title }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Icon } from '@iconify/vue'
import { apiClient, unwrap } from '@/resources/Api'

type TodoListResponse = NonNullable<Awaited<ReturnType<typeof apiClient.api.todos.get>>['data']>
type Todo = TodoListResponse['data'][number]

const todos = ref<Todo[]>([])
const error = ref<string | null>(null)

async function fetchTodos (): Promise<void> {
  try {
    const result = await unwrap(apiClient.api.todos.get())
    todos.value = result.data
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  }
}

onMounted((): void => {
  fetchTodos()
})

</script>

<style scoped>
</style>
