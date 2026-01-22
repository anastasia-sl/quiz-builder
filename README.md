# Quiz Builder

## Features

### Frontend (Next.js)
- **Create quiz** (`/create`)
    - Quiz title
    - Dynamic add/remove questions
    - Question types:
        - **Boolean** (True/False)
        - **Input** (short text)
        - **Checkbox** (multiple answers, several correct)
    - Validation with **React Hook Form + Zod**
- **Quiz list** (`/quizzes`)
    - Shows quiz title + number of questions
    - Delete quiz (removes from DB and UI)
- **Quiz details** (`/quizzes/:id`)
    - Read-only view of quiz structure and all questions

### Backend (Node.js + TypeScript)
REST API:
- `POST /quizzes` — create quiz
- `GET /quizzes` — list quizzes (title + question count)
- `GET /quizzes/:id` — quiz details (questions + options)
- `DELETE /quizzes/:id` — delete quiz

## Tech Stack

**Backend**
- Node.js + TypeScript
- Prisma
- SQLite (dev)

**Frontend**
- Next.js + TypeScript
- React Hook Form
- Zod
- CSS Modules (SCSS)

### Backend (`backend/.env`)
Create `backend/.env`:

```env
DATABASE_URL="file:./dev.db"
PORT=4000
```
Start backend server
```npm run dev```

### Frontend
Create frontend/.env.local:
```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### Set up database:
```
npx prisma generate
npx prisma migrate dev
```

### How to Create a Sample Quiz
1. Open http://localhost:3000/create
2. Enter quiz title
3. Add one or more questions 
4. Choose question type (Boolean, Input, or Checkbox)
5. Fill in required fields and mark correct answers 
6. Click Create quiz 
7. You will be redirected to the quiz details page

Created quizzes can be viewed and deleted on: http://localhost:3000/quizzes


