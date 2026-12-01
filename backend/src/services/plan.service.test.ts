import { test, describe, before } from 'node:test';
import assert from 'node:assert';

process.env.DB_PATH = ':memory:';

describe('PlanService.update/getVersions (Fase 0: fix de IPlanVersionRepository.getLatestCreatedAt/getByPlan)', () => {
  let sqlite: any;
  let PlanService: any, PlanRepository: any, PlanVersionRepository: any, DomainRepository: any;
  let PLAN_SNAPSHOT_WINDOW_MS: number;
  let userId: string;

  before(async () => {
    const connection = await import('../infrastructure/database/connection.js');
    connection.initDb();
    sqlite = connection.sqlite;

    ({ PlanService } = await import('./plan.service.js'));
    ({ PlanRepository } = await import('../infrastructure/repositories/plan.repository.js'));
    ({ PlanVersionRepository } = await import('../infrastructure/repositories/plan-version.repository.js'));
    ({ DomainRepository } = await import('../infrastructure/repositories/domain.repository.js'));
    ({ PLAN_SNAPSHOT_WINDOW_MS } = await import('../domain/entities/plan-version.entity.js'));

    userId = 'user-plan-1';
  });

  const newService = () => new PlanService(new PlanRepository(), new PlanVersionRepository(), new DomainRepository());

  test('update(): dos cambios de contenido dentro de la ventana de snapshot -> solo una versión guardada', () => {
    const service = newService();
    const plan = service.create({ domain_id: 'dom-1', title: 'Plan X', content: 'v1' }, userId);

    const afterFirst = service.update(plan.id, { content: 'v2' }, userId);
    assert.strictEqual(afterFirst.content, 'v2');

    let versions = service.getVersions(plan.id, userId);
    assert.strictEqual(versions.length, 1, 'el primer cambio de contenido abre una versión (snapshot del contenido previo)');
    assert.strictEqual(versions[0].title, 'Plan X');

    // Segundo cambio, inmediatamente después (misma sesión de edición) -> no debe abrir otra versión
    const afterSecond = service.update(plan.id, { content: 'v3' }, userId);
    assert.strictEqual(afterSecond.content, 'v3');

    versions = service.getVersions(plan.id, userId);
    assert.strictEqual(versions.length, 1, 'un segundo cambio dentro de la ventana no debe abrir una nueva versión');
  });

  test('update(): un cambio de contenido fuera de la ventana de snapshot -> abre una nueva versión', () => {
    const service = newService();
    const plan = service.create({ domain_id: 'dom-1', title: 'Plan Y', content: 'a1' }, userId);

    service.update(plan.id, { content: 'a2' }, userId);
    let versions = service.getVersions(plan.id, userId);
    assert.strictEqual(versions.length, 1);

    // Simula que la última versión se creó hace más de PLAN_SNAPSHOT_WINDOW_MS,
    // igual que insertCompletion() hace en routine.service.test.ts para "hoy".
    const old = new Date(Date.now() - PLAN_SNAPSHOT_WINDOW_MS - 1000).toISOString();
    sqlite.prepare('UPDATE plan_versions SET created_at = ? WHERE plan_id = ?').run(old, plan.id);

    service.update(plan.id, { content: 'a3' }, userId);
    versions = service.getVersions(plan.id, userId);
    assert.strictEqual(versions.length, 2, 'fuera de la ventana un cambio de contenido debe abrir una segunda versión');
  });

  test('update(): cambiar solo el título sin tocar el contenido no abre ninguna versión', () => {
    const service = newService();
    const plan = service.create({ domain_id: 'dom-1', title: 'Plan W', content: 'w1' }, userId);
    service.update(plan.id, { title: 'Plan W renombrado' }, userId);

    const versions = service.getVersions(plan.id, userId);
    assert.strictEqual(versions.length, 0);
  });

  test('getVersions(): lanza NotFoundError si el plan no existe o no pertenece al usuario', () => {
    const service = newService();
    const plan = service.create({ domain_id: 'dom-1', title: 'Plan Z', content: 'z1' }, userId);

    assert.throws(() => service.getVersions(plan.id, 'otro-usuario'), /no encontrado/i);
    assert.throws(() => service.getVersions('plan-inexistente', userId), /no encontrado/i);
  });
});
