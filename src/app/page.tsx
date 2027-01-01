'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, FolderArchive, FolderOpen, FolderPlus, PencilLine, Settings, Trash2, XCircle } from 'lucide-react';
import { useTranslation } from '@/components/LocaleProvider';
import { IFolder } from '@/types';
import styles from './page.module.css';

export default function HomePage() {
  const { t } = useTranslation();
  const [folders, setFolders] = useState<IFolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFolder, setEditingFolder] = useState<IFolder | null>(null);
  const [folderName, setFolderName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [wordCounts, setWordCounts] = useState<Record<string, number>>({});
  const [incorrectCounts, setIncorrectCounts] = useState<Record<string, number>>({});

  const showToast = useCallback((msgKey: string, type: 'success' | 'error') => {
    setToast({ msg: t(msgKey), type });
    setTimeout(() => setToast(null), 3000);
  },[t])

  const fetchFolders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/folders');
      const data = await res.json();
      setFolders(data);
    } catch (err) {
      console.error(err);
      showToast('home.toastFetchError', 'error');
    } finally {
      setLoading(false);
    }
  }, [ showToast]);

  const fetchCounts = useCallback(async (folderList: IFolder[]) => {
    const counts: Record<string, number> = {};
    const incorrects: Record<string, number> = {};
    await Promise.all(
      folderList.map(async (f) => {
        try {
          const res = await fetch(`/api/words?folderId=${f._id}`);
          const words = await res.json();
          counts[f._id] = words.length;
          incorrects[f._id] = words.filter((w: { isIncorrect: boolean }) => w.isIncorrect).length;
        } catch (err) {
          console.error(err);
        }
      })
    );
    setWordCounts(counts);
    setIncorrectCounts(incorrects);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchFolders();
  }, [fetchFolders]);

  useEffect(() => {
    if (folders.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void fetchCounts(folders);
    }
  }, [folders, fetchCounts]);

  const openCreate = () => {
    setEditingFolder(null);
    setFolderName('');
    setShowModal(true);
  };

  const openEdit = (e: React.MouseEvent, folder: IFolder) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingFolder(folder);
    setFolderName(folder.name);
    setShowModal(true);
  };

  const handleDeleteClick = (e: React.MouseEvent, folder: IFolder) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteTarget({ id: folder._id, name: folder.name });
  };

  const confirmDeleteFolder = async () => {
    if (!deleteTarget) return;
    try {
      await fetch(`/api/folders/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      showToast('home.toastDelete', 'success');
      void fetchFolders();
    } catch {
      setDeleteTarget(null);
      showToast('home.toastDeleteError', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    setSubmitting(true);
    try {
      if (editingFolder) {
        await fetch(`/api/folders/${editingFolder._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: folderName }),
        });
        showToast('home.toastUpdate', 'success');
      } else {
        await fetch('/api/folders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: folderName }),
        });
        showToast('home.toastCreate', 'success');
      }
      setShowModal(false);
      void fetchFolders();
    } catch {
      showToast('home.toastSaveError', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className="container">
          <div className={styles.headerInner}>
            <div className={styles.logo}>
              <div>
                <h1 className={styles.logoTitle}>VocabVault</h1>
                <p className={styles.logoSub}>{t('home.logoSubtitle')}</p>
              </div>
            </div>
            <div className={styles.headerActions}>
              <button className="btn-primary" onClick={openCreate}>
                <FolderPlus size={16} /> {t('home.createFolder')}
              </button>
              <Link href="/settings" className={styles.settingsButton} aria-label={t('home.settings')}>
                <Settings size={18} />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>{t('home.myFolders')}</h2>
          <p className={styles.sectionSub}>{t('home.folderCount', { count: folders.length })}</p>
        </div>

        {loading ? (
          <div className={styles.loadingState}>
            <div className="loading-spinner" />
            <p>{t('home.loading')}</p>
          </div>
        ) : folders.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}><FolderArchive size={56} /></div>
            <h3>{t('home.emptyTitle')}</h3>
            <p>{t('home.emptyDescription')}</p>
            <button className="btn-primary" onClick={openCreate}>
              <FolderPlus size={16} /> {t('home.createFolder')}
            </button>
          </div>
        ) : (
          <div className={styles.grid}>
            {folders.map((folder) => (
              <Link key={folder._id} href={`/folder/${folder._id}`} className={styles.card}>
                <div className={styles.cardTop}>
                  <div className={styles.cardIcon}><FolderOpen size={28} /></div>
                  <div className={styles.cardActions}>
                    <button className={styles.iconBtn} onClick={(e) => openEdit(e, folder)} title={t('home.edit')}>
                      <PencilLine size={14} />
                    </button>
                    <button className={styles.iconBtnDanger} onClick={(e) => handleDeleteClick(e, folder)} title={t('home.delete')}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <h3 className={styles.cardName}>{folder.name}</h3>
                <div className={styles.cardStats}>
                  <span className={styles.stat}>
                    <span className={styles.statNum}>{wordCounts[folder._id] ?? '0'}</span>
                    <span className={styles.statLabel}>{t('home.words')}</span>
                  </span>
                  {(incorrectCounts[folder._id] ?? 0) > 0 && (
                    <span className={`${styles.stat} ${styles.statIncorrect}`}>
                      <span className={styles.statNum}>{incorrectCounts[folder._id]}</span>
                      <span className={styles.statLabel}>{t('home.needReview')}</span>
                    </span>
                  )}
                </div>
                <div className={styles.cardArrow}><ArrowRight size={18} /></div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2>{editingFolder ? t('home.modalEditTitle') : t('home.modalCreateTitle')}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: 24 }}>
                <label>{t('home.folderName')}</label>
                <input
                  className="form-control"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder={t('home.folderPlaceholder')}
                  autoFocus
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>{t('common.cancel')}</button>
                <button type="submit" className="btn-primary" disabled={submitting || !folderName.trim()}>
                  {submitting ? '...' : (editingFolder ? t('common.update') : t('common.create'))}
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
            <h2>{t('home.confirmDeleteTitle')}</h2>
            <p>
              {t('home.confirmDeleteText').split('{name}')[0]}
              <strong>{deleteTarget.name}</strong>
              {t('home.confirmDeleteText').split('{name}')[1]}
            </p>
            <div className="confirm-actions">
              <button type="button" className="btn-secondary" onClick={() => setDeleteTarget(null)}>
                {t('common.cancel')}
              </button>
              <button type="button" className="btn-danger" onClick={confirmDeleteFolder}>
                {t('home.deleteFolder')}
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