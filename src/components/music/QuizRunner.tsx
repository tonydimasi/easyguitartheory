import React, { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../audio/audioEngine';
import { useProgress } from '../../context/ProgressContext';
import { GUITAR_TUNINGS } from '../../data/theory';
import { FretHighlightMap, QuizQuestion } from '../../types/music';
import { PixelIcon } from '../ui/PixelIcon';
import { Fretboard } from './Fretboard';

interface QuizRunnerProps {
  quizId: string;
  modIndex: number;
  title?: string;
  totalQuestions: number;
  generateQuestion: () => QuizQuestion;
  defaultStrings?: number[];
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  quizId,
  modIndex,
  title,
  totalQuestions,
  generateQuestion,
  defaultStrings = GUITAR_TUNINGS['Standard · E A D G B E'],
}) => {
  const { state, addXp, recordQuizResult } = useProgress();
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState<string | number | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [boardHl, setBoardHl] = useState<FretHighlightMap | null>(null);
  const [question, setQuestion] = useState<QuizQuestion>(() => generateQuestion());
  const audioTimerRef = useRef<number | null>(null);

  const bestStat = state.quizStats[quizId];

  useEffect(() => {
    return () => {
      if (audioTimerRef.current !== null) {
        window.clearTimeout(audioTimerRef.current);
      }
    };
  }, []);

  const scheduleQuestionAudio = useCallback((q: QuizQuestion) => {
    if (audioTimerRef.current !== null) {
      window.clearTimeout(audioTimerRef.current);
    }
    if (!q.audio) return;
    audioEngine.stopAll();
    audioTimerRef.current = window.setTimeout(() => {
      q.audio?.();
    }, 120);
  }, []);

  const handleRestart = useCallback(() => {
    const nextQ = generateQuestion();
    setStep(0);
    setScore(0);
    setFinished(false);
    setAnswered(false);
    setSelectedOpt(null);
    setFeedbackText('');
    setBoardHl(null);
    setQuestion(nextQ);
    scheduleQuestionAudio(nextQ);
  }, [generateQuestion, scheduleQuestionAudio]);

  const handleOptionPick = (optValue: string | number) => {
    if (answered) return;
    const ok = String(optValue) === String(question.ans);
    setAnswered(true);
    setSelectedOpt(optValue);
    setIsCorrect(ok);
    setFeedbackText(question.explain);
    if (ok) {
      setScore((s) => s + 1);
      addXp(15);
    }
  };

  const handleBoardPick = (s: number, f: number) => {
    if (answered || !question.boardSelect) return;
    const res = question.boardSelect(s, f);
    setAnswered(true);
    setIsCorrect(res.ok);
    setFeedbackText(res.explain);
    if (res.hl) setBoardHl(res.hl);
    if (res.ok) {
      setScore((sc) => sc + 1);
      addXp(15);
    }
  };

  const handleNext = () => {
    if (step + 1 >= totalQuestions) {
      setFinished(true);
      addXp(10);
      recordQuizResult(quizId, score, totalQuestions, modIndex);
    } else {
      const nextQ = generateQuestion();
      setStep((s) => s + 1);
      setAnswered(false);
      setSelectedOpt(null);
      setFeedbackText('');
      setBoardHl(null);
      setQuestion(nextQ);
      scheduleQuestionAudio(nextQ);
    }
  };

  if (finished) {
    const pct = Math.round((score / totalQuestions) * 100);
    return (
      <div className="quiz-box">
        <div className="quiz-hud">
          <span>{title ?? 'Sessione completata'}</span>
          <span>
            Punteggio {score}/{totalQuestions} ({pct}%)
          </span>
        </div>
        <div className="quiz-bar">
          <div style={{ width: '100%' }} />
        </div>
        <p className="quiz-q">
          {pct >= 75
            ? 'Ottimo risultato: hai padroneggiato questo blocco teorico (+10 XP bonus).'
            : 'Buona pratica: rivedi il widget interattivo qui sopra e riprova la sessione (+10 XP bonus).'}
        </p>
        <div className="row">
          <button type="button" className="btn-primary" onClick={handleRestart}>
            <PixelIcon name="repeat" />
            <span>Nuova sessione</span>
          </button>
          {bestStat && (
            <span className="mono-inline tabular-nums">
              Record personale: {bestStat.bestScore}/{bestStat.total} · Tentativi: {bestStat.attempts}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-box">
      <div className="quiz-hud">
        <span>
          {title ? `${title} · ` : ''}Domanda {step + 1}/{totalQuestions}
        </span>
        <span>
          Corrette: {score}
          {bestStat ? ` · Best: ${bestStat.bestScore}/${bestStat.total}` : ''}
        </span>
      </div>
      <div className="quiz-bar">
        <div style={{ width: `${(step / totalQuestions) * 100}%` }} />
      </div>

      <p className="quiz-q">{question.prompt}</p>
      {question.sub && <p className="sec-spec">{question.sub}</p>}

      {question.audio && (
        <div className="row">
          <button type="button" className="btn-sec" onClick={() => question.audio?.()}>
            <PixelIcon name="play" />
            <span>{question.audioLabel ?? 'Riascolta audio'}</span>
          </button>
        </div>
      )}

      {(question.board || question.boardSelect) && (
        <div style={{ margin: '10px 0' }}>
          <Fretboard
            strings={question.boardStrings ?? defaultStrings}
            maxFret={question.boardMaxFret ?? 12}
            highlights={boardHl ?? question.board ?? {}}
            silentOnClick={Boolean(question.boardSelect)}
            onCellClick={(s, f) => handleBoardPick(s, f)}
          />
        </div>
      )}

      {question.opts && (
        <div className="quiz-opts">
          {question.opts.map((opt) => {
            let cls = '';
            if (answered) {
              if (String(opt.v) === String(question.ans)) cls = 'ok';
              else if (String(opt.v) === String(selectedOpt)) cls = 'no';
            }
            return (
              <button
                key={String(opt.v)}
                type="button"
                disabled={answered}
                className={cls}
                onClick={() => handleOptionPick(opt.v)}
              >
                {opt.l}
              </button>
            );
          })}
        </div>
      )}

      {answered && (
        <div className="quiz-fb">
          <div className="row" style={{ margin: '0 0 6px' }}>
            <strong style={{ color: isCorrect ? 'var(--ok)' : 'var(--bad)' }}>
              {isCorrect ? '✓ Corretto (+15 XP)' : '✕ Non esatto'}
            </strong>
          </div>
          <p style={{ margin: '0 0 10px' }}>{feedbackText}</p>
          <button type="button" className="btn-primary" onClick={handleNext}>
            <span>{step + 1 >= totalQuestions ? 'Vedi risultato finale' : 'Prossima domanda'}</span>
            <PixelIcon name="forward" />
          </button>
        </div>
      )}
    </div>
  );
};
