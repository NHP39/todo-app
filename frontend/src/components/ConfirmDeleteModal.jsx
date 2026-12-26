import { useState, useEffect } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';

export function ConfirmDeleteModal({ isOpen, task, onClose, onConfirm }) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !deleting) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, deleting, onClose]);

  if (!isOpen || !task) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      const result = await onConfirm(task._id);
      if (result?.ok) {
        onClose();
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            aria-label="Đóng"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h3 id="delete-modal-title" className="mt-4 text-lg font-bold text-slate-900">
          Xác nhận xóa công việc
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Bạn có chắc chắn muốn xóa công việc{' '}
          <strong className="font-semibold text-slate-900">“{task.title}”</strong>? Hành động này
          sẽ xóa vĩnh viễn dữ liệu khỏi MongoDB và không thể hoàn tác.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirm}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-60"
          >
            {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
            Xác nhận xóa
          </button>
        </div>
      </div>
    </div>
  );
}

