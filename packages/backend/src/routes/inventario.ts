import { Hono } from 'hono';
import { z } from 'zod';
import { prisma } from '../lib/db.js';
import { getUser } from '../types/index.js';

const inventarioRoutes = new Hono();

const itemSchema = z.object({
  codigo: z.string().optional().nullable(),
  nombre: z.string().min(1),
  tipo: z.enum(['CONSUMIBLE','ACTIVO']).default('CONSUMIBLE'),
  categoria: z.string().optional().nullable(),
  unidad: z.string().optional().nullable(),
  stockActual: z.number().optional(),
  stockMinimo: z.number().optional(),
  estado: z.enum(['DISPONIBLE','EN_USO','MANTENCION','BAJA']).optional(),
  ubicacion: z.string().optional().nullable(),
  serial: z.string().optional().nullable(),
  responsableId: z.string().optional().nullable(),
  proyectoId: z.string().optional().nullable(),
  clienteId: z.string().optional().nullable(),
  costoRef: z.number().optional().nullable(),
  notas: z.string().optional().nullable(),
  activo: z.boolean().optional(),
});

inventarioRoutes.get('/items', async (c) => {
  const q = c.req.query('q');
  const tipo = c.req.query('tipo');
  const estado = c.req.query('estado');
  const where: any = {};
  if (tipo) where.tipo = tipo;
  if (estado) where.estado = estado;
  if (q) where.OR = [{ nombre: { contains: q } }, { codigo: { contains: q } }, { serial: { contains: q } }, { categoria: { contains: q } }];
  const items = await prisma.inventarioItem.findMany({
    where,
    include: {
      proyecto: { select: { id: true, nombre: true, codigo: true } },
      cliente: { select: { id: true, nombre: true } },
      responsable: { select: { id: true, name: true, apellido: true } },
      _count: { select: { movimientos: true } },
    },
    orderBy: [{ updatedAt: 'desc' }],
  });
  return c.json(items);
});

inventarioRoutes.post('/items', async (c) => {
  const body = itemSchema.parse(await c.req.json());
  const item = await prisma.inventarioItem.create({
    data: {
      ...body,
      codigo: body.codigo || null,
      categoria: body.categoria || null,
      unidad: body.unidad || 'UN',
      ubicacion: body.ubicacion || null,
      serial: body.serial || null,
      responsableId: body.responsableId || null,
      proyectoId: body.proyectoId || null,
      clienteId: body.clienteId || null,
      notas: body.notas || null,
      stockActual: body.stockActual ?? 0,
      stockMinimo: body.stockMinimo ?? 0,
      estado: body.estado || 'DISPONIBLE',
      activo: body.activo ?? true,
    } as any,
  });
  return c.json(item, 201);
});

inventarioRoutes.put('/items/:id', async (c) => {
  const id = c.req.param('id');
  const body = itemSchema.partial().parse(await c.req.json());
  const data: any = { ...body };
  ['codigo','categoria','ubicacion','serial','responsableId','proyectoId','clienteId','notas'].forEach(k => { if (data[k] === '') data[k] = null; });
  const item = await prisma.inventarioItem.update({ where: { id }, data });
  return c.json(item);
});

inventarioRoutes.delete('/items/:id', async (c) => {
  await prisma.inventarioItem.delete({ where: { id: c.req.param('id') } });
  return c.json({ ok: true });
});

inventarioRoutes.get('/items/:id/movimientos', async (c) => {
  const itemId = c.req.param('id');
  const movs = await prisma.inventarioMovimiento.findMany({
    where: { itemId },
    include: {
      proyecto: { select: { id: true, nombre: true, codigo: true } },
      responsable: { select: { id: true, name: true, apellido: true } },
      createdBy: { select: { id: true, name: true, apellido: true } },
    },
    orderBy: [{ fecha: 'desc' }, { createdAt: 'desc' }],
  });
  return c.json(movs);
});

const movSchema = z.object({
  tipo: z.enum(['INGRESO','EGRESO','AJUSTE','ASIGNACION','DEVOLUCION','BAJA']),
  cantidad: z.number().default(1),
  fecha: z.string().optional(),
  proyectoId: z.string().optional().nullable(),
  responsableId: z.string().optional().nullable(),
  notas: z.string().optional().nullable(),
});

inventarioRoutes.post('/items/:id/movimientos', async (c) => {
  const user = getUser(c);
  const itemId = c.req.param('id');
  const body = movSchema.parse(await c.req.json());
  const item = await prisma.inventarioItem.findUnique({ where: { id: itemId } });
  if (!item) return c.json({ error: 'Item no encontrado' }, 404);

  const mov = await prisma.inventarioMovimiento.create({
    data: {
      itemId,
      tipo: body.tipo,
      cantidad: body.cantidad,
      fecha: body.fecha ? new Date(body.fecha) : new Date(),
      proyectoId: body.proyectoId || null,
      responsableId: body.responsableId || null,
      notas: body.notas || null,
      createdById: user.id,
    } as any,
  });

  // actualizar stock/estado
  let stock = item.stockActual;
  let estado = item.estado;
  let proyectoId = item.proyectoId;
  let responsableId = item.responsableId;
  switch (body.tipo) {
    case 'INGRESO': stock = stock + body.cantidad; if (estado === 'BAJA') estado = 'DISPONIBLE'; break;
    case 'EGRESO': stock = Math.max(0, stock - body.cantidad); break;
    case 'AJUSTE': stock = body.cantidad; break;
    case 'ASIGNACION': estado = 'EN_USO'; proyectoId = body.proyectoId || item.proyectoId; responsableId = body.responsableId || item.responsableId; break;
    case 'DEVOLUCION': estado = 'DISPONIBLE'; proyectoId = null; break;
    case 'BAJA': estado = 'BAJA'; stock = item.tipo === 'ACTIVO' ? stock : Math.max(0, stock - body.cantidad); break;
  }
  await prisma.inventarioItem.update({ where: { id: itemId }, data: { stockActual: stock, estado, proyectoId, responsableId } as any });

  return c.json(mov, 201);
});

export { inventarioRoutes };
