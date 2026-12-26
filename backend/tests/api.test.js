const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp, createTaskRouter } = require('../src/app');
const { createTaskController } = require('../src/controllers/taskController');
const { createTaskService } = require('../src/services/taskService');

function makeMockModel() {
  const store = [];
  let seq = 1;

  const matches = (doc, query) => {
    if (query.isCompleted !== undefined && doc.isCompleted !== query.isCompleted) return false;
    if (query.priority !== undefined && doc.priority !== query.priority) return false;
    if (query.deadline?.$lt && !(new Date(doc.deadline) < query.deadline.$lt)) return false;
    if (query.title?.$regex) {
      const re = new RegExp(query.title.$regex, query.title.$options || '');
      if (!re.test(doc.title)) return false;
    }
    return true;
  };

  return {
    find(query = {}) {
      const filtered = store.filter((d) => matches(d, query));
      return {
        async sort(spec = {}) {
          const entries = Object.entries(spec);
          return [...filtered].sort((a, b) => {
            for (const [k, dir] of entries) {
              const av = a[k] instanceof Date ? a[k].getTime() : a[k];
              const bv = b[k] instanceof Date ? b[k].getTime() : b[k];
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
      const prio = {};
      for (const d of store) {
        if (d.isCompleted) completed++;
        else {
          pending++;
          if (new Date(d.deadline) < now) overdue++;
        }
        prio[d.priority] = (prio[d.priority] || 0) + 1;
      }
      return [
        {
          totals: [{ _id: null, total: store.length, completed, pending, overdue }],
          priorities: Object.entries(prio).map(([_id, count]) => ({ _id, count })),
        },
      ];
    },
    async findById(id) {
      return store.find((d) => d._id === id) || null;
    },
    async create(data) {
      const doc = {
        _id: `65a0f0f0f0f0f0f0f0f0${String(seq++).padStart(4, '0')}`,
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

describe('REST API endpoints & middleware contract (mocked model)', () => {
  let server;
  let baseUrl;
  let createdId;

  before(async () => {
    const service = createTaskService(makeMockModel());
    const controller = createTaskController(service);
    const app = createApp(createTaskRouter(controller));

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /api/health returns 200', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.data.status, 'ok');
  });

  it('GET /api/tasks/stats is matched before /:id and returns zeroed stats', async () => {
    const res = await fetch(`${baseUrl}/api/tasks/stats`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.data.total, 0);
    assert.equal(json.data.completed, 0);
    assert.equal(json.data.pending, 0);
    assert.equal(json.data.overdue, 0);
  });

  it('POST /api/tasks rejects invalid payload with 400', async () => {
    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '  ', deadline: '', priority: 'Invalid' }),
    });
    assert.equal(res.status, 400);
    const json = await res.json();
    assert.equal(json.success, false);
    assert.ok(Array.isArray(json.errors));
  });

  it('POST /api/tasks creates a task with 201 and end-of-day VN deadline', async () => {
    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Triển khai Render',
        description: 'Deploy backend',
        deadline: '2026-12-31',
        priority: 'High',
      }),
    });
    assert.equal(res.status, 201);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.data.title, 'Triển khai Render');
    assert.equal(json.data.deadline, '2026-12-31T16:59:59.999Z');
    assert.equal(json.data.isCompleted, false);
    createdId = json.data._id;
  });

  it('GET /api/tasks supports filter, search, and sortBy', async () => {
    // Add an overdue Low task
    await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Báo cáo cũ',
        deadline: '2025-01-01',
        priority: 'Low',
      }),
    });

    const overdueRes = await fetch(`${baseUrl}/api/tasks?filter=overdue`);
    const overdueJson = await overdueRes.json();
    assert.equal(overdueRes.status, 200);
    assert.equal(overdueJson.data.length, 1);
    assert.equal(overdueJson.data[0].title, 'Báo cáo cũ');

    const highRes = await fetch(`${baseUrl}/api/tasks?filter=high`);
    const highJson = await highRes.json();
    assert.equal(highJson.data.length, 1);
    assert.equal(highJson.data[0].priority, 'High');

    const searchRes = await fetch(`${baseUrl}/api/tasks?search=Render`);
    const searchJson = await searchRes.json();
    assert.equal(searchJson.data.length, 1);

    const sortRes = await fetch(`${baseUrl}/api/tasks?sortBy=priority_desc`);
    const sortJson = await sortRes.json();
    assert.equal(sortJson.data[0].priority, 'High');
    assert.equal(sortJson.data[1].priority, 'Low');
  });

  it('PUT /api/tasks/:id updates allowed fields and does not change createdAt', async () => {
    const beforeRes = await fetch(`${baseUrl}/api/tasks/${createdId}`);
    const beforeJson = await beforeRes.json();

    const res = await fetch(`${baseUrl}/api/tasks/${createdId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Triển khai Render & Vercel',
        priority: 'Medium',
        createdAt: '2000-01-01T00:00:00.000Z',
      }),
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.data.title, 'Triển khai Render & Vercel');
    assert.equal(json.data.priority, 'Medium');
    assert.equal(json.data.createdAt, beforeJson.data.createdAt);
  });

  it('PATCH /api/tasks/:id/status toggles completion and validates boolean', async () => {
    const badRes = await fetch(`${baseUrl}/api/tasks/${createdId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isCompleted: 'yes' }),
    });
    assert.equal(badRes.status, 400);

    const doneRes = await fetch(`${baseUrl}/api/tasks/${createdId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isCompleted: true }),
    });
    assert.equal(doneRes.status, 200);
    assert.equal((await doneRes.json()).data.isCompleted, true);

    const undoRes = await fetch(`${baseUrl}/api/tasks/${createdId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isCompleted: false }),
    });
    assert.equal(undoRes.status, 200);
    assert.equal((await undoRes.json()).data.isCompleted, false);
  });

  it('handles invalid ObjectId with 400 and missing ID with 404', async () => {
    const badIdRes = await fetch(`${baseUrl}/api/tasks/not-a-valid-id`);
    assert.equal(badIdRes.status, 400);

    const notFoundRes = await fetch(`${baseUrl}/api/tasks/65a0f0f0f0f0f0f0f0f09999`);
    assert.equal(notFoundRes.status, 404);
  });

  it('DELETE /api/tasks/:id deletes task and returns 200', async () => {
    const delRes = await fetch(`${baseUrl}/api/tasks/${createdId}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);

    const checkRes = await fetch(`${baseUrl}/api/tasks/${createdId}`);
    assert.equal(checkRes.status, 404);
  });

  it('returns 404 JSON for unknown route', async () => {
    const res = await fetch(`${baseUrl}/api/nonexistent`);
    assert.equal(res.status, 404);
    const json = await res.json();
    assert.equal(json.success, false);
  });
});

