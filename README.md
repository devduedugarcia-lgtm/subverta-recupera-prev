# Subverta Recupera Prev — Apurador de Verbas Indenizatórias

Etapa 1: front JS responsivo por módulos/cards lazy (GitHub + Vercel) conversando
com Supabase/PostgreSQL. XML bruto **não** vai para o Supabase: o parser roda no
navegador e envia só agregados processados. CPF só como hash + máscara.
Login de verdade e direitos de acesso entram depois do fluxo de importação
funcionar; antes do deploy, por desencargo, a entrada é protegida por uma
**senha provisória única** (`APP_PASSWORD` na Vercel, nunca no código).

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

## Senha provisória de entrada

Antes de publicar, configure na Vercel (Settings → Environment Variables):

- `APP_PASSWORD` — senha única de entrada, escolhida por você. Sem ela, a
  API responde 503 e nada abre; com ela, a tela de login emite um cookie
  HttpOnly assinado (HMAC, 12h) e `/api/modulo` e `/api/importar` exigem
  sessão válida. A importação continua exigindo também o `IMPORT_TOKEN`.
- `SESSION_SECRET` (opcional, recomendado) — segredo de assinatura do
  cookie. Sem ele, a assinatura deriva da própria `APP_PASSWORD` e trocar
  a senha invalida as sessões; com ele, troque também o `SESSION_SECRET`
  para derrubar sessões antigas.

É uma porta provisória, não o login definitivo: sem usuários nem papéis.
Os arquivos estáticos do front são públicos, mas nenhum dado sai da API
sem sessão.

## Variáveis de ambiente

Veja `.env.example`. Obrigatórias no servidor:

- `APP_PASSWORD` (senha provisória de entrada, só na Vercel)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (secreta, só na Vercel)
- `IMPORT_TOKEN` (token simples da etapa 1 para a rota de importação)

## Teste de aceite

```bash
npm test
```

Confere os valores de referência do Excel conferido na DCTFWeb real:
2026-06 analítica 1,384,245.92, S-5001 1,341,079.24, diferença 43,166.68,
DARF 345,467.24.
