import { ExternalLink, Pencil, Tag, Trash2 } from 'lucide-react';

export default function ArchiveCard({ item, isAdmin, onEdit, onDelete }) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {item.type}
          </span>
          <div className="flex items-center gap-1">
            <span className="mr-1 text-xs font-medium text-slate-400">
              {item.year}
            </span>
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  aria-label="강의자료 수정"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label="강의자료 삭제"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        <h3 className="mb-2 text-lg font-bold leading-snug text-slate-900">
          {item.title}
        </h3>

        <p className="mb-4 text-sm leading-relaxed text-slate-600">
          {item.summary}
        </p>
      </div>

      <div className="mt-2 border-t border-slate-100 pt-4">
        <div className="mb-4 flex flex-wrap gap-1.5">
          {(item.tags || []).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
            >
              <Tag className="h-3 w-3" />
              {tag}
            </span>
          ))}
        </div>

        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-900 hover:text-white"
        >
          강의자료 / 원문 열기
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </article>
  );
}
