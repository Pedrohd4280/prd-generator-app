-- Expand PRD Schema with Technical Details
-- Run this SQL in your Supabase SQL Editor

-- Add new columns to prds table for technical specifications
ALTER TABLE public.prds 
ADD COLUMN IF NOT EXISTS technical_stack JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS architecture JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS api_endpoints JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS security_measures JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS ui_ux_guidelines JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS devops_deployment JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS testing_strategy JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS performance_requirements JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS database_schema JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS third_party_integrations JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS monitoring_logging JSONB DEFAULT '{}'::jsonb;

-- Add comments for documentation
COMMENT ON COLUMN public.prds.technical_stack IS 'Stack tecnológico completo (frontend, backend, banco de dados, etc)';
COMMENT ON COLUMN public.prds.architecture IS 'Arquitetura do sistema (microserviços, monólito, serverless, etc)';
COMMENT ON COLUMN public.prds.api_endpoints IS 'Lista de endpoints da API com métodos, parâmetros e respostas';
COMMENT ON COLUMN public.prds.security_measures IS 'Medidas de segurança implementadas (autenticação, autorização, criptografia, etc)';
COMMENT ON COLUMN public.prds.ui_ux_guidelines IS 'Diretrizes de UI/UX (design system, componentes, acessibilidade)';
COMMENT ON COLUMN public.prds.devops_deployment IS 'Estratégia de DevOps e deployment (CI/CD, containers, cloud)';
COMMENT ON COLUMN public.prds.testing_strategy IS 'Estratégia de testes (unitários, integração, E2E, etc)';
COMMENT ON COLUMN public.prds.performance_requirements IS 'Requisitos de performance (tempo de resposta, throughput, etc)';
COMMENT ON COLUMN public.prds.database_schema IS 'Schema do banco de dados (tabelas, relacionamentos, índices)';
COMMENT ON COLUMN public.prds.third_party_integrations IS 'Integrações com serviços terceiros';
COMMENT ON COLUMN public.prds.monitoring_logging IS 'Estratégia de monitoramento e logging';

