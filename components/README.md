
# Nippon Tennis Manager - Script SQL Definitivo v06

### 1. Atualização da Tabela de Perfis (Profiles)

Execute este comando para garantir que o banco de dados suporte o Nº do Título.

```sql
-- ADICIONAR COLUNA DE TÍTULO NA TABELA DE PROFILES
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS club_title TEXT;
```

### 2. Script de Inscrições v05 (Reiterado)

```sql
-- ADICIONAR COLUNAS NA TABELA DE INSCRIÇÕES
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS club_title TEXT;
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS partner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id UUID REFERENCES public.tournaments(id) ON DELETE CASCADE,
  player_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  partner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  modality TEXT CHECK (modality IN ('SIMPLES', 'DUPLAS')),
  club_title TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tournament_id, player_id)
);
```
