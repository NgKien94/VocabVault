'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { AlertTriangle, BookOpenCheck, CheckCircle2, CirclePlay, RefreshCcw, Sparkles, Target, Trophy, X } from 'lucide-react';
import { useTranslation } from '@/components/LocaleProvider';
import { apiFetch } from '@/lib/apiFetch';
import { IWord } from '@/types';
import MultipleChoice from '@/components/MultipleChoice';
import FlashcardReview from '@/components/FlashcardReview';
import Matching from '@/components/Matching';
import styles from './page.module.css';

type ReviewType = 'multiple-choice' | 'flashcard' | 'matching';

interface SessionResult {
  wordId: string;
  word: string;
  correct: boolean;
}

function pickRandomType(words: IWord[]): ReviewType {
  const types: ReviewType[] = ['multiple-choice', 'flashcard'];
  if (words.length >= 4) {
    types.push('matching');
  }
  return types[Math.floor(Math.random() * types.length)];
}

export default function ReviewPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const folderId = params.folderId as string;
  const mode = (searchParams.get('mode') || 'all') as 'all' | 'incorrect';
  const { t } = useTranslation();

  const [words, setWords] = useState<IWord[]>([]);
  const [allWords, setAllWords] = useState<IWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [queue, setQueue] = useState<IWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reviewType, setReviewType] = useState<ReviewType>('flashcard');
  const [results, setResults] = useState<SessionResult[]>([]);
  const [finished, setFinished] = useState(false);
  const [matchGroup, setMatchGroup] = useState<IWord[]>([]);

  const setupReviewQueue = useCallback((nextQueue: IWord[]) => {
    const type = pickRandomType(nextQueue);
    setReviewType(type);
    if (type === 'matching') {
      setMatchGroup(nextQueue.slice(0, Math.min(4, nextQueue.length)).sort(() => Math.random() - 0.5));
    } else {
      setMatchGroup([]);
    }
  }, []);

  const fetchWords = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [targetWords, allWordsData] = await Promise.all([
        apiFetch<IWord[]>(`/api/words?folderId=${folderId}${mode === 'incorrect' ? '&mode=incorrect' : ''}`),
        apiFetch<IWord[]>('/api/words'),
      ]);
      setWords(targetWords);
      setAllWords(allWordsData);

      const shuffled = [...targetWords].sort(() => Math.random() - 0.5);
      setQueue(shuffled);
      setupReviewQueue(shuffled);
    } catch (err) {
      console.error(err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [folderId, mode, setupReviewQueue]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchWords();
  }, [fetchWords]);

  const updateWordStatus = async (wordId: string, isIncorrect: boolean) => {
    try {
      await apiFetch(`/api/words/${wordId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isIncorrect }),
      });
    } catch (err) {
      console.error(err);
      setSaveError(true);
      setTimeout(() => setSaveError(false), 3000);
    }
  };

  const handleAnswer = async (wordId: string, correct: boolean) => {
    const word = queue[currentIndex];
    setResults(prev => [...prev, { wordId, word: word.word, correct }]);

    if (!correct) {
      await updateWordStatus(wordId, true);
    } else if (mode === 'incorrect' && correct) {
      await updateWordStatus(wordId, false);
    }

    goNext();
  };

  const handleMatchResult = async (matchResults: { wordId: string; correct: boolean }[]) => {
    const newResults: SessionResult[] = [];
    for (const r of matchResults) {
      const w = matchGroup.find(item => item._id === r.wordId);
      newResults.push({ wordId: r.wordId, word: w?.word || '', correct: r.correct });

      if (!r.correct) {
        await updateWordStatus(r.wordId, true);
      } else if (mode === 'incorrect' && r.correct) {
        await updateWordStatus(r.wordId, false);
      }
    }
    setResults(prev => [...prev, ...newResults]);

    const newIndex = currentIndex + matchGroup.length;
    if (newIndex >= queue.length) {
      setFinished(true);
    } else {
      setCurrentIndex(newIndex);
      const remaining = queue.slice(newIndex);
      setupReviewQueue(remaining);
    }
  };

  const goNext = () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex >= queue.length) {
      setFinished(true);
    } else {
      setCurrentIndex(nextIndex);
      const remaining = queue.slice(nextIndex);
      setupReviewQueue(remaining);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', flexDirection: 'column', gap: 16 }}>
      <div className="loading-spinner" />
      <p style={{ color: 'var(--text-muted)' }}>{t('review.preparing')}</p>
    </div>
  );

  if (loadError) {
    return (
      <div className={styles.errorPage}>
        <div className={styles.errorIcon}><AlertTriangle size={48} /></div>
        <h2>{t('folder.toastLoadError')}</h2>
        <Link href={`/folder/${folderId}`} className="btn-primary">{t('review.backToFolder')}</Link>
      </div>
    );
  }

  const saveErrorToast = saveError && (
    <div className="toast-container">
      <div className="toast error"><X size={16} /> {t('folder.toastSaveError')}</div>
    </div>
  );

  if (words.length < 4 && mode === 'all') {
    return (
      <div className={styles.errorPage}>
        <div className={styles.errorIcon}><AlertTriangle size={48} /></div>
        <h2>{t('review.notEnough')}</h2>
        <p>{t('review.notEnoughText')}</p>
        <Link href={`/folder/${folderId}`} className="btn-primary">{t('review.backToFolder')}</Link>
      </div>
    );
  }

  if (words.length === 0 && mode === 'incorrect') {
    return (
      <div className={styles.errorPage}>
        <div className={styles.errorIcon}><CheckCircle2 size={48} /></div>
        <h2>{t('review.allZeroTitle')}</h2>
        <p>{t('review.allZeroText')}</p>
        <Link href={`/folder/${folderId}`} className="btn-primary">{t('review.back')}</Link>
      </div>
    );
  }

  if (finished) {
    const correct = results.filter(r => r.correct).length;
    const total = results.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    
    return (
      <div className={styles.resultPage}>
        {saveErrorToast}
        <div className={styles.resultCard}>
          <div className={styles.resultEmoji}>{pct >= 80 ? <Trophy size={52} /> : pct >= 50 ? <Target size={52} /> : <BookOpenCheck size={52} />}</div>
          <h2 className={styles.resultTitle}>{t('review.finished')}</h2>
          <div className={styles.scoreCard}>
            <span className={styles.scoreNum}>{pct}%</span>
            <span className={styles.scoreLabel}>{t('review.accuracy')}</span>
          </div>
          <div className={styles.scoreSub}>{t('review.correctOf', { correct, total })}</div>
          
          <div className={styles.resultList}>
            {results.map((r, i) => (
              <div key={i} className={`${styles.resultItem} ${r.correct ? styles.resultCorrect : styles.resultWrong}`}>
                <span>{r.correct ? <CheckCircle2 size={16} /> : <X size={16} />}</span>
                <span>{r.word}</span>
              </div>
            ))}
          </div>
          
          <div className={styles.resultActions}>
            <Link href={`/folder/${folderId}`} className="btn-secondary">{t('review.backToFolderShort')}</Link>
            <button className="btn-primary" onClick={() => {
              setFinished(false);
              setResults([]);
              setCurrentIndex(0);
              const shuffled = [...words].sort(() => Math.random() - 0.5);
              setQueue(shuffled);
              setupReviewQueue(shuffled);
            }}>
              <RefreshCcw size={16} /> {t('review.reviewAgain')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentWord = queue[currentIndex];
  const progress = queue.length > 0 ? Math.round((currentIndex / queue.length) * 100) : 0;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Link href={`/folder/${folderId}`} className={styles.exitBtn}><X size={15} /> {t('review.exit')}</Link>
        <div className={styles.progressWrapper}>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${progress}%` }} />
          </div>
          <span className={styles.progressText}>{currentIndex} / {queue.length}</span>
        </div>
        <div className={styles.modeTag}>{mode === 'incorrect' ? <><Sparkles size={14} /> {t('review.incorrectMode')}</> : <><CirclePlay size={14} /> {t('review.practiceMode')}</>}</div>
      </div>

      <main className={styles.main}>
        <div className={styles.typeLabel}>
          {reviewType === 'multiple-choice' && <><Target size={14} /> {t('review.modeLabel')}</>}
          {reviewType === 'flashcard' && <><BookOpenCheck size={14} /> {t('review.flashcard')}</>}
          {reviewType === 'matching' && <><Sparkles size={14} /> {t('review.matching')}</>}
        </div>

        {reviewType === 'multiple-choice' && currentWord && (
          <MultipleChoice
            key={`mc-${currentWord._id}`}
            word={currentWord}
            allWords={allWords}
            onAnswer={handleAnswer}
          />
        )}

        {reviewType === 'flashcard' && currentWord && (
          <FlashcardReview
            key={`fc-${currentWord._id}`}
            word={currentWord}
            onAnswer={handleAnswer}
          />
        )}

        {reviewType === 'matching' && matchGroup.length > 0 && (
          <Matching
            key={`match-${currentIndex}`}
            words={matchGroup}
            onComplete={handleMatchResult}
          />
        )}
      </main>
      {saveErrorToast}
    </div>
  );
}