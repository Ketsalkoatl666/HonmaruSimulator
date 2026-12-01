import { useEffect, useMemo, useState } from 'react'
import { assignJob, endDay, loadGame, saveGame } from './game'
import type { GameState, Job } from './types'

const jobs: Job[] = ['種田', '清掃', '烹飪', '萬屋']

function App() {
  const [game, setGame] = useState<GameState>(() => loadGame())
  const [selectedJob, setSelectedJob] = useState<Record<string, Job>>({})

  useEffect(() => {
    saveGame(game)
  }, [game])

  const availableCharacters = useMemo(
    () => game.characters.filter((character) => !character.workedToday),
    [game.characters],
  )

  function doJob(characterId: string) {
    const job = selectedJob[characterId] ?? '種田'
    setGame((current) => assignJob(current, characterId, job))
  }

  function resetSave() {
    if (window.confirm('確定要清除目前存檔並重新開始嗎？此操作無法復原。')) {
      localStorage.removeItem('honmaru-management-save-v1')
      window.location.reload()
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">TOUKEN RANBU FAN GAME · TEXT MANAGEMENT</p>
          <h1>本丸重建計畫</h1>
          <p className="subheading">第 {game.day} 日　／　本丸 Lv.{game.honmaruLevel}</p>
        </div>
        <button className="quiet-button" onClick={resetSave}>重置存檔</button>
      </header>

      <section className="resource-panel">
        <div className="section-heading"><h2>資源</h2><span>每日結算制</span></div>
        <div className="resource-grid">
          <Resource label="小判" value={game.resources.koban} />
          <Resource label="糧食" value={game.resources.food} />
          <Resource label="木材" value={game.resources.wood} />
          <Resource label="石材" value={game.resources.stone} />
          <Resource label="廢料" value={game.resources.waste} warning={game.resources.waste >= 20} />
          <Resource label="行動點" value={`${game.actionPoints} / 6`} />
        </div>
      </section>

      <div className="main-grid">
        <section className="panel">
          <div className="section-heading">
            <h2>今日工作</h2>
            <span>每名刀劍每日可工作一次</span>
          </div>
          <p className="help-text">選擇工作，再安排一名尚未工作過的刀劍男士。每次工作消耗 1 點行動點。</p>
          <div className="character-list">
            {game.characters.map((character) => (
              <article className="character-row" key={character.id}>
                <div className="character-info">
                  <strong>{character.name}</strong>
                  <span>Lv.{character.level} · 速度 {character.speed} · 技巧 {character.technique} · 社交 {character.social} · 幸運 {character.luck}</span>
                  <span className="mood-line">心情：{character.mood}{character.workedToday ? ' · 今日已工作' : ''}</span>
                </div>
                <div className="job-controls">
                  <select
                    aria-label={`選擇${character.name}的工作`}
                    value={selectedJob[character.id] ?? '種田'}
                    onChange={(event) => setSelectedJob((current) => ({ ...current, [character.id]: event.target.value as Job }))}
                    disabled={character.workedToday || game.actionPoints <= 0}
                  >
                    {jobs.map((job) => <option key={job} value={job}>{job}</option>)}
                  </select>
                  <button
                    onClick={() => doJob(character.id)}
                    disabled={character.workedToday || game.actionPoints <= 0}
                  >
                    {character.workedToday ? '已完成' : '安排工作'}
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="action-footer">
            <span>剩餘可安排刀劍：{availableCharacters.length} 名</span>
            <button className="primary-button" onClick={() => setGame((current) => endDay(current))}>結束今日</button>
          </div>
        </section>

        <aside className="side-column">
          <section className="panel">
            <div className="section-heading"><h2>本丸狀態</h2></div>
            <dl className="status-list">
              <div><dt>田地</dt><dd>1 / 1</dd></div>
              <div><dt>房屋</dt><dd>1 / 1</dd></div>
              <div><dt>今日已工作</dt><dd>{game.characters.filter((c) => c.workedToday).length} 人</dd></div>
              <div><dt>廢料狀態</dt><dd>{game.resources.waste >= 20 ? '需要清掃' : '環境尚可'}</dd></div>
            </dl>
          </section>
          <section className="panel log-panel">
            <div className="section-heading"><h2>本丸記錄</h2><span>最近 30 條</span></div>
            <ol className="log-list">
              {game.log.map((entry, index) => <li key={`${entry}-${index}`}>{entry}</li>)}
            </ol>
          </section>
        </aside>
      </div>
      <footer>本丸重建計畫 · 開發原型 V0.1 · 存檔保存在目前瀏覽器</footer>
    </main>
  )
}

function Resource({ label, value, warning = false }: { label: string; value: string | number; warning?: boolean }) {
  return (
    <div className={`resource-card${warning ? ' warning' : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

export default App
