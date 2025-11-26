import { useState, useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { supabase, PRD, TechnicalStack, Architecture, APIEndpoint, SecurityMeasure, UIUXGuidelines, DevOpsDeployment, TestingStrategy, PerformanceRequirements, DatabaseSchema, ThirdPartyIntegration, MonitoringLogging } from '@/lib/supabase'
import { generatePRDSuggestions, generateFullPRD } from '@/lib/openrouter'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Save, 
  Eye, 
  Sparkles, 
  Loader2,
  FileText,
  Download,
  RefreshCw
} from 'lucide-react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

interface PRDData {
  projectName: string
  projectDescription: string
  objectives: string[]
  targetAudience: string[]
  features: string[]
  timeline: string
  resources: string[]
  risks: string[]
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

const defaultData: PRDData = {
  projectName: '',
  projectDescription: '',
  objectives: [''],
  targetAudience: [''],
  features: [''],
  timeline: '',
  resources: [''],
  risks: [''],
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

export default function PRDGenerator() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { toast } = useToast()

  const [data, setData] = useState<PRDData>(defaultData)
  const [showPreview, setShowPreview] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isGenerating, setIsGenerating] = useState<string | null>(null)
  const [existingPRD, setExistingPRD] = useState<PRD | null>(null)

  const isAIMode = searchParams.get('ai') === 'true'

  useEffect(() => {
    if (id && id !== 'new') {
      fetchPRD()
    }
  }, [id])

  const fetchPRD = async () => {
    if (!id || id === 'new') return

    setIsLoading(true)
    try {
      const { data: prd, error } = await supabase
        .from('prds')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error

      setExistingPRD(prd)
      setData({
        projectName: prd.project_name || '',
        projectDescription: prd.project_description || '',
        objectives: prd.objectives?.length ? prd.objectives : [''],
        targetAudience: prd.target_audience?.length ? prd.target_audience : [''],
        features: prd.features?.length ? prd.features : [''],
        timeline: prd.timeline || '',
        resources: prd.resources?.length ? prd.resources : [''],
        risks: prd.risks?.length ? prd.risks : [''],
        technical_stack: prd.technical_stack || null,
        architecture: prd.architecture || null,
        api_endpoints: prd.api_endpoints || [],
        security_measures: prd.security_measures || [],
        ui_ux_guidelines: prd.ui_ux_guidelines || null,
        devops_deployment: prd.devops_deployment || null,
        testing_strategy: prd.testing_strategy || null,
        performance_requirements: prd.performance_requirements || null,
        database_schema: prd.database_schema || null,
        third_party_integrations: prd.third_party_integrations || [],
        monitoring_logging: prd.monitoring_logging || null,
      })
    } catch (error) {
      console.error('Error fetching PRD:', error)
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível carregar o PRD.',
      })
      navigate('/dashboard')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (field: keyof PRDData, value: string | string[]) => {
    setData(prev => ({ ...prev, [field]: value }))
  }

  const handleArrayChange = (field: keyof PRDData, index: number, value: string) => {
    const arr = [...(data[field] as string[])]
    arr[index] = value
    handleChange(field, arr)
  }

  const addArrayItem = (field: keyof PRDData) => {
    handleChange(field, [...(data[field] as string[]), ''])
  }

  const removeArrayItem = (field: keyof PRDData, index: number) => {
    const arr = (data[field] as string[]).filter((_, i) => i !== index)
    handleChange(field, arr.length ? arr : [''])
  }

