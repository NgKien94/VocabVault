'use client';
/* eslint-disable @next/next/no-img-element */

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, BrainCircuit, CheckCircle2, ChevronDown, ClipboardPaste, NotebookPen, PencilLine, Plus, PlusCircle, Sparkles, Trash2, X, XCircle } from 'lucide-react';
import { useTranslation } from '@/components/LocaleProvider';
import { apiFetch, ApiError } from '@/lib/apiFetch';
import { IFolder, IWord } from '@/types';
import styles from './page.module.css';

const DEFAULT_FORM = {
  word: '',
  partOfSpeech: 'noun',
  meaning: '',
  imageUrl: '',
  examples: [''],
};

export default function FolderPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { t } = useTranslation();

  const POS_OPTIONS = [
    { value: 'noun', label: t('folder.pos.noun') },
    { value: 'verb', label: t('folder.pos.verb') },
    { value: 'adjective', label: t('folder.pos.adjective') },
    { value: 'adverb', label: t('folder.pos.adverb') },
    { value: 'preposition', label: t('folder.pos.preposition') },
    { value: 'conjunction', label: t('folder.pos.conjunction') },
    { value: 'interjection', label: t('folder.pos.interjection') },
    { value: 'other', label: t('folder.pos.other') }
  ];

  const [folder, setFolder] = useState<IFolder | null>(null);
  const [words, setWords] = useState<IWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingWord, setEditingWord] = useState<IWord | null>(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; word: string } | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [pasteError, setPasteError] = useState('');
  const [isPosMenuOpen, setIsPosMenuOpen] = useState(false);
  const pasteAreaRef = useRef<HTMLDivElement>(null);
  const posMenuRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [folderResult, wordsResult] = await Promise.allSettled([
        apiFetch<IFolder>(`/api/folders/${id}`),
        apiFetch<IWord[]>(`/api/words?folderId=${id}`),
      ]);
      if (folderResult.status === 'rejected') {
        if (folderResult.reason instanceof ApiError) {
          router.push('/');
          return;
        }
        throw folderResult.reason;
      }
      setFolder(folderResult.value);
      if (wordsResult.status === 'rejected') throw wordsResult.reason;
      setWords(wordsResult.value);
    } catch (err) {
      console.error(err);
      showToast(t('folder.toastLoadError'), 'error');
    } finally {
      setLoading(false);
    }
  }, [id, router, t]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (posMenuRef.current && !posMenuRef.current.contains(event.target as Node)) {
        setIsPosMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const openCreate = () => {
    setEditingWord(null);
    setForm(DEFAULT_FORM);
    setPasteError('');
    setShowModal(true);
  };

  const openEdit = (e: React.MouseEvent, word: IWord) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingWord(word);
    setForm({
      word: word.word,
      partOfSpeech: word.partOfSpeech,
      meaning: word.meaning,
      imageUrl: word.image || '',
      examples: word.examples && word.examples.length > 0 ? word.examples : [''],
    });
    setPasteError('');
    setShowModal(true);
  };

  const handleDeleteClick = (e: React.MouseEvent, word: IWord) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteTarget({ id: word._id, word: word.word });
  };

  const confirmDeleteWord = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/api/words/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      showToast(t('folder.toastDeleteSuccess'), 'success');
      void fetchData();
    } catch {
      showToast(t('folder.toastDeleteError'), 'error');
    }
  };

  const addExample = () => setForm(f => ({ ...f, examples: [...f.examples, ''] }));
  const removeExample = (i: number) => setForm(f => ({ ...f, examples: f.examples.filter((_, idx) => idx !== i) }));
  const updateExample = (i: number, val: string) =>
    setForm(f => ({ ...f, examples: f.examples.map((e, idx) => idx === i ? val : e) }));

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = e.clipboardData.items;
    let foundImage = false;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        foundImage = true;
        const file = item.getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => {
            setForm(f => ({ ...f, imageUrl: ev.target?.result as string }));
            setPasteError('');
            showToast(t('folder.pasteSuccess'), 'success');
          };
          reader.readAsDataURL(file);
          return;
        }
      }
    }
    if (!foundImage) {
      setPasteError(t('folder.pasteNoImage'));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.word.trim() || !form.meaning.trim()) {
      showToast(t('folder.toastRequired'), 'error');
      return;
    }
    setSubmitting(true);
    const payload = {
      word: form.word.trim(),
      partOfSpeech: form.partOfSpeech,
      meaning: form.meaning.trim(),
      image: form.imageUrl,
      examples: form.examples.filter(ex => ex.trim() !== ''),
      folderId: id,
    };
    try {
      if (editingWord) {
        await apiFetch(`/api/words/${editingWord._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        showToast(t('folder.toastUpdated'), 'success');
      } else {
        await apiFetch('/api/words', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        showToast(t('folder.toastSaved'), 'success');
      }
      setShowModal(false);
      void fetchData();
    } catch {
      showToast(t('folder.toastSaveError'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFlip = (wordId: string) => {
    setFlippedCards(prev => {
      const next = new Set(prev);
      if (next.has(wordId)) next.delete(wordId);
      else next.add(wordId);
      return next;
    });
  };

  const incorrectCount = words.filter(w => w.isIncorrect).length;
  const selectedPartOfSpeech = POS_OPTIONS.find(option => option.value === form.partOfSpeech) ?? POS_OPTIONS[0];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', flexDirection: 'column', gap: 16 }}>
        <div className="loading-spinner" />
        <p style={{ color: 'var(--text-muted)' }}>{t('folder.loading')}</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className="container">
          <div className={styles.headerInner}>
            <div className={styles.headerLeft}>
              <Link href="/" className={styles.backBtn}><ArrowLeft size={16} /> {t('folder.back')}</Link>
              <div>
                <h1 className={styles.folderTitle}>{folder?.name}</h1>
                <p className={styles.folderSub}>
                  {t('folder.wordCount', { count: words.length })}{incorrectCount > 0 ? ` · ${t('folder.needReviewCount', { count: incorrectCount })}` : ''}
                </p>
              </div>
            </div>
            <div className={styles.headerActions}>
              {words.length >= 4 ? (
                <>
                  <Link href={`/review/${id}?mode=all`} className="btn-secondary">
                    <BrainCircuit size={16} /> {t('folder.reviewRandom')}
                  </Link>
                  {incorrectCount > 0 && (
                    <Link href={`/review/${id}?mode=incorrect`} className={styles.btnIncorrect}>
                      <Sparkles size={16} /> {t('folder.reviewIncorrect')} ({incorrectCount})
                    </Link>
                  )}
                </>
              ) : null}
              <button className="btn-primary" onClick={openCreate}>
                <Plus size={16} /> {t('folder.addWord')}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container">
        {words.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}><NotebookPen size={52} /></div>
            <h3>{t('folder.emptyTitle')}</h3>
            <p>{t('folder.emptyDescription')}</p>
            <button className="btn-primary" onClick={openCreate}>
              <PlusCircle size={16} /> {t('folder.firstWord')}
            </button>
          </div>
        ) : (
          <>
            {words.length < 4 && (
              <div className={styles.warningBanner}>
                <AlertTriangle size={16} /> {t('folder.warningNeedWords')}
              </div>
            )}
            <div className={styles.cardGrid}>
              {words.map((word) => (
                <div 
                  key={word._id} 
                  className={`${styles.flashcard} ${flippedCards.has(word._id) ? styles.flipped : ''}`} 
                  onClick={() => toggleFlip(word._id)}
                >
                  <div className={styles.flashcardInner}>
                    <div className={styles.flashcardFront}>
                      {word.isIncorrect && (
                        <span className={styles.incorrectDot} title={t('folder.incorrectBadge')}>!</span>
                      )}
                      <div className={styles.wordText}>{word.word}</div>
                      <p className={styles.flipHint}>{t('folder.flipHint')}</p>
                      <div className={styles.cardActions} onClick={(e) => e.stopPropagation()}>
                        <button className={styles.iconBtn} onClick={(e) => openEdit(e, word)} title={t('folder.edit')}>
                          <PencilLine size={14} />
                        </button>
                        <button className={styles.iconBtnDanger} onClick={(e) => handleDeleteClick(e, word)} title={t('folder.delete')}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    
                    <div className={styles.flashcardBack}>
                      <div className={styles.cardBackTop}>
                        <span className={`badge badge-${word.partOfSpeech}`}>{word.partOfSpeech}</span>
                        {word.isIncorrect && <span className={styles.incorrectText}>{t('folder.incorrect')}</span>}
                      </div>

                      {word.image && (
                        <div className={styles.wordImg}>
                          <img src={word.image} alt={word.word} />
                        </div>
                      )}

                      <div className={styles.meaning}>{word.meaning}</div>

                      {word.examples && word.examples.length > 0 && (
                        <div className={styles.examples}>
                          {word.examples.map((ex, i) => (
                            <p key={i} className={styles.example}>&ldquo;{ex}&rdquo;</p>
                          ))}
                        </div>
                      )}

                      <p className={styles.flipHintBack}>{t('folder.flipBackHint')}</p>
                      <div className={styles.cardActions} onClick={(e) => e.stopPropagation()}>
                        <button className={styles.iconBtn} onClick={(e) => openEdit(e, word)} title={t('folder.edit')}>
                          <PencilLine size={14} />
                        </button>
                        <button className={styles.iconBtnDanger} onClick={(e) => handleDeleteClick(e, word)} title={t('folder.delete')}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2>{editingWord ? t('folder.modalEditTitle') : t('folder.modalAddTitle')}</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className={styles.formRow}>
                <div className="form-group" style={{ flex: 2 }}>
                  <label>{t('folder.fieldWord')} *</label>
                  <input 
                    className="form-control" 
                    value={form.word} 
                    onChange={e => setForm(f => ({ ...f, word: e.target.value }))} 
                    placeholder={t('folder.wordPlaceholder')} 
                    required 
                    autoFocus
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>{t('folder.fieldPartOfSpeech')} *</label>
                  <div ref={posMenuRef} className={styles.partOfSpeechSelectWrap}>
                    <button
                      type="button"
                      className={`${styles.partOfSpeechSelect} ${isPosMenuOpen ? styles.partOfSpeechSelectOpen : ''}`}
                      onClick={() => setIsPosMenuOpen(prev => !prev)}
                      aria-expanded={isPosMenuOpen}
                      aria-haspopup="listbox"
                    >
                      <span>{selectedPartOfSpeech.label}</span>
                      <ChevronDown size={16} className={`${styles.selectIcon} ${isPosMenuOpen ? styles.selectIconOpen : ''}`} />
                    </button>

                    {isPosMenuOpen && (
                      <div className={styles.posDropdown} role="listbox" aria-label={t('folder.fieldPartOfSpeech')}>
                        {POS_OPTIONS.map(option => (
                          <button
                            key={option.value}
                            type="button"
                            className={`${styles.posOption} ${form.partOfSpeech === option.value ? styles.posOptionActive : ''}`}
                            onClick={() => {
                              setForm(f => ({ ...f, partOfSpeech: option.value }));
                              setIsPosMenuOpen(false);
                            }}
                            role="option"
                            aria-selected={form.partOfSpeech === option.value}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>{t('folder.fieldMeaning')} *</label>
                <input 
                  className="form-control" 
                  value={form.meaning} 
                  onChange={e => setForm(f => ({ ...f, meaning: e.target.value }))} 
                  placeholder={t('folder.meaningPlaceholder')} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>{t('folder.fieldImage')}</label>
                <input 
                  className="form-control" 
                  value={form.imageUrl} 
                  onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} 
                  placeholder={t('folder.imagePlaceholder')} 
                />
              </div>

              <div className="form-group">
                <label>{t('folder.fieldImagePaste')}</label>
                <div
                  ref={pasteAreaRef}
                  className={styles.pasteArea}
                  onPaste={handlePaste}
                  tabIndex={0}
                >
                  {form.imageUrl && form.imageUrl.startsWith('data:') ? (
                    <div className={styles.previewImageContainer}>
                      <img src={form.imageUrl} alt="preview" className={styles.previewImage} />
                      <button type="button" className={styles.removeImageBtn} onClick={() => setForm(f => ({ ...f, imageUrl: '' }))}>
                        <X size={12} /> {t('folder.removeImage')}
                      </button>
                    </div>
                  ) : (
                    <span><ClipboardPaste size={14} /> {t('folder.pastePrompt')}</span>
                  )}
                </div>
                {pasteError && <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: 4 }}>{pasteError}</p>}
              </div>

              <div className="form-group">
                <label>{t('folder.fieldExamples')}</label>
                {form.examples.map((ex, i) => (
                  <div key={i} className={styles.exampleInputRow}>
                    <input
                      className="form-control"
                      value={ex}
                      onChange={e => updateExample(i, e.target.value)}
                      placeholder={t('folder.examplePlaceholder', { index: i + 1 })}
                    />
                    {form.examples.length > 1 && (
                      <button type="button" className="btn-danger" style={{ padding: '12px 14px', flexShrink: 0 }} onClick={() => removeExample(i)}>
                        <X size={14} />
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" className="btn-secondary" style={{ marginTop: 4, alignSelf: 'flex-start' }} onClick={addExample}>
                  <Plus size={14} /> {t('folder.addExample')}
                </button>
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>{t('folder.cancel')}</button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? t('folder.saving') : (editingWord ? t('folder.update') : t('folder.save'))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal-box confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-icon">
              <Trash2 size={24} />
            </div>
            <h2>{t('folder.deleteTitle')}</h2>
            <p dangerouslySetInnerHTML={{ __html: t('folder.deleteText', { word: deleteTarget.word }) }} />
            <div className="confirm-actions">
              <button type="button" className="btn-secondary" onClick={() => setDeleteTarget(null)}>
                {t('common.cancel')}
              </button>
              <button type="button" className="btn-danger" onClick={confirmDeleteWord}>
                {t('folder.deleteWord')}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast-container">
          <div className={`toast ${toast.type}`}>
            {toast.type === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />} {toast.msg}
          </div>
        </div>
      )}
    </div>
  );
}