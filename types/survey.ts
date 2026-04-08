export interface SurveyAnswers {
  age: 'under12' | 'under18' | '18-25' | '26-40' | '41plus'
  gender: 'male' | 'female' | 'nonbinary' | 'prefer_not'
  hasKids?: 'yes' | 'no'
  isPregnant?: 'yes' | 'no' | 'prefer_not'
  bedtime: 'before10' | '10to11' | '11to12' | 'after12' | 'irregular'
  wakeup: 'before6' | '6to7' | '7to9' | 'after9'
  quality: string[]
  habits: string[]
  consume: string[]
  stress: 'calm' | 'mild' | 'moderate' | 'severe'
  phoneinbed: 'never' | 'rarely' | 'often' | 'always'
  light: string[]
  noise: string[]
  temp: string[]
  exercise: 'never' | '1-2week' | '3-4week' | 'daily'
  exercisetime: 'morning' | 'afternoon' | 'evening' | 'no_exercise'
  nap: 'never' | 'short' | 'long' | 'evening_nap'
  duration: 'recent' | 'months' | 'years' | 'always'
  goal: string[]
}

export interface SurveyResult {
  id?: string
  user_id?: string
  answers: SurveyAnswers
  score: number
  insomnia_type: string
  created_at?: string
  is_pro?: boolean
}
