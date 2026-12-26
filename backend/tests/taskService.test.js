const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  buildFilterQuery,
  sortTasksByPriority,
  createTaskService,
} = require('../src/services/taskService');

function makeInMemoryTaskModel(initial = []) {
  let seq = 1;
  const store = initial.map((item) => ({ ...item }));

  const matches = (doc, query) => {
    if (query.isCompleted !== undefined && doc.isCompleted !== query.isCompleted) {
      return false;
    }
    if (query.priority !== undefined && doc.priority !== query.priority) {
      return false;
    }
    if (query.deadline?.$lt && !(new Date(doc.deadline) < query.deadline.$lt)) {
      return false;
    }
    if (query.title?.$regex) {
      const re = new RegExp(query.title.$regex, query.title.$options || '');
      if (!re.test(doc.title)) return false;
    }
    return true;
  };

  return {
    store,
    find(query = {}) {
      const filtered = store.filter((doc) => matches(doc, query));
      return {
        async sort(spec = {}) {
          const entries = Object.entries(spec);
          return [...filtered].sort((a, b) => {
            for (const [key, dir] of entries) {
              const av = a[key] instanceof Date ? a[key].getTime() : a[key];
              const bv = b[key] instanceof Date ? b[key].getTime() : b[key];
              if (av !== bv) return av > bv ? dir : -dir;
            }
            return 0;
          });
        },
      };
    },
    async aggregate() {
      const now = new Date();
      let completed = 0;
      let pending = 0;
      let overdue = 0;
      const prioMap = {};

      for (const doc of store) {
        if (doc.isCompleted) completed += 1;
        else {
          pending += 1;
          if (new Date(doc.deadline) < now) overdue += 1;
        }
        prioMap[doc.priority] = (prioMap[doc.priority] || 0) + 1;
      }

      return [
        {
          totals: [{ _id: null, total: store.length, completed, pending, overdue }],
          priorities: Object.entries(prioMap).map(([_id, count]) => ({ _id, count })),
        },
      ];
    },
    async findById(id) {
      return store.find((d) => d._id === id) || null;
    },
    async create(data) {
      const doc = {
        _id: `507f1f77bcf86cd7994390${String(seq++).padStart(2, '0')}`,
        title: data.title,
        description: data.description,
        createdAt: new Date(),
        deadline: data.deadline,
        priority: data.priority,
        isCompleted: false,
      };
      store.push(doc);
      return doc;
    },
    async findByIdAndUpdate(id, update) {
      const idx = store.findIndex((d) => d._id === id);
      if (idx === -1) return null;
      store[idx] = { ...store[idx], ...(update.$set || {}) };
      return store[idx];
    },
    async findByIdAndDelete(id) {
      const idx = store.findIndex((d) => d._id === id);
      if (idx === -1) return null;
      const [removed] = store.splice(idx, 1);
      return removed;
    },
  };
}

describe('taskService logic (isolated in-memory model)', () => {
  const now = new Date('2026-12-26T12:00:00.000Z');

  it('builds accurate MongoDB queries for all 5 filters + search', () => {
    assert.deepEqual(buildFilterQuery('all', '', now), {});
    assert.deepEqual(buildFilterQuery('completed', '', now), { isCompleted: true });
    assert.deepEqual(buildFilterQuery('pending', '', now), { isCompleted: false });
    assert.deepEqual(buildFilterQuery('high', '', now), { priority: 'High' });
    assert.deepEqual(buildFilterQuery('overdue', '', now), {
      isCompleted: false,
      deadline: { $lt: now },
    });

    const searched = buildFilterQuery('pending', 'API (v1)', now);
    assert.equal(searched.isCompleted, false);
    assert.equal(searched.title.$regex, 'API \\(v1\\)');
    assert.equal(searched.title.$options, 'i');
  });

  it('sorts tasks by priority weight properly (High > Medium > Low)', () => {
    const sorted = sortTasksByPriority(
      [
        { title: 'L', priority: 'Low', deadline: '2026-12-28T00:00:00Z' },
        { title: 'H', priority: 'High', deadline: '2026-12-30T00:00:00Z' },
        { title: 'M', priority: 'Medium', deadline: '2026-12-27T00:00:00Z' },
      ],
      'desc'
    );
    assert.deepEqual(
      sorted.map((t) => t.title),
      ['H', 'M', 'L']
    );
  });

  it('supports full CRUD, preserves createdAt, computes overdue & stats accurately', async () => {
    const past = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    const future = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    const model = makeInMemoryTaskModel();
    const service = createTaskService(model);

    const t1 = await service.createTask({
      title: 'Overdue Task',
      description: 'Quá hạn',
      deadline: past,
      priority: 'High',
    });
    const t2 = await service.createTask({
      title: 'Upcoming Task',
      description: 'Sắp tới',
      deadline: future,
      priority: 'Low',
    });

    assert.equal(t1.isOverdue, true);
    assert.equal(t2.isOverdue, false);

    // Stats: pending includes overdue!
    let stats = await service.getStats();
    assert.equal(stats.total, 2);
    assert.equal(stats.completed, 0);
    assert.equal(stats.pending, 2);
    assert.equal(stats.overdue, 1);
    assert.equal(stats.inProgressOnTime, 1);

    // Mark overdue task completed -> no longer overdue
    const completedT1 = await service.updateTaskStatus(t1._id, true);
    assert.equal(completedT1.isCompleted, true);
    assert.equal(completedT1.isOverdue, false);

    stats = await service.getStats();
    assert.equal(stats.completed, 1);
    assert.equal(stats.pending, 1);
    assert.equal(stats.overdue, 0);

    // Reopen overdue task -> overdue again
    const reopenedT1 = await service.updateTaskStatus(t1._id, false);
    assert.equal(reopenedT1.isCompleted, false);
    assert.equal(reopenedT1.isOverdue, true);

    // Update preserves createdAt
    const originalCreatedAt = reopenedT1.createdAt.getTime();
    const updatedT1 = await service.updateTask(t1._id, {
      title: 'Updated Overdue Task',
      createdAt: new Date('2000-01-01T00:00:00Z'),
    });
    assert.equal(updatedT1.title, 'Updated Overdue Task');
    assert.equal(updatedT1.createdAt.getTime(), originalCreatedAt);

    // Delete removes task and updates stats
    await service.deleteTask(t2._id);
    stats = await service.getStats();
    assert.equal(stats.total, 1);
    assert.equal(stats.overdue, 1);

    await assert.rejects(() => service.getTaskById(t2._id), (err) => err.statusCode === 404);
  });
});

