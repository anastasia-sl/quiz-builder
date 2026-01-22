import Link from "next/link"
import styles from "./Layout.module.scss"

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.container}>
          <Link className={styles.brand} href="/quizzes">
            Quiz Builder
          </Link>
          <nav className={styles.nav}>
            <Link href="/quizzes">Quizzes</Link>
            <Link href="/create">Create</Link>
          </nav>
        </div>
      </header>
      <main className={styles.main}>
        <div className={styles.container}>{children}</div>
      </main>
    </div>
  )
}
