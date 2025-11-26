const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY

interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface OpenRouterResponse {
  id: string
  choices: {
    message: {
      content: string
      role: string
    }
    finish_reason: string
  }[]
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export async function generateWithAI(
  messages: OpenRouterMessage[],
  model: string = 'openai/gpt-4-turbo'
): Promise<string> {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OpenRouter API key not configured')
  }

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'PRD Generator',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 8000,
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to generate with AI')
  }

  const data: OpenRouterResponse = await response.json()
  return data.choices[0]?.message?.content || ''
}

export async function generatePRDSuggestions(
  projectName: string,
  projectDescription: string,
  field: 'objectives' | 'features' | 'risks' | 'resources'
): Promise<string[]> {
  const fieldPrompts = {
    objectives: `Gere 3-5 objetivos SMART para o projeto "${projectName}". Descrição: ${projectDescription}`,
    features: `Sugira 5-7 funcionalidades principais para o projeto "${projectName}". Descrição: ${projectDescription}`,
    risks: `Liste 4-6 riscos potenciais e desafios para o projeto "${projectName}". Descrição: ${projectDescription}`,
    resources: `Liste 4-6 recursos necessários (equipe, tecnologia, infraestrutura) para o projeto "${projectName}". Descrição: ${projectDescription}`,
  }

  const systemPrompt = `Você é um Product Manager experiente. Responda apenas com uma lista de itens, um por linha, sem numeração ou marcadores. Seja conciso e direto.`

  const content = await generateWithAI([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: fieldPrompts[field] },
  ])

  return content
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
}

