import React, { useState } from 'react'
import { Save, ChevronDown, ChevronUp, History } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fmt } from '../utils/helpers'

const LYNCH_CATEGORIES = [
  { id: 'fast', label: 'Fast Grower', desc: 'Croissance >20%/an, scalable, marché adressable large. Cherchez: forte croissance BPA, bilan sain, secteur non saturé. Ex: SaaS, biotech disruptive.' },
  { id: 'stalwart', label: 'Stalwart', desc: 'Large cap, croissance 10-12%, dividende modéré. Cherchez: leader sectoriel, FCF positif, moat défensif. Ex: L\'Oréal, LVMH, MSFT.' },
  { id: 'slow', label: 'Slow Grower', desc: 'Croissance faible, dividende élevé, secteur mature. Cherchez: rendement dividende, payout ratio soutenable, bilan solide.' },
  { id: 'cyclical', label: 'Cyclical', desc: 'Lié au cycle économique. Acheter en bas de cycle, vendre en haut. Ex: autos, acier, chimie, airlines. Attention au timing.' },
  { id: 'turnaround', label: 'Turnaround', desc: 'Redressement en cours. Cherchez: nouveau management, restructuration crédible, bilan assaini, catalyseur identifié.' },
  { id: 'asset', label: 'Asset Play', desc: 'Valeur cachée au bilan sous-estimée par le marché. Cherchez: immobilier, brevets, participations, cash net supérieur à market cap.' },
]

const scoreColor = (s) => {
  if (s >= 18) return 'text-amber-400'
  if (s >= 14) return 'text-emerald-400'
  if (s >= 9) return 'text-yellow-400'
  return 'text-red-400'
}

const scoreLabel = (s) => {
  if (s >= 18) return 'Conviction'
  if (s >= 14) return 'Intéressant'
  if (s >= 9) return 'Surveiller'
  return 'Éviter'
}

function ScoreBadge({ score, max = 20 }) {
  return (
    <div className={`text-center px-4 py-3 bg-slate-700/50 rounded-xl ${scoreColor(score)}`}>
      <div className="text-3xl font-black">{score}<span className="text-lg text-slate-400">/{max}</span></div>
      <div className={`text-sm font-bold mt-1 ${scoreColor(score)}`}>{scoreLabel(score)}</div>
    </div>
  )
}

