const mongoose = require('mongoose');
const { VALID_PRIORITIES } = require('../models/Task');
const { parseDeadline } = require('../utils/dateUtils');
const { AppError } = require('../middlewares/errorHandler');

const VALID_FILTERS = ['all', 'completed', 'pending', 'high', 'overdue'];
const VALID_SORT_OPTIONS = [
  'createdAt_desc',
  'createdAt_asc',
  'deadline_asc',
  'deadline_desc',
  'priority_desc',
  'priority_asc',
  'createdAt',
  'deadline',
  'priority',
];

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id) || String(new mongoose.Types.ObjectId(id)) !== String(id)) {
    throw new AppError('Mã công việc (ID) không hợp lệ', 400);
  }
}

function validateTaskPayload(body, { isUpdate = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Dữ liệu đầu vào phải là một đối tượng JSON hợp lệ', 400);
  }

  const errors = [];
  const data = {};

  // title
  if (!isUpdate || Object.prototype.hasOwnProperty.call(body, 'title')) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.push({ field: 'title', message: 'Tên công việc không được để trống' });
    } else if (body.title.trim().length > 200) {
      errors.push({ field: 'title', message: 'Tên công việc không được vượt quá 200 ký tự' });
    } else {
      data.title = body.title.trim();
    }
  }

  // description
  if (Object.prototype.hasOwnProperty.call(body, 'description')) {
    if (body.description === null || body.description === undefined) {
      data.description = '';
    } else if (typeof body.description !== 'string') {
      errors.push({ field: 'description', message: 'Mô tả công việc phải là chuỗi ký tự' });
    } else if (body.description.trim().length > 2000) {
      errors.push({ field: 'description', message: 'Mô tả công việc không được vượt quá 2000 ký tự' });
    } else {
      data.description = body.description.trim();
    }
  } else if (!isUpdate) {
    data.description = '';
  }

  // deadline
  if (!isUpdate || Object.prototype.hasOwnProperty.call(body, 'deadline')) {
    if (body.deadline === null || body.deadline === undefined || body.deadline === '') {
      errors.push({ field: 'deadline', message: 'Hạn hoàn thành là bắt buộc' });
    } else {
      const parsedDeadline = parseDeadline(body.deadline);
      if (!parsedDeadline) {
        errors.push({ field: 'deadline', message: 'Hạn hoàn thành không đúng định dạng ngày giờ hợp lệ' });
      } else {
        data.deadline = parsedDeadline;
      }
    }
  }

  // priority
  if (Object.prototype.hasOwnProperty.call(body, 'priority')) {
    if (typeof body.priority !== 'string' || !VALID_PRIORITIES.includes(body.priority)) {
      errors.push({
        field: 'priority',
        message: 'Mức độ ưu tiên phải là một trong các giá trị: Low, Medium, High',
      });
    } else {
      data.priority = body.priority;
    }
  } else if (!isUpdate) {
    data.priority = 'Medium';
  }

  if (isUpdate && Object.keys(data).length === 0 && errors.length === 0) {
    throw new AppError(
      'Vui lòng cung cấp ít nhất một trường hợp lệ để cập nhật (title, description, deadline, priority)',
      400
    );
  }

  if (errors.length > 0) {
    throw new AppError(errors.map((e) => e.message).join('. '), 400, errors);
  }

  return data;
}

function validateStatusPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Dữ liệu đầu vào không hợp lệ', 400);
  }

  if (typeof body.isCompleted !== 'boolean') {
    throw new AppError('Trường isCompleted phải là kiểu boolean (true hoặc false)', 400, [
      { field: 'isCompleted', message: 'isCompleted phải là true hoặc false' },
    ]);
  }

  return { isCompleted: body.isCompleted };
}

function validateListQuery(query = {}) {
  const filter = query.filter ? String(query.filter).trim().toLowerCase() : 'all';
  if (!VALID_FILTERS.includes(filter)) {
    throw new AppError(
      `Giá trị filter không hợp lệ. Chỉ chấp nhận: ${VALID_FILTERS.join(', ')}`,
      400
    );
  }

  const search = query.search ? String(query.search).trim() : '';
  const rawSortBy = query.sortBy ? String(query.sortBy).trim() : 'createdAt_desc';
  if (!VALID_SORT_OPTIONS.includes(rawSortBy)) {
    throw new AppError(
      `Giá trị sortBy không hợp lệ. Chỉ chấp nhận: ${VALID_SORT_OPTIONS.join(', ')}`,
      400
    );
  }

  // Normalize shorthand sort names
  let sortBy = rawSortBy;
  if (rawSortBy === 'createdAt') sortBy = 'createdAt_desc';
  if (rawSortBy === 'deadline') sortBy = 'deadline_asc';
  if (rawSortBy === 'priority') sortBy = 'priority_desc';

  return { filter, search, sortBy };
}

module.exports = {
  VALID_FILTERS,
  VALID_SORT_OPTIONS,
  assertValidObjectId,
  validateTaskPayload,
  validateStatusPayload,
  validateListQuery,
};

