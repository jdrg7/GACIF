import { useEffect, useRef, useState, type FormEvent } from 'react'
import axios from 'axios'
import { BookOpen, Lightbulb, LoaderCircle, Send, X } from 'lucide-react'
import { HELP_SUGGESTIONS } from '../content/help-articles'
import { listHelpArticles, searchHelp } from '../services/help-search.service'
import { askGemini } from '../services/help-chat-api'
import type { HelpChatTurn } from '../services/help-chat-api'
import type { HelpTopic } from '../types'
import { Tomas } from '../../../components/ui/Tomas'

interface ChatSuggestion {
  label: string
  query: string
}

interface ChatMessage {
  id: number
  role: 'assistant' | 'user'
  text: string
  title?: string
  topic?: HelpTopic
  source?: 'gemini' | 'local' | 'catalog'
  suggestions?: ChatSuggestion[]
}

interface TomasHelpChatProps {
  onClose: () => void
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 0,
  role: 'assistant',
  text: '¡Hola! Puedo ayudarte a usar GACI y explicar sus conceptos. ¿Qué te gustaría saber?',
}

export function TomasHelpChat({ onClose }: TomasHelpChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE])
  const [question, setQuestion] = useState('')
  const [isSending, setIsSending] = useState(false)
  const nextMessageId = useRef(1)
  const messageListRef = useRef<HTMLDivElement>(null)
  const questionInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const list = messageListRef.current
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    questionInputRef.current?.focus()
  }, [])

  function appendMessage(message: Omit<ChatMessage, 'id'>) {
    const id = nextMessageId.current++
    setMessages((current) => [...current, { ...message, id }])
  }

  async function ask(query: string, label = query) {
    const cleanQuery = query.trim()
    if (!cleanQuery || isSending) return
    const conversation: HelpChatTurn[] = messages
      .filter((message) => message.id !== 0 && ((message.role === 'user' && message.source !== 'catalog') || message.source === 'gemini' || message.source === 'local'))
      .slice(-9)
      .map((message) => ({ role: message.role === 'assistant' ? 'model' : 'user', text: message.text }))
    appendMessage({ role: 'user', text: label })
    setIsSending(true)
    try {
      const answer = await askGemini([...conversation, { role: 'user', text: cleanQuery }])
      appendMessage({ role: 'assistant', text: answer, source: 'gemini' })
    } catch (error) {
      const localAnswer = searchHelp(cleanQuery)
      const errorCode = axios.isAxiosError(error) ? error.response?.data?.error?.code : undefined
      if (localAnswer) {
        appendMessage({ role: 'assistant', title: localAnswer.title, topic: localAnswer.topic, text: localAnswer.answer, source: 'local' })
      } else {
        appendMessage({
          role: 'assistant',
          text: errorCode === 'AI_NOT_CONFIGURED'
            ? 'La conexión con Gemini aún no está configurada. Mientras tanto, puedo responder las guías y conceptos disponibles aquí.'
            : 'No pude conectar con Gemini en este momento. Puedes intentar de nuevo o elegir una guía local:',
          source: 'catalog',
          suggestions: HELP_SUGGESTIONS.map((suggestion) => ({ label: suggestion, query: suggestion })),
        })
      }
    }
    setIsSending(false)
  }

  function browseTopic(topic: HelpTopic) {
    const topicLabel = topic === 'guide' ? 'Guías de GACI' : 'Conceptos de importación'
    appendMessage({ role: 'user', text: topicLabel, source: 'catalog' })
    appendMessage({
      role: 'assistant',
      text: topic === 'guide' ? 'Elige una guía para ver la explicación:' : 'Elige un concepto para conocer su significado:',
      source: 'catalog',
      suggestions: listHelpArticles(topic).map((article) => ({ label: article.title, query: article.title })),
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const submittedQuestion = question
    setQuestion('')
    ask(submittedQuestion)
  }

  return (
    <section
      id="tomas-assistant-panel"
      role="dialog"
      aria-label="Chat de ayuda de Tomás"
      className="flex max-h-[min(560px,calc(100dvh-11rem))] w-[min(410px,calc(100vw-1rem))] flex-col overflow-hidden rounded-[1.6rem] border border-gaci-border bg-white shadow-[0_24px_72px_-26px_rgba(29,29,29,0.42)] animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      <header className="relative isolate flex min-h-[92px] shrink-0 items-center overflow-hidden border-b border-brand-black/5 bg-gradient-to-r from-brand-green/75 via-brand-green/35 to-white px-4 py-3">
        <span className="pointer-events-none absolute -right-7 -top-12 -z-10 h-36 w-36 rounded-full bg-white/70 blur-2xl" aria-hidden="true" />
        <div className="relative z-10 min-w-0 pr-24">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-brand-black/5 bg-white/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-green-action">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-green-action" aria-hidden="true" />
            Asistente GACI
          </p>
          <h2 className="mt-1 text-base font-bold leading-5 text-brand-black">Tomás</h2>
          <p className="mt-0.5 text-[11px] leading-4 text-brand-black/70">Guías, conceptos y consultas de GACI</p>
        </div>
        <Tomas size="md" alt="" className="absolute bottom-0 right-10 z-0 !h-[88px] max-w-none object-contain drop-shadow-[0_8px_10px_rgba(29,29,29,0.12)]" />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-20 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-black/5 bg-white/90 text-brand-black/70 transition-colors hover:bg-white hover:text-brand-black focus-visible:outline-2 focus-visible:outline-brand-green-action"
          aria-label="Cerrar chat de ayuda"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </header>

      <div ref={messageListRef} role="log" aria-live="polite" aria-relevant="additions text" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-[linear-gradient(180deg,rgba(217,247,210,0.14)_0%,rgba(247,248,246,0.8)_22%,rgba(247,248,246,0.8)_100%)] p-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {message.role === 'assistant' ? (
              <div className={`max-w-[94%] rounded-2xl rounded-tl-md border px-3.5 py-3 shadow-[0_8px_24px_-20px_rgba(29,29,29,0.45)] ${message.id === 0 ? 'border-brand-green-action/15 bg-brand-green/20' : 'border-gaci-border bg-white'}`}>
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.1em] text-brand-green-action">
                  {message.source === 'local' || message.source === 'catalog' ? 'Tomás · Local' : 'Tomás'}
                </p>
                {message.title && <p className="mb-1 text-sm font-semibold text-brand-black">{message.title}</p>}
                <p className="whitespace-pre-line text-[13px] leading-5 text-brand-black">{message.text}</p>
                {message.suggestions && (
                  <div className="mt-3 flex flex-col gap-1.5">
                    {message.suggestions.map((suggestion) => (
                      <button key={`${message.id}-${suggestion.label}`} type="button" onClick={() => ask(suggestion.query, suggestion.label)} disabled={isSending} className="min-h-10 rounded-xl border border-gaci-border px-3 py-2 text-left text-xs font-medium text-brand-green-action transition-colors hover:bg-brand-green/35 focus-visible:outline-2 focus-visible:outline-brand-green-action disabled:cursor-not-allowed disabled:opacity-50">
                        {suggestion.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="max-w-[84%] rounded-2xl rounded-tr-md border border-brand-green-action/10 bg-brand-green px-3.5 py-2.5 text-[13px] leading-5 text-brand-black shadow-[0_8px_24px_-20px_rgba(29,29,29,0.3)]">{message.text}</p>
            )}
          </div>
        ))}
      </div>

      {messages.length === 1 && (
        <div className="flex shrink-0 flex-wrap gap-2 border-t border-gaci-border/70 bg-white px-4 py-3">
          <button type="button" onClick={() => browseTopic('guide')} disabled={isSending} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-gaci-border px-3 py-2 text-xs font-semibold text-brand-black transition-colors hover:bg-brand-green/30 focus-visible:outline-2 focus-visible:outline-brand-green-action disabled:cursor-not-allowed disabled:opacity-50">
            <BookOpen size={15} aria-hidden="true" /> Guías de GACI
          </button>
          <button type="button" onClick={() => browseTopic('concept')} disabled={isSending} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-gaci-border px-3 py-2 text-xs font-semibold text-brand-black transition-colors hover:bg-brand-green/30 focus-visible:outline-2 focus-visible:outline-brand-green-action disabled:cursor-not-allowed disabled:opacity-50">
            <Lightbulb size={15} aria-hidden="true" /> Conceptos
          </button>
          {HELP_SUGGESTIONS.map((suggestion) => (
            <button key={suggestion} type="button" onClick={() => ask(suggestion)} disabled={isSending} className="min-h-10 rounded-xl bg-gaci-background px-3 py-2 text-left text-xs text-gaci-muted transition-colors hover:text-brand-black focus-visible:outline-2 focus-visible:outline-brand-green-action disabled:cursor-not-allowed disabled:opacity-50">
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex shrink-0 items-center gap-2 border-t border-gaci-border bg-white p-3">
        <label htmlFor="tomas-help-question" className="sr-only">Escribe tu pregunta sobre GACI</label>
        <input
          ref={questionInputRef}
          id="tomas-help-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Pregunta o busca un concepto…"
          maxLength={1500}
          disabled={isSending}
          className="h-11 min-w-0 flex-1 rounded-xl border border-gaci-border bg-white px-3.5 text-base text-brand-black outline-none transition-shadow placeholder:text-sm placeholder:text-gaci-muted focus:border-brand-green-action focus:ring-4 focus:ring-brand-green/50"
        />
        <button type="submit" disabled={!question.trim() || isSending} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-black text-white transition-colors hover:bg-brand-black/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green-action disabled:cursor-not-allowed disabled:opacity-40" aria-label={isSending ? 'Tomás está preparando una respuesta' : 'Enviar pregunta'}>
          {isSending ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <Send size={17} aria-hidden="true" />}
        </button>
      </form>
      <p className="shrink-0 bg-white px-4 pb-3 text-center text-[10px] leading-4 text-gaci-muted">En desarrollo, tu pregunta y los resultados de GACI consultados se envían a Google Gemini; en el nivel gratuito podrían usarse para mejorar sus servicios. No se consultan contraseñas ni datos personales.</p>
    </section>
  )
}
