import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import Header from './components/Header';
import ArchiveView from './components/ArchiveView';
import DraftsView from './components/DraftsView';
import { SAMPLE_ARCHIVE_ITEMS, SAMPLE_DRAFTS } from './data/sampleArchive';
import { auth, db, googleProvider } from './firebase';
import { isAdminUser } from './utils/auth';

export default function App() {
  const [activeTab, setActiveTab] = useState('lectures');
  const [user, setUser] = useState(null);
  const [lectures, setLectures] = useState(SAMPLE_ARCHIVE_ITEMS);
  const [drafts, setDrafts] = useState(SAMPLE_DRAFTS);
  const [isLoadingDrafts, setIsLoadingDrafts] = useState(true);
  const [firestoreError, setFirestoreError] = useState('');

  const isAdmin = isAdminUser(user);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'lectures'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          setLectures(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      },
      () => {
        setLectures(SAMPLE_ARCHIVE_ITEMS);
      },
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'drafts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setDrafts(items);
        setFirestoreError('');
        setIsLoadingDrafts(false);
      },
      () => {
        setDrafts(SAMPLE_DRAFTS);
        setFirestoreError(
          'Firestore 보안 규칙 설정 전이거나 연결할 수 없어 샘플 데이터를 표시합니다.',
        );
        setIsLoadingDrafts(false);
      },
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google 로그인 실패:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('로그아웃 실패:', err);
    }
  };

  const handleAddLecture = async (payload) => {
    if (!isAdmin) return;
    await addDoc(collection(db, 'lectures'), {
      ...payload,
      createdAt: serverTimestamp(),
      authorEmail: user.email,
    });
  };

  const handleUpdateLecture = async (id, payload) => {
    if (!isAdmin) return;
    await updateDoc(doc(db, 'lectures', id), payload);
  };

  const handleDeleteLecture = async (id) => {
    if (!isAdmin) return;
    await deleteDoc(doc(db, 'lectures', id));
  };

  const handleAddDraft = async ({ title, content, tags }) => {
    if (!isAdmin) return;
    const today = new Date().toISOString().slice(0, 10);
    await addDoc(collection(db, 'drafts'), {
      title,
      content,
      tags,
      updatedAt: today,
      createdAt: serverTimestamp(),
      authorEmail: user.email,
    });
  };

  const handleUpdateDraft = async (id, { title, content, tags }) => {
    if (!isAdmin) return;
    const today = new Date().toISOString().slice(0, 10);
    await updateDoc(doc(db, 'drafts', id), {
      title,
      content,
      tags,
      updatedAt: today,
    });
  };

  const handleDeleteDraft = async (id) => {
    if (!isAdmin) return;
    await deleteDoc(doc(db, 'drafts', id));
  };

  return (
    <div
      className={`min-h-screen text-slate-800 transition-colors duration-300 ${
        activeTab === 'lectures' ? 'bg-[#f2faf6]' : 'design-theme bg-orange-50'
      }`}
    >
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        isAdmin={isAdmin}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {activeTab === 'lectures' ? (
          <ArchiveView
            items={lectures}
            isAdmin={isAdmin}
            onAdd={handleAddLecture}
            onUpdate={handleUpdateLecture}
            onDelete={handleDeleteLecture}
          />
        ) : (
          <DraftsView
            drafts={drafts}
            isAdmin={isAdmin}
            isLoading={isLoadingDrafts}
            error={firestoreError}
            onAdd={handleAddDraft}
            onUpdate={handleUpdateDraft}
            onDelete={handleDeleteDraft}
          />
        )}
      </main>
    </div>
  );
}
