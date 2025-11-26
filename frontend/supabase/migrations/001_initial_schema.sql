-- PRD Generator Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create prds table (stores PRD documents)
CREATE TABLE IF NOT EXISTS public.prds (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  project_name TEXT NOT NULL,
  project_description TEXT,
  objectives JSONB DEFAULT '[]'::jsonb,
  target_audience JSONB DEFAULT '[]'::jsonb,
  features JSONB DEFAULT '[]'::jsonb,
  timeline TEXT,
  resources JSONB DEFAULT '[]'::jsonb,
  risks JSONB DEFAULT '[]'::jsonb,
  ai_generated_content TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create prd_templates table (custom templates)
CREATE TABLE IF NOT EXISTS public.prd_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  template_data JSONB NOT NULL,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_prds_user_id ON public.prds(user_id);
CREATE INDEX IF NOT EXISTS idx_prds_status ON public.prds(status);
CREATE INDEX IF NOT EXISTS idx_prds_updated_at ON public.prds(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_prd_templates_user_id ON public.prd_templates(user_id);
CREATE INDEX IF NOT EXISTS idx_prd_templates_is_public ON public.prd_templates(is_public);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prd_templates ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for prds
CREATE POLICY "Users can view own PRDs" ON public.prds
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own PRDs" ON public.prds
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own PRDs" ON public.prds
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own PRDs" ON public.prds
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for prd_templates
CREATE POLICY "Users can view own templates" ON public.prd_templates
  FOR SELECT USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Users can create own templates" ON public.prd_templates
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own templates" ON public.prd_templates
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own templates" ON public.prd_templates
  FOR DELETE USING (auth.uid() = user_id);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers to auto-update updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_prds_updated_at
  BEFORE UPDATE ON public.prds
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Insert default public templates
INSERT INTO public.prd_templates (name, description, template_data, is_public)
VALUES 
  (
    'Aplicação Web',
    'Template para desenvolvimento de aplicações web modernas',
    '{
      "objectives": ["Desenvolver uma aplicação web moderna e responsiva", "Oferecer uma experiência de usuário intuitiva", "Garantir escalabilidade e performance"],
      "target_audience": ["Usuários finais do produto", "Equipes internas", "Stakeholders do negócio"],
      "features": ["Interface responsiva", "Autenticação de usuários", "Painel administrativo", "Relatórios e analytics"],
      "timeline": "3-4 meses",
      "resources": ["Desenvolvedores Frontend e Backend", "UI/UX Designer", "DevOps", "QA Tester"],
      "risks": ["Complexidade técnica", "Prazos apertados", "Mudanças nos requisitos"]
    }'::jsonb,
    true
  ),
  (
    'Aplicação Mobile',
    'Template para desenvolvimento de aplicativos móveis',
    '{
      "objectives": ["Criar aplicativo mobile nativo", "Otimizar para iOS e Android", "Implementar notificações push"],
      "target_audience": ["Usuários de smartphones", "Clientes mobile-first", "Base de usuários existente"],
      "features": ["Interface mobile-first", "Modo offline", "Sincronização de dados", "Notificações push"],
      "timeline": "4-6 meses",
      "resources": ["Desenvolvedores Mobile", "UI/UX Designer Mobile", "Backend Developer", "QA Mobile"],
      "risks": ["Compatibilidade entre plataformas", "Aprovação nas app stores", "Performance em dispositivos variados"]
    }'::jsonb,
    true
  ),
  (
    'API/Backend',
    'Template para desenvolvimento de APIs e serviços backend',
    '{
      "objectives": ["Desenvolver API RESTful robusta", "Garantir segurança e escalabilidade", "Documentação completa"],
      "target_audience": ["Desenvolvedores terceiros", "Aplicações internas", "Parceiros de integração"],
      "features": ["Endpoints RESTful", "Autenticação OAuth 2.0", "Rate limiting", "Documentação Swagger/OpenAPI"],
      "timeline": "2-3 meses",
      "resources": ["Backend Developer", "DevOps", "Security Specialist", "Technical Writer"],
      "risks": ["Segurança dos dados", "Escalabilidade", "Versionamento da API"]
    }'::jsonb,
    true
  )
ON CONFLICT DO NOTHING;

