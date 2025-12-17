
// Enums mirroring the database constraints
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export enum Gender {
  MALE = 'Masculino',
  FEMALE = 'Feminino'
}

export enum Category {
  UNDER = 'UNDER', // < 59
  SENIOR = 'SENIOR' // >= 59
}

export enum Handedness {
  RIGHT = 'Destro',
  LEFT = 'Canhoto'
}

export enum BackhandType {
  ONE_HANDED = 'Uma mão',
  TWO_HANDED = 'Duas mãos'
}

// Entity Interfaces
export interface Player {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  gender: Gender;
  birth_date: string; // ISO Date
  height_cm: number;
  weight_kg: number;
  forehand: Handedness;
  backhand: BackhandType;
  court_class: number; // 1 to 10
  points: number;
  avatar_url?: string;
  titles?: string[];
  category: Category; 
  phone: string; 
  is_active?: boolean; 
  club_title?: string; // Nº do Título do Clube
}

export interface Match {
  id: string;
  player_1_id: string;
  player_2_id: string;
  winner_id: string;
  score: string; 
  date: string;
  tournament_name?: string;
  type: 'CHALLENGE' | 'TOURNAMENT';
}

export interface Tournament {
  id: string;
  name: string;
  description?: string;
  start_date: string;
  end_date?: string;
  registration_end_date: string;
  status: 'ABERTA' | 'ENCERRADA' | 'SORTEADO';
  type: 'SIMPLES' | 'DUPLAS' | 'AMBOS';
}

export interface Registration {
  id: string;
  tournament_id: string;
  player_id: string;
  partner_id?: string; 
  modality: 'SIMPLES' | 'DUPLAS';
  club_title?: string; 
  created_at: string;
}
