import { useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  FileText,
  Check,
  X,
  Lock,
  Sparkles,
  KeyRound,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import {
  generateLessonDraft,
  getSavedGeminiApiKey,
  removeGeminiApiKey,
  saveGeminiApiKey,
} from '../services/geminiService';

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

  // 관리자 전용 Gemini API 키 & AI 생성 상태
  const [savedKey, setSavedKey] = useState(() => getSavedGeminiApiKey());
  const [keyInput, setKeyInput] = useState('');
  const [isKeyPanelOpen, setIsKeyPanelOpen] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiPreview, setAiPreview] = useState(null);
  const [aiError, setAiError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const abortRef = useRef(null);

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

  const handleSaveApiKey = (e) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    saveGeminiApiKey(trimmed);
    setSavedKey(trimmed);
    setKeyInput('');
    setIsKeyPanelOpen(false);
    setAiError('');
  };

  const handleDeleteApiKey = () => {
    removeGeminiApiKey();
    setSavedKey('');
    setKeyInput('');
  };

  const handleGenerateAi = async (e) => {
    if (e) e.preventDefault();
    if (!isAdmin) return;

    setAiError('');
    setAiPreview(null);
    setIsGenerating(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await generateLessonDraft({
        topic: aiTopic,
        apiKey: savedKey,
        signal: controller.signal,
      });
      setAiPreview(result);
    } catch (err) {
      setAiError(err.message || 'AI 초고 생성 중 오류가 발생했습니다.');
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  const handleCancelGenerate = () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
  };

  const handleSaveAiPreview = async () => {
    if (!aiPreview || !isAdmin) return;
    setIsSubmitting(true);
    try {
      await onAdd({
        title: aiPreview.title,
        content: aiPreview.content,
        tags: aiPreview.tags,
      });
      setAiPreview(null);
      setAiTopic('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-orange-100 bg-[#fffdf9] p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-orange-950">
            수업교안 설계 · 중간 산출물
          </h2>
          <p className="text-xs text-stone-500">
            {isAdmin
              ? '아직 수업 전인 교안 아이디어와 중간 산출물을 직접 작성하거나 AI로 초고를 생성할 수 있습니다.'
              : '수업교안 설계 과정의 중간 산출물을 열람할 수 있습니다. (작성·수정은 관리자 전용)'}
          </p>
        </div>

        {isAdmin ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsKeyPanelOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                savedKey
                  ? 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
                  : 'border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              {savedKey ? 'Gemini API 키 설정됨' : 'Gemini API 키 설정'}
            </button>
            {!isFormOpen && (
              <button
                type="button"
                onClick={openNewForm}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-800"
              >
                <Plus className="h-4 w-4" />새 초고 작성
              </button>
            )}
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-orange-100 px-3 py-2 text-xs font-medium text-stone-600">
            <Lock className="h-3.5 w-3.5" />
            읽기 전용 모드
          </div>
        )}
      </div>

      {isAdmin && isKeyPanelOpen && (
        <div className="rounded-2xl border border-orange-200 bg-[#fffdf9] p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-orange-950">
                Gemini API 키 설정 (내 브라우저에만 저장)
              </h3>
              <p className="text-xs text-stone-500">
                입력한 키는 현재 브라우저의 localStorage에만 저장되며, 서버나
                GitHub에는 절대 전송·저장되지 않습니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsKeyPanelOpen(false)}
              className="rounded-lg p-1 text-stone-400 hover:bg-orange-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            onSubmit={handleSaveApiKey}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder={
                savedKey
                  ? '새 API 키로 변경하려면 입력하세요 (AIza...)'
                  : 'Google AI Studio에서 발급받은 API 키 입력 (AIza...)'
              }
              className="flex-1 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-sm text-orange-950 focus:border-orange-400 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-orange-700 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-800"
            >
              키 저장
            </button>
            {savedKey && (
              <button
                type="button"
                onClick={handleDeleteApiKey}
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
              >
                키 삭제
              </button>
            )}
          </form>
        </div>
      )}

      {isAdmin && (
        <div className="rounded-2xl border border-orange-200/80 bg-gradient-to-br from-white to-orange-50/60 p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-orange-600" />
            <h3 className="text-sm font-bold text-orange-950">
              AI 교안 · 아이디어 초고 생성 (gemini-3.5-flash-lite)
            </h3>
          </div>

          <form
            onSubmit={handleGenerateAi}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="예: 비전공자를 위한 파이썬 데이터 시각화 2시간 워크숍"
              className="flex-1 rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm text-orange-950 placeholder:text-stone-400 focus:border-orange-400 focus:outline-none"
            />
            {isGenerating ? (
              <button
                type="button"
                onClick={handleCancelGenerate}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-orange-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-orange-50"
              >
                <Loader2 className="h-4 w-4 animate-spin text-orange-600" />
                생성 취소
              </button>
            ) : (
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800"
              >
                <Sparkles className="h-4 w-4" />
                AI 초고 생성
              </button>
            )}
          </form>

          {aiError && (
            <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {aiError}
            </div>
          )}

          {aiPreview && (
            <div className="mt-4 space-y-3 rounded-xl border border-orange-200 bg-[#fffdf9] p-5">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-base font-bold text-orange-950">
                  {aiPreview.title}
                </h4>
                <span className="shrink-0 rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-700">
                  AI 생성 미리보기
                </span>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-stone-600">
                {aiPreview.content}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(aiPreview.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap justify-end gap-2 border-t border-orange-100 pt-3">
                <button
                  type="button"
                  onClick={handleGenerateAi}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-orange-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  다시 생성
                </button>
                <button
                  type="button"
                  onClick={handleSaveAiPreview}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-700 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-800 disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                  {isSubmitting ? '저장 중...' : 'Firestore에 바로 저장'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error}
        </div>
      )}

      {isAdmin && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-orange-300 bg-[#fffdf9] p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-orange-950">
              {editingId ? '초고 수정하기' : '새 아이디어 · 초고 작성'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1.5 text-stone-400 hover:bg-orange-100 hover:text-stone-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              제목
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="예: 2026학년도 1학기 AI 교수법 세미나 기획안"
              className="w-full rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-sm text-orange-950 focus:border-orange-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              내용
            </label>
            <textarea
              required
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="핵심 아이디어나 초고 내용을 입력하세요..."
              className="w-full rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-sm text-orange-950 focus:border-orange-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              태그 (쉼표로 구분)
            </label>
            <input
              type="text"
              value={form.tagsText}
              onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
              placeholder="예: 교수법, 워크숍, 초안"
              className="w-full rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-sm text-orange-950 focus:border-orange-400 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-orange-200 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-orange-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-700 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-800 disabled:opacity-50"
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
        <div className="rounded-2xl border border-orange-200 bg-white py-16 text-center text-sm text-stone-500">
          데이터를 불러오는 중입니다...
        </div>
      ) : drafts.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {drafts.map((draft) => (
            <article
              key={draft.id}
              className="flex flex-col justify-between rounded-2xl border border-orange-100/90 bg-[#fffdf9] p-6 shadow-xs"
            >
              <div>
                <div className="mb-2 flex items-start justify-between gap-3">
                  <h3 className="text-base font-bold text-orange-950">
                    {draft.title}
                  </h3>
                  <span className="shrink-0 text-xs text-stone-400">
                    {draft.updatedAt}
                  </span>
                </div>
                <p className="mb-4 whitespace-pre-line text-sm leading-relaxed text-stone-600">
                  {draft.content}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-orange-100 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {(draft.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700"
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
                      className="rounded-lg p-2 text-stone-500 transition-colors hover:bg-orange-100 hover:text-orange-950"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(draft.id)}
                      aria-label="초고 삭제"
                      className="rounded-lg p-2 text-stone-500 transition-colors hover:bg-red-50 hover:text-red-600"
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
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-orange-300 bg-white py-16 text-center">
          <FileText className="mb-3 h-10 w-10 text-stone-300" />
          <p className="text-base font-semibold text-stone-700">
            등록된 아이디어·초고가 없습니다.
          </p>
          <p className="mt-1 text-sm text-stone-500">
            {isAdmin
              ? '위 AI 초고 생성기나 "새 초고 작성" 버튼을 이용해 보세요.'
              : '관리자가 노트를 등록하면 이곳에 표시됩니다.'}
          </p>
        </div>
      )}
    </section>
  );
}
