import userEvent from '@testing-library/user-event'
import { isHotkeyPressed } from '../lib'
import { test, expect } from 'vite-plus/test'

test('clears keys without keyup events when Meta is released', async () => {
  const user = userEvent.setup()
  window.dispatchEvent(new Event('blur'))

  await user.keyboard('{Meta>}{A>}')
  expect(isHotkeyPressed(['meta', 'a'])).toBe(true)

  // macOS does not send A's keyup event while Meta is held.
  await user.keyboard('{/Meta}')

  expect(isHotkeyPressed('meta')).toBe(false)
  expect(isHotkeyPressed('a')).toBe(false)
})

test('should return true if hotkey is currently pressed down', async () => {
  const user = userEvent.setup()

  await user.keyboard('{A>}')

  expect(isHotkeyPressed('A')).toBe(true)
  expect(isHotkeyPressed('a')).toBe(true)
})

test('should resolve the same key names as useHotkeys', async () => {
  const user = userEvent.setup()

  await user.keyboard('{Escape>}{ArrowLeft>}{Enter>}{Delete>}')

  expect(isHotkeyPressed('esc')).toBe(true)
  expect(isHotkeyPressed('escape')).toBe(true)
  expect(isHotkeyPressed('left')).toBe(true)
  expect(isHotkeyPressed('ArrowLeft')).toBe(true)
  expect(isHotkeyPressed('return')).toBe(true)
  expect(isHotkeyPressed('del')).toBe(true)
  expect(isHotkeyPressed([' Esc', 'Left'])).toBe(true)
  expect(isHotkeyPressed('esc, right')).toBe(false)

  await user.keyboard('{/Escape}{/ArrowLeft}{/Enter}{/Delete}')

  expect(isHotkeyPressed('esc')).toBe(false)
  expect(isHotkeyPressed('left')).toBe(false)
})

test('should return false if hotkey is not pressed down', async () => {
  const user = userEvent.setup()

  await user.keyboard('{A>}')

  expect(isHotkeyPressed('a')).toBe(true)

  await user.keyboard('{/A}')

  expect(isHotkeyPressed('a')).toBe(false)
})

test.skip('should take modifiers into account', async () => {
  const user = userEvent.setup()

  await user.keyboard('{Shift>}{Alt>}{Meta>}')

  expect(isHotkeyPressed('shift')).toBe(true)
  expect(isHotkeyPressed('alt')).toBe(true)
  expect(isHotkeyPressed('meta')).toBe(true)
})

test('should support multiple hotkeys', async () => {
  const user = userEvent.setup()

  await user.keyboard('{B>}{A>}')

  expect(isHotkeyPressed('a')).toBe(true)
  expect(isHotkeyPressed('b')).toBe(true)
  expect(isHotkeyPressed(['b', 'a'])).toBe(true)

  await user.keyboard('{/B}')

  expect(isHotkeyPressed('a')).toBe(true)
  expect(isHotkeyPressed('b')).toBe(false)
  expect(isHotkeyPressed(['b', 'a'])).toBe(false)
})

test('should support multiple hotkeys with modifiers', async () => {
  const user = userEvent.setup()

  await user.keyboard('{Shift>}{A>}')

  expect(isHotkeyPressed('a')).toBe(true)
  expect(isHotkeyPressed('shift')).toBe(true)
  expect(isHotkeyPressed(['shift', 'a'])).toBe(true)

  await user.keyboard('{/Shift}')

  expect(isHotkeyPressed('a')).toBe(true)
  expect(isHotkeyPressed('shift')).toBe(false)
  expect(isHotkeyPressed(['shift', 'a'])).toBe(false)
})