function FundRow({ label, value, onChange, type = 'number', options, scoreFn, hint }) {
  const score = scoreFn ? scoreFn(value) : null
  const scoreColors = { 0: 'text-red-400', 1: 'text-yellow-400', 2: 'text-emerald-400', 3: 'text-amber-400' }
  return (
    <div className="grid grid-cols-3 gap-3 items-center py-2 border-b border-slate-700/50 last:border-0">
      <div>
        <p className="text-slate-200 text-sm">{label}</p>
        {hint && <p className="text-slate-500 text-xs mt-0.5">{hint}</p>}
      </div>
      <div>
        {type === 'select' ? (
          <select value={value} onChange={e => onChange(e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-2 py-1.5 text-white text-sm focus:outline-none focus:border-amber-500">
            {options.map(o => <option key={o.value || o} value={o.value || o}>{o.label || o}</option>)}
          </select>
        ) : type === 'bool' ? (
          <div className="flex gap-3">
            {['Oui', 'Non'].map(v => (
              <label key={v} className="flex items-center gap-1.5 cursor-pointer">
                <input type="radio" name={label} value={v} checked={value === v} onChange={() => onChange(v)} className="accent-amber-500" />
                <span className={`text-sm ${value === v ? 'text-white' : 'text-slate-400'}`}>{v}</span>
              </label>
            ))}
          </div>
        ) : (
          <input type="number" step="0.1" value={value} onChange={e => onChange(e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-2 py-1.5 text-white text-sm focus:outline-none focus:border-amber-500" />
        )}
      </div>
      {score !== null ? (
        <div className="flex items-center">
          <span className={`text-sm font-semibold ${scoreColors[Math.min(score, 3)]}`}>{'●'.repeat(Math.max(0, score))}{'○'.repeat(Math.max(0, 3 - score))}</span>
          <span className="text-xs text-slate-500 ml-2">{score}/3</span>
        </div>
      ) : <div />}
    </div>
  )
}

const calcFundScore = (f) => {
  let s = 0
  const rev = parseFloat(f.revenueGrowth)
  if (rev > 20) s += 3; else if (rev >= 10) s += 2; else if (rev >= 0) s += 1
  const gm = parseFloat(f.grossMargin)
  if (gm > 60) s += 3; else if (gm >= 40) s += 2; else if (gm >= 20) s += 1
  const nm = parseFloat(f.netMargin)
  if (nm > 15) s += 3; else if (nm >= 5) s += 2; else if (nm >= 0) s += 1
  if (f.fcfPositive === 'Oui') s += 2
  const de = parseFloat(f.debtEquity)
  if (de < 0.5) s += 2; else if (de <= 1.5) s += 1
  if (f.insiderOwnership === 'Oui') s += 1
  if (f.buybacks === 'Oui') s += 1
  const tr = f.revenueTrend
  if (tr === 'Accelerating') s += 2; else if (tr === 'Stable') s += 1
  const cr = parseFloat(f.cashRunway)
  if (f.preRevenue === 'Oui') { if (cr > 18) s += 2; else if (cr >= 6) s += 1 } else s += 1
  return Math.min(20, s)
}

const emptyForm = {
  ticker: '', lynchCategory: 'fast',
  fundamentals: { revenueGrowth: '', grossMargin: '', netMargin: '', fcfPositive: 'Oui', debtEquity: '', cashRunway: '', revenueTrend: 'Stable', insiderOwnership: 'Non', buybacks: 'Non', preRevenue: 'Non' },
  thesis: { main: '', mainCatalyst: '', mainCatalystDate: '', secondaryCatalysts: '', killThesis: '', horizon: 'Long', source: 'Analyse propre' },
  canslim: { c: false, a: false, n: false, s: false, l: 'Leader', i: false, m: false },
  conviction: 3,
}

export default function Analysis() {
  const { state, dispatch, totalValue } = useApp()
  const [form, setForm] = useState(emptyForm)
  const [showHistory, setShowHistory] = useState(false)
  const [selectedHistory, setSelectedHistory] = useState(null)

  const setF = (path, val) => {
    setForm(f => {
      const parts = path.split('.')
      if (parts.length === 1) return { ...f, [path]: val }
      if (parts.length === 2) return { ...f, [parts[0]]: { ...f[parts[0]], [parts[1]]: val } }
      return f
    })
  }

  const fund = form.fundamentals
  const fundScore = calcFundScore(fund)
  const canslimScore = Object.entries(form.canslim).filter(([k, v]) => k !== 'l' && v === true).length + (form.canslim.l === 'Leader' ? 1 : 0)

  const getSizingSuggestion = () => {
    const c = form.conviction; const s = fundScore
    if (c <= 2 || s < 13) return { pct: '0-1%', label: 'Position minimale' }
    if (c === 3 && s >= 13) return { pct: '2-4%', label: 'Position modérée' }
    if (c === 4 && s >= 14) return { pct: '4-7%', label: 'Position confortable' }
    if (c === 5 && s >= 17) return { pct: '7-12%', label: 'Position forte' }
    return { pct: '1-3%', label: 'Position prudente' }
  }
  const sizing = getSizingSuggestion()
  const sizingEur = totalValue > 0 ? { min: totalValue * parseFloat(sizing.pct.split('-')[0]) / 100, max: totalValue * parseFloat(sizing.pct.split('-')[1] || sizing.pct) / 100 } : null

  const currentPosition = state.portfolio.find(p => p.ticker === form.ticker)
  const currentWeight = currentPosition && totalValue > 0 ? (currentPosition.shares * currentPosition.currentPrice / totalValue) * 100 : 0

  const handleSave = () => {
    if (!form.ticker) { alert('Ticker obligatoire'); return }
    if (!form.thesis.killThesis) { alert('Le champ "ce qui tuerait la thèse" est obligatoire'); return }
    dispatch({ type: 'SAVE_ANALYSIS', payload: { ticker: form.ticker, lynchCategory: form.lynchCategory, fundamentals: fund, fundamentalScore: fundScore, thesis: form.thesis, canslim: form.canslim, canslimScore, conviction: form.conviction } })
    alert(`Analyse de ${form.ticker} sauvegardée !`)
  }

  const analyses = state.analyses

  const CANSLIM_ITEMS = [
    { key: 'c', label: 'C — Current Earnings', desc: 'BPA trimestriel en accélération (+25% minimum)' },
    { key: 'a', label: 'A — Annual Earnings', desc: 'Croissance annuelle >25% sur 3 dernières années' },
    { key: 'n', label: 'N — New', desc: 'Nouveau produit, nouveau marché, nouveau management' },
    { key: 's', label: 'S — Supply & Demand', desc: 'Volume en hausse sur les jours de hausse du titre' },
    { key: 'i', label: 'I — Institutional', desc: "Sponsorship institutionnel en hausse (nb de fonds actionnaires)" },
    { key: 'm', label: 'M — Market Direction', desc: 'Marché général en uptrend (S&P500, CAC40...)' },
  ]

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px]">
          <input value={form.ticker} onChange={e => setF('ticker', e.target.value.toUpperCase())} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white text-xl font-bold uppercase focus:outline-none focus:border-amber-500" placeholder="TICKER..." />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-slate-400 text-sm">Conviction:</label>
          {[1,2,3,4,5].map(i => <button key={i} onClick={() => setF('conviction', i)} className={`text-lg transition-colors ${i <= form.conviction ? 'text-amber-400' : 'text-slate-600'}`}>★</button>)}
        </div>
        <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm transition-colors">
          <Save size={15} /> Sauvegarder
        </button>
        <button onClick={() => setShowHistory(!showHistory)} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors">
          <History size={14} /> Historique ({analyses.filter(a => !form.ticker || a.ticker === form.ticker).length})
        </button>
      </div>

      {/* History */}
      {showHistory && (
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <h3 className="text-white font-semibold mb-3 text-sm">Historique des Analyses</h3>
          {analyses.length === 0 ? <p className="text-slate-500 text-sm">Aucune analyse sauvegardée</p> : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {analyses.filter(a => !form.ticker || a.ticker === form.ticker).map(a => (
                <button key={a.id} onClick={() => { setSelectedHistory(a); setShowHistory(false) }} className="w-full flex items-center justify-between bg-slate-700/50 hover:bg-slate-700 rounded-lg p-3 text-left transition-colors">
                  <div><span className="text-white font-bold text-sm">{a.ticker}</span><span className="text-slate-400 text-xs ml-2">{new Date(a.date).toLocaleDateString('fr-FR')}</span></div>
                  <div className="flex gap-3 text-xs">
                    <span className={scoreColor(a.fundamentalScore)}>Fund: {a.fundamentalScore}/20</span>
                    <span className="text-amber-400">CANSLIM: {a.canslimScore}/7</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Score summary (sticky) */}
      <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
        <div className="grid grid-cols-3 gap-4">
          <ScoreBadge score={fundScore} max={20} />
          <div className="text-center px-4 py-3 bg-slate-700/50 rounded-xl text-amber-400">
            <div className="text-3xl font-black">{canslimScore}<span className="text-lg text-slate-400">/7</span></div>
            <div className="text-sm font-bold mt-1">CANSLIM</div>
          </div>
          <div className="text-center px-4 py-3 bg-slate-700/50 rounded-xl">
            <div className="text-xl font-black text-white">{sizing.pct}</div>
            <div className="text-sm font-bold mt-1 text-slate-300">{sizing.label}</div>
            {sizingEur && <div className="text-xs text-slate-400 mt-1">{fmt(sizingEur.min, 0)}€ — {fmt(sizingEur.max, 0)}€</div>}
            {currentPosition && currentWeight > parseFloat(sizing.pct.split('-')[1] || sizing.pct) && (
              <div className="text-xs text-red-400 mt-1">⚠ Déjà {fmt(currentWeight, 1)}% en portefeuille</div>
            )}
          </div>
        </div>
      </div>

      {/* Section A - Lynch */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-white font-bold mb-4 flex items-center gap-2">Section A — Classification Lynch</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {LYNCH_CATEGORIES.map(cat => (
            <label key={cat.id} className={`cursor-pointer rounded-xl p-3 border transition-all ${form.lynchCategory === cat.id ? 'border-amber-500 bg-amber-900/20' : 'border-slate-700 bg-slate-700/30 hover:border-slate-500'}`}>
              <div className="flex items-center gap-2 mb-2">
                <input type="radio" name="lynch" value={cat.id} checked={form.lynchCategory === cat.id} onChange={() => setF('lynchCategory', cat.id)} className="accent-amber-500" />
                <span className={`font-semibold text-sm ${form.lynchCategory === cat.id ? 'text-amber-400' : 'text-white'}`}>{cat.label}</span>
              </div>
              {form.lynchCategory === cat.id && <p className="text-slate-300 text-xs leading-relaxed">{cat.desc}</p>}
            </label>
          ))}
        </div>
      </div>

      {/* Section B - Fundamentals */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-white font-bold mb-4">Section B — Fondamentaux <span className={`text-sm font-normal ${scoreColor(fundScore)}`}>(Score: {fundScore}/20 — {scoreLabel(fundScore)})</span></h3>
        <div className="space-y-1">
          <FundRow label="Croissance CA YoY (%)" value={fund.revenueGrowth} onChange={v => setF('fundamentals.revenueGrowth', v)} scoreFn={v => { const n = parseFloat(v); if (n > 20) return 3; if (n >= 10) return 2; if (n >= 0) return 1; return 0 }} hint="<0: rouge | 0-10: jaune | 10-20: vert | >20: or" />
          <FundRow label="Marge Brute (%)" value={fund.grossMargin} onChange={v => setF('fundamentals.grossMargin', v)} scoreFn={v => { const n = parseFloat(v); if (n > 60) return 3; if (n >= 40) return 2; if (n >= 20) return 1; return 0 }} />
          <FundRow label="Marge Nette (%)" value={fund.netMargin} onChange={v => setF('fundamentals.netMargin', v)} scoreFn={v => { const n = parseFloat(v); if (n > 15) return 3; if (n >= 5) return 2; if (n >= 0) return 1; return 0 }} />
          <FundRow label="FCF Positif ?" value={fund.fcfPositive} onChange={v => setF('fundamentals.fcfPositive', v)} type="bool" scoreFn={v => v === 'Oui' ? 2 : 0} />
          <FundRow label="Dette/Capitaux Propres" value={fund.debtEquity} onChange={v => setF('fundamentals.debtEquity', v)} scoreFn={v => { const n = parseFloat(v); if (n < 0.5) return 2; if (n <= 1.5) return 1; return 0 }} hint="<0.5: vert | 0.5-1.5: jaune | >1.5: rouge" />
          <FundRow label="Pré-revenue ?" value={fund.preRevenue} onChange={v => setF('fundamentals.preRevenue', v)} type="bool" />
          {fund.preRevenue === 'Oui' && <FundRow label="Cash Runway (mois)" value={fund.cashRunway} onChange={v => setF('fundamentals.cashRunway', v)} scoreFn={v => { const n = parseFloat(v); if (n > 18) return 2; if (n >= 6) return 1; return 0 }} hint="<6: rouge | 6-18: jaune | >18: vert" />}
          <FundRow label="Tendance CA" value={fund.revenueTrend} onChange={v => setF('fundamentals.revenueTrend', v)} type="select" options={[{ value: 'Accelerating', label: 'Accélération' }, { value: 'Stable', label: 'Stable' }, { value: 'Decelerating', label: 'Décélération' }]} scoreFn={v => v === 'Accelerating' ? 2 : v === 'Stable' ? 1 : 0} />
          <FundRow label="Insider >10% ?" value={fund.insiderOwnership} onChange={v => setF('fundamentals.insiderOwnership', v)} type="bool" scoreFn={v => v === 'Oui' ? 1 : 0} hint="Signal positif: alignement intérêts" />
          <FundRow label="Programme de Rachat ?" value={fund.buybacks} onChange={v => setF('fundamentals.buybacks', v)} type="bool" scoreFn={v => v === 'Oui' ? 1 : 0} hint="Signal positif: confiance du management" />
        </div>
      </div>

      {/* Section C - Thesis */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 space-y-4">
        <h3 className="text-white font-bold">Section C — Thèse d'Investissement</h3>
        <div>
          <label className="text-xs text-slate-400 block mb-1">Thèse principale (3-5 phrases) *</label>
          <textarea value={form.thesis.main} onChange={e => setF('thesis.main', e.target.value)} rows={3} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-amber-500" placeholder="Pourquoi ce titre, pourquoi maintenant..." />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-slate-400 block mb-1">Catalyseur Principal</label>
            <input value={form.thesis.mainCatalyst} onChange={e => setF('thesis.mainCatalyst', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="Résultats T3 2025..." />
          </div>
          <div><label className="text-xs text-slate-400 block mb-1">Date Estimée</label>
            <input type="date" value={form.thesis.mainCatalystDate} onChange={e => setF('thesis.mainCatalystDate', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" />
          </div>
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Catalyseurs Secondaires</label>
          <textarea value={form.thesis.secondaryCatalysts} onChange={e => setF('thesis.secondaryCatalysts', e.target.value)} rows={2} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-amber-500" placeholder="Un par ligne..." />
        </div>
        <div><label className="text-xs text-red-400 block mb-1">⚠ Ce qui tuerait la thèse * (obligatoire)</label>
          <textarea value={form.thesis.killThesis} onChange={e => setF('thesis.killThesis', e.target.value)} rows={2} className="w-full bg-red-900/10 border border-red-700/50 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-red-500" placeholder="Ex: perte d'un contrat gouvernemental, changement réglementaire majeur..." />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-slate-400 block mb-1">Horizon</label>
            <select value={form.thesis.horizon} onChange={e => setF('thesis.horizon', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">
              <option value="Court">Court (&lt;6 mois)</option><option value="Moyen">Moyen (6-18 mois)</option><option value="Long">Long (&gt;18 mois)</option>
            </select>
          </div>
          <div><label className="text-xs text-slate-400 block mb-1">Source</label>
            <select value={form.thesis.source} onChange={e => setF('thesis.source', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">
              <option>Analyse propre</option><option>Recommandation externe</option><option>Les deux</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section E - CANSLIM */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-white font-bold mb-4">Section E — Checklist CANSLIM <span className="text-amber-400 font-normal text-sm">({canslimScore}/7)</span></h3>
        <div className="space-y-3">
          {CANSLIM_ITEMS.map(({ key, label, desc }) => (
            <label key={key} className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${form.canslim[key] ? 'bg-emerald-900/20 border border-emerald-700/30' : 'bg-slate-700/30 border border-slate-700/50'}`}>
              <input type="checkbox" checked={!!form.canslim[key]} onChange={e => setF(`canslim.${key}`, e.target.checked)} className="mt-0.5 accent-emerald-500" />
              <div>
                <p className={`text-sm font-semibold ${form.canslim[key] ? 'text-emerald-400' : 'text-slate-300'}`}>{label}</p>
                <p className="text-slate-400 text-xs mt-0.5">{desc}</p>
              </div>
            </label>
          ))}
          {/* L - Leader */}
          <div className="flex items-start gap-3 p-3 bg-slate-700/30 border border-slate-700/50 rounded-lg">
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-300">L — Leader ou Laggard ?</p>
              <div className="flex gap-4 mt-2">
                {['Leader', 'Laggard'].map(v => (
                  <label key={v} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="canslim_l" value={v} checked={form.canslim.l === v} onChange={() => setF('canslim.l', v)} className="accent-amber-500" />
                    <span className={`text-sm ${form.canslim.l === v ? v === 'Leader' ? 'text-emerald-400' : 'text-red-400' : 'text-slate-400'}`}>{v}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* Progress */}
        <div className="mt-4 bg-slate-700 rounded-full h-2">
          <div className="bg-gradient-to-r from-amber-600 to-amber-400 h-2 rounded-full transition-all" style={{ width: `${(canslimScore / 7) * 100}%` }} />
        </div>
        <p className="text-slate-400 text-xs mt-2">{canslimScore}/7 critères validés — {canslimScore >= 6 ? '🟢 Fort signal CANSLIM' : canslimScore >= 4 ? '🟡 Signal modéré' : '🔴 Signal faible'}</p>
      </div>

      <div className="flex justify-end">
        <button onClick={handleSave} className="flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-xl transition-colors">
          <Save size={16} /> Sauvegarder l'Analyse
        </button>
      </div>
    </div>
  )
}