  const handleSave = async (status: 'draft' | 'published' = 'draft') => {
    if (!user) return

    if (!data.projectName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'O nome do projeto é obrigatório.',
      })
      return
    }

    setIsSaving(true)

    const prdData = {
      user_id: user.id,
      project_name: data.projectName,
      project_description: data.projectDescription,
      objectives: data.objectives.filter(o => o.trim()),
      target_audience: data.targetAudience.filter(t => t.trim()),
      features: data.features.filter(f => f.trim()),
      timeline: data.timeline,
      resources: data.resources.filter(r => r.trim()),
      risks: data.risks.filter(r => r.trim()),
      technical_stack: data.technical_stack,
      architecture: data.architecture,
      api_endpoints: data.api_endpoints,
      security_measures: data.security_measures,
      ui_ux_guidelines: data.ui_ux_guidelines,
      devops_deployment: data.devops_deployment,
      testing_strategy: data.testing_strategy,
      performance_requirements: data.performance_requirements,
      database_schema: data.database_schema,
      third_party_integrations: data.third_party_integrations,
      monitoring_logging: data.monitoring_logging,
      status,
      updated_at: new Date().toISOString(),
    }

    try {
      if (existingPRD) {
        const { error } = await supabase
          .from('prds')
          .update(prdData)
          .eq('id', existingPRD.id)

        if (error) throw error
      } else {
        const { data: newPRD, error } = await supabase
          .from('prds')
          .insert(prdData)
          .select()
          .single()

        if (error) throw error
        setExistingPRD(newPRD)
      }

      toast({
        title: status === 'published' ? 'PRD publicado!' : 'Rascunho salvo!',
        description: status === 'published' 
          ? 'Seu documento foi publicado com sucesso.'
          : 'Seu rascunho foi salvo com sucesso.',
      })

      if (status === 'published') {
        navigate('/dashboard')
      }
    } catch (error) {
      console.error('Error saving PRD:', error)
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível salvar o PRD.',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleGenerateAI = async (field: 'objectives' | 'features' | 'risks' | 'resources') => {
    if (!data.projectName || !data.projectDescription) {
      toast({
        variant: 'destructive',
        title: 'Atenção',
        description: 'Preencha o nome e a descrição do projeto antes de gerar com IA.',
      })
      return
    }

    setIsGenerating(field)

    try {
      const suggestions = await generatePRDSuggestions(
        data.projectName,
        data.projectDescription,
        field
      )

      if (suggestions.length > 0) {
        const fieldMap: Record<string, keyof PRDData> = {
          objectives: 'objectives',
          features: 'features',
          risks: 'risks',
          resources: 'resources',
        }
        handleChange(fieldMap[field], suggestions)
        toast({
          title: 'Gerado com sucesso!',
          description: `${suggestions.length} sugestões foram adicionadas.`,
        })
      }
    } catch (error) {
      console.error('Error generating with AI:', error)
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível gerar sugestões com IA.',
      })
    } finally {
      setIsGenerating(null)
    }
  }

  const handleGenerateFullPRD = async () => {
    if (!data.projectName || !data.projectDescription) {
      toast({
        variant: 'destructive',
        title: 'Atenção',
        description: 'Preencha o nome e a descrição do projeto.',
      })
      return
    }

    setIsGenerating('full')

    try {
      const generated = await generateFullPRD(data.projectName, data.projectDescription)

      setData(prev => ({
        ...prev,
        objectives: generated.objectives.length ? generated.objectives : prev.objectives,
        targetAudience: generated.targetAudience.length ? generated.targetAudience : prev.targetAudience,
        features: generated.features.length ? generated.features : prev.features,
        timeline: generated.timeline || prev.timeline,
        resources: generated.resources.length ? generated.resources : prev.resources,
        risks: generated.risks.length ? generated.risks : prev.risks,
        technical_stack: generated.technical_stack || prev.technical_stack,
        architecture: generated.architecture || prev.architecture,
        api_endpoints: generated.api_endpoints.length ? generated.api_endpoints : prev.api_endpoints,
        security_measures: generated.security_measures.length ? generated.security_measures : prev.security_measures,
        ui_ux_guidelines: generated.ui_ux_guidelines || prev.ui_ux_guidelines,
        devops_deployment: generated.devops_deployment || prev.devops_deployment,
        testing_strategy: generated.testing_strategy || prev.testing_strategy,
        performance_requirements: generated.performance_requirements || prev.performance_requirements,
        database_schema: generated.database_schema || prev.database_schema,
        third_party_integrations: generated.third_party_integrations.length ? generated.third_party_integrations : prev.third_party_integrations,
        monitoring_logging: generated.monitoring_logging || prev.monitoring_logging,
      }))

      toast({
        title: 'PRD gerado com sucesso!',
        description: 'Revise e ajuste as informações conforme necessário.',
      })
    } catch (error) {
      console.error('Error generating full PRD:', error)
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível gerar o PRD com IA.',
      })
    } finally {
      setIsGenerating(null)
    }
  }

  const exportToPDF = async () => {
    const element = document.getElementById('prd-preview')
    if (!element) return

    try {
      const canvas = await html2canvas(element, { scale: 2 })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      
      const imgWidth = 210
      const pageHeight = 295
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight
      let position = 0

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      pdf.save(`${data.projectName.replace(/\s+/g, '-').toLowerCase()}-prd.pdf`)
      toast({
        title: 'PDF exportado!',
        description: 'O documento foi baixado com sucesso.',
      })
    } catch (error) {
      console.error('Error exporting PDF:', error)
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Não foi possível exportar o PDF.',
      })
    }
  }

  const exportToMarkdown = () => {
    const markdown = `# Product Requirements Document: ${data.projectName}

*Gerado em ${new Date().toLocaleDateString('pt-BR')}*

## 1. Descrição do Projeto
${data.projectDescription}

## 2. Objetivos
${data.objectives.filter(o => o.trim()).map(o => `- ${o}`).join('\n')}

## 3. Público-Alvo
${data.targetAudience.filter(t => t.trim()).map(t => `- ${t}`).join('\n')}

## 4. Funcionalidades
${data.features.filter(f => f.trim()).map(f => `- ${f}`).join('\n')}

${data.timeline ? `## 5. Timeline\n${data.timeline}` : ''}

${data.resources.filter(r => r.trim()).length > 0 ? `## 6. Recursos Necessários\n${data.resources.filter(r => r.trim()).map(r => `- ${r}`).join('\n')}` : ''}

${data.risks.filter(r => r.trim()).length > 0 ? `## 7. Riscos e Desafios\n${data.risks.filter(r => r.trim()).map(r => `- ${r}`).join('\n')}` : ''}

${data.technical_stack ? `## 8. Stack Tecnológico

### Frontend
- Framework: ${data.technical_stack.frontend?.framework || 'N/A'}
- Linguagem: ${data.technical_stack.frontend?.language || 'N/A'}
- UI Library: ${data.technical_stack.frontend?.ui_library || 'N/A'}
- State Management: ${data.technical_stack.frontend?.state_management || 'N/A'}
- Build Tool: ${data.technical_stack.frontend?.build_tool || 'N/A'}
- Styling: ${data.technical_stack.frontend?.styling || 'N/A'}

### Backend
- Framework: ${data.technical_stack.backend?.framework || 'N/A'}
- Linguagem: ${data.technical_stack.backend?.language || 'N/A'}
- Runtime: ${data.technical_stack.backend?.runtime || 'N/A'}
- API Style: ${data.technical_stack.backend?.api_style || 'N/A'}

### Banco de Dados
- Tipo: ${data.technical_stack.database?.type || 'N/A'}
- ORM: ${data.technical_stack.database?.orm || 'N/A'}
- Caching: ${data.technical_stack.database?.caching || 'N/A'}

### Infraestrutura
- Hosting: ${data.technical_stack.infrastructure?.hosting || 'N/A'}
- CDN: ${data.technical_stack.infrastructure?.cdn || 'N/A'}
- Monitoring: ${data.technical_stack.infrastructure?.monitoring || 'N/A'}
` : ''}

${data.architecture ? `## 9. Arquitetura

**Padrão:** ${data.architecture.pattern}

**Descrição:** ${data.architecture.description}

**Componentes:**
${data.architecture.components?.map(c => `- ${c}`).join('\n') || 'N/A'}

**Fluxo de Dados:** ${data.architecture.data_flow || 'N/A'}

**Escalabilidade:** ${data.architecture.scalability || 'N/A'}
` : ''}

${data.api_endpoints.length > 0 ? `## 10. Endpoints da API

${data.api_endpoints.map((endpoint, idx) => `### ${idx + 1}. ${endpoint.method} ${endpoint.path}

**Descrição:** ${endpoint.description}

**Parâmetros:** ${endpoint.parameters?.join(', ') || 'N/A'}

**Resposta:** ${endpoint.response || 'N/A'}

**Autenticação:** ${endpoint.authentication || 'N/A'}

`).join('\n')}` : ''}

${data.security_measures.length > 0 ? `## 11. Medidas de Segurança

${data.security_measures.map((measure, idx) => `### ${idx + 1}. ${measure.type}

**Descrição:** ${measure.description}

**Implementação:** ${measure.implementation}

`).join('\n')}` : ''}

${data.ui_ux_guidelines ? `## 12. Diretrizes UI/UX

**Design System:** ${data.ui_ux_guidelines.design_system || 'N/A'}

**Paleta de Cores:** ${data.ui_ux_guidelines.color_palette?.join(', ') || 'N/A'}

**Tipografia:** ${data.ui_ux_guidelines.typography || 'N/A'}

**Componentes:** ${data.ui_ux_guidelines.components?.join(', ') || 'N/A'}

**Acessibilidade:** ${data.ui_ux_guidelines.accessibility?.join(', ') || 'N/A'}
` : ''}

${data.devops_deployment ? `## 13. DevOps e Deployment

**CI/CD:** ${data.devops_deployment.ci_cd || 'N/A'}

**Containers:** ${data.devops_deployment.containers || 'N/A'}

**Cloud Provider:** ${data.devops_deployment.cloud_provider || 'N/A'}

**Estratégia de Ambientes:** ${data.devops_deployment.environment_strategy || 'N/A'}

**Processo de Deployment:**
${data.devops_deployment.deployment_process?.map(p => `- ${p}`).join('\n') || 'N/A'}
` : ''}

${data.testing_strategy ? `## 14. Estratégia de Testes

**Testes Unitários:** ${data.testing_strategy.unit_tests || 'N/A'}

**Testes de Integração:** ${data.testing_strategy.integration_tests || 'N/A'}

**Testes E2E:** ${data.testing_strategy.e2e_tests || 'N/A'}

**Cobertura Alvo:** ${data.testing_strategy.coverage_target || 'N/A'}

**Ferramentas:** ${data.testing_strategy.tools?.join(', ') || 'N/A'}
` : ''}

${data.performance_requirements ? `## 15. Requisitos de Performance

**Tempo de Resposta:** ${data.performance_requirements.response_time || 'N/A'}

**Throughput:** ${data.performance_requirements.throughput || 'N/A'}

**Escalabilidade:** ${data.performance_requirements.scalability || 'N/A'}

**Estratégias de Otimização:**
${data.performance_requirements.optimization_strategies?.map(s => `- ${s}`).join('\n') || 'N/A'}
` : ''}

${data.third_party_integrations.length > 0 ? `## 16. Integrações com Terceiros

${data.third_party_integrations.map((integration, idx) => `### ${idx + 1}. ${integration.service}

**Propósito:** ${integration.purpose}

**Autenticação:** ${integration.authentication}

`).join('\n')}` : ''}

${data.monitoring_logging ? `## 17. Monitoramento e Logging

**Ferramentas de Monitoramento:** ${data.monitoring_logging.monitoring_tools?.join(', ') || 'N/A'}

**Estratégia de Logging:** ${data.monitoring_logging.logging_strategy || 'N/A'}

**Alertas:** ${data.monitoring_logging.alerting?.join(', ') || 'N/A'}

**Métricas:** ${data.monitoring_logging.metrics?.join(', ') || 'N/A'}
` : ''}

---
*Gerado em ${new Date().toLocaleDateString('pt-BR')}*
`

    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${data.projectName.replace(/\s+/g, '-').toLowerCase()}-prd.md`
    a.click()
    URL.revokeObjectURL(url)

    toast({
      title: 'Markdown exportado!',
      description: 'O documento foi baixado com sucesso.',
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-violet-950">
        <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
      </div>
    )
  }

  const renderArrayField = (
    field: keyof PRDData,
    label: string,
    placeholder: string,
    aiEnabled: boolean = false
  ) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-slate-200">{label}</Label>
        {aiEnabled && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleGenerateAI(field as 'objectives' | 'features' | 'risks' | 'resources')}
            disabled={isGenerating === field}
            className="text-violet-400 hover:text-violet-300 hover:bg-violet-500/10"
          >
            {isGenerating === field ? (
              <Loader2 className="w-4 h-4 animate-spin mr-1" />
            ) : (
              <Sparkles className="w-4 h-4 mr-1" />
            )}
            Gerar com IA
          </Button>
        )}
      </div>
      {(data[field] as string[]).map((item, index) => (
        <div key={index} className="flex gap-2">
          <Input
            value={item}
            onChange={(e) => handleArrayChange(field, index, e.target.value)}
            placeholder={placeholder}
            className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-violet-500"
          />
          {(data[field] as string[]).length > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeArrayItem(field, index)}
              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      ))}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => addArrayItem(field)}
        className="text-slate-400 hover:text-white"
      >
        <Plus className="w-4 h-4 mr-1" />
        Adicionar
      </Button>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-violet-950">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMiI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />

      {/* Header */}
      <header className="relative z-10 border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/dashboard')}
              className="text-slate-400 hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-white">
                  {existingPRD ? 'Editar PRD' : 'Novo PRD'}
                </h1>
                <p className="text-xs text-slate-400">
                  {isAIMode ? 'Modo IA ativado' : 'Modo manual'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setShowPreview(!showPreview)}
              className="border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              <Eye className="w-4 h-4 mr-2" />
              {showPreview ? 'Editar' : 'Visualizar'}
            </Button>
            <Button
              variant="outline"
              onClick={() => handleSave('draft')}
              disabled={isSaving}
              className="border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Salvar Rascunho
            </Button>
            <Button
              onClick={() => handleSave('published')}
              disabled={isSaving}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
            >
              Publicar
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 py-8">
        {showPreview ? (
          /* Preview Mode */
          <Card className="bg-white text-slate-900 max-w-4xl mx-auto">
            <div id="prd-preview" className="p-8">
              <div className="text-center mb-8 pb-6 border-b">
                <h1 className="text-3xl font-bold mb-2">{data.projectName || 'Nome do Projeto'}</h1>
                <p className="text-slate-500 text-sm">
                  Gerado em {new Date().toLocaleDateString('pt-BR')}
                </p>
              </div>

              <section className="mb-6">
                <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                  Descrição do Projeto
                </h2>
                <p className="text-slate-700 leading-relaxed">
                  {data.projectDescription || 'Sem descrição'}
                </p>
              </section>

              {data.objectives.some(o => o.trim()) && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Objetivos
                  </h2>
                  <ul className="list-disc list-inside space-y-2">
                    {data.objectives.filter(o => o.trim()).map((obj, i) => (
                      <li key={i} className="text-slate-700">{obj}</li>
                    ))}
                  </ul>
                </section>
              )}

              {data.targetAudience.some(t => t.trim()) && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Público-Alvo
                  </h2>
                  <ul className="list-disc list-inside space-y-2">
                    {data.targetAudience.filter(t => t.trim()).map((aud, i) => (
                      <li key={i} className="text-slate-700">{aud}</li>
                    ))}
                  </ul>
                </section>
              )}

              {data.features.some(f => f.trim()) && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Funcionalidades
                  </h2>
                  <ul className="list-disc list-inside space-y-2">
                    {data.features.filter(f => f.trim()).map((feat, i) => (
                      <li key={i} className="text-slate-700">{feat}</li>
                    ))}
                  </ul>
                </section>
              )}

              {data.timeline && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Timeline
                  </h2>
                  <p className="text-slate-700">{data.timeline}</p>
                </section>
              )}

              {data.resources.some(r => r.trim()) && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Recursos Necessários
                  </h2>
                  <ul className="list-disc list-inside space-y-2">
                    {data.resources.filter(r => r.trim()).map((res, i) => (
                      <li key={i} className="text-slate-700">{res}</li>
                    ))}
                  </ul>
                </section>
              )}

              {data.risks.some(r => r.trim()) && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Riscos e Desafios
                  </h2>
                  <ul className="list-disc list-inside space-y-2">
                    {data.risks.filter(r => r.trim()).map((risk, i) => (
                      <li key={i} className="text-slate-700">{risk}</li>
                    ))}
                  </ul>
                </section>
              )}

              {data.technical_stack && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Stack Tecnológico
                  </h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-2">Frontend</h3>
                      <ul className="text-slate-700 text-sm space-y-1">
                        <li><strong>Framework:</strong> {data.technical_stack.frontend?.framework || 'N/A'}</li>
                        <li><strong>Linguagem:</strong> {data.technical_stack.frontend?.language || 'N/A'}</li>
                        <li><strong>UI Library:</strong> {data.technical_stack.frontend?.ui_library || 'N/A'}</li>
                        <li><strong>State Management:</strong> {data.technical_stack.frontend?.state_management || 'N/A'}</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-2">Backend</h3>
                      <ul className="text-slate-700 text-sm space-y-1">
                        <li><strong>Framework:</strong> {data.technical_stack.backend?.framework || 'N/A'}</li>
                        <li><strong>Linguagem:</strong> {data.technical_stack.backend?.language || 'N/A'}</li>
                        <li><strong>Runtime:</strong> {data.technical_stack.backend?.runtime || 'N/A'}</li>
                        <li><strong>API Style:</strong> {data.technical_stack.backend?.api_style || 'N/A'}</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-2">Banco de Dados</h3>
                      <ul className="text-slate-700 text-sm space-y-1">
                        <li><strong>Tipo:</strong> {data.technical_stack.database?.type || 'N/A'}</li>
                        <li><strong>ORM:</strong> {data.technical_stack.database?.orm || 'N/A'}</li>
                        <li><strong>Caching:</strong> {data.technical_stack.database?.caching || 'N/A'}</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-2">Infraestrutura</h3>
                      <ul className="text-slate-700 text-sm space-y-1">
                        <li><strong>Hosting:</strong> {data.technical_stack.infrastructure?.hosting || 'N/A'}</li>
                        <li><strong>CDN:</strong> {data.technical_stack.infrastructure?.cdn || 'N/A'}</li>
                        <li><strong>Monitoring:</strong> {data.technical_stack.infrastructure?.monitoring || 'N/A'}</li>
                      </ul>
                    </div>
                  </div>
                </section>
              )}

              {data.architecture && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Arquitetura
                  </h2>
                  <p className="text-slate-700 font-medium mb-2">{data.architecture.pattern}</p>
                  <p className="text-slate-700 mb-3">{data.architecture.description}</p>
                  {data.architecture.components && data.architecture.components.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-2">Componentes:</h3>
                      <ul className="list-disc list-inside text-slate-700">
                        {data.architecture.components.map((comp, i) => (
                          <li key={i}>{comp}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              )}

              {data.api_endpoints.length > 0 && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Endpoints da API
                  </h2>
                  <div className="space-y-3">
                    {data.api_endpoints.map((endpoint, i) => (
                      <div key={i} className="border-l-4 border-violet-500 pl-4 py-2">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-1 bg-violet-100 text-violet-700 rounded text-xs font-mono">
                            {endpoint.method}
                          </span>
                          <span className="font-mono text-sm text-slate-800">{endpoint.path}</span>
                        </div>
                        <p className="text-slate-700 text-sm mb-1">{endpoint.description}</p>
                        <p className="text-slate-600 text-xs">Auth: {endpoint.authentication || 'N/A'}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {data.security_measures.length > 0 && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Medidas de Segurança
                  </h2>
                  <div className="space-y-3">
                    {data.security_measures.map((measure, i) => (
                      <div key={i} className="border-l-4 border-red-500 pl-4 py-2">
                        <p className="font-semibold text-slate-800 mb-1">{measure.type}</p>
                        <p className="text-slate-700 text-sm mb-1">{measure.description}</p>
                        <p className="text-slate-600 text-xs">Implementação: {measure.implementation}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {data.testing_strategy && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Estratégia de Testes
                  </h2>
                  <div className="grid grid-cols-2 gap-4 text-slate-700 text-sm">
                    <div>
                      <p><strong>Testes Unitários:</strong> {data.testing_strategy.unit_tests || 'N/A'}</p>
                      <p><strong>Testes E2E:</strong> {data.testing_strategy.e2e_tests || 'N/A'}</p>
                    </div>
                    <div>
                      <p><strong>Cobertura Alvo:</strong> {data.testing_strategy.coverage_target || 'N/A'}</p>
                      <p><strong>Ferramentas:</strong> {data.testing_strategy.tools?.join(', ') || 'N/A'}</p>
                    </div>
                  </div>
                </section>
              )}

              {data.performance_requirements && (
                <section className="mb-6">
                  <h2 className="text-xl font-semibold mb-3 text-violet-700 border-b-2 border-violet-200 pb-2">
                    Requisitos de Performance
                  </h2>
                  <div className="text-slate-700 text-sm space-y-1">
                    <p><strong>Tempo de Resposta:</strong> {data.performance_requirements.response_time || 'N/A'}</p>
                    <p><strong>Throughput:</strong> {data.performance_requirements.throughput || 'N/A'}</p>
                    <p><strong>Escalabilidade:</strong> {data.performance_requirements.scalability || 'N/A'}</p>
                  </div>
                </section>
              )}
            </div>

            <div className="p-6 border-t bg-slate-50 flex flex-wrap gap-3">
              <Button onClick={exportToPDF} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Exportar PDF
              </Button>
              <Button onClick={exportToMarkdown} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Exportar Markdown
              </Button>
            </div>
          </Card>
        ) : (
          /* Edit Mode */
          <div className="max-w-4xl mx-auto">
            {isAIMode && (
              <Card className="bg-gradient-to-r from-violet-900/50 to-purple-900/50 border-violet-500/30 mb-6">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-violet-400" />
                    <div>
                      <p className="text-white font-medium">Modo IA Ativado</p>
                      <p className="text-slate-400 text-sm">
                        Preencha nome e descrição, depois clique para gerar o PRD completo
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={handleGenerateFullPRD}
                    disabled={isGenerating === 'full'}
                    className="bg-violet-600 hover:bg-violet-700"
                  >
                    {isGenerating === 'full' ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4 mr-2" />
                    )}
                    Gerar PRD Completo
                  </Button>
                </CardContent>
              </Card>
            )}

            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-5 bg-slate-800/50 mb-6 overflow-x-auto">
                <TabsTrigger value="basic" className="data-[state=active]:bg-violet-600 whitespace-nowrap">
                  Básico
                </TabsTrigger>
                <TabsTrigger value="details" className="data-[state=active]:bg-violet-600 whitespace-nowrap">
                  Detalhes
                </TabsTrigger>
                <TabsTrigger value="technical" className="data-[state=active]:bg-violet-600 whitespace-nowrap">
                  Técnico
                </TabsTrigger>
                <TabsTrigger value="security" className="data-[state=active]:bg-violet-600 whitespace-nowrap">
                  Segurança
                </TabsTrigger>
                <TabsTrigger value="planning" className="data-[state=active]:bg-violet-600 whitespace-nowrap">
                  Planejamento
                </TabsTrigger>
              </TabsList>

              <TabsContent value="basic">
                <Card className="bg-slate-900/50 border-slate-700/50">
                  <CardHeader>
                    <CardTitle className="text-white">Informações Básicas</CardTitle>
                    <CardDescription className="text-slate-400">
                      Defina o nome e a descrição do seu projeto
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="projectName" className="text-slate-200">
                        Nome do Projeto *
                      </Label>
                      <Input
                        id="projectName"
                        value={data.projectName}
                        onChange={(e) => handleChange('projectName', e.target.value)}
                        placeholder="Ex: Sistema de Gestão de Vendas"
                        className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-violet-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="projectDescription" className="text-slate-200">
                        Descrição do Projeto *
                      </Label>
                      <Textarea
                        id="projectDescription"
                        value={data.projectDescription}
                        onChange={(e) => handleChange('projectDescription', e.target.value)}
                        placeholder="Descreva detalhadamente o projeto, seu propósito e principais características..."
                        rows={5}
                        className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-violet-500"
                      />
                    </div>

                    <Separator className="bg-slate-700" />

                    {renderArrayField('objectives', 'Objetivos *', 'Digite um objetivo do projeto', true)}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="details">
                <Card className="bg-slate-900/50 border-slate-700/50">
                  <CardHeader>
                    <CardTitle className="text-white">Detalhes do Produto</CardTitle>
                    <CardDescription className="text-slate-400">
                      Defina o público-alvo e funcionalidades
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {renderArrayField('targetAudience', 'Público-Alvo', 'Descreva um segmento do público-alvo')}
                    
                    <Separator className="bg-slate-700" />
                    
                    {renderArrayField('features', 'Funcionalidades *', 'Descreva uma funcionalidade principal', true)}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="technical">
                <Card className="bg-slate-900/50 border-slate-700/50">
                  <CardHeader>
                    <CardTitle className="text-white">Especificações Técnicas</CardTitle>
                    <CardDescription className="text-slate-400">
                      Stack tecnológico, arquitetura, APIs e infraestrutura
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700">
                      <p className="text-slate-300 text-sm">
                        💡 <strong>Dica:</strong> Use o botão "Gerar PRD Completo" para preencher automaticamente todas as seções técnicas com as melhores práticas e tecnologias atuais.
                      </p>
                    </div>

                    {data.technical_stack && (
                      <div className="space-y-4">
                        <Label className="text-slate-200 text-lg">Stack Tecnológico</Label>
                        <div className="grid grid-cols-2 gap-4 p-4 bg-slate-800/30 rounded-lg">
                          <div>
                            <p className="text-slate-400 text-sm mb-2">Frontend</p>
                            <p className="text-white">{data.technical_stack.frontend?.framework || 'Não definido'}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 text-sm mb-2">Backend</p>
                            <p className="text-white">{data.technical_stack.backend?.framework || 'Não definido'}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 text-sm mb-2">Banco de Dados</p>
                            <p className="text-white">{data.technical_stack.database?.type || 'Não definido'}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 text-sm mb-2">Hosting</p>
                            <p className="text-white">{data.technical_stack.infrastructure?.hosting || 'Não definido'}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {data.architecture && (
                      <div className="space-y-4">
                        <Label className="text-slate-200 text-lg">Arquitetura</Label>
                        <div className="p-4 bg-slate-800/30 rounded-lg">
                          <p className="text-white font-medium mb-2">{data.architecture.pattern}</p>
                          <p className="text-slate-300 text-sm">{data.architecture.description}</p>
                        </div>
                      </div>
                    )}

                    {data.api_endpoints.length > 0 && (
                      <div className="space-y-4">
                        <Label className="text-slate-200 text-lg">Endpoints da API</Label>
                        <div className="space-y-2">
                          {data.api_endpoints.map((endpoint, idx) => (
                            <div key={idx} className="p-3 bg-slate-800/30 rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="px-2 py-1 bg-violet-600/20 text-violet-400 rounded text-xs font-mono">
                                  {endpoint.method}
                                </span>
                                <span className="text-white font-mono text-sm">{endpoint.path}</span>
                              </div>
                              <p className="text-slate-300 text-sm">{endpoint.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {!data.technical_stack && !data.architecture && data.api_endpoints.length === 0 && (
                      <div className="text-center py-8 text-slate-400">
                        <p>Nenhuma informação técnica definida ainda.</p>
                        <p className="text-sm mt-2">Use o botão "Gerar PRD Completo" para preencher automaticamente.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="security">
                <Card className="bg-slate-900/50 border-slate-700/50">
                  <CardHeader>
                    <CardTitle className="text-white">Segurança e Qualidade</CardTitle>
                    <CardDescription className="text-slate-400">
                      Medidas de segurança, testes e monitoramento
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {data.security_measures.length > 0 && (
                      <div className="space-y-4">
                        <Label className="text-slate-200 text-lg">Medidas de Segurança</Label>
                        <div className="space-y-2">
                          {data.security_measures.map((measure, idx) => (
                            <div key={idx} className="p-4 bg-slate-800/30 rounded-lg border-l-4 border-violet-500">
                              <p className="text-white font-medium mb-1">{measure.type}</p>
                              <p className="text-slate-300 text-sm mb-2">{measure.description}</p>
                              <p className="text-slate-400 text-xs">Implementação: {measure.implementation}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {data.testing_strategy && (
                      <div className="space-y-4">
                        <Label className="text-slate-200 text-lg">Estratégia de Testes</Label>
                        <div className="p-4 bg-slate-800/30 rounded-lg">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-slate-400 text-sm mb-1">Testes Unitários</p>
                              <p className="text-white">{data.testing_strategy.unit_tests}</p>
                            </div>
                            <div>
                              <p className="text-slate-400 text-sm mb-1">Testes E2E</p>
                              <p className="text-white">{data.testing_strategy.e2e_tests}</p>
                            </div>
                            <div>
                              <p className="text-slate-400 text-sm mb-1">Cobertura Alvo</p>
                              <p className="text-white">{data.testing_strategy.coverage_target}</p>
                            </div>
                            <div>
                              <p className="text-slate-400 text-sm mb-1">Ferramentas</p>
                              <p className="text-white">{data.testing_strategy.tools?.join(', ') || 'Não definido'}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {data.monitoring_logging && (
                      <div className="space-y-4">
                        <Label className="text-slate-200 text-lg">Monitoramento e Logging</Label>
                        <div className="p-4 bg-slate-800/30 rounded-lg">
                          <p className="text-slate-300 text-sm mb-2">
                            <strong>Ferramentas:</strong> {data.monitoring_logging.monitoring_tools?.join(', ') || 'Não definido'}
                          </p>
                          <p className="text-slate-300 text-sm">
                            <strong>Estratégia:</strong> {data.monitoring_logging.logging_strategy || 'Não definido'}
                          </p>
                        </div>
                      </div>
                    )}

                    {data.security_measures.length === 0 && !data.testing_strategy && !data.monitoring_logging && (
                      <div className="text-center py-8 text-slate-400">
                        <p>Nenhuma informação de segurança definida ainda.</p>
                        <p className="text-sm mt-2">Use o botão "Gerar PRD Completo" para preencher automaticamente.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="planning">
                <Card className="bg-slate-900/50 border-slate-700/50">
                  <CardHeader>
                    <CardTitle className="text-white">Planejamento</CardTitle>
                    <CardDescription className="text-slate-400">
                      Defina timeline, recursos e riscos
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="timeline" className="text-slate-200">Timeline</Label>
                      <Input
                        id="timeline"
                        value={data.timeline}
                        onChange={(e) => handleChange('timeline', e.target.value)}
                        placeholder="Ex: 3 meses, Q1 2024"
                        className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-500 focus:border-violet-500"
                      />
                    </div>

                    <Separator className="bg-slate-700" />

                    {renderArrayField('resources', 'Recursos Necessários', 'Descreva um recurso necessário', true)}

                    <Separator className="bg-slate-700" />

                    {renderArrayField('risks', 'Riscos e Desafios', 'Descreva um risco ou desafio potencial', true)}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>
    </div>
  )
}

