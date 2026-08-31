'use client';

import { useState } from 'react';
import { CheckCircle2, Hand, XCircle } from 'lucide-react';
import { useTranslation } from '@/components/LocaleProvider';
import { IWord } from '@/types';
import styles from './FlashcardReview.module.css';

interface Props {
  word: IWord;
  onAnswer: (wordId: string, correct: boolean) => void;
}

export default function FlashcardReview({ word, onAnswer }: Props) {
  const { t } = useTranslation();
  const [flipped, setFlipped] = useState(false);
  const [answered, setAnswered] = useState(false);

  const handleAnswer = (correct: boolean) => {
    if (answered) return;
    setAnswered(true);
    onAnswer(word._id, correct);
  };

  return (
    <div className={styles.container}>
      <div className={`${styles.card} ${flipped ? styles.flipped : ''}`} onClick={() => setFlipped(f => !f)}>
        <div className={styles.cardInner}>
          <div className={styles.cardFront}>
            <p className={styles.hint}>{t('review.flashcardHint')}</p>
            <h2 className={styles.word}>{word.word}</h2>
            <span className={`badge badge-${word.partOfSpeech}`}>{word.partOfSpeech}</span>
            {word.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={word.image} alt={word.word} className={styles.wordImg} />
            )}
          </div>

          <div className={styles.cardBack}>
            <span className={`badge badge-${word.partOfSpeech}`}>{word.partOfSpeech}</span>
            {word.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={word.image} alt={word.word} className={styles.wordImg} />
            )}
            <h2 className={styles.meaning}>{word.meaning}</h2>
            {word.examples && word.examples.length > 0 && (
              <div className={styles.examples}>
                {word.examples.slice(0, 2).map((ex, i) => (
                  <p key={i} className={styles.example}>&ldquo;{ex}&rdquo;</p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {flipped && !answered && (
        <div className={styles.answerBtns}>
          <button className={`${styles.answerBtn} ${styles.wrongBtn}`} onClick={() => handleAnswer(false)}>
            <span><XCircle size={22} /></span>
            <div>
              <strong>{t('review.flashcardUnknown')}</strong>
              <small>{t('review.flashcardUnknownDesc')}</small>
            </div>
          </button>
          <button className={`${styles.answerBtn} ${styles.correctBtn}`} onClick={() => handleAnswer(true)}>
            <span><CheckCircle2 size={22} /></span>
            <div>
              <strong>{t('review.flashcardKnown')}</strong>
              <small>{t('review.flashcardKnownDesc')}</small>
            </div>
          </button>
        </div>
      )}

      {!flipped && (
        <p className={styles.flipPrompt}><Hand size={16} /> {t('review.flipPrompt')}</p>
      )}
    </div>
  );
}