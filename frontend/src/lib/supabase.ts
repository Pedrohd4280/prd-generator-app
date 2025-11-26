import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for database
export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface TechnicalStack {
  frontend: {
    framework: string
    language: string
    ui_library: string
    state_management: string
    build_tool: string
    styling: string
  }
  backend: {
    framework: string
    language: string
    runtime: string
    api_style: string
  }
  database: {
    type: string
    orm: string
    caching: string
  }
  infrastructure: {
    hosting: string
    cdn: string
    monitoring: string
  }
}

export interface Architecture {
  pattern: string
  description: string
  components: string[]
  data_flow: string
  scalability: string
}

export interface APIEndpoint {
  method: string
  path: string
  description: string
  parameters: string[]
  response: string
  authentication: string
}

export interface SecurityMeasure {
  type: string
  description: string
  implementation: string
}

export interface UIUXGuidelines {
  design_system: string
  color_palette: string[]
  typography: string
  components: string[]
  accessibility: string[]
  responsive_breakpoints: string[]
}

export interface DevOpsDeployment {
  ci_cd: string
  containers: string
  cloud_provider: string
  environment_strategy: string
  deployment_process: string[]
}

export interface TestingStrategy {
  unit_tests: string
  integration_tests: string
  e2e_tests: string
  coverage_target: string
  tools: string[]
}

export interface PerformanceRequirements {
  response_time: string
  throughput: string
  scalability: string
  optimization_strategies: string[]
}

export interface DatabaseSchema {
  tables: Array<{
    name: string
    description: string
    columns: Array<{ name: string; type: string; description: string }>
  }>
  relationships: string[]
  indexes: string[]
}

export interface ThirdPartyIntegration {
  service: string
  purpose: string
  authentication: string
}

export interface MonitoringLogging {
  monitoring_tools: string[]
  logging_strategy: string
  alerting: string[]
  metrics: string[]
}

export interface PRD {
  id: string
  user_id: string
  project_name: string
  project_description: string | null
  objectives: string[]
  target_audience: string[]
  features: string[]
  timeline: string | null
  resources: string[]
  risks: string[]
  ai_generated_content: string | null
  status: 'draft' | 'published'
  created_at: string
  updated_at: string
  // New technical fields
  technical_stack: TechnicalStack | null
  architecture: Architecture | null
  api_endpoints: APIEndpoint[]
  security_measures: SecurityMeasure[]
  ui_ux_guidelines: UIUXGuidelines | null
  devops_deployment: DevOpsDeployment | null
  testing_strategy: TestingStrategy | null
  performance_requirements: PerformanceRequirements | null
  database_schema: DatabaseSchema | null
  third_party_integrations: ThirdPartyIntegration[]
  monitoring_logging: MonitoringLogging | null
}

export interface PRDTemplate {
  id: string
  user_id: string | null
  name: string
  description: string | null
  template_data: {
    objectives: string[]
    target_audience: string[]
    features: string[]
    timeline: string
    resources: string[]
    risks: string[]
  }
  is_public: boolean
  created_at: string
}

