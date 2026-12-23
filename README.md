# Tacalepau Racing

Site do campeonato de kart rental **Tacalepau Racing**: classificações por temporada e categoria, calendário, transmissões, fotos, regulamento, patrocinadores, calculadora de campeão e área administrativa.

## Stack

- **web/**: SPA em Vite + React + TypeScript + Bootstrap 5 (tema escuro preto/laranja/branco), publicada na **Vercel**.
- **supabase/**: Postgres + Auth + Storage no **Supabase**. O site acessa o banco direto com `supabase-js`; a segurança fica nas políticas RLS.

```
supabase/
  config.toml
  migrations/20261216150000_initial_schema.sql   tabelas, RLS, grants e bucket public-assets
web/
  src/domain/      regras puras (pontos, descarte, classificação, calculadora, calendário) + testes
  src/api/         acesso ao Supabase
  src/auth/        sessão, perfil e guards (RequireAuth / RequireAdmin)
  src/pages/       telas públicas e admin (/admin/*)
  src/content/     textos fixos (Quem somos, categorias) - provisórios
```

## Regras do campeonato implementadas

- Pontos por posição vêm da **tabela de pontos da temporada** (Admin > Pontos por posição). Ao lançar a posição, os pontos são preenchidos e podem ser editados.
- **Pole** e **volta mais rápida** valem **+1 ponto** cada (um piloto por etapa/categoria).
- **Descarte** (opção por temporada): descarta apenas os **pontos de posição** da etapa de menor pontuação do piloto (bônus de pole/volta rápida são mantidos). Só se aplica com 2 ou mais etapas realizadas; ausência conta como 0.
- Empate: pilotos com a mesma pontuação dividem a posição e são listados por nome.
- Calculadora: simula a próxima etapa sem resultados da categoria, com ou sem descarte (padrão = configuração da temporada).

## Rodar localmente

Pré-requisito: Node 20+. Sem `web/.env.local`, o app entra no modo demonstração e usa dados temporários de `web/src/demo/mockData.ts` (incluindo a classificação Pro de 2026 baseada no print de referência). Não precisa de Supabase para navegar e apresentar a interface; autenticação, gravações e dados oficiais só funcionam depois da integração. Os dados demonstrativos devem ser removidos quando o CRUD real for implementado.

```bash
cd web
npm ci
npm run dev                  # http://localhost:5173
```

Para rodar os testes e gerar o build local:

```bash
npm test                     # testes (Vitest)
npm run build                # tsc + vite build
```

Para conectar o Supabase depois, crie `web/.env.local` a partir do exemplo e preencha as variáveis:

```bash
cp .env.example .env.local
```

### Variáveis de ambiente (`web/.env.local` e Vercel)

| Variável | Uso |
| --- | --- |
| `VITE_SUPABASE_URL` | URL do projeto (Project Settings > API) |
| `VITE_SUPABASE_ANON_KEY` | chave `anon` pública |
| `VITE_CONTACT_PHONE` | telefone exibido no rodapé e no contato |
| `VITE_WHATSAPP_PHONE` | WhatsApp só com dígitos (ex.: `5511999999999`) |
| `VITE_CONTACT_INSTAGRAM` | @ do Instagram |
| `VITE_CONTACT_EMAIL` | e-mail de contato |

Nunca use a chave `service_role` no front-end.

## Configurar o Supabase

1. Crie o projeto e aplique a migration: SQL Editor > cole `supabase/migrations/20261216150000_initial_schema.sql` > Run (ou `supabase db push` com a CLI vinculada ao projeto).
2. **Auth > URL Configuration**: defina o *Site URL* (domínio da Vercel) e adicione em *Redirect URLs* `http://localhost:5173/**` e `https://<seu-dominio>/**` (confirmação de e-mail e redefinição de senha voltam para `/minha-conta`).
3. Crie sua conta pelo site (`/cadastro`) e promova o primeiro admin no SQL Editor:

   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'seu-email@exemplo.com');
   ```

   O papel não pode ser alterado pela API (o usuário só edita nome, telefone e foto).
4. No painel `/admin`: crie a temporada (marque como atual), cadastre a tabela de pontos, os pilotos por categoria e as etapas; depois lance os resultados.

## Publicar na Vercel

1. Importe o repositório na Vercel e defina **Root Directory = `web`** (framework Vite; build `npm run build`, output `dist`).
2. Cadastre as variáveis de ambiente acima.
3. O `web/vercel.json` faz o rewrite das rotas da SPA para `index.html`.

## Pendências

- Logo enviada aplicada em `web/public/tacalepau-logo.png`, circular no header; ícones da aba gerados a partir dela (`favicon.ico`, `favicon-32.png`, `favicon.svg` e `apple-touch-icon.png` em `web/public/`).
- Telefone de contato oficial (`VITE_CONTACT_PHONE`).
- Textos oficiais de "Quem somos", história e descrição das categorias (`web/src/content/about.ts`).
- Layout final da tabela de classificação conforme o print de referência.

---

Desenvolvido por [João Yonéa](https://github.com/Jlyonea).
