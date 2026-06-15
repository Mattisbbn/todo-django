import { describe, test, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import TodoView from './TodoView.vue'

describe('TodoView.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  test('fetches and renders tasks on mount', async () => {
    const mockTasks = [
      { id: 1, title: 'Test Task 1', description: 'Desc 1', is_completed: false },
      { id: 2, title: 'Test Task 2', description: null, is_completed: true }
    ]

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockTasks)
      } as Response)
    )

    const wrapper = mount(TodoView)
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:8000/api/tasks/')
    const listItems = wrapper.findAll('li')
    expect(listItems).toHaveLength(2)
    expect(listItems[0].text()).toContain('Test Task 1')
    expect(listItems[0].text()).toContain('Desc 1')
  })

  test('adds a new task through form submission', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((_url, options) => {
      if (options?.method === 'POST') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 3, title: 'New Task', description: 'New Desc', is_completed: false })
        } as Response)
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([])
      } as Response)
    })

    const wrapper = mount(TodoView)
    await new Promise(resolve => setTimeout(resolve, 0))

    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('New Task')
    await inputs[1].setValue('New Desc')
    await wrapper.find('form').trigger('submit.prevent')
    await new Promise(resolve => setTimeout(resolve, 0))

    const listItems = wrapper.findAll('li')
    expect(listItems).toHaveLength(1)
    expect(listItems[0].text()).toContain('New Task')
  })

  test('toggles task completion status', async () => {
    const mockTasks = [
      { id: 1, title: 'Toggle Task', description: null, is_completed: false }
    ]

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation((_url, options) => {
      if (options?.method === 'PUT') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 1, title: 'Toggle Task', description: null, is_completed: true })
        } as Response)
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockTasks)
      } as Response)
    })

    const wrapper = mount(TodoView)
    await new Promise(resolve => setTimeout(resolve, 0))

    const checkbox = wrapper.find('input[type="checkbox"]')
    await checkbox.setValue(true)
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:8000/api/tasks/1/', expect.any(Object))
  })

  test('edits a task inline and saves', async () => {
    const mockTasks = [
      { id: 1, title: 'Original Task', description: 'Original Desc', is_completed: false }
    ]

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation((_url, options) => {
      if (options?.method === 'PUT') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 1, title: 'Edited Task', description: 'Edited Desc', is_completed: false })
        } as Response)
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockTasks)
      } as Response)
    })

    const wrapper = mount(TodoView)
    await new Promise(resolve => setTimeout(resolve, 0))

    const editButton = wrapper.findAll('button').find(b => b.html().includes('M15.232'))
    await editButton?.trigger('click')
    await new Promise(resolve => setTimeout(resolve, 0))

    const inputs = wrapper.findAll('li input')
    expect((inputs[0].element as HTMLInputElement).value).toBe('Original Task')

    await inputs[0].setValue('Edited Task')
    await inputs[1].setValue('Edited Desc')

    const saveButton = wrapper.findAll('button').find(b => b.text() === 'Enregistrer')
    await saveButton?.trigger('click')
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:8000/api/tasks/1/', expect.objectContaining({
      method: 'PUT'
    }))
    expect(wrapper.text()).toContain('Edited Task')
    expect(wrapper.text()).toContain('Edited Desc')
  })

  test('deletes a task', async () => {
    const mockTasks = [
      { id: 1, title: 'Delete Task', description: null, is_completed: false }
    ]

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation((_url, options) => {
      if (options?.method === 'DELETE') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ success: true })
        } as Response)
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockTasks)
      } as Response)
    })

    const wrapper = mount(TodoView)
    await new Promise(resolve => setTimeout(resolve, 0))

    const deleteButton = wrapper.findAll('button').find(b => b.html().includes('M19 7l-.867 12.142'))
    await deleteButton?.trigger('click')
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:8000/api/tasks/1/', expect.objectContaining({
      method: 'DELETE'
    }))
    expect(wrapper.findAll('li')).toHaveLength(0)
  })
})
