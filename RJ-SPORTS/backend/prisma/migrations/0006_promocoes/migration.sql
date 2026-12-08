-- CreateTable
CREATE TABLE "Promocao" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "percentagem" INTEGER NOT NULL,
    "alvo" TEXT NOT NULL DEFAULT 'todos',
    "categoriaId" TEXT,
    "produtos" TEXT NOT NULL DEFAULT '[]',
    "inicio" TIMESTAMP(3) NOT NULL,
    "fim" TIMESTAMP(3) NOT NULL,
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Promocao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Promocao_fim_idx" ON "Promocao"("fim");