export async function generateFullPRD(
  projectName: string,
  projectDescription: string
): Promise<{
  objectives: string[]
  targetAudience: string[]
  features: string[]
  timeline: string
  resources: string[]
  risks: string[]
  technical_stack: any
  architecture: any
  api_endpoints: any[]
  security_measures: any[]
  ui_ux_guidelines: any
  devops_deployment: any
  testing_strategy: any
  performance_requirements: any
  database_schema: any
  third_party_integrations: any[]
  monitoring_logging: any
}> {
  const systemPrompt = `Você é um Product Manager e Tech Lead experiente especializado em desenvolvimento de aplicações modernas. 
Gere um PRD TÉCNICO COMPLETO e DETALHADO em JSON válido com a seguinte estrutura:

{
  "objectives": ["objetivo SMART 1", "objetivo SMART 2", ...],
  "targetAudience": ["público-alvo 1", "público-alvo 2", ...],
  "features": ["funcionalidade detalhada 1", "funcionalidade detalhada 2", ...],
  "timeline": "estimativa realista de tempo",
  "resources": ["recurso necessário 1", "recurso necessário 2", ...],
  "risks": ["risco potencial 1", "risco potencial 2", ...],
  "technical_stack": {
    "frontend": {
      "framework": "React, Vue, Next.js, ou Angular (escolha o mais moderno e adequado)",
      "language": "TypeScript",
      "ui_library": "shadcn/ui, Tailwind CSS, Material-UI ou similar",
      "state_management": "Zustand, Redux Toolkit, ou React Query",
      "build_tool": "Vite ou Turbopack",
      "styling": "Tailwind CSS com design system moderno"
    },
    "backend": {
      "framework": "Node.js com Express/Fastify, Python com FastAPI, ou Go com Gin",
      "language": "TypeScript, Python, ou Go",
      "runtime": "Node.js, Python, ou Go runtime",
      "api_style": "RESTful ou GraphQL"
    },
    "database": {
      "type": "PostgreSQL, MongoDB, ou Supabase",
      "orm": "Prisma, TypeORM, ou Mongoose",
      "caching": "Redis ou Vercel KV"
    },
    "infrastructure": {
      "hosting": "Vercel, AWS, ou Cloudflare",
      "cdn": "Cloudflare CDN ou Vercel Edge Network",
      "monitoring": "Sentry, Datadog, ou Vercel Analytics"
    }
  },
  "architecture": {
    "pattern": "Microserviços, Monolito Modular, ou Serverless",
    "description": "Descrição detalhada da arquitetura escolhida",
    "components": ["Componente 1", "Componente 2", ...],
    "data_flow": "Fluxo de dados detalhado",
    "scalability": "Estratégia de escalabilidade horizontal e vertical"
  },
  "api_endpoints": [
    {
      "method": "GET, POST, PUT, DELETE, ou PATCH",
      "path": "/api/v1/resource",
      "description": "Descrição do endpoint",
      "parameters": ["param1: tipo", "param2: tipo"],
      "response": "Estrutura da resposta JSON",
      "authentication": "JWT, OAuth 2.0, ou API Key"
    }
  ],
  "security_measures": [
    {
      "type": "Autenticação",
      "description": "Implementar JWT com refresh tokens",
      "implementation": "Usar Supabase Auth ou Auth0"
    },
    {
      "type": "Autorização",
      "description": "Row Level Security (RLS) no banco de dados",
      "implementation": "Políticas RLS no Supabase/PostgreSQL"
    },
    {
      "type": "Criptografia",
      "description": "HTTPS obrigatório, dados sensíveis criptografados",
      "implementation": "TLS 1.3, bcrypt para senhas"
    },
    {
      "type": "Rate Limiting",
      "description": "Limitar requisições por IP/usuário",
      "implementation": "Cloudflare Rate Limiting ou middleware"
    }
  ],
  "ui_ux_guidelines": {
    "design_system": "shadcn/ui ou Material Design 3",
    "color_palette": ["#primary", "#secondary", "#accent"],
    "typography": "Inter, Poppins, ou System Font Stack",
    "components": ["Button", "Input", "Card", "Modal", ...],
    "accessibility": ["WCAG 2.1 AA", "Keyboard navigation", "Screen reader support"],
    "responsive_breakpoints": ["mobile: 640px", "tablet: 768px", "desktop: 1024px"]
  },
  "devops_deployment": {
    "ci_cd": "GitHub Actions, GitLab CI, ou Vercel",
    "containers": "Docker com Docker Compose",
    "cloud_provider": "Vercel, AWS, ou Cloudflare",
    "environment_strategy": "Development, Staging, Production",
    "deployment_process": ["Build", "Test", "Deploy to staging", "E2E tests", "Deploy to production"]
  },
  "testing_strategy": {
    "unit_tests": "Vitest ou Jest com cobertura >80%",
    "integration_tests": "Supertest para APIs",
    "e2e_tests": "Playwright ou Cypress",
    "coverage_target": "80% mínimo",
    "tools": ["Vitest", "Playwright", "Testing Library"]
  },
  "performance_requirements": {
    "response_time": "<200ms para APIs, <3s para carregamento inicial",
    "throughput": "1000+ requisições/segundo",
    "scalability": "Auto-scaling baseado em carga",
    "optimization_strategies": ["Code splitting", "Lazy loading", "Image optimization", "CDN caching"]
  },
  "database_schema": {
    "tables": [
      {
        "name": "users",
        "description": "Tabela de usuários",
        "columns": [
          {"name": "id", "type": "UUID", "description": "Identificador único"},
          {"name": "email", "type": "TEXT", "description": "Email do usuário"}
        ]
      }
    ],
    "relationships": ["users -> profiles (1:1)", "users -> posts (1:N)"],
    "indexes": ["idx_users_email", "idx_posts_user_id"]
  },
  "third_party_integrations": [
    {
      "service": "Supabase",
      "purpose": "Banco de dados e autenticação",
      "authentication": "API Key + Service Role Key"
    }
  ],
  "monitoring_logging": {
    "monitoring_tools": ["Sentry", "Vercel Analytics"],
    "logging_strategy": "Structured logging com níveis (error, warn, info, debug)",
    "alerting": ["Email para erros críticos", "Slack para warnings"],
    "metrics": ["Response time", "Error rate", "User activity", "API usage"]
  }
}

IMPORTANTE: 
- Use tecnologias MODERNAS e ATUAIS (2024-2025)
- Seja ESPECÍFICO e DETALHADO em todas as seções
- Inclua pelo menos 5-7 endpoints de API principais
- Inclua pelo menos 4-6 medidas de segurança
- Inclua 3-5 integrações com serviços terceiros
- Seja realista e prático nas escolhas tecnológicas
- Responda APENAS com o JSON válido, sem explicações adicionais ou markdown`

  const userPrompt = `Gere um PRD TÉCNICO COMPLETO e DETALHADO para o projeto "${projectName}". 

Descrição: ${projectDescription}

O PRD deve ser PROFISSIONAL, COMPLETO e incluir TODAS as seções técnicas necessárias para desenvolver uma aplicação moderna, segura e escalável. 
Use as MELHORES PRÁTICAS e TECNOLOGIAS ATUAIS do mercado.`

  const content = await generateWithAI([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ], 'openai/gpt-4-turbo')

  try {
    // Try to extract JSON from the response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      // Ensure all fields have default values
      return {
        objectives: parsed.objectives || [],
        targetAudience: parsed.targetAudience || [],
        features: parsed.features || [],
        timeline: parsed.timeline || '',
        resources: parsed.resources || [],
        risks: parsed.risks || [],
        technical_stack: parsed.technical_stack || null,
        architecture: parsed.architecture || null,
        api_endpoints: parsed.api_endpoints || [],
        security_measures: parsed.security_measures || [],
        ui_ux_guidelines: parsed.ui_ux_guidelines || null,
        devops_deployment: parsed.devops_deployment || null,
        testing_strategy: parsed.testing_strategy || null,
        performance_requirements: parsed.performance_requirements || null,
        database_schema: parsed.database_schema || null,
        third_party_integrations: parsed.third_party_integrations || [],
        monitoring_logging: parsed.monitoring_logging || null,
      }
    }
    throw new Error('No JSON found in response')
  } catch (error) {
    console.error('Error parsing PRD JSON:', error)
    // Return empty structure if parsing fails
    return {
      objectives: [],
      targetAudience: [],
      features: [],
      timeline: '',
      resources: [],
      risks: [],
      technical_stack: null,
      architecture: null,
      api_endpoints: [],
      security_measures: [],
      ui_ux_guidelines: null,
      devops_deployment: null,
      testing_strategy: null,
      performance_requirements: null,
      database_schema: null,
      third_party_integrations: [],
      monitoring_logging: null,
    }
  }
}

