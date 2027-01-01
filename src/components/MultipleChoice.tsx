'use client';

import { useState, useMemo } from 'react';
import { Check, X } from 'lucide-react';
import { useTranslation } from '@/components/LocaleProvider';
import { IWord } from '@/types';
import styles from './MultipleChoice.module.css';

interface Props {
  word: IWord;
  allWords: Pick<IWord, 'meaning'>[];
  onAnswer: (wordId: string, correct: boolean) => void;
}

const shuffleWithSeed = (items: string[], seed: string) => {
  const array = [...items];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  for (let i = array.length - 1; i > 0; i -= 1) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }

  return array;
};

export default function MultipleChoice({ word, allWords, onAnswer }: Props) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  const options = useMemo(() => {
    const distractors = allWords
      .filter(w => w.meaning !== word.meaning)
      .map(w => w.meaning);

    const uniqueDistractors = shuffleWithSeed(Array.from(new Set(distractors)), word._id)
      .slice(0, 3);

    while (uniqueDistractors.length < 3) {
      uniqueDistractors.push(t('quiz.fakeMeaning', { index: uniqueDistractors.length + 1 }));
    }

    return shuffleWithSeed([...uniqueDistractors, word.meaning], `${word._id}-choices`);
  }, [word, allWords, t]);

  const handleSelect = (option: string) => {
    if (answered) return;
    const correct = option === word.meaning;
    setSelected(option);
    setAnswered(true);
    setTimeout(() => onAnswer(word._id, correct), 1200);
  };

  return (
    <div className={styles.container}>
      <div className={styles.wordCard}>
        <p className={styles.prompt}>{t('review.multipleChoicePrompt')}</p>
        <h2 className={styles.word}>{word.word}</h2>
        <span className={`badge badge-${word.partOfSpeech}`}>{word.partOfSpeech}</span>
        {word.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={word.image} alt={word.word} className={styles.wordImg} />
        )}
      </div>

      <div className={styles.options}>
        {options.map((option, i) => {
          let cls = styles.option;
          if (answered) {
            if (option === word.meaning) {
              cls = `${styles.option} ${styles.correct}`;
            } else if (option === selected) {
              cls = `${styles.option} ${styles.wrong}`;
            } else {
              cls = `${styles.option} ${styles.dimmed}`;
            }
          }
          return (
            <button key={i} className={cls} onClick={() => handleSelect(option)} disabled={answered}>
              <span className={styles.optionLetter}>{String.fromCharCode(65 + i)}</span>
              <span className={styles.optionText}>{option}</span>
              {answered && option === word.meaning && <span className={styles.checkmark}><Check size={16} /></span>}
              {answered && option === selected && option !== word.meaning && <span className={styles.crossmark}><X size={16} /></span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}