-- CreateTable
CREATE TABLE "inventario_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "codigo" TEXT,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'CONSUMIBLE',
    "categoria" TEXT,
    "unidad" TEXT DEFAULT 'UN',
    "stockActual" REAL NOT NULL DEFAULT 0,
    "stockMinimo" REAL NOT NULL DEFAULT 0,
    "estado" TEXT NOT NULL DEFAULT 'DISPONIBLE',
    "ubicacion" TEXT,
    "serial" TEXT,
    "responsableId" TEXT,
    "proyectoId" TEXT,
    "clienteId" TEXT,
    "costoRef" REAL,
    "notas" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "inventario_items_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "inventario_items_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "inventario_items_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "inventario_movimientos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "itemId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "cantidad" REAL NOT NULL DEFAULT 1,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "proyectoId" TEXT,
    "responsableId" TEXT,
    "notas" TEXT,
    "createdById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "inventario_movimientos_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "inventario_items" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "inventario_movimientos_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "inventario_movimientos_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "inventario_movimientos_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "inventario_items_codigo_key" ON "inventario_items"("codigo");

-- CreateIndex
CREATE INDEX "inventario_items_tipo_estado_idx" ON "inventario_items"("tipo", "estado");

-- CreateIndex
CREATE INDEX "inventario_items_proyectoId_idx" ON "inventario_items"("proyectoId");

-- CreateIndex
CREATE INDEX "inventario_items_clienteId_idx" ON "inventario_items"("clienteId");

-- CreateIndex
CREATE INDEX "inventario_movimientos_itemId_fecha_idx" ON "inventario_movimientos"("itemId", "fecha");

-- CreateIndex
CREATE INDEX "inventario_movimientos_proyectoId_idx" ON "inventario_movimientos"("proyectoId");
