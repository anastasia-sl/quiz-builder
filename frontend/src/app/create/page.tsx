"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { api } from "../../services/api";
import { Layout } from "../../components/Layout/Layout";
import styles from "./create.module.scss";

type QuestionType = "BOOLEAN" | "INPUT" | "CHECKBOX";

type OptionValue = {
  text: string;
  isCorrect: boolean;
};

type QuestionValue = {
  type: QuestionType;
  prompt: string;
  correctBoolean?: boolean;
  correctText?: string;
  options?: OptionValue[];
};

type FormValues = {
  title: string;
  questions: QuestionValue[];
};

const OptionSchema = z.object({
  text: z.string().min(1, "Option text required"),
  isCorrect: z.boolean(),
});

const QuestionSchema = z
    .object({
      type: z.enum(["BOOLEAN", "INPUT", "CHECKBOX"]),
      prompt: z.string().min(1, "Question prompt required"),
      correctBoolean: z
          .preprocess((v) => {
            if (v === "true") return true;
            if (v === "false") return false;
            return v;
          }, z.boolean())
          .optional(),
      correctText: z.string().optional(),
      options: z.array(OptionSchema).optional(),
    })
    .superRefine((q, ctx) => {
      if (q.type === "BOOLEAN") {
        if (typeof q.correctBoolean !== "boolean") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Select correct boolean answer",
            path: ["correctBoolean"],
          });
        }
      }

      if (q.type === "INPUT") {
        if (!q.correctText || q.correctText.trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Correct text required",
            path: ["correctText"],
          });
        }
      }

      if (q.type === "CHECKBOX") {
        if (!q.options || q.options.length < 2) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Add at least 2 options",
            path: ["options"],
          });
          return;
        }

        const hasEmpty = q.options.some((o) => o.text.trim().length === 0);
        if (hasEmpty) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "All options must have text",
            path: ["options"],
          });
        }

        const hasCorrect = q.options.some((o) => o.isCorrect);
        if (!hasCorrect) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Mark at least 1 option as correct",
            path: ["options"],
          });
        }
      }
    });

const FormSchema = z.object({
  title: z.string().min(1, "Title required"),
  questions: z.array(QuestionSchema).min(1, "Add at least 1 question"),
});

function makeBoolean(): QuestionValue {
  return { type: "BOOLEAN", prompt: "", correctBoolean: true };
}
function makeInput(): QuestionValue {
  return { type: "INPUT", prompt: "", correctText: "" };
}
function makeCheckbox(): QuestionValue {
  return {
    type: "CHECKBOX",
    prompt: "",
    options: [
      { text: "", isCorrect: true },
      { text: "", isCorrect: false },
    ],
  };
}

