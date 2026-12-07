-- Cores dos produtos (lista JSON de { nome, hex }) e a cor escolhida em cada artigo da encomenda
ALTER TABLE "Produto" ADD COLUMN "cores" TEXT NOT NULL DEFAULT '[]';
ALTER TABLE "EncomendaItem" ADD COLUMN "cor" TEXT;
