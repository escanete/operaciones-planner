import { Hono } from 'hono';
import { z } from 'zod';
import { prisma } from '../lib/db.js';

const contactosRoutes = new Hono();

const contactoSchema = z.object({
  clienteId: z.string().min(1),
  nombre: z.string().min(1).max(200),
  cargo: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  telefono: z.string().optional(),
  esPrincipal: z.boolean().default(false),
  activo: z.boolean().default(true),
  notas: z.string().optional(),
});

contactosRoutes.get('/', async (c) => {
  const clienteId = c.req.query('clienteId');
  const q = c.req.query('q');
  const where: any = {};
  if (clienteId) where.clienteId = clienteId;
  if (q) {
    where.OR = [
      { nombre: { contains: q } },
      { email: { contains: q } },
      { cargo: { contains: q } },
    ];
  }
  const contactos = await prisma.contacto.findMany({
    where,
    include: { cliente: { select: { id: true, nombre: true } } },
    orderBy: [{ esPrincipal: 'desc' }, { nombre: 'asc' }],
  });
  return c.json(contactos);
});

contactosRoutes.get('/:id', async (c) => {
  const contacto = await prisma.contacto.findUnique({
    where: { id: c.req.param('id') },
    include: { cliente: true },
  });
  if (!contacto) return c.json({ error: 'Contacto no encontrado' }, 404);
  return c.json(contacto);
});

contactosRoutes.post('/', async (c) => {
  const body = contactoSchema.parse(await c.req.json());
  if (body.esPrincipal) {
    await prisma.contacto.updateMany({ where: { clienteId: body.clienteId, esPrincipal: true }, data: { esPrincipal: false } });
  }
  const contacto = await prisma.contacto.create({
    data: {
      ...body,
      email: body.email || null,
      cargo: body.cargo || null,
      telefono: body.telefono || null,
      notas: body.notas || null,
    },
    include: { cliente: { select: { id: true, nombre: true } } },
  });
  return c.json(contacto, 201);
});

contactosRoutes.put('/:id', async (c) => {
  const id = c.req.param('id');
  const body = contactoSchema.partial().parse(await c.req.json());
  const existing = await prisma.contacto.findUnique({ where: { id } });
  if (!existing) return c.json({ error: 'Contacto no encontrado' }, 404);
  const clienteId = body.clienteId || existing.clienteId;
  if (body.esPrincipal) {
    await prisma.contacto.updateMany({ where: { clienteId, esPrincipal: true, id: { not: id } }, data: { esPrincipal: false } });
  }
  const contacto = await prisma.contacto.update({
    where: { id },
    data: {
      ...body,
      email: body.email === '' ? null : body.email,
      cargo: body.cargo === '' ? null : body.cargo,
      telefono: body.telefono === '' ? null : body.telefono,
      notas: body.notas === '' ? null : body.notas,
    },
    include: { cliente: { select: { id: true, nombre: true } } },
  });
  return c.json(contacto);
});

contactosRoutes.delete('/:id', async (c) => {
  const id = c.req.param('id');
  await prisma.contacto.delete({ where: { id } });
  return c.json({ ok: true });
});

export { contactosRoutes };
