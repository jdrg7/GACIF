import { HELP_ARTICLES } from '../content/help-articles'
import type { HelpAnswer, HelpArticle, HelpTopic } from '../types'

const STOP_WORDS = new Set(['que', 'qué', 'como', 'cómo', 'para', 'por', 'una', 'uno', 'del', 'con', 'los', 'las', 'hay', 'es', 'el', 'la', 'de', 'un', 'en', 'me', 'mi', 'se', 'usa', 'significa', 'quiero', 'saber'])

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

function tokenize(value: string) {
  return normalize(value)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token))
}

function scoreArticle(article: HelpArticle, queryTokens: string[]) {
  const titleTokens = tokenize(article.title)
  const keywordTokens = article.keywords.flatMap(tokenize)
  const answerTokens = tokenize(article.answer)

  return queryTokens.reduce((score, token) => {
    if (titleTokens.includes(token)) return score + 4
    if (keywordTokens.includes(token)) return score + 3
    if (answerTokens.includes(token)) return score + 1
    return score
  }, 0)
}

export function searchHelp(query: string, topic?: HelpTopic): HelpAnswer | null {
  const queryTokens = tokenize(query)
  if (!queryTokens.length) return null

  const bestMatch = HELP_ARTICLES
    .filter((article) => !topic || article.topic === topic)
    .map((article) => ({ article, score: scoreArticle(article, queryTokens) }))
    .sort((left, right) => right.score - left.score)[0]

  if (!bestMatch || bestMatch.score < 3) return null

  return {
    title: bestMatch.article.title,
    topic: bestMatch.article.topic,
    answer: bestMatch.article.answer,
  }
}

export function listHelpArticles(topic?: HelpTopic) {
  return HELP_ARTICLES.filter((article) => !topic || article.topic === topic)
    .map(({ id, title, topic: articleTopic }) => ({ id, title, topic: articleTopic }))
}
