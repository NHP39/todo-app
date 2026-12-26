const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { parseDeadline, isTaskOverdue, escapeRegex } = require('../src/utils/dateUtils');
const {
  assertValidObjectId,
  validateTaskPayload,
  validateStatusPayload,
  validateListQuery,
} = require('../src/utils/validators');
const { Task } = require('../src/models/Task');

describe('dateUtils & timezone Asia/Ho_Chi_Minh', () => {
  it('converts date-only YYYY-MM-DD to end-of-day Vietnam time (23:59:59.999+07:00)', () => {
    const parsed = parseDeadline('2026-12-30');
    assert.ok(parsed instanceof Date);
    // 23:59:59.999+07:00 === 16:59:59.999Z
    assert.equal(parsed.toISOString(), '2026-12-30T16:59:59.999Z');
  });

  it('rejects invalid calendar dates like 2026-02-31', () => {
    assert.equal(parseDeadline('2026-02-31'), null);
    assert.equal(parseDeadline('not-a-date'), null);
    assert.equal(parseDeadline(''), null);
    assert.equal(parseDeadline(12345), null);
  });

  it('parses local datetime without timezone as Asia/Ho_Chi_Minh (+07:00)', () => {
    const parsed = parseDeadline('2026-12-30T09:30');
    assert.equal(parsed.toISOString(), '2026-12-30T02:30:59.999Z');
  });

  it('computes isTaskOverdue accurately without storing it', () => {
    const now = new Date('2026-12-26T10:00:00.000Z');
    const past = new Date('2026-12-25T16:59:59.999Z');
    const future = new Date('2026-12-27T16:59:59.999Z');

    assert.equal(isTaskOverdue({ deadline: past, isCompleted: false }, now), true);
    assert.equal(isTaskOverdue({ deadline: past, isCompleted: true }, now), false);
    assert.equal(isTaskOverdue({ deadline: future, isCompleted: false }, now), false);
    assert.equal(isTaskOverdue({ deadline: future, isCompleted: true }, now), false);
  });

  it('escapes regex meta characters safely', () => {
    assert.equal(escapeRegex('fix (bug) [1]+?'), 'fix \\(bug\\) \\[1\\]\\+\\?');
  });
});

describe('Task Mongoose Schema', () => {
  it('targets collection "tasks" and does NOT define isOverdue as persisted schema path', () => {
    assert.equal(Task.collection.name, 'tasks');
    assert.equal(Task.schema.path('isOverdue'), undefined);
    assert.ok(Task.schema.virtuals.isOverdue);
    assert.equal(Task.schema.path('createdAt').options.immutable, true);
  });

  it('enforces required title, deadline and priority enum', async () => {
    const doc = new Task({ title: '   ', priority: 'Urgent' });
    await assert.rejects(
      () => doc.validate(),
      (err) => {
        assert.ok(err.errors.title);
        assert.ok(err.errors.deadline);
        assert.ok(err.errors.priority);
        return true;
      }
    );
  });

  it('defaults priority to Medium and isCompleted to false', () => {
    const doc = new Task({
      title: 'Viết tài liệu API',
      deadline: parseDeadline('2026-12-31'),
    });
    assert.equal(doc.priority, 'Medium');
    assert.equal(doc.isCompleted, false);
    assert.equal(doc.description, '');
    assert.ok(doc.createdAt instanceof Date);
  });
});

describe('validators', () => {
  it('validates ObjectId strictly', () => {
    assert.doesNotThrow(() => assertValidObjectId('507f1f77bcf86cd799439011'));
    assert.throws(() => assertValidObjectId('invalid-id'), /không hợp lệ/i);
    assert.throws(() => assertValidObjectId('123456789012'), /không hợp lệ/i);
  });

  it('accepts valid create payload and ignores unauthorized fields', () => {
    const result = validateTaskPayload({
      title: '  Thiết kế database  ',
      description: '  Tạo schema MongoDB  ',
      deadline: '2026-12-31',
      priority: 'High',
      createdAt: '2000-01-01',
      isCompleted: true,
    });

    assert.equal(result.title, 'Thiết kế database');
    assert.equal(result.description, 'Tạo schema MongoDB');
    assert.equal(result.priority, 'High');
    assert.ok(result.deadline instanceof Date);
    assert.equal('createdAt' in result, false);
    assert.equal('isCompleted' in result, false);
  });

  it('rejects empty title, missing deadline, and invalid priority', () => {
    assert.throws(
      () => validateTaskPayload({ title: '', deadline: '', priority: 'Critical' }),
      (err) => err.statusCode === 400 && err.errors.length === 3
    );
  });

  it('rejects update payload containing only createdAt or unknown fields', () => {
    assert.throws(
      () => validateTaskPayload({ createdAt: '2020-01-01', foo: 'bar' }, { isUpdate: true }),
      (err) => err.statusCode === 400
    );
  });

  it('validates status payload strictly as boolean', () => {
    assert.deepEqual(validateStatusPayload({ isCompleted: true }), { isCompleted: true });
    assert.deepEqual(validateStatusPayload({ isCompleted: false }), { isCompleted: false });
    assert.throws(() => validateStatusPayload({ isCompleted: 'true' }), (err) => err.statusCode === 400);
    assert.throws(() => validateStatusPayload({}), (err) => err.statusCode === 400);
  });

  it('validates list query parameters for all 5 filters and sort options', () => {
    for (const f of ['all', 'completed', 'pending', 'high', 'overdue']) {
      const parsed = validateListQuery({ filter: f, search: ' task ', sortBy: 'priority_desc' });
      assert.equal(parsed.filter, f);
      assert.equal(parsed.search, 'task');
      assert.equal(parsed.sortBy, 'priority_desc');
    }

    assert.throws(() => validateListQuery({ filter: 'unknown' }), (err) => err.statusCode === 400);
    assert.throws(() => validateListQuery({ sortBy: 'drop_table' }), (err) => err.statusCode === 400);
  });
});

