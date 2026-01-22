import { z } from "zod"

const OptionSchema = z.object({
    text: z.string().min(1),
    isCorrect: z.boolean()
})

const QuestionSchema = z.object({
    type: z.enum(["BOOLEAN", "INPUT", "CHECKBOX"]),
    prompt: z.string().min(1),
    correctBoolean: z.boolean().optional(),
    correctText: z.string().optional(),
    options: z.array(OptionSchema).optional()
})

export const CreateQuizSchema = z.object({
    title: z.string().min(1),
    questions: z.array(QuestionSchema).min(1)
})
