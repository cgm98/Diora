import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../backend/src/app.js';
import { initDb } from '../backend/src/infrastructure/database/connection.js';
import type { Server } from 'node:http';

describe('Backend Express API (TypeScript + node:sqlite)', () => {
  let server: Server;
  let baseUrl: string;

  before(async () => {
    initDb(':memory:');
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as any;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  test('GET /api/health retorna 200 sin cabecera X-User-Id', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json() as any;
    assert.equal(body.ok, true);
  });

  test('GET / y rutas frontend retornan la aplicación SPA compilada', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.ok(text.includes('Diora'));
  });

  test('GET /api/tasks sin cabecera X-User-Id retorna 400 con error estructurado', async () => {
    const res = await fetch(`${baseUrl}/api/tasks`);
    assert.equal(res.status, 400);
    const body = await res.json() as any;
    assert.equal(body.error.code, 'MISSING_TENANT_HEADER');
    assert.ok(typeof body.error.message === 'string');
  });

  test('POST /api/tasks con body inválido retorna 400 con error.details', async () => {
    const res = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': 'user-validation' },
      body: JSON.stringify({ title: '   ' })
    });
    assert.equal(res.status, 400);
    const body = await res.json() as any;
    assert.equal(body.error.code, 'VALIDATION_FAILED');
    assert.ok(Array.isArray(body.error.details));
    assert.ok(body.error.details.some((d: any) => d.field === 'title'));
  });

  test('CRUD completo de Tareas y aislamiento multi-usuario (DTO camelCase, sin user_id)', async () => {
    const userA = 'user-alpha';
    const userB = 'user-beta';

    // 1. Crear tarea para User A
    const postRes = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': userA },
      body: JSON.stringify({ title: 'Tarea de Alfa', priority: 'high', due_date: '2026-12-31' })
    });
    assert.equal(postRes.status, 201);
    const createdTask = await postRes.json() as any;
    assert.equal(createdTask.title, 'Tarea de Alfa');
    assert.equal(createdTask.priority, 'high');
    assert.equal(createdTask.dueDate, '2026-12-31');
    assert.equal(createdTask.user_id, undefined, 'el DTO no debe exponer user_id');
    assert.equal(createdTask.due_date, undefined, 'el DTO no debe exponer snake_case');
    assert.ok('createdAt' in createdTask && 'updatedAt' in createdTask);

    // 2. Listar tareas de User A -> 1 tarea
    const listResA = await fetch(`${baseUrl}/api/tasks`, {
      headers: { 'X-User-Id': userA }
    });
    const tasksA = await listResA.json() as any[];
    assert.equal(tasksA.length, 1);

    // 3. Listar tareas de User B -> 0 tareas (aislamiento estricto)
    const listResB = await fetch(`${baseUrl}/api/tasks`, {
      headers: { 'X-User-Id': userB }
    });
    const tasksB = await listResB.json() as any[];
    assert.equal(tasksB.length, 0);

    // 4. Actualizar tarea (PATCH, no PUT)
    const patchRes = await fetch(`${baseUrl}/api/tasks/${createdTask.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': userA },
      body: JSON.stringify({ status: 'done' })
    });
    assert.equal(patchRes.status, 200);
    const updated = await patchRes.json() as any;
    assert.equal(updated.status, 'done');

    // 5. KPIs reflejan la tarea completada
    const kpisRes = await fetch(`${baseUrl}/api/kpis`, {
      headers: { 'X-User-Id': userA }
    });
    const kpis = await kpisRes.json() as any;
    assert.equal(kpis.total, 1);
    assert.equal(kpis.byStatus.done, 1);

    // 6. Eliminar tarea -> 204 sin cuerpo
    const deleteRes = await fetch(`${baseUrl}/api/tasks/${createdTask.id}`, {
      method: 'DELETE',
      headers: { 'X-User-Id': userA }
    });
    assert.equal(deleteRes.status, 204);
    const deleteBody = await deleteRes.text();
    assert.equal(deleteBody, '');
  });

  test('Rutinas: cálculo de DAG y prevención de ciclos (PATCH, no PUT)', async () => {
    const user = 'user-dag';

    // Crear Rutina A
    const resA = await fetch(`${baseUrl}/api/routines`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': user },
      body: JSON.stringify({ title: 'Rutina A', frequency: 'daily' })
    });
    assert.equal(resA.status, 201);
    const a = await resA.json() as any;
    assert.equal(a.active, true, 'active debe serializarse como boolean');
    assert.equal(a.user_id, undefined);

    // Crear Rutina B que depende de A
    const resB = await fetch(`${baseUrl}/api/routines`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': user },
      body: JSON.stringify({ title: 'Rutina B', frequency: 'daily', depends_on_id: a.id })
    });
    assert.equal(resB.status, 201);
    const b = await resB.json() as any;
    assert.equal(b.dependsOnId, a.id);

    // Consultar DAG
    const dagRes = await fetch(`${baseUrl}/api/routines/dag`, {
      headers: { 'X-User-Id': user }
    });
    assert.equal(dagRes.status, 200);
    const dag = await dagRes.json() as any;
    assert.equal(dag.layers.length, 2);
    assert.equal(dag.sortedOrder[0].user_id, undefined);

    // GET /api/routines/:id -> una sola rutina con status calculado
    const getOneRes = await fetch(`${baseUrl}/api/routines/${a.id}`, {
      headers: { 'X-User-Id': user }
    });
    assert.equal(getOneRes.status, 200);
    const one = await getOneRes.json() as any;
    assert.equal(one.id, a.id);
    assert.ok('doneToday' in one && 'currentStreak' in one);

    // Intentar crear ciclo: Actualizar A para depender de B -> debe rechazar con 400 (PATCH)
    const cycleRes = await fetch(`${baseUrl}/api/routines/${a.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': user },
      body: JSON.stringify({ depends_on_id: b.id })
    });
    assert.equal(cycleRes.status, 400);
  });

  test('Rutinas: completions idempotentes (POST marca, DELETE desmarca) reemplazan a /toggle', async () => {
    const user = 'user-completions';
    const createRes = await fetch(`${baseUrl}/api/routines`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': user },
      body: JSON.stringify({ title: 'Hidratarse', frequency: 'daily' })
    });
    const routine = await createRes.json() as any;

    // POST dos veces: idempotente, sigue en done=true
    const markRes1 = await fetch(`${baseUrl}/api/routines/${routine.id}/completions`, {
      method: 'POST',
      headers: { 'X-User-Id': user }
    });
    assert.equal(markRes1.status, 200);
    const marked1 = await markRes1.json() as any;
    assert.equal(marked1.doneToday, true);

    const markRes2 = await fetch(`${baseUrl}/api/routines/${routine.id}/completions`, {
      method: 'POST',
      headers: { 'X-User-Id': user }
    });
    assert.equal(markRes2.status, 200);
    const marked2 = await markRes2.json() as any;
    assert.equal(marked2.doneToday, true);

    const todayRes = await fetch(`${baseUrl}/api/kpis`, { headers: { 'X-User-Id': user } });
    assert.equal(todayRes.status, 200);

    const today = marked1.recentDays[marked1.recentDays.length - 1].date;

    // DELETE dos veces: idempotente, 204 ambas veces
    const unmarkRes1 = await fetch(`${baseUrl}/api/routines/${routine.id}/completions/${today}`, {
      method: 'DELETE',
      headers: { 'X-User-Id': user }
    });
    assert.equal(unmarkRes1.status, 204);

    const unmarkRes2 = await fetch(`${baseUrl}/api/routines/${routine.id}/completions/${today}`, {
      method: 'DELETE',
      headers: { 'X-User-Id': user }
    });
    assert.equal(unmarkRes2.status, 204);

    const afterRes = await fetch(`${baseUrl}/api/routines/${routine.id}`, { headers: { 'X-User-Id': user } });
    const after = await afterRes.json() as any;
    assert.equal(after.doneToday, false);

    // La ruta vieja ya no existe
    const oldToggleRes = await fetch(`${baseUrl}/api/routines/${routine.id}/toggle`, {
      method: 'POST',
      headers: { 'X-User-Id': user }
    });
    assert.equal(oldToggleRes.status, 404);
  });

  test('Planes: GET /api/plans sin domainId retorna todos los del usuario; con domainId filtra', async () => {
    const user = 'user-plans';

    const p1 = await (await fetch(`${baseUrl}/api/plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': user },
      body: JSON.stringify({ domain_id: 'dom-1', title: 'Plan uno' })
    })).json() as any;
    assert.equal(p1.domainId, 'dom-1');

    await fetch(`${baseUrl}/api/plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': user },
      body: JSON.stringify({ domain_id: 'dom-2', title: 'Plan dos' })
    });

    const allRes = await fetch(`${baseUrl}/api/plans`, { headers: { 'X-User-Id': user } });
    assert.equal(allRes.status, 200);
    const all = await allRes.json() as any[];
    assert.equal(all.length, 2);

    const filteredRes = await fetch(`${baseUrl}/api/plans?domainId=dom-1`, { headers: { 'X-User-Id': user } });
    const filtered = await filteredRes.json() as any[];
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].title, 'Plan uno');
  });

  test('Planes: POST /api/plans sin title retorna 400 (cierra el hueco de validación)', async () => {
    const res = await fetch(`${baseUrl}/api/plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': 'user-plans-validation' },
      body: JSON.stringify({ domain_id: 'dom-1' })
    });
    assert.equal(res.status, 400);
    const body = await res.json() as any;
    assert.equal(body.error.code, 'VALIDATION_FAILED');
  });
});
