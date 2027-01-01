'use client';

import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { useTranslation } from '@/components/LocaleProvider';
import { IWord } from '@/types';
import styles from './MultipleChoice.module.css';

interface Props {
  word: IWord;
  allWords: IWord[];
  onAnswer: (wordId: string, correct: boolean) => void;
}

// Fisher-Yates
const shuffle = <T,>(items: T[]) => {
  const array = [...items];
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }

  return array;
};

export default function MultipleChoice({ word, allWords, onAnswer }: Props) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  // Shuffled once per mount; a number stands for a placeholder, translated at render.
  const [choices] = useState<(string | number)[]>(() => {
    const distractors = allWords
      .filter(w => w.meaning !== word.meaning)
      .map(w => w.meaning);

    const uniqueDistractors: (string | number)[] = shuffle(Array.from(new Set(distractors)))
      .slice(0, 3);

    while (uniqueDistractors.length < 3) {
      uniqueDistractors.push(uniqueDistractors.length + 1);
    }

    return shuffle([...uniqueDistractors, word.meaning]);
  });

  const options = choices.map(choice =>
    typeof choice === 'number' ? t('quiz.fakeMeaning', { index: choice }) : choice
  );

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