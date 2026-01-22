export type QuestionType = "BOOLEAN" | "INPUT" | "CHECKBOX"

export type Option = {
  id?: string
  text: string
  isCorrect: boolean
}

export type Question = {
  id?: string
  type: QuestionType
  prompt: string
  correctBoolean?: boolean
  correctText?: string
  options?: Option[]
}

export type QuizListItem = {
  id: string
  title: string
  questionCount: number
}

export type Quiz = {
  id: string
  title: string
  questions: Array<{
    id: string
    type: QuestionType
    prompt: string
    correctBoolean: boolean | null
    correctText: string | null
    options: Array<{ id: string; text: string; isCorrect: boolean }>
  }>
}
