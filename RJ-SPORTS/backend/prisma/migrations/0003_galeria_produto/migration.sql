-- Galeria: várias fotos por produto (lista JSON, a primeira é a principal)
ALTER TABLE "Produto" ADD COLUMN "imagens" TEXT NOT NULL DEFAULT '[]';

-- Os produtos que já tinham foto ficam com ela como primeira da galeria
UPDATE "Produto" SET "imagens" = json_build_array("imagem")::text WHERE "imagem" IS NOT NULL AND "imagem" <> '';
