-- CreateTable
CREATE TABLE "inventario_items" (
    "id" TEXT NOT NULL,
    "codigo" TEXT,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'CONSUMIBLE',
    "categoria" TEXT,
    "unidad" TEXT DEFAULT 'UN',
    "stockActual" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "stockMinimo" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "estado" TEXT NOT NULL DEFAULT 'DISPONIBLE',
    "ubicacion" TEXT,
    "serial" TEXT,
    "responsableId" TEXT,
    "proyectoId" TEXT,
    "clienteId" TEXT,
    "costoRef" DOUBLE PRECISION,
    "notas" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "inventario_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "inventario_movimientos" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "cantidad" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "proyectoId" TEXT,
    "responsableId" TEXT,
    "notas" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "inventario_movimientos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "inventario_items_codigo_key" ON "inventario_items"("codigo");
CREATE INDEX "inventario_items_tipo_estado_idx" ON "inventario_items"("tipo", "estado");
CREATE INDEX "inventario_items_proyectoId_idx" ON "inventario_items"("proyectoId");
CREATE INDEX "inventario_items_clienteId_idx" ON "inventario_items"("clienteId");
CREATE INDEX "inventario_movimientos_itemId_fecha_idx" ON "inventario_movimientos"("itemId", "fecha");
CREATE INDEX "inventario_movimientos_proyectoId_idx" ON "inventario_movimientos"("proyectoId");

ALTER TABLE "inventario_items" ADD CONSTRAINT "inventario_items_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "inventario_items" ADD CONSTRAINT "inventario_items_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "inventario_items" ADD CONSTRAINT "inventario_items_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "inventario_movimientos" ADD CONSTRAINT "inventario_movimientos_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "inventario_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "inventario_movimientos" ADD CONSTRAINT "inventario_movimientos_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "inventario_movimientos" ADD CONSTRAINT "inventario_movimientos_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "inventario_movimientos" ADD CONSTRAINT "inventario_movimientos_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
