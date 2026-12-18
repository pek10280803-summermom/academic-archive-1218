import { BookOpen, FileEdit } from 'lucide-react';

export default function Header({ activeTab, onTabChange }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              학술 자료 아카이브 &amp; 연구 노트
            </h1>
            <p className="text-xs text-slate-500">
              강의자료 · 논문 아카이브 및 아이디어 초고 관리
            </p>
          </div>
        </div>

        <nav className="flex gap-1.5 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => onTabChange('archive')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              activeTab === 'archive'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            연구 자료 목록
          </button>
          <button
            type="button"
            onClick={() => onTabChange('drafts')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              activeTab === 'drafts'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileEdit className="h-4 w-4" />
            아이디어 · 초고
          </button>
        </nav>
      </div>
    </header>
  );
}
