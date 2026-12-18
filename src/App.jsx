import { useState } from 'react';
import Header from './components/Header';
import ArchiveView from './components/ArchiveView';
import DraftsView from './components/DraftsView';
import { SAMPLE_ARCHIVE_ITEMS, SAMPLE_DRAFTS } from './data/sampleArchive';

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [drafts, setDrafts] = useState(SAMPLE_DRAFTS);

  const handleAddDraft = ({ title, content, tags }) => {
    const today = new Date().toISOString().slice(0, 10);
    const newDraft = {
      id: `draft-${Date.now()}`,
      title,
      content,
      tags,
      updatedAt: today,
    };
    setDrafts((prev) => [newDraft, ...prev]);
  };

  const handleUpdateDraft = (id, { title, content, tags }) => {
    const today = new Date().toISOString().slice(0, 10);
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, title, content, tags, updatedAt: today } : d,
      ),
    );
  };

  const handleDeleteDraft = (id) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {activeTab === 'archive' ? (
          <ArchiveView items={SAMPLE_ARCHIVE_ITEMS} />
        ) : (
          <DraftsView
            drafts={drafts}
            onAdd={handleAddDraft}
            onUpdate={handleUpdateDraft}
            onDelete={handleDeleteDraft}
          />
        )}
      </main>
    </div>
  );
}
