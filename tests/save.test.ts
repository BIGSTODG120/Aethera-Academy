import { describe, expect, test } from 'bun:test'

import { persistVault } from '../src/app/academy/store'

// `persistVault` is the one place a write reaches the browser, so the warning
// in the shell is only honest if this returns false instead of throwing.
const vault = { version: 5, learners: [], activeId: null } as never

function withStorage<T>(setItem: () => void, run: () => T): T {
  const real = globalThis.localStorage
  const fake = {
    getItem: () => null,
    setItem,
    removeItem: () => {},
    clear: () => {},
    key: () => null,
    length: 0,
  } as unknown as Storage
  Object.defineProperty(globalThis, 'localStorage', { value: fake, configurable: true, writable: true })
  try {
    return run()
  } finally {
    Object.defineProperty(globalThis, 'localStorage', { value: real, configurable: true, writable: true })
  }
}

describe('a refused save is reported, not swallowed', () => {
  test('a browser that accepts the write reports success', () => {
    let written = ''
    const ok = withStorage(() => {}, () => {
      const store = globalThis.localStorage
      store.setItem = (_key: string, value: string) => {
        written = value
      }
      return persistVault(vault)
    })
    expect(ok).toBe(true)
    expect(written).toContain('"version":5')
  })

  test('a browser that refuses the write returns false and does not throw', () => {
    const ok = withStorage(
      () => {
        throw new Error('QuotaExceededError')
      },
      () => persistVault(vault),
    )
    expect(ok).toBe(false)
  })
})
