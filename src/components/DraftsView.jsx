import { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  FileText,
  Check,
  X,
  Lock,
} from 'lucide-react';

const EMPTY_FORM = { title: '', content: '', tagsText: '' };

export default function DraftsView({
  drafts,
  isAdmin,
  isLoading,
  error,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openNewForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsFormOpen(true);
  };

  const openEditForm = (draft) => {
    setEditingId(draft.id);
    setForm({
      title: draft.title,
      content: draft.content,
      tagsText: (draft.tags || []).join(', '),
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = form.title.trim();
    const trimmedContent = form.content.trim();
    if (!trimmedTitle || !trimmedContent || !isAdmin) return;

    const tags = form.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    setIsSubmitting(true);
    try {
      if (editingId) {
        await onUpdate(editingId, {
          title: trimmedTitle,
          content: trimmedContent,
          tags,
        });
      } else {
        await onAdd({
          title: trimmedTitle,
          content: trimmedContent,
          tags,
        });
      }
      closeForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            수업교안 설계 · 중간 산출물
          </h2>
          <p className="text-xs text-slate-500">
            {isAdmin
              ? '아직 수업 전인 교안 아이디어와 중간 산출물을 자유롭게 작성·수정·삭제할 수 있습니다.'
              : '수업교안 설계 과정의 중간 산출물을 열람할 수 있습니다. (작성·수정은 관리자 전용)'}
          </p>
        </div>

        {isAdmin ? (
          !isFormOpen && (
            <button
              type="button"
              onClick={openNewForm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />새 초고 작성
            </button>
          )
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
            <Lock className="h-3.5 w-3.5" />
            읽기 전용 모드
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error}
        </div>
      )}

      {isAdmin && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              {editingId ? '초고 수정하기' : '새 아이디어 · 초고 작성'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              제목
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="예: 2026학년도 1학기 AI 교수법 세미나 기획안"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              내용
            </label>
            <textarea
              required
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="핵심 아이디어나 초고 내용을 입력하세요..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              태그 (쉼표로 구분)
            </label>
            <input
              type="text"
              value={form.tagsText}
              onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
              placeholder="예: 교수법, 워크숍, 초안"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              {isSubmitting
                ? '저장 중...'
                : editingId
                  ? '수정 완료'
                  : '저장하기'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-500">
          데이터를 불러오는 중입니다...
        </div>
      ) : drafts.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {drafts.map((draft) => (
            <article
              key={draft.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="mb-2 flex items-start justify-between gap-3">
                  <h3 className="text-base font-bold text-slate-900">
                    {draft.title}
                  </h3>
                  <span className="shrink-0 text-xs text-slate-400">
                    {draft.updatedAt}
                  </span>
                </div>
                <p className="mb-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {draft.content}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {(draft.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditForm(draft)}
                      aria-label="초고 수정"
                      className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(draft.id)}
                      aria-label="초고 삭제"
                      className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <FileText className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-base font-semibold text-slate-700">
            등록된 아이디어·초고가 없습니다.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? '우측 상단의 "새 초고 작성" 버튼을 눌러 첫 노트를 기록해 보세요.'
              : '관리자가 노트를 등록하면 이곳에 표시됩니다.'}
          </p>
        </div>
      )}
    </section>
  );
}
