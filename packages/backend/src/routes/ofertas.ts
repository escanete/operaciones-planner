import { Hono } from 'hono';
import { z } from 'zod';
import { prisma } from '../lib/db.js';
import { getUser } from '../types/index.js';

const ofertasRoutes = new Hono();

const ofertaSchema = z.object({
  folio: z.string().min(1),
  versionLabel: z.string().optional(),
  estado: z.enum(['BORRADOR','EN_REVISION','APROBADA','RECHAZADA','ENVIADA']).optional(),
  clienteId: z.string().optional().nullable(),
  contactoId: z.string().optional().nullable(),
  titulo: z.string().min(1),
  referencia: z.string().optional().nullable(),
  fechaEmision: z.string().optional().nullable(),
  validezDias: z.number().optional().nullable(),
  moneda: z.string().optional().nullable(),
  proyectoId: z.string().optional().nullable(),
  datosJson: z.string().optional(),
  totalOferta: z.number().optional().nullable(),
  notasInternas: z.string().optional().nullable(),
});

function nextVersionLabel(current: string): string {
  // "1.0" -> "1.1", "1.9" -> "1.10" simple increment
  const m = current.match(/^(\d+)\.(\d+)$/);
  if (!m) return '1.1';
  return `${m[1]}.${parseInt(m[2], 10) + 1}`;
}

function canApprove(rol: string) {
  return ['SUPER_ADMIN', 'GERENCIA', 'ADMIN_DEPTO'].includes(rol);
}
function canSeeSensitive(rol: string) {
  return ['SUPER_ADMIN', 'GERENCIA', 'COMERCIAL', 'ADMIN_DEPTO'].includes(rol);
}

function stripSensitive(datosJson: string): string {
  try {
    const d = JSON.parse(datosJson || '{}');
    // remove internal cost/margin/salary fields
    delete d.costosInternos;
    delete d.margenes;
    delete d.sueldos;
    delete d.utilidad;
    delete d.resumenInterno;
    // also scrub known sensitive numeric keys inside sections
    const scrub = (obj: any) => {
      if (!obj || typeof obj !== 'object') return;
      for (const k of Object.keys(obj)) {
        const lk = k.toLowerCase();
        if (['costo','costounit','costototal','margen','utilidad','sueldo','sueldobase','factor','ventaInterna'].some(s=>lk.includes(s.toLowerCase()))) {
          // keep venta/totalOferta public? venta to client may be ok; but "montos totales" requested hidden from engineers
          if (lk.includes('costo') || lk.includes('margen') || lk.includes('utilidad') || lk.includes('sueldo') || lk.includes('factor')) {
            delete obj[k];
          }
        }
        if (typeof obj[k] === 'object') scrub(obj[k]);
      }
    };
    scrub(d);
    return JSON.stringify(d);
  } catch { return '{}'; }
}

ofertasRoutes.get('/', async (c) => {
  const q = c.req.query('q');
  const estado = c.req.query('estado');
  const clienteId = c.req.query('clienteId');
  const where: any = {};
  if (estado) where.estado = estado;
  if (clienteId) where.clienteId = clienteId;
  if (q) {
    where.OR = [
      { folio: { contains: q } },
      { titulo: { contains: q } },
      { referencia: { contains: q } },
    ];
  }
  const items = await prisma.oferta.findMany({
    where,
    include: {
      cliente: { select: { id: true, nombre: true } },
      contacto: { select: { id: true, nombre: true } },
      responsable: { select: { id: true, name: true, apellido: true } },
      proyecto: { select: { id: true, nombre: true, codigo: true } },
      _count: { select: { versiones: true } },
    },
    orderBy: [{ updatedAt: 'desc' }],
  });
  const user = getUser(c);
  const sensitive = canSeeSensitive(user.rol);
  return c.json(items.map((o: any) => ({
    ...o,
    datosJson: sensitive ? o.datosJson : stripSensitive(o.datosJson),
    notasInternas: sensitive ? o.notasInternas : null,
    totalOferta: sensitive ? o.totalOferta : null,
  })));
});

ofertasRoutes.get('/:id', async (c) => {
  const o: any = await prisma.oferta.findUnique({
    where: { id: c.req.param('id') },
    include: {
      cliente: true,
      contacto: true,
      responsable: { select: { id: true, name: true, apellido: true, email: true } },
      aprobador: { select: { id: true, name: true, apellido: true, email: true } },
      proyecto: { select: { id: true, nombre: true, codigo: true, estado: true } },
      versiones: { select: { id: true, folio: true, version: true, versionLabel: true, estado: true, createdAt: true }, orderBy: { version: 'desc' } },
      parentOferta: { select: { id: true, folio: true, version: true, versionLabel: true, estado: true } },
    },
  });
  if (!o) return c.json({ error: 'Oferta no encontrada' }, 404);
  const user = getUser(c);
  const sensitive = canSeeSensitive(user.rol);
  return c.json({
    ...o,
    datosJson: sensitive ? o.datosJson : stripSensitive(o.datosJson),
    notasInternas: sensitive ? o.notasInternas : null,
    totalOferta: sensitive ? o.totalOferta : null,
    _perms: { canApprove: canApprove(user.rol), canSeeSensitive: sensitive },
  });
});

ofertasRoutes.post('/', async (c) => {
  const user = getUser(c);
  const body = ofertaSchema.parse(await c.req.json());
  // compute version number from label
  const versionLabel = body.versionLabel || '1.0';
  const version = parseInt(versionLabel.split('.')[0] || '1', 10) || 1;
  const oferta = await prisma.oferta.create({
    data: {
      folio: body.folio,
      version,
      versionLabel,
      estado: body.estado || 'BORRADOR',
      clienteId: body.clienteId || null,
      contactoId: body.contactoId || null,
      titulo: body.titulo,
      referencia: body.referencia || null,
      fechaEmision: body.fechaEmision ? new Date(body.fechaEmision) : null,
      validezDias: body.validezDias ?? null,
      moneda: body.moneda || 'UF',
      responsableId: user.id,
      proyectoId: body.proyectoId || null,
      datosJson: body.datosJson || '{}',
      totalOferta: body.totalOferta ?? null,
      notasInternas: body.notasInternas || null,
    },
    include: { cliente: true, contacto: true },
  });
  return c.json(oferta, 201);
});

ofertasRoutes.put('/:id', async (c) => {
  const id = c.req.param('id');
  const user = getUser(c);
  const body = ofertaSchema.partial().parse(await c.req.json());
  const existing: any = await prisma.oferta.findUnique({ where: { id } });
  if (!existing) return c.json({ error: 'Oferta no encontrada' }, 404);

  // If approved and being edited with content changes, force new version flow via /nueva-version
  // but allow simple state/admin edits. For simplicity, allow editing BORRADOR/EN_REVISION/RECHAZADA directly.
  if (existing.estado === 'APROBADA' && (body.datosJson || body.titulo || body.totalOferta !== undefined)) {
    return c.json({ error: 'Oferta aprobada: use "Nueva versión" para mantener trazabilidad.' }, 409);
  }

  const data: any = { ...body };
  if (body.fechaEmision !== undefined) data.fechaEmision = body.fechaEmision ? new Date(body.fechaEmision) : null;
  if (body.clienteId === '') data.clienteId = null;
  if (body.contactoId === '') data.contactoId = null;
  if (body.proyectoId === '') data.proyectoId = null;

  // approval handling
  if (body.estado === 'APROBADA') {
    if (!canApprove(user.rol)) return c.json({ error: 'Sin permiso para aprobar' }, 403);
    data.aprobadorId = user.id;
    data.aprobadaAt = new Date();

    // Integraci?n CRM -> Planner: al aprobar, crear/vincular proyecto autom?ticamente
    if (!existing.proyectoId) {
      let proyectoId = body.proyectoId || null;
      if (!proyectoId) {
        const codigoBase = String(existing.folio || 'OF').replace(/[^A-Za-z0-9_-]/g,'').slice(0,20);
        const codigo = codigoBase ? (codigoBase + '-V' + (existing.versionLabel||'1.0').replace(/[^0-9]/g,'') + '-PRJ') : undefined;
        const proyecto = await prisma.proyecto.create({
          data: {
            nombre: (existing.titulo || 'Proyecto desde oferta').slice(0,200),
            codigo: codigo || null,
            descripcion: 'Proyecto generado desde oferta ' + existing.folio + '-COF-' + (existing.versionLabel || '1.0'),
            clienteId: body.clienteId ?? existing.clienteId ?? null,
            estado: 'PLANIFICACION',
            prioridad: 'MEDIA',
          } as any,
        });
        proyectoId = proyecto.id;

        // Precarga WBS/materiales desde la oferta (conexi?n CRM -> Planner)
        try {
          const datos = JSON.parse(existing.datosJson || '{}');
          const secciones: Array<{ key: string; nombre: string; asMaterial?: boolean }> = [
            { key: 'serviciosIngenieria', nombre: 'Servicios de ingenier?a' },
            { key: 'serviciosCampo', nombre: 'Servicios de campo' },
            { key: 'suministro', nombre: 'Suministros / Materiales', asMaterial: true },
            { key: 'logistica', nombre: 'Log?stica y vi?ticos' },
            { key: 'serviciosOpcionales', nombre: 'Servicios opcionales' },
          ];
          let ordenAct = 0;
          for (const sec of secciones) {
            const items = Array.isArray(datos?.[sec.key]) ? datos[sec.key] : [];
            if (items.length === 0) continue;
            ordenAct += 1;
            const actividad = await prisma.actividad.create({
              data: { proyectoId, nombre: sec.nombre, orden: ordenAct, descripcion: 'Generado desde oferta ' + existing.folio + '-COF-' + (existing.versionLabel || '1.0') } as any,
            });
            let ordenT = 0;
            for (const it of items) {
              ordenT += 1;
              const nombre = String(it?.descripcion || '?tem ' + ordenT).slice(0,300);
              await prisma.tarea.create({
                data: {
                  actividadId: actividad.id,
                  nombre,
                  orden: ordenT,
                  descripcion: it?.comentarios ? String(it.comentarios) : null,
                  estado: 'PENDIENTE',
                } as any,
              });
              if (sec.asMaterial) {
                await prisma.material.create({
                  data: {
                    proyectoId,
                    nombre,
                    cantidad: Number(it?.cantidad || 1),
                    unidad: String(it?.unidad || 'UN').slice(0,30),
                    estado: 'PENDIENTE',
                    notas: 'Desde oferta ' + existing.folio + '-COF-' + (existing.versionLabel || '1.0'),
                  } as any,
                });
              }
            }
          }
        } catch (e) {
          console.error('Error precargando WBS desde oferta:', e);
          // no bloquea la aprobaci?n
        }
      }
      data.proyectoId = proyectoId;
    } else if (body.proyectoId) {
      data.proyectoId = body.proyectoId;
    }
  }

  const oferta = await prisma.oferta.update({
    where: { id },
    data,
    include: { cliente: true, contacto: true, responsable: { select: { id: true, name: true, apellido: true } } },
  });
  return c.json(oferta);
});

ofertasRoutes.post('/:id/nueva-version', async (c) => {
  const id = c.req.param('id');
  const user = getUser(c);
  const existing: any = await prisma.oferta.findUnique({ where: { id } });
  if (!existing) return c.json({ error: 'Oferta no encontrada' }, 404);
  const versionLabel = nextVersionLabel(existing.versionLabel || '1.0');
  const version = (existing.version || 1) + 1;
  const nueva = await prisma.oferta.create({
    data: {
      folio: existing.folio,
      version,
      versionLabel,
      estado: 'BORRADOR',
      clienteId: existing.clienteId,
      contactoId: existing.contactoId,
      titulo: existing.titulo,
      referencia: existing.referencia,
      fechaEmision: existing.fechaEmision,
      validezDias: existing.validezDias,
      moneda: existing.moneda,
      responsableId: user.id,
      proyectoId: existing.proyectoId,
      parentOfertaId: existing.id,
      datosJson: existing.datosJson,
      totalOferta: existing.totalOferta,
      notasInternas: existing.notasInternas,
    },
    include: { cliente: true, contacto: true },
  });
  return c.json(nueva, 201);
});

ofertasRoutes.delete('/:id', async (c) => {
  await prisma.oferta.delete({ where: { id: c.req.param('id') } });
  return c.json({ ok: true });
});

export { ofertasRoutes };
