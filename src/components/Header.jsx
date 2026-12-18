import { BookOpen, Layers, LogIn, LogOut, ShieldCheck } from 'lucide-react';

export default function Header({
  activeTab,
  onTabChange,
  user,
  isAdmin,
  onLogin,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-teal-100 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-sky-500 text-white shadow-sm">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              강의자료 &amp; 교안 설계 아카이브
            </h1>
            <p className="text-xs text-slate-500">
              진행 중 강의자료 관리 및 수업교안 설계 중간 산출물
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <nav className="flex gap-1.5 rounded-xl bg-slate-100/80 p-1">
            <button
              type="button"
              onClick={() => onTabChange('lectures')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                activeTab === 'lectures'
                  ? 'bg-emerald-50 text-emerald-800 shadow-sm ring-1 ring-emerald-200/70'
                  : 'text-slate-600 hover:text-emerald-700'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              진행 중 강의자료
            </button>
            <button
              type="button"
              onClick={() => onTabChange('design')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                activeTab === 'design'
                  ? 'bg-orange-50 text-orange-800 shadow-sm ring-1 ring-orange-200/70'
                  : 'text-slate-600 hover:text-orange-700'
              }`}
            >
              <Layers className="h-4 w-4" />
              교안 설계 · 산출물
            </button>
          </nav>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                {isAdmin && (
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                )}
                <span className="max-w-[140px] truncate font-medium text-slate-700">
                  {user.email}
                </span>
                {isAdmin && (
                  <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    관리자
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                로그아웃
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-700"
            >
              <LogIn className="h-3.5 w-3.5" />
              Google 로그인
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
