import { create } from 'zustand'
import { getSystemConstants, SystemConstants } from '@/app/api/system/constants'

interface SystemState {
  constants: SystemConstants | null
  isLoading: boolean
  error: string | null
  fetchConstants: () => Promise<void>
}

export const useSystemStore = create<SystemState>((set) => ({
  constants: null,
  isLoading: false,
  error: null,
  fetchConstants: async () => {
    set({ isLoading: true, error: null })
    try {
      const constants = await getSystemConstants()
      set({ constants, isLoading: false })
    } catch (error: unknown) {
      set({ error: error instanceof Error ? error.message : 'Failed to fetch constants', isLoading: false })
    }
  },
}))
