import { useState, useEffect } from 'react';
import { Calendar, Clock, Loader2, X } from 'lucide-react';
import {
  buildDeadlinePayload,
  formatDateTimeVN,
  getTodayVnDateInput,
  isVnEndOfDay,
  toVnDateInput,
  toVnTimeInput,
} from '../utils/dateUtils';

const INITIAL_FORM = {
  title: '',
  description: '',
  deadlineDate: '',
  includeTime: false,
  deadlineTime: '23:59',
  priority: 'Medium',
};

export function TaskFormModal({ isOpen, mode = 'create', task = null, onClose, onSubmit }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEdit = mode === 'edit' && Boolean(task);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setServerError('');

    if (mode === 'edit' && task) {
      const endOfDay = isVnEndOfDay(task.deadline);
      setForm({
        title: task.title || '',
        description: task.description || '',
        deadlineDate: toVnDateInput(task.deadline) || getTodayVnDateInput(),
        includeTime: !endOfDay,
        deadlineTime: endOfDay ? '23:59' : toVnTimeInput(task.deadline),
        priority: task.priority || 'Medium',
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        deadlineDate: getTodayVnDateInput(),
      });
    }
  }, [isOpen, mode, task]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};
    const trimmedTitle = form.title.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Vui lòng nhập tên công việc';
    } else if (trimmedTitle.length > 200) {
      nextErrors.title = 'Tên công việc không được vượt quá 200 ký tự';
    }

    if (form.description.trim().length > 2000) {
      nextErrors.description = 'Mô tả không được vượt quá 2000 ký tự';
    }

    if (!form.deadlineDate) {
      nextErrors.deadline = 'Vui lòng chọn hạn hoàn thành';
    } else if (form.includeTime && !/^\d{2}:\d{2}$/.test(form.deadlineTime)) {
      nextErrors.deadline = 'Vui lòng chọn giờ hợp lệ';
    }

    if (!['Low', 'Medium', 'High'].includes(form.priority)) {
      nextErrors.priority = 'Mức độ ưu tiên không hợp lệ';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      deadline: buildDeadlinePayload(form.deadlineDate, form.includeTime, form.deadlineTime),
      priority: form.priority,
    };

    setSubmitting(true);
    try {
      const result = await onSubmit(payload);
      if (result?.ok) {
        onClose();
      } else {
        setServerError(result?.message || 'Có lỗi xảy ra, vui lòng thử lại');
        if (Array.isArray(result?.fieldErrors) && result.fieldErrors.length > 0) {
          const mapped = {};
          for (const err of result.fieldErrors) {
            if (err.field) mapped[err.field] = err.message;
          }
          setErrors((prev) => ({ ...prev, ...mapped }));
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 id="task-modal-title" className="text-lg font-bold text-slate-900">
              {isEdit ? 'Cập nhật công việc' : 'Thêm công việc mới'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEdit
                ? 'Chỉnh sửa thông tin chi tiết. Ngày tạo ban đầu luôn được giữ nguyên.'
                : 'Điền thông tin bên dưới để lưu công việc vào MongoDB Atlas.'}
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="px-6 py-5 space-y-4">
          {serverError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {serverError}
            </div>
          )}

          {isEdit && task?.createdAt && (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
              <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>
                Ngày tạo:{' '}
                <strong className="font-semibold text-slate-800">
                  {formatDateTimeVN(task.createdAt)}
                </strong>{' '}
                (không thay đổi khi cập nhật)
              </span>
            </div>
          )}

          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              Tên công việc <span className="text-rose-500">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              autoFocus
              maxLength={200}
              value={form.title}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, title: e.target.value }));
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              placeholder="Ví dụ: Hoàn thiện API CRUD và kiểm thử Postman"
              className={`h-10 w-full rounded-xl border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="task-description"
                className="text-sm font-semibold text-slate-800"
              >
                Mô tả công việc
              </label>
              <span className="text-[11px] font-medium text-slate-400">
                {form.description.length}/2000
              </span>
            </div>
            <textarea
              id="task-description"
              rows={3}
              maxLength={2000}
              value={form.description}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, description: e.target.value }));
                if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
              }}
              placeholder="Ghi chú yêu cầu chi tiết, tài liệu liên quan hoặc đầu ra cần hoàn thành..."
              className={`w-full resize-none rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
                errors.description
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
            )}
          </div>

          {/* Deadline + Priority */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-deadline"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Hạn hoàn thành <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="task-deadline"
                  type="date"
                  value={form.deadlineDate}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, deadlineDate: e.target.value }));
                    if (errors.deadline) setErrors((prev) => ({ ...prev, deadline: '' }));
                  }}
                  className={`h-10 w-full rounded-xl border bg-white pl-9 pr-3 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
                    errors.deadline
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
                  }`}
                />
              </div>
              {errors.deadline && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.deadline}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="task-priority"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Mức độ ưu tiên
              </label>
              <select
                id="task-priority"
                value={form.priority}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, priority: e.target.value }))
                }
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="Low" className="bg-white text-slate-900">
                  Thấp (Low)
                </option>
                <option value="Medium" className="bg-white text-slate-900">
                  Trung bình (Medium)
                </option>
                <option value="High" className="bg-white text-slate-900">
                  Cao (High)
                </option>
              </select>
            </div>
          </div>

          {/* Optional exact time toggle */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.includeTime}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, includeTime: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Chọn giờ hạn cụ thể (theo múi giờ Việt Nam UTC+7)
            </label>
            {form.includeTime ? (
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="time"
                  value={form.deadlineTime}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, deadlineTime: e.target.value }))
                  }
                  aria-label="Giờ hoàn thành"
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <span className="text-xs text-slate-500">Asia/Ho_Chi_Minh</span>
              </div>
            ) : (
              <p className="mt-1 pl-6 text-[11px] text-slate-500">
                Mặc định hạn là cuối ngày (<strong>23:59:59</strong> giờ Việt Nam) để tránh quá hạn sớm.
              </p>
            )}
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? 'Lưu thay đổi' : 'Tạo công việc'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

