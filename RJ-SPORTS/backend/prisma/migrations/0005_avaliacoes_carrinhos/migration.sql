-- Avaliações de clientes (só de encomendas entregues) e carrinhos abandonados (com autorização)

-- CreateTable
CREATE TABLE "Avaliacao" (
    "id" SERIAL NOT NULL,
    "produtoId" TEXT NOT NULL,
    "encomendaNumero" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "estrelas" INTEGER NOT NULL,
    "comentario" TEXT,
    "visivel" BOOLEAN NOT NULL DEFAULT true,
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Avaliacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarrinhoAbandonado" (
    "telefone" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "itens" TEXT NOT NULL,
    "total" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'aberto',
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CarrinhoAbandonado_pkey" PRIMARY KEY ("telefone")
);

-- CreateIndex
CREATE INDEX "Avaliacao_produtoId_visivel_idx" ON "Avaliacao"("produtoId", "visivel");

-- CreateIndex
CREATE UNIQUE INDEX "Avaliacao_produtoId_encomendaNumero_key" ON "Avaliacao"("produtoId", "encomendaNumero");

-- CreateIndex
CREATE INDEX "CarrinhoAbandonado_atualizadoEm_idx" ON "CarrinhoAbandonado"("atualizadoEm");