export default function CreatePage() {
  const router = useRouter();

  const defaultValues: FormValues = useMemo(
      () => ({
        title: "",
        questions: [makeBoolean()],
      }),
      []
  );

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues,
    resolver: zodResolver(FormSchema),
    mode: "onBlur",
  });

  const { fields, append, remove, update } = useFieldArray<FormValues, "questions", "id">({
    name: "questions",
    control,
  });

  const questions = watch("questions");

  const addQuestion = () => {
    append(makeBoolean());
  };

  const onChangeType = (index: number, type: QuestionType) => {
    const currentPrompt = questions?.[index]?.prompt ?? "";

    if (type === "BOOLEAN") update(index, { ...makeBoolean(), prompt: currentPrompt });
    if (type === "INPUT") update(index, { ...makeInput(), prompt: currentPrompt });
    if (type === "CHECKBOX") update(index, { ...makeCheckbox(), prompt: currentPrompt });
  };

  const addOption = (qIndex: number) => {
    const q = questions?.[qIndex];
    if (!q || q.type !== "CHECKBOX") return;

    const nextOptions = [...(q.options ?? []), { text: "", isCorrect: false }];
    setValue(`questions.${qIndex}.options`, nextOptions, { shouldDirty: true });
  };

  const removeOption = (qIndex: number, optIndex: number) => {
    const q = questions?.[qIndex];
    if (!q || q.type !== "CHECKBOX") return;

    const nextOptions = (q.options ?? []).filter((_, i) => i !== optIndex);
    setValue(`questions.${qIndex}.options`, nextOptions, { shouldDirty: true });
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const normalized = {
        title: values.title.trim(),
        questions: values.questions.map((q) => {
          if (q.type === "BOOLEAN") {
            return {
              type: q.type,
              prompt: q.prompt.trim(),
              correctBoolean: q.correctBoolean === true,
            };
          }
          if (q.type === "INPUT") {
            return {
              type: q.type,
              prompt: q.prompt.trim(),
              correctText: (q.correctText ?? "").trim(),
            };
          }
          return {
            type: q.type,
            prompt: q.prompt.trim(),
            options: (q.options ?? []).map((o) => ({
              text: o.text.trim(),
              isCorrect: o.isCorrect,
            })),
          };
        }),
      };

      const { data } = await api.post<{ id: string }>("/quizzes", normalized);
      router.push(`/quizzes/${data.id}`);
    } catch (e) {
      // чтобы не было any:
      const message = e instanceof Error ? e.message : "Failed to create quiz";
      alert(message);
    }
  };

  const onInvalid = () => {
    alert("Form invalid. Check title and required fields.");
  };

  return (
      <Layout>
        <h1 className={styles.title}>Create quiz</h1>

        <form className={styles.form} onSubmit={handleSubmit(onSubmit, onInvalid)}>
          <div className={styles.card}>
            <label className={styles.label}>Quiz title</label>
            <input className={styles.input} {...register("title")} placeholder="e.g. JavaScript basics" />
            {errors.title?.message && <p className={styles.error}>{errors.title.message}</p>}
          </div>

          <div className={styles.topRow}>
            <h2 className={styles.subtitle}>Questions</h2>
            <button type="button" className={styles.secondary} onClick={addQuestion}>
              + Add question
            </button>
            <Link className={styles.secondary} href="/quizzes">
              Back to list
            </Link>
          </div>

          {errors.questions?.message && <p className={styles.error}>{errors.questions.message}</p>}

          <div className={styles.list}>
            {fields.map((f, index) => {
              const q = questions?.[index];
              const type: QuestionType = q?.type ?? "BOOLEAN";
              const opts = q?.options ?? [];

              return (
                  <div key={f.id} className={styles.question}>
                    <div className={styles.qHeader}>
                      <div className={styles.qTitle}>Question {index + 1}</div>
                      <button type="button" className={styles.danger} onClick={() => remove(index)}>
                        Remove
                      </button>
                    </div>

                    <label className={styles.label}>Type</label>
                    <select
                        className={styles.input}
                        value={type}
                        onChange={(e) => onChangeType(index, e.target.value as QuestionType)}
                    >
                      <option value="BOOLEAN">Boolean</option>
                      <option value="INPUT">Input</option>
                      <option value="CHECKBOX">Checkbox</option>
                    </select>

                    <label className={styles.label}>Prompt</label>
                    <input
                        className={styles.input}
                        {...register(`questions.${index}.prompt` as const)}
                        placeholder="Write the question..."
                    />
                    {errors.questions?.[index]?.prompt?.message && (
                        <p className={styles.error}>{errors.questions[index]?.prompt?.message}</p>
                    )}

                    {type === "BOOLEAN" && (
                        <div className={styles.block}>
                          <label className={styles.label}>Correct answer</label>
                          <div className={styles.inline}>
                            <label className={styles.row}>
                              <input
                                  type="radio"
                                  value="true"
                                  {...register(`questions.${index}.correctBoolean` as const, {
                                    setValueAs: (v) => v === "true",
                                  })}
                              />
                              True
                            </label>

                            <label className={styles.row}>
                              <input
                                  type="radio"
                                  value="false"
                                  {...register(`questions.${index}.correctBoolean` as const, {
                                    setValueAs: (v) => v === "true",
                                  })}
                              />
                              False
                            </label>
                          </div>
                          {errors.questions?.[index]?.correctBoolean?.message && (
                              <p className={styles.error}>{errors.questions[index]?.correctBoolean?.message}</p>
                          )}
                        </div>
                    )}

                    {type === "INPUT" && (
                        <div className={styles.block}>
                          <label className={styles.label}>Correct text</label>
                          <input
                              className={styles.input}
                              {...register(`questions.${index}.correctText` as const)}
                              placeholder="Answer"
                          />
                          {errors.questions?.[index]?.correctText?.message && (
                              <p className={styles.error}>{errors.questions[index]?.correctText?.message}</p>
                          )}
                        </div>
                    )}

                    {type === "CHECKBOX" && (
                        <div className={styles.block}>
                          <div className={styles.optTop}>
                            <label className={styles.label}>Options</label>
                            <button type="button" className={styles.secondary} onClick={() => addOption(index)}>
                              + Add option
                            </button>
                          </div>

                          {errors.questions?.[index]?.options?.message && (
                              <p className={styles.error}>{errors.questions[index]?.options?.message as string}</p>
                          )}

                          {opts.map((_, optIndex) => (
                              <div key={optIndex} className={styles.optionRow}>
                                <input
                                    className={styles.input}
                                    {...register(`questions.${index}.options.${optIndex}.text` as const)}
                                    placeholder={`Option ${optIndex + 1}`}
                                />
                                <label className={styles.row}>
                                  <input
                                      type="checkbox"
                                      {...register(`questions.${index}.options.${optIndex}.isCorrect` as const)}
                                  />
                                  Correct
                                </label>
                                <button
                                    type="button"
                                    className={styles.icon}
                                    onClick={() => removeOption(index, optIndex)}
                                    aria-label="Remove option"
                                >
                                  x
                                </button>
                              </div>
                          ))}
                        </div>
                    )}
                  </div>
              );
            })}
          </div>

          <button className={styles.primary} disabled={isSubmitting} type="submit">
            {isSubmitting ? "Creating..." : "Create quiz"}
          </button>
        </form>
      </Layout>
  );
}
