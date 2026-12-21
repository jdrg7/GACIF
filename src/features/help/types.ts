export type HelpTopic = 'guide' | 'concept'

export interface HelpArticle {
  id: string
  topic: HelpTopic
  title: string
  keywords: string[]
  answer: string
}

export interface HelpAnswer {
  title: string
  topic: HelpTopic
  answer: string
}
