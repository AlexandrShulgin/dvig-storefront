import { create } from 'zustand'

export interface Snackbar {
  id: string
  title: string
  subtitle?: string
}

export interface PushMessage {
  id: string
  senderName: string
  text: string
  avatar?: string
  chatId: string | number
  onClick?: () => void
}

interface SnackbarState {
  snackbars: Snackbar[]
  chatInputHeight: number | null
  setChatInputHeight: (height: number | null) => void
  addSnackbar: (
    title: string,
    subtitleOrLinkText?: string,
    linkOrAction?: string | (() => void),
    type?: string
  ) => void
  removeSnackbar: (id: string) => void

  pushMessage: PushMessage | null
  showPushMessage: (push: {
    id?: string
    senderName: string
    text: string
    avatar?: string
    chatId: string | number
    onClick?: () => void
  }) => void
  dismissPushMessage: () => void
}

const ALLOWED_SNACKBAR_TITLES = [
  'Номер заказа скопирован',
  'Спасибо за отзыв!',
  'Ссылка скопирована',
  'Сообщение скопировано',
  'Заказ отменён',
  'Загружены первые 9 фотографий'
]

export const useSnackbarStore = create<SnackbarState>((set) => ({
  snackbars: [],
  pushMessage: null,
  chatInputHeight: null,

  setChatInputHeight: (height) => set({ chatInputHeight: height }),

  addSnackbar: (title, subtitleOrLinkText) => {
    if (!ALLOWED_SNACKBAR_TITLES.includes(title)) {
      return
    }

    const id = Math.random().toString(36).substring(2, 9)
    const subtitle =
      title === 'Спасибо за отзыв!'
        ? subtitleOrLinkText || 'Мы опубликуем его сразу после проверки'
        : undefined

    set(() => ({
      snackbars: [{ id, title, subtitle }]
    }))
  },

  removeSnackbar: (id) => {
    set((state) => ({
      snackbars: state.snackbars.filter((s) => s.id !== id)
    }))
  },

  showPushMessage: (push) => {
    const id = push.id || Math.random().toString(36).substring(2, 9)
    set({
      pushMessage: {
        id,
        senderName: push.senderName,
        text: push.text,
        avatar: push.avatar,
        chatId: push.chatId,
        onClick: push.onClick
      }
    })
  },

  dismissPushMessage: () => {
    set({ pushMessage: null })
  }
}))
