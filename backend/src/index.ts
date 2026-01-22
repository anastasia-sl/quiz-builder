import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { prisma } from "./prisma"
import { CreateQuizSchema } from "./validation"

dotenv.config()

const app = express()

app.use(cors({ origin: true }))
app.use(express.json())

app.get("/health", (_req, res) => {
    res.json({ ok: true })
})

app.post("/quizzes", async (req, res) => {
    const parsed = CreateQuizSchema.safeParse(req.body)
    if (!parsed.success) {
        return res.status(400).json({ message: "Validation error", issues: parsed.error.issues })
    }

    const { title, questions } = parsed.data

    const normalizedQuestions = questions.map((q) => {
        if (q.type === "BOOLEAN") {
            if (typeof q.correctBoolean !== "boolean") throw new Error("BOOLEAN requires correctBoolean")
            return { type: q.type, prompt: q.prompt, correctBoolean: q.correctBoolean }
        }

        if (q.type === "INPUT") {
            if (!q.correctText || !q.correctText.trim()) throw new Error("INPUT requires correctText")
            return { type: q.type, prompt: q.prompt, correctText: q.correctText.trim() }
        }

        const options = q.options || []
        if (options.length < 2) throw new Error("CHECKBOX requires at least 2 options")
        if (!options.some((o) => o.isCorrect)) throw new Error("CHECKBOX requires at least 1 correct option")
        return {
            type: q.type,
            prompt: q.prompt,
            options: {
                create: options.map((o) => ({ text: o.text, isCorrect: o.isCorrect }))
            }
        }
    })

    try {
        const quiz = await prisma.quiz.create({
            data: {
                title,
                questions: {
                    create: normalizedQuestions as any
                }
            },
            include: {
                questions: {
                    include: { options: true }
                }
            }
        })
        res.status(201).json(quiz)
    } catch (e: any) {
        res.status(400).json({ message: e?.message || "Could not create quiz" })
    }
})

app.get("/quizzes", async (_req, res) => {
    const quizzes = await prisma.quiz.findMany({
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            title: true,
            _count: { select: { questions: true } }
        }
    })

    res.json(
        quizzes.map((q) => ({
            id: q.id,
            title: q.title,
            questionCount: q._count.questions
        }))
    )
})

app.get("/quizzes/:id", async (req, res) => {
    const { id } = req.params
    const quiz = await prisma.quiz.findUnique({
        where: { id },
        include: {
            questions: {
                orderBy: { createdAt: "asc" },
                include: { options: true }
            }
        }
    })

    if (!quiz) return res.status(404).json({ message: "Quiz not found" })
    res.json(quiz)
})

app.delete("/quizzes/:id", async (req, res) => {
    const { id } = req.params
    try {
        await prisma.quiz.delete({ where: { id } })
        res.json({ ok: true })
    } catch {
        res.status(404).json({ message: "Quiz not found" })
    }
})

const port = Number(process.env.PORT || 4000)
app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`)
})
