-- CreateTable
CREATE TABLE "contactos" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "cargo" TEXT,
    "email" TEXT,
    "telefono" TEXT,
    "esPrincipal" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "notas" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contactos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ofertas" (
    "id" TEXT NOT NULL,
    "folio" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "versionLabel" TEXT NOT NULL DEFAULT '1.0',
    "estado" TEXT NOT NULL DEFAULT 'BORRADOR',
    "clienteId" TEXT,
    "contactoId" TEXT,
    "titulo" TEXT NOT NULL,
    "referencia" TEXT,
    "fechaEmision" TIMESTAMP(3),
    "validezDias" INTEGER,
    "moneda" TEXT DEFAULT 'UF',
    "responsableId" TEXT,
    "aprobadorId" TEXT,
    "aprobadaAt" TIMESTAMP(3),
    "proyectoId" TEXT,
    "parentOfertaId" TEXT,
    "datosJson" TEXT NOT NULL DEFAULT '{}',
    "totalOferta" DOUBLE PRECISION,
    "notasInternas" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ofertas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "contactos_clienteId_idx" ON "contactos"("clienteId");
CREATE INDEX "ofertas_clienteId_idx" ON "ofertas"("clienteId");
CREATE INDEX "ofertas_estado_idx" ON "ofertas"("estado");
CREATE INDEX "ofertas_folio_idx" ON "ofertas"("folio");
CREATE INDEX "ofertas_proyectoId_idx" ON "ofertas"("proyectoId");

-- AddForeignKey
ALTER TABLE "contactos" ADD CONSTRAINT "contactos_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ofertas" ADD CONSTRAINT "ofertas_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ofertas" ADD CONSTRAINT "ofertas_contactoId_fkey" FOREIGN KEY ("contactoId") REFERENCES "contactos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ofertas" ADD CONSTRAINT "ofertas_responsableId_fkey" FOREIGN KEY ("responsableId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ofertas" ADD CONSTRAINT "ofertas_aprobadorId_fkey" FOREIGN KEY ("aprobadorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ofertas" ADD CONSTRAINT "ofertas_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "proyectos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ofertas" ADD CONSTRAINT "ofertas_parentOfertaId_fkey" FOREIGN KEY ("parentOfertaId") REFERENCES "ofertas"("id") ON DELETE SET NULL ON UPDATE CASCADE;
