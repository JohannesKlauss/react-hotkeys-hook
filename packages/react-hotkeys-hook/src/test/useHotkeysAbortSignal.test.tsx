import { useHotkeys } from '../lib'
import type { EventListenerOptions } from '../lib/types'
import { fireEvent, renderHook } from '@testing-library/react'
import { test, expect, vi } from 'vite-plus/test'

function setup(initial: EventListenerOptions) {
  const callback = vi.fn()
  const hook = renderHook(
    ({ eventListenerOptions }: { eventListenerOptions: EventListenerOptions }) =>
      useHotkeys('a', callback, { eventListenerOptions }),
    { initialProps: { eventListenerOptions: initial } },
  )
  const press = (): void => {
    fireEvent.keyDown(document.body, { key: 'a', code: 'KeyA' })
    fireEvent.keyUp(document.body, { key: 'a', code: 'KeyA' })
  }
  const update = (eventListenerOptions: EventListenerOptions): void => {
    hook.rerender({ eventListenerOptions })
  }
  return { callback, press, update, unmount: hook.unmount }
}

test('registers the hotkey again when an aborted signal is replaced', () => {
  const first = new AbortController()
  const second = new AbortController()
  const { callback, press, update } = setup({ signal: first.signal })

  press()
  expect(callback).toHaveBeenCalledTimes(1)

  first.abort()
  press()
  expect(callback).toHaveBeenCalledTimes(1)

  update({ signal: second.signal })
  press()
  expect(callback).toHaveBeenCalledTimes(2)

  second.abort()
  press()
  expect(callback).toHaveBeenCalledTimes(2)
})

test('ignores the previous signal after it has been replaced', () => {
  const first = new AbortController()
  const second = new AbortController()
  const { callback, press, update, unmount } = setup({ signal: first.signal })

  update({ signal: second.signal })
  first.abort()
  press()
  expect(callback).toHaveBeenCalledTimes(1)

  second.abort()
  press()
  expect(callback).toHaveBeenCalledTimes(1)

  update({ signal: new AbortController().signal })
  unmount()
  press()
  expect(callback).toHaveBeenCalledTimes(1)
})

test('preserves once behavior when rerendering with the same signal', () => {
  const controller = new AbortController()
  const { callback, press, update } = setup({ signal: controller.signal, once: true })

  press()
  expect(callback).toHaveBeenCalledTimes(1)

  update({ signal: controller.signal, once: true })
  press()
  expect(callback).toHaveBeenCalledTimes(1)
})
