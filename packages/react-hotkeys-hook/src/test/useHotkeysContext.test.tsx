import { renderHook } from '@testing-library/react'
import { HotkeysProvider, useHotkeysContext, useHotkeys } from '../lib'
import type { ReactNode } from 'react'
import { test, expect } from 'vite-plus/test'

test('should return hotkey with correct keys', () => {
  const useIntegratedHotkeys = () => {
    useHotkeys('ctrl+a', () => null)

    return useHotkeysContext()
  }

  const wrapper = ({ children }: { children: ReactNode }) => <HotkeysProvider>{children}</HotkeysProvider>

  const { result } = renderHook(useIntegratedHotkeys, {
    wrapper,
  })

  expect(result.current.hotkeys).toHaveLength(1)
  expect(result.current.hotkeys[0].hotkey).toEqual('ctrl+a')
})

test('should return hotkey with correct scope', () => {
  const useIntegratedHotkeys = () => {
    useHotkeys('ctrl+b', () => null, { scopes: ['scope'] })

    return useHotkeysContext()
  }

  const wrapper = ({ children }: { children: ReactNode }) => (
    <HotkeysProvider initiallyActiveScopes={['scope']}>{children}</HotkeysProvider>
  )

  const { result } = renderHook(useIntegratedHotkeys, {
    wrapper,
  })

  expect(result.current.hotkeys).toHaveLength(1)
  expect(result.current.hotkeys[0].hotkey).toEqual('ctrl+b')
  expect(result.current.hotkeys[0].scopes).toEqual(['scope'])
})

test('updates registered hotkeys when their scopes change', () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <HotkeysProvider initiallyActiveScopes={['first', 'second']}>{children}</HotkeysProvider>
  )
  const { result, rerender } = renderHook(
    ({ scopes }: { scopes: string }) => {
      useHotkeys('a', () => null, { scopes })
      return useHotkeysContext()
    },
    { wrapper, initialProps: { scopes: 'first' } },
  )

  expect(result.current.hotkeys.map((hotkey) => hotkey.scopes)).toEqual(['first'])
  rerender({ scopes: 'second' })
  expect(result.current.hotkeys.map((hotkey) => hotkey.scopes)).toEqual(['second'])
})

test('should not return hotkey with different scope', () => {
  const useIntegratedHotkeys = () => {
    useHotkeys('ctrl+b', () => null, { scopes: ['differentScope'] })

    return useHotkeysContext()
  }

  const wrapper = ({ children }: { children: ReactNode }) => (
    <HotkeysProvider initiallyActiveScopes={['scope']}>{children}</HotkeysProvider>
  )

  const { result } = renderHook(useIntegratedHotkeys, {
    wrapper,
  })

  console.log(result.current.hotkeys)
  expect(result.current.hotkeys).toHaveLength(0)
})

test('should return hotkey with correct description and metadata', () => {
  const useIntegratedHotkeys = () => {
    useHotkeys('ctrl+c', () => null, {
      description: 'Copy text',
      metadata: { category: 'editing', priority: 'high' },
    })

    return useHotkeysContext()
  }

  const wrapper = ({ children }: { children: ReactNode }) => <HotkeysProvider>{children}</HotkeysProvider>

  const { result } = renderHook(useIntegratedHotkeys, {
    wrapper,
  })

  expect(result.current.hotkeys).toHaveLength(1)
  expect(result.current.hotkeys[0].hotkey).toEqual('ctrl+c')
  expect(result.current.hotkeys[0].description).toEqual('Copy text')
  expect(result.current.hotkeys[0].metadata).toEqual({ category: 'editing', priority: 'high' })
})

test('should keep the hotkey of a mounted component when an identical one unmounts', () => {
  const Binding = ({ hotkey }: { hotkey: string }) => {
    useHotkeys(hotkey, () => null, { description: 'Open' })
    return null
  }

  let bindings = ['a', 'b', 'a']
  const wrapper = ({ children }: { children: ReactNode }) => (
    <HotkeysProvider>
      {bindings.map((hotkey, index) => (
        <Binding key={index} hotkey={hotkey} />
      ))}
      {children}
    </HotkeysProvider>
  )

  const { result, rerender } = renderHook(useHotkeysContext, { wrapper })
  expect(result.current.hotkeys.map(({ hotkey }) => hotkey)).toEqual(['a', 'b', 'a'])

  bindings = ['a', 'b']
  rerender()
  expect(result.current.hotkeys.map(({ hotkey }) => hotkey)).toEqual(['a', 'b'])

  bindings = []
  rerender()
  expect(result.current.hotkeys).toHaveLength(0)
})
