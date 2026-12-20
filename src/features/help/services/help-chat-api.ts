import { api } from '../../../services/api'

export interface HelpChatTurn {
  role: 'user' | 'model'
  text: string
}

export async function askGemini(messages: HelpChatTurn[]) {
  const response = await api.post<{ data: { answer: string } }>('/help/chat', { messages })
  return response.data.data.answer
}
