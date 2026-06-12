import { computed, type ComputedRef } from 'vue'
import { describe, expect, it } from 'vitest'
import useTabItems, { type ITabItemComponent } from '@/composables/useTabItems'

describe('UseTabItems', (): void => {
  it('maps title to value when value missing', (): void => {
    const components: ComputedRef<ITabItemComponent[]> = computed((): ITabItemComponent[] => [
      { title: 'Tab A' },
      { title: 'Tab B', value: 'b' }
    ])
    const { tab, tabItems } = useTabItems(components)

    expect(tabItems.value).toHaveLength(2)
    expect(tabItems.value[0].value).toBe('Tab A')
    expect(tabItems.value[1].value).toBe('b')
    expect(tab.value).toBe('Tab A')
  })

  it('nests instance and props under component', (): void => {
    const Stub = { template: '<div />' }
    const components: ComputedRef<ITabItemComponent[]> = computed((): ITabItemComponent[] => [
      { title: 'X', instance: Stub, props: { foo: 1 }, to: '/x' }
    ])
    const { tabItems } = useTabItems(components)

    expect(tabItems.value[0].component.instance).toBe(Stub)
    expect(tabItems.value[0].component.props).toEqual({ foo: 1 })
    expect(tabItems.value[0].to).toBe('/x')
  })

  it('returns empty tab when components list empty', (): void => {
    const components: ComputedRef<ITabItemComponent[]> = computed((): ITabItemComponent[] => [])
    const { tab, tabItems } = useTabItems(components)

    expect(tabItems.value).toEqual([])
    expect(tab.value).toBe('')
  })
})
