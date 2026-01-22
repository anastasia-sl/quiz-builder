"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { api } from "../../../services/api"
import { Quiz } from "../../../types/quiz"
import { Layout } from "../../../components/Layout/Layout"
import styles from "./quizDetail.module.scss"

export default function QuizDetailPage() {
  const params = useParams<{ id: string }>()
  const id = params.id

  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const run = async () => {
      setLoading(true)
      setError(null)
      try {
        const { data } = await api.get<Quiz>(`/quizzes/${id}`)
        setQuiz(data)
      } catch (e: unknown) {
        setError(e?.message || "Failed to load")
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [id])

  return (
    <Layout>
      {loading && <p>Loading...</p>}
      {error && <p className={styles.error}>{error}</p>}

      {!loading && quiz && (
        <div className={styles.wrap}>
          <h1 className={styles.title}>{quiz.title}</h1>

          <div className={styles.block}>
            {quiz.questions.map((q, idx) => (
              <div key={q.id} className={styles.question}>
                <div className={styles.qTop}>
                  <div className={styles.qIndex}>Q{idx + 1}</div>
                  <div className={styles.qType}>{q.type}</div>
                </div>

                <div className={styles.prompt}>{q.prompt}</div>

                {q.type === "BOOLEAN" && (
                  <div className={styles.readonly}>
                    <label className={styles.row}>
                      <input type="radio" disabled checked={q.correctBoolean === true} />
                      True
                    </label>
                    <label className={styles.row}>
                      <input type="radio" disabled checked={q.correctBoolean === false} />
                      False
                    </label>
                  </div>
                )}

                {q.type === "INPUT" && (
                  <div className={styles.readonly}>
                    <input value={q.correctText || ""} disabled className={styles.input} />
                  </div>
                )}

                {q.type === "CHECKBOX" && (
                  <div className={styles.readonly}>
                    {q.options.map((o) => (
                      <label key={o.id} className={styles.row}>
                        <input type="checkbox" disabled checked={o.isCorrect} />
                        {o.text}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout>
  )
}
