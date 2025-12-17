import { createClient } from '@supabase/supabase-js';

// Função auxiliar para acessar variáveis de ambiente de forma segura
// (Compatível com Vite import.meta.env e CreateReactApp process.env)
const getEnv = (key: string) => {
  try {
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      // @ts-ignore
      return import.meta.env[key];
    }
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch (e) {
    // Silencia erros de acesso ao ambiente
  }
  return '';
};

// Tenta obter do ambiente ou usa o fallback hardcoded
const envUrl = getEnv('REACT_APP_SUPABASE_URL') || getEnv('VITE_SUPABASE_URL');
const envKey = getEnv('REACT_APP_SUPABASE_ANON_KEY') || getEnv('VITE_SUPABASE_ANON_KEY');

// Fallbacks baseados no conteúdo anterior
const DEFAULT_URL = 'https://wjkqqmtwfeoqufgonypi.supabase.co';
const DEFAULT_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indqa3FxbXR3ZmVvcXVmZ29ueXBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4Mjg0MzUsImV4cCI6MjA4MTQwNDQzNX0.wnVIGuweOt-WmxXn3b5wezALyRhWMCSdqu7dIKzM06Q';

let supabaseUrl = envUrl || DEFAULT_URL;
let supabaseAnonKey = envKey || DEFAULT_KEY;

// Validação crítica: Garante que a string é uma URL válida antes de passar para o createClient
// Isso previne o "Uncaught Error: Invalid supabaseUrl" que trava o app (Tela Branca)
try {
  if (!supabaseUrl || supabaseUrl.trim() === '') {
    throw new Error('URL vazia');
  }
  new URL(supabaseUrl);
} catch (e) {
  console.warn(`Supabase URL inválida detectada: "${supabaseUrl}". Usando URL de placeholder segura.`);
  // Usa uma URL sintaticamente válida para permitir que a UI renderize (mesmo que a conexão falhe depois)
  supabaseUrl = 'https://placeholder-project.supabase.co';
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);