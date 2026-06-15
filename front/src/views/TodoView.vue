<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'

interface Task {
  id: number
  title: string
  description: string | null
  is_completed: boolean
}

const tasks = ref<Task[]>([])
const newTitle = ref('')
const newDescription = ref('')
const loading = ref(false)
const error = ref<string | null>(null)
const currentFilter = ref<'all' | 'active' | 'completed'>('all')
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const editingTaskId = ref<number | null>(null)
const editTitle = ref('')
const editDescription = ref('')

const filteredTasks = computed(() => {
  if (currentFilter.value === 'active') {
    return tasks.value.filter(t => !t.is_completed)
  }
  if (currentFilter.value === 'completed') {
    return tasks.value.filter(t => t.is_completed)
  }
  return tasks.value
})

const fetchTasks = async () => {
  loading.value = true
  error.value = null
  try {
    const response = await fetch(`${API_URL}/tasks/`)
    if (!response.ok) throw new Error('Erreur lors du chargement des tâches')
    tasks.value = await response.json()
  } catch (err: any) {
    error.value = err.message || 'Impossible de se connecter au serveur'
  } finally {
    loading.value = false
  }
}

const addTask = async () => {
  if (!newTitle.value.trim()) return
  error.value = null
  try {
    const response = await fetch(`${API_URL}/tasks/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: newTitle.value.trim(),
        description: newDescription.value.trim() || null,
        is_completed: false,
      }),
    })
    if (!response.ok) throw new Error('Erreur lors de la création de la tâche')
    const createdTask = await response.json()
    tasks.value.unshift(createdTask)
    newTitle.value = ''
    newDescription.value = ''
  } catch (err: any) {
    error.value = err.message || 'Impossible de créer la tâche'
  }
}

const toggleTask = async (task: Task) => {
  error.value = null
  const targetCompleted = !task.is_completed
  try {
    const response = await fetch(`http://localhost:8000/api/tasks/${task.id}/`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: task.title,
        description: task.description,
        is_completed: targetCompleted,
      }),
    })
    if (!response.ok) throw new Error('Erreur lors de la mise à jour de la tâche')
    task.is_completed = targetCompleted
  } catch (err: any) {
    error.value = err.message || 'Impossible de mettre à jour la tâche'
  }
}

const deleteTask = async (id: number) => {
  error.value = null
  try {
    const response = await fetch(`http://localhost:8000/api/tasks/${id}/`, {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error('Erreur lors de la suppression de la tâche')
    tasks.value = tasks.value.filter(t => t.id !== id)
  } catch (err: any) {
    error.value = err.message || 'Impossible de supprimer la tâche'
  }
}

const startEdit = (task: Task) => {
  editingTaskId.value = task.id
  editTitle.value = task.title
  editDescription.value = task.description || ''
}

const cancelEdit = () => {
  editingTaskId.value = null
}

const saveEdit = async (task: Task) => {
  if (!editTitle.value.trim()) return
  error.value = null
  try {
    const response = await fetch(`http://localhost:8000/api/tasks/${task.id}/`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: editTitle.value.trim(),
        description: editDescription.value.trim() || null,
        is_completed: task.is_completed,
      }),
    })
    if (!response.ok) throw new Error('Erreur lors de la mise à jour de la tâche')
    const updated = await response.json()
    task.title = updated.title
    task.description = updated.description
    editingTaskId.value = null
  } catch (err: any) {
    error.value = err.message || 'Impossible de mettre à jour la tâche'
  }
}

onMounted(() => {
  fetchTasks()
})
</script>

<template>
  <div class="max-w-xl mx-auto mt-8 p-6 bg-white rounded-lg shadow-sm border border-neutral-200">
    <h1 class="text-2xl font-bold text-neutral-800 mb-6">Liste des tâches</h1>

    <div v-if="error" class="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded">
      {{ error }}
    </div>

    <form @submit.prevent="addTask" class="mb-6 space-y-3">
      <div>
        <input
          v-model="newTitle"
          type="text"
          placeholder="Nouvelle tâche..."
          required
          class="w-full px-4 py-2 border border-neutral-300 rounded focus:outline-none focus:ring-1 focus:ring-neutral-400 text-sm text-neutral-800"
        />
      </div>
      <div class="flex gap-2">
        <input
          v-model="newDescription"
          type="text"
          placeholder="Description (optionnelle)..."
          class="flex-1 px-4 py-2 border border-neutral-300 rounded focus:outline-none focus:ring-1 focus:ring-neutral-400 text-sm text-neutral-800"
        />
        <button
          type="submit"
          class="px-4 py-2 bg-neutral-800 hover:bg-neutral-900 text-white text-sm font-medium rounded transition"
        >
          Ajouter
        </button>
      </div>
    </form>

    <div class="flex gap-4 border-b border-neutral-200 pb-3 mb-4 text-sm">
      <button
        @click="currentFilter = 'all'"
        :class="[
          'pb-1 transition font-medium',
          currentFilter === 'all'
            ? 'text-neutral-900 border-b-2 border-neutral-900'
            : 'text-neutral-500 hover:text-neutral-800'
        ]"
      >
        Toutes
      </button>
      <button
        @click="currentFilter = 'active'"
        :class="[
          'pb-1 transition font-medium',
          currentFilter === 'active'
            ? 'text-neutral-900 border-b-2 border-neutral-900'
            : 'text-neutral-500 hover:text-neutral-800'
        ]"
      >
        En cours
      </button>
      <button
        @click="currentFilter = 'completed'"
        :class="[
          'pb-1 transition font-medium',
          currentFilter === 'completed'
            ? 'text-neutral-900 border-b-2 border-neutral-900'
            : 'text-neutral-500 hover:text-neutral-800'
        ]"
      >
        Terminées
      </button>
    </div>

    <div v-if="loading" class="py-8 text-center text-sm text-neutral-500">
      Chargement des tâches...
    </div>

    <div v-else-if="filteredTasks.length === 0" class="py-8 text-center text-sm text-neutral-500">
      Aucune tâche à afficher.
    </div>

    <ul v-else class="divide-y divide-neutral-100">
      <li
        v-for="task in filteredTasks"
        :key="task.id"
        class="py-3 flex items-start justify-between gap-3 group animate-fade-in"
      >
        <div v-if="editingTaskId === task.id" class="flex-1 space-y-2 pr-2">
          <input
            v-model="editTitle"
            type="text"
            required
            class="w-full px-3 py-1.5 border border-neutral-300 rounded focus:outline-none focus:ring-1 focus:ring-neutral-400 text-sm text-neutral-800"
          />
          <input
            v-model="editDescription"
            type="text"
            placeholder="Description..."
            class="w-full px-3 py-1.5 border border-neutral-300 rounded focus:outline-none focus:ring-1 focus:ring-neutral-400 text-xs text-neutral-800"
          />
          <div class="flex gap-2">
            <button
              @click="saveEdit(task)"
              class="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-900 text-white text-xs font-medium rounded transition"
            >
              Enregistrer
            </button>
            <button
              @click="cancelEdit"
              class="px-2.5 py-1 bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-xs font-medium rounded transition"
            >
              Annuler
            </button>
          </div>
        </div>

        <div v-else class="flex items-start gap-3 flex-1 min-w-0">
          <input
            type="checkbox"
            :checked="task.is_completed"
            @change="toggleTask(task)"
            class="mt-1 h-4 w-4 rounded border-neutral-300 text-neutral-800 focus:ring-neutral-400"
          />
          <div class="min-w-0">
            <p
              :class="[
                'text-sm font-medium transition-all break-words',
                task.is_completed ? 'line-through text-neutral-400' : 'text-neutral-800'
              ]"
            >
              {{ task.title }}
            </p>
            <p
              v-if="task.description"
              :class="[
                'text-xs mt-0.5 break-words',
                task.is_completed ? 'line-through text-neutral-300' : 'text-neutral-500'
              ]"
            >
              {{ task.description }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-1">
          <button
            v-if="editingTaskId !== task.id"
            @click="startEdit(task)"
            class="text-neutral-400 hover:text-neutral-600 p-1 rounded transition md:opacity-0 md:group-hover:opacity-100"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
          <button
            @click="deleteTask(task.id)"
            class="text-neutral-400 hover:text-red-600 p-1 rounded transition md:opacity-0 md:group-hover:opacity-100"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>
