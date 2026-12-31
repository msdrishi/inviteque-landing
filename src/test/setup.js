import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { resetFlags } from '../v2/core/featureFlags.js'

afterEach(() => {
  cleanup()
  localStorage.clear()
  resetFlags()
})
