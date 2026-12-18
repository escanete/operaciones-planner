-- DropIndex
DROP INDEX "materiales_catalogoId_idx";

-- CreateTable
CREATE TABLE "contactos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "clienteId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "cargo" TEXT,
    "email" TEXT,
    "telefono" TEXT,
    "esPrincipal" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "notas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "contactos_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ofertas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "folio" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "versionLabel" TEXT NOT NULL DEFAULT '1.0',
    "estado" TEXT NOT NULL DEFAULT 'BORRADOR',
    "clienteId" TEXT,
    "contactoId" TEXT,
    "titulo" TEXT NOT NULL,
    "referencia" TEXT,
    "fechaEmision" DATETIME,
    "validezDias" INTEGER,
    "moneda" TEXT DEFAULT 'UF',
    "responsableId" TEXT,
    "aprobadorId" TEXT,
    "aprobadaAt" DATETIME,
    "proyectoId" TEXT,
    "parentOfertaId" TEXT,
    "datosJson" TEXT NOT NULL DEFAULT '{}',
    "totalOferta" REAL,
    "notasInternas" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ofertas_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ofertas_contactoId_fkey" FOREIGN KEY ("contactoId") REFERENCES "contactos" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ofertas_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ofertas_aprobadorId_fkey" FOREIGN KEY ("aprobadorId") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ofertas_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ofertas_parentOfertaId_fkey" FOREIGN KEY ("parentOfertaId") REFERENCES "ofertas" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "contactos_clienteId_idx" ON "contactos"("clienteId");

-- CreateIndex
CREATE INDEX "ofertas_clienteId_idx" ON "ofertas"("clienteId");

-- CreateIndex
CREATE INDEX "ofertas_estado_idx" ON "ofertas"("estado");

-- CreateIndex
CREATE INDEX "ofertas_folio_idx" ON "ofertas"("folio");

-- CreateIndex
CREATE INDEX "ofertas_proyectoId_idx" ON "ofertas"("proyectoId");
