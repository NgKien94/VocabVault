'use client';

import { useState, useCallback } from 'react';
import { Check } from 'lucide-react';
import { useTranslation } from '@/components/LocaleProvider';
import { IWord } from '@/types';
import styles from './Matching.module.css';

interface Props {
  words: IWord[];
  onComplete: (results: { wordId: string; correct: boolean }[]) => void;
}

type MatchItem = {
  id: string;
  text: string;
  type: 'word' | 'meaning';
  wordId: string;
};

export default function Matching({ words, onComplete }: Props) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<MatchItem | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrongPair, setWrongPair] = useState<string[]>([]);
  const [results, setResults] = useState<{ wordId: string; correct: boolean }[]>([]);
  const [allDone, setAllDone] = useState(false);

  const wordItems: MatchItem[] = words.map(w => ({ id: `w-${w._id}`, text: w.word, type: 'word', wordId: w._id }));
  const meaningItems: MatchItem[] = words.map(w => ({ id: `m-${w._id}`, text: w.meaning, type: 'meaning', wordId: w._id }));

  const [shuffledWords] = useState(() => [...wordItems].sort(() => Math.random() - 0.5));
  const [shuffledMeanings] = useState(() => [...meaningItems].sort(() => Math.random() - 0.5));

  const handleSelect = useCallback((item: MatchItem) => {
    if (matched.has(item.wordId) || allDone) return;
    if (wrongPair.length > 0) {
      setWrongPair([]);
      setSelected(null);
      return;
    }

    if (!selected) {
      setSelected(item);
      return;
    }

    if (selected.id === item.id) {
      setSelected(null);
      return;
    }

    if (selected.type === item.type) {
      setSelected(item);
      return;
    }

    const correct = selected.wordId === item.wordId;
    const wordId = selected.type === 'word' ? selected.wordId : item.wordId;

    if (correct) {
      const newMatched = new Set(matched);
      newMatched.add(wordId);
      // Từ đã ghép sai trước đó giữ nguyên kết quả sai, không ghi thêm
      const newResults = results.some(r => r.wordId === wordId)
        ? results
        : [...results, { wordId, correct: true }];
      setMatched(newMatched);
      setResults(newResults);
      setSelected(null);

      if (newMatched.size === words.length) {
        setAllDone(true);
        setTimeout(() => onComplete(newResults), 600);
      }
    } else {
      setWrongPair([selected.id, item.id]);
      const alreadyTracked = results.some(r => r.wordId === wordId);
      const newResults = alreadyTracked 
        ? results.map(r => r.wordId === wordId ? { wordId, correct: false } : r)
        : [...results, { wordId, correct: false }];
        
      setResults(newResults);
      setTimeout(() => {
        setWrongPair([]);
        setSelected(null);
      }, 900);
    }
  }, [selected, matched, wrongPair, results, words.length, onComplete, allDone]);

  const getItemClass = (item: MatchItem): string => {
    let cls = styles.item;
    if (matched.has(item.wordId)) return `${cls} ${styles.matched}`;
    if (selected?.id === item.id) cls += ` ${styles.selected}`;
    if (wrongPair.includes(item.id)) cls += ` ${styles.wrong}`;
    return cls;
  };

  return (
    <div className={styles.container}>
      <p className={styles.instructions}>{t('review.matchingPrompt')}</p>
      <div className={styles.grid}>
        <div className={styles.column}>
          <p className={styles.colLabel}>{t('review.matchingWordColumn')}</p>
          {shuffledWords.map(item => (
            <button 
              key={item.id} 
              className={getItemClass(item)} 
              onClick={() => handleSelect(item)} 
              disabled={matched.has(item.wordId)}
            >
              {matched.has(item.wordId) && <span className={styles.checkIcon}><Check size={14} strokeWidth={3} /></span>}
              {item.text}
            </button>
          ))}
        </div>
        <div className={styles.column}>
          <p className={styles.colLabel}>{t('review.matchingMeaningColumn')}</p>
          {shuffledMeanings.map(item => (
            <button 
              key={item.id} 
              className={getItemClass(item)} 
              onClick={() => handleSelect(item)} 
              disabled={matched.has(item.wordId)}
            >
              {matched.has(item.wordId) && <span className={styles.checkIcon}><Check size={14} strokeWidth={3} /></span>}
              {item.text}
            </button>
          ))}
        </div>
      </div>
      <p className={styles.progress}>{t('review.matchingProgress', { matched: matched.size, total: words.length })}</p>
    </div>
  );
}