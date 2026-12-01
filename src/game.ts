import type { Character, GameState, Job } from './types'

export const DAILY_ACTION_POINTS = 6
export const SAVE_KEY = 'honmaru-management-save-v1'

export const initialState: GameState = {
  day: 1,
  honmaruLevel: 1,
  actionPoints: DAILY_ACTION_POINTS,
  resources: { koban: 500, food: 100, wood: 50, stone: 30, waste: 0 },
  characters: [
    { id: 'starter-1', name: '初始刀劍甲', level: 1, speed: 6, technique: 7, social: 4, luck: 5, mood: '普通', workedToday: false },
    { id: 'starter-2', name: '初始刀劍乙', level: 1, speed: 8, technique: 5, social: 6, luck: 4, mood: '普通', workedToday: false },
    { id: 'starter-3', name: '初始刀劍丙', level: 1, speed: 5, technique: 6, social: 5, luck: 8, mood: '普通', workedToday: false },
  ],
  log: ['本丸重建計畫開始了。請安排刀劍男士進行今日工作。'],
}

export function loadGame(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return initialState
    const parsed = JSON.parse(raw) as GameState
    if (!parsed.resources || !Array.isArray(parsed.characters)) return initialState
    return parsed
  } catch {
    return initialState
  }
}

export function saveGame(state: GameState) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state))
}

function withLog(state: GameState, message: string): GameState {
  return { ...state, log: [message, ...state.log].slice(0, 30) }
}

export function assignJob(state: GameState, characterId: string, job: Job): GameState {
  if (state.actionPoints <= 0) return withLog(state, '今日行動點已用完。')
  const character = state.characters.find((item) => item.id === characterId)
  if (!character) return state
  if (character.workedToday) return withLog(state, `${character.name} 今天已經工作過了。`)

  const next: GameState = {
    ...state,
    actionPoints: state.actionPoints - 1,
    characters: state.characters.map((item) =>
      item.id === characterId ? { ...item, workedToday: true } : item
    ),
  }

  const techniqueBonus = 1 + 0.05 * (character.technique - 5)
  const moodBonus = character.mood === '愉快' ? 1.1 : character.mood === '低落' ? 0.9 : 1
  const amount = Math.max(1, Math.floor(10 * techniqueBonus * moodBonus))

  if (job === '種田') {
    next.resources.food += amount
    return withLog(next, `${character.name} 完成種田，獲得 ${amount} 粮食。`)
  }
  if (job === '清掃') {
    const cleaned = Math.min(next.resources.waste, amount)
    next.resources.waste -= cleaned
    return withLog(next, `${character.name} 完成清掃，減少 ${cleaned} 點廢料。`)
  }
  if (job === '烹飪') {
    if (next.resources.food < 10) {
      return withLog({ ...state, actionPoints: state.actionPoints }, '糧食不足，烹飪需要 10 點糧食。')
    }
    next.resources.food -= 10
    return withLog(next, `${character.name} 完成烹飪，消耗 10 點糧食，製作出今日料理。`)
  }
  return withLog(next, `${character.name} 前往萬屋。交易功能將在後續版本開放。`)
}

export function endDay(state: GameState): GameState {
  const workers = state.characters.filter((character) => character.workedToday).length
  const newWaste = Math.ceil(2 + 0.5 * workers)
  const waste = state.resources.waste + newWaste
  const characters: Character[] = state.characters.map((character) => {
    let mood = character.mood
    if (waste >= 20) mood = '低落'
    else if (mood === '愉快') mood = '普通'
    else if (mood === '低落' && waste < 10) mood = '普通'
    return { ...character, mood, workedToday: false }
  })
  const next: GameState = {
    ...state,
    day: state.day + 1,
    actionPoints: DAILY_ACTION_POINTS,
    resources: { ...state.resources, waste },
    characters,
  }
  return withLog(next, `第 ${state.day} 日結束。今日新增 ${newWaste} 點廢料，進入第 ${next.day} 日。`)
}