test('should use , as delimiter as default', async () => {
  const user = userEvent.setup()

  await user.keyboard('{B>}{A>}')

  expect(isHotkeyPressed('a')).toBe(true)
  expect(isHotkeyPressed('b')).toBe(true)
  expect(isHotkeyPressed('  a, b  ')).toBe(true)
  expect(isHotkeyPressed(['a', 'b'])).toBe(true)

  await user.keyboard('{/B}')

  expect(isHotkeyPressed('a')).toBe(true)
  expect(isHotkeyPressed('b')).toBe(false)
  expect(isHotkeyPressed('  a, b  ')).toBe(false)
  expect(isHotkeyPressed(['a', 'b'])).toBe(false)
})

test.skip('should respect the delimiter option', async () => {
  const user = userEvent.setup()

  await user.keyboard('{B>}{,>}')

  expect(isHotkeyPressed(',')).toBe(false)
  expect(isHotkeyPressed(',', '+')).toBe(true)
  expect(isHotkeyPressed('b')).toBe(true)
  expect(isHotkeyPressed('b, a')).toBe(false)
  expect(isHotkeyPressed('ba,', 'a')).toBe(true)
  expect(isHotkeyPressed(['b', ','])).toBe(true)

  await user.keyboard('{/B}')

  expect(isHotkeyPressed(',')).toBe(false)
  expect(isHotkeyPressed(',', '+')).toBe(true)
  expect(isHotkeyPressed('b')).toBe(false)
  expect(isHotkeyPressed('b, a')).toBe(false)
  expect(isHotkeyPressed('ba,', 'a')).toBe(false)
  expect(isHotkeyPressed(['b', ','])).toBe(false)
})

test('Should clear pressed hotkeys when window blurs', async () => {
  const user = userEvent.setup()

  await user.keyboard('{Meta>}')

  expect(isHotkeyPressed('meta')).toBe(true)

  window.document.dispatchEvent(
    new Event('blur', {
      bubbles: true,
      cancelable: true,
    }),
  )

  expect(isHotkeyPressed('meta')).toBe(false)
})

test('Should clear pressed hotkeys when document becomes hidden via visibilitychange', async () => {
  const user = userEvent.setup()

  await user.keyboard('{Shift>}{W>}')

  expect(isHotkeyPressed('shift')).toBe(true)
  expect(isHotkeyPressed('w')).toBe(true)

  // Simulate tab switching or alert dialog blocking keyup events
  Object.defineProperty(document, 'visibilityState', {
    value: 'hidden',
    writable: true,
    configurable: true,
  })
  document.dispatchEvent(new Event('visibilitychange'))

  expect(isHotkeyPressed('shift')).toBe(false)
  expect(isHotkeyPressed('w')).toBe(false)
})

test('Should clear pressed hotkeys when window regains focus', async () => {
  const user = userEvent.setup()

  await user.keyboard('{Meta>}{A>}')

  expect(isHotkeyPressed('meta')).toBe(true)
  expect(isHotkeyPressed('a')).toBe(true)

  window.dispatchEvent(new Event('focus'))

  expect(isHotkeyPressed('meta')).toBe(false)
  expect(isHotkeyPressed('a')).toBe(false)
})

test('Should return true for shift and 1 if shift+1 is held down, but not for ! as it is a produced key', async () => {
  const user = userEvent.setup()

  await user.keyboard('[ShiftLeft>]{1>}')

  expect(isHotkeyPressed('shift')).toBe(true)
  expect(isHotkeyPressed('1')).toBe(true)
  expect(isHotkeyPressed('!')).toBe(false)
})

test('Should clear pressed hotkeys when contextmenu opens', async () => {
  const user = userEvent.setup()

  await user.keyboard('{Meta>}')

  expect(isHotkeyPressed('meta')).toBe(true)

  window.document.dispatchEvent(
    new Event('contextmenu', {
      bubbles: true,
      cancelable: true,
    }),
  )

  // Stuck keys are cleared asynchronously for `contextmenu`. Must check after queue is clear.
  setTimeout(() => {
    expect(isHotkeyPressed('meta')).toBe(false)
  }, 0)
})
