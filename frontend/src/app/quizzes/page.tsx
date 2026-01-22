"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { api } from "../../services/api"
import { QuizListItem } from "../../types/quiz"
import { Layout } from "../../components/Layout/Layout"
import styles from "./quizzes.module.scss"

export default function QuizzesPage() {
  const [items, setItems] = useState<QuizListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await api.get<QuizListItem[]>("/quizzes")
      setItems(data)
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Failed to load"
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const onDelete = async (id: string) => {
    try {
      await api.delete(`/quizzes/${id}`)
      setItems((prev) => prev.filter((x) => x.id !== id))
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Failed to load"
      setError(message)
    }
  }

  return (
    <Layout>
      <div className={styles.top}>
        <h1 className={styles.title}>All Quizzes</h1>
        <Link className={styles.primary} href="/create">
          Create quiz
        </Link>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className={styles.error}>{error}</p>}

      {!loading && !error && items.length === 0 && <p>No quizzes yet. Create your first one.</p>}

      <div className={styles.list}>
        {items.map((q) => (
          <div key={q.id} className={styles.card}>
            <Link className={styles.cardLink} href={`/quizzes/${q.id}`}>
              <div className={styles.cardTitle}>{q.title}</div>
              <div className={styles.cardMeta}>{q.questionCount} questions</div>
            </Link>

            <button className={styles.delete} onClick={() => onDelete(q.id)} aria-label="Delete">
              x
            </button>
          </div>
        ))}
      </div>
    </Layout>
  )
}
