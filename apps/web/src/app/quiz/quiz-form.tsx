'use client'

import { useState, useTransition } from 'react'
import { circleSize, countAnswered, SCALE, toAnswers, type Values } from '@/lib/quiz'
import { submitAnswers } from './actions'

type Props = {
    questions: { id: string; text: string }[]
}

export function QuizForm({ questions }: Props) {
    const [values, setValues] = useState<Values>({})
    const [error, setError] = useState<string | null>(null)
    const [pending, startTransition] = useTransition()
    const answers = toAnswers(questions, values)
    const answered = countAnswered(questions, values)

    const submit = () => {
        if (!answers) return
        setError(null)
        startTransition(async () => {
            // 成功すると Server Action が結果画面へ移すので、戻ってくるのは失敗のときだけ
            const result = await submitAnswers(answers)
            setError(result.error)
        })
    }

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault()
                submit()
            }}
        >
            {questions.map((question, index) => (
                <fieldset key={question.id} className="card question">
                    <legend>
                        {index + 1}. {question.text}
                    </legend>
                    <div className="scale">
                        {/* 両端の文言は見た目の目安。読み上げは各円の aria-label（7段階の文言）で行う */}
                        <span className="scale-end scale-agree" aria-hidden="true">
                            当てはまる
                        </span>
                        <div className="circles">
                            {SCALE.map((choice) => (
                                <label key={choice.value} className="circle">
                                    <input
                                        type="radio"
                                        name={question.id}
                                        value={choice.value}
                                        aria-label={choice.label}
                                        checked={values[question.id] === choice.value}
                                        onChange={() =>
                                            setValues((current) => ({ ...current, [question.id]: choice.value }))
                                        }
                                        required
                                    />
                                    <span className={`circle-mark size-${circleSize(choice.value)}`} />
                                </label>
                            ))}
                        </div>
                        <span className="scale-end scale-disagree" aria-hidden="true">
                            当てはまらない
                        </span>
                    </div>
                </fieldset>
            ))}
            <div className="submit">
                {error && (
                    <p className="error" role="alert">
                        {error}
                    </p>
                )}
                <p className="muted">
                    {answered} / {questions.length} 問に回答
                </p>
                <button type="submit" className="button" disabled={!answers || pending}>
                    {pending ? '判定しています…' : '結果を見る'}
                </button>
            </div>
        </form>
    )
}
