export type Mood = '愉快' | '普通' | '低落'
export type Job = '種田' | '清掃' | '烹飪' | '萬屋'

export interface Character {
  id: string
  name: string
  level: number
  speed: number
  technique: number
  social: number
  luck: number
  mood: Mood
  workedToday: boolean
}

export interface GameState {
  day: number
  honmaruLevel: number
  actionPoints: number
  resources: {
    koban: number
    food: number
    wood: number
    stone: number
    waste: number
  }
  characters: Character[]
  log: string[]
}
