# Obra Coophavila II — Controle de Compras

Aplicativo (PWA) para controlar as compras da construção da kitnet no bairro
Coophavila II, Campo Grande-MS: cadastro de compras por etapa da obra (da
fundação ao acabamento), fotos de notas fiscais e fotos de acompanhamento do
andamento da obra, com orçamento previsto x gasto por etapa.

Funciona como app instalável no iPhone e no iPad direto pelo Safari — sem
precisar de App Store nem de conta de desenvolvedor Apple.

## Passo a passo para colocar no ar

### 1. Criar o banco de dados (Supabase — gratuito)

1. Crie uma conta em [supabase.com](https://supabase.com) e um novo projeto.
2. No painel do projeto, vá em **SQL Editor** → **New query**.
3. Copie todo o conteúdo do arquivo [`supabase/schema.sql`](./supabase/schema.sql)
   deste repositório, cole no editor e clique em **Run**.
   Isso cria as tabelas de compras, etapas, fotos e orçamento, os buckets de
   armazenamento das fotos, as políticas de segurança (cada usuário só vê os
   próprios dados) e já cadastra automaticamente as 12 etapas padrão de uma
   construção residencial para qualquer novo usuário.
4. Em **Project Settings → API**, copie a **Project URL** e a chave
   **anon public**.
5. (Opcional, recomendado) Em **Authentication → Providers → Email**, você
   pode desativar a exigência de confirmação por e-mail se quiser entrar
   direto após o cadastro.

### 2. Configurar o projeto

```bash
npm install
cp .env.example .env
```

Edite o `.env` e cole a URL e a chave copiadas no passo anterior:

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima-publica
```

### 3. Testar localmente

```bash
npm run dev
```

Abra o endereço mostrado no terminal, crie sua conta (e-mail e senha) e
comece a usar.

### 4. Publicar (deploy gratuito)

O jeito mais simples é usar a [Vercel](https://vercel.com) ou a
[Netlify](https://netlify.com):

1. Suba este repositório para o GitHub (se ainda não estiver lá).
2. Na Vercel/Netlify, clique em "New Project" e importe o repositório.
3. Configure as variáveis de ambiente `VITE_SUPABASE_URL` e
   `VITE_SUPABASE_ANON_KEY` (as mesmas do `.env`) no painel do projeto.
4. Build command: `npm run build` — Output directory: `dist`.
5. Publique. Você receberá uma URL do tipo `https://seu-app.vercel.app`.

### 5. Instalar no iPhone / iPad

1. Abra a URL publicada no **Safari** (precisa ser Safari, não Chrome).
2. Toque no ícone de compartilhar (quadrado com seta para cima).
3. Escolha **"Adicionar à Tela de Início"**.
4. Pronto — o app aparece na tela inicial com ícone próprio e abre em tela
   cheia, como um app nativo.

## Funcionalidades

- **Login por e-mail/senha**, com dados sincronizados na nuvem entre iPhone
  e iPad.
- **Etapas da obra**: 12 etapas pré-cadastradas (serviços preliminares,
  fundação, estrutura, alvenaria, cobertura, elétrica, hidráulica, reboco,
  revestimentos, esquadrias, pintura, acabamento) — edite, adicione ou
  remova conforme sua obra, com orçamento previsto por etapa.
- **Compras**: cadastro de cada compra com etapa, valor, fornecedor,
  categoria, forma de pagamento, quantidade/unidade, data e foto da nota
  fiscal (tirada na hora pela câmera ou escolhida da galeria).
- **Fotos da obra**: galeria de fotos do andamento, organizadas por etapa e
  data, para acompanhamento e comprovação futura.
- **Painel (Início)**: orçamento total x gasto, saldo, progresso de gasto
  por etapa e alerta quando uma etapa estoura o orçamento previsto.
- **Funciona offline para leitura**: como é um PWA com service worker, o
  app abre mesmo sem internet (usando os últimos dados carregados); para
  cadastrar compras e enviar fotos é necessário conexão.

## Stack técnica

- [Vite](https://vite.dev) + React + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [Supabase](https://supabase.com) (Postgres + Auth + Storage) como backend
- PWA (`vite-plugin-pwa`) para instalação no iPhone/iPad

## Scripts

```bash
npm run dev       # ambiente de desenvolvimento
npm run build     # build de produção (gera a pasta dist/)
npm run preview   # serve o build de produção localmente
npm run lint      # checagem de lint
```
