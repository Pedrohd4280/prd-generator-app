# 🚀 PRD Generator - Gerador de Documentos de Requisitos de Produto

<p align="center">
  <img src="https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind-3.x-06B6D4?style=for-the-badge&logo=tailwindcss" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=for-the-badge&logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/OpenRouter-AI-FF6B6B?style=for-the-badge" alt="OpenRouter" />
</p>

## 📋 Sobre o Projeto

Aplicação moderna para geração de **PRDs (Product Requirements Documents)** com integração de **IA** para criação automática de documentos técnicos completos.

O PRD Generator permite criar documentos profissionais que incluem:
- 📝 Descrição e objetivos do projeto
- 👥 Público-alvo e stakeholders
- ⚡ Funcionalidades detalhadas
- 🔧 **Stack tecnológico completo** (Frontend, Backend, Database, Infraestrutura)
- 🏗️ **Arquitetura do sistema** (Microserviços, Monolito, Serverless)
- 🔌 **Endpoints de API** documentados
- 🔒 **Medidas de segurança** (Autenticação, Autorização, Criptografia)
- 🎨 **Diretrizes UI/UX** (Design System, Cores, Tipografia)
- 🚀 **DevOps e Deployment** (CI/CD, Containers, Cloud)
- 🧪 **Estratégia de testes** (Unitários, E2E, Cobertura)
- ⚡ **Requisitos de performance**
- 📊 **Monitoramento e logging**

## ✨ Funcionalidades

### 🤖 Geração com IA
- Gere PRDs completos com um clique usando GPT-4 Turbo
- Sugestões inteligentes para cada seção
- Tecnologias e práticas atuais (2024-2025)

### 🔐 Autenticação
- Login com email/senha via Supabase Auth
- Registro de novos usuários
- Recuperação de senha
- Sessões persistentes

### 📄 Gerenciamento de PRDs
- Criação manual ou assistida por IA
- Salvamento automático como rascunho
- Edição e exclusão de documentos
- Filtros por status (rascunho/publicado)

### 📤 Exportação
- Exportar para PDF
- Exportar para Markdown
- Preview profissional do documento

## 🛠️ Tecnologias

| Categoria | Tecnologia |
|-----------|------------|
| **Frontend** | React 18, TypeScript, Vite |
| **UI/UX** | Tailwind CSS, shadcn/ui, Lucide Icons |
| **Backend** | Supabase (PostgreSQL + Auth + RLS) |
| **IA** | OpenRouter API (GPT-4 Turbo) |
| **Exports** | jsPDF, html2canvas |
| **Routing** | React Router v6 |

## 📁 Estrutura do Projeto

```
prd-generator-app/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # Componentes shadcn/ui
│   │   │   └── ProtectedRoute.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.tsx      # Hook de autenticação
│   │   │   └── use-toast.ts     # Hook de notificações
│   │   ├── lib/
│   │   │   ├── supabase.ts      # Cliente Supabase + Types
│   │   │   ├── openrouter.ts    # Cliente OpenRouter API
│   │   │   └── utils.ts         # Utilitários
│   │   ├── pages/
│   │   │   ├── Login.tsx        # Página de login/registro
│   │   │   ├── Dashboard.tsx    # Dashboard principal
│   │   │   └── PRDGenerator.tsx # Editor de PRD
│   │   ├── App.tsx              # Rotas da aplicação
│   │   └── main.tsx             # Entry point
│   ├── supabase/
│   │   └── migrations/          # Scripts SQL
│   ├── .env                     # Variáveis de ambiente
│   └── package.json
└── README.md
```

## 🚀 Instalação

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Conta no [Supabase](https://supabase.com)
- Chave API do [OpenRouter](https://openrouter.ai)

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/prd-generator-app.git
cd prd-generator-app/frontend
npm install
```

### 2. Configure as variáveis de ambiente

Crie o arquivo `.env` na pasta `frontend/`:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-publica-jwt
SUPABASE_SERVICE_KEY=sua-service-role-key
VITE_OPENROUTER_API_KEY=sua-chave-openrouter
```

### 3. Configure o Supabase

1. Crie um projeto no [Supabase Dashboard](https://supabase.com/dashboard)
2. Vá em **SQL Editor** e execute os scripts:
   - `frontend/supabase/migrations/001_initial_schema.sql`
   - `frontend/supabase/migrations/002_expand_prd_schema.sql`
3. Em **Authentication > Providers**, habilite o provedor **Email**
4. (Opcional) Desabilite "Confirm email" para testes

### 4. Inicie o servidor

```bash
npm run dev
```

Acesse: http://localhost:5173

## 📊 Banco de Dados

### Tabela `profiles`
Estende os usuários do Supabase Auth com informações adicionais (nome, avatar).

### Tabela `prds`
Armazena os documentos PRD com todos os campos técnicos:

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `project_name` | TEXT | Nome do projeto |
| `project_description` | TEXT | Descrição detalhada |
| `objectives` | JSONB | Lista de objetivos SMART |
| `target_audience` | JSONB | Público-alvo |
| `features` | JSONB | Funcionalidades |
| `timeline` | TEXT | Cronograma |
| `resources` | JSONB | Recursos necessários |
| `risks` | JSONB | Riscos e desafios |
| `technical_stack` | JSONB | Stack tecnológico completo |
| `architecture` | JSONB | Arquitetura do sistema |
| `api_endpoints` | JSONB | Endpoints da API |
| `security_measures` | JSONB | Medidas de segurança |
| `ui_ux_guidelines` | JSONB | Diretrizes UI/UX |
| `devops_deployment` | JSONB | DevOps e deployment |
| `testing_strategy` | JSONB | Estratégia de testes |
| `performance_requirements` | JSONB | Requisitos de performance |
| `database_schema` | JSONB | Schema do banco de dados |
| `third_party_integrations` | JSONB | Integrações com terceiros |
| `monitoring_logging` | JSONB | Monitoramento e logging |

### Tabela `prd_templates`
Templates personalizados e públicos para PRDs.

## 🔒 Segurança

- **Row Level Security (RLS)** habilitado em todas as tabelas
- Usuários só acessam seus próprios dados
- Chaves de API armazenadas em variáveis de ambiente
- Autenticação JWT via Supabase Auth
- HTTPS obrigatório em produção

## 📜 Scripts

```bash
npm run dev      # Servidor de desenvolvimento
npm run build    # Build de produção
npm run preview  # Preview do build
npm run lint     # Linting com ESLint
```

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'feat: adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Autor

Desenvolvido com ❤️ usando as melhores tecnologias modernas.

---

<p align="center">
  <strong>PRD Generator</strong> - Transforme suas ideias em documentos técnicos profissionais 🚀
</p>
