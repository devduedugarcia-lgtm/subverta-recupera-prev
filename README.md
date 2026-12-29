# Subverta Recupera Prev — Apurador de Verbas Indenizatórias

Etapa 1: front JS responsivo por módulos/cards lazy (GitHub + Vercel) conversando
com Supabase/PostgreSQL. XML bruto **não** vai para o Supabase: o parser roda no
navegador e envia só agregados processados. CPF só como hash + máscara.
Login e direitos de acesso entram depois do fluxo de importação funcionar.

## Estrutura

- `public/` — front estático (dashboard limpo, módulos que só populam ao clicar)
- `api/` — funções serverless da Vercel; a chave do Supabase fica no servidor,
  nunca no navegador
- `supabase/migrations/` — schema mínimo da etapa 1 com views
  `vw_conferencia_s5001`, `vw_conferencia_s5011` e `vw_cpfs_match`
- `tests/` — teste de aceite contra os valores conferidos no Excel/DCTFWeb
- `docs/etapa1.md` — desenho e decisões da etapa

## Setup Supabase

1. Crie um projeto no Supabase.
2. Aplique a migration em `supabase/migrations/` (SQL Editor ou Supabase CLI).
3. Copie a URL do projeto e a chave `service_role` para as variáveis da Vercel
   (nunca commite a chave; veja `.env.example`).

## Setup Vercel

1. Importe este repositório na Vercel (framework: Other, sem build).
2. Configure as variáveis de ambiente abaixo.
3. Deploy. O front chama `/api/*`; a função serverless fala com o Supabase.

## Variáveis de ambiente

Veja `.env.example`. Obrigatórias no servidor:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (secreta, só na Vercel)
- `IMPORT_TOKEN` (token simples da etapa 1 para a rota de importação)

## Teste de aceite

```bash
node tests/aceite.mjs
```

Confere os valores de referência do Excel conferido na DCTFWeb real:
2026-06 analítica 1,384,245.92, S-5001 1,341,079.24, diferença 43,166.68,
DARF 345,467.24.
