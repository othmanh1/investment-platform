import React, { useState } from 'react'
import { ShieldAlert, Check, X, AlertTriangle, CheckCircle, XCircle, Save } from 'lucide-react'
import { useApp } from '../context/AppContext'

const QUESTIONS = [
  { id: 'q1', text: 'Est-ce que je renforce parce que le cours a baissé, ou parce que la thèse s\'est améliorée ?', risk: 'Biais d\'ancrage', yesOk: false },
  { id: 'q2', text: 'Si je ne possédais pas déjà cette action, l\'achèterais-je aujourd\'hui à ce prix ?', risk: 'Biais de possession (Endowment)', yesOk: true },
  { id: 'q3', text: 'Ai-je une thèse écrite avec un catalyseur identifié ?', risk: 'Manque de discipline', yesOk: true },
  { id: 'q4', text: 'Qu\'est-ce qui tuerait ma thèse ? L\'ai-je vérifié récemment ?', risk: 'Biais de confirmation', yesOk: true },
  { id: 'q5', text: 'Est-ce que je suis une recommandation externe sans analyse propre ?', risk: 'Comportement grégaire', yesOk: false },
  { id: 'q6', text: 'Mon émotion dominante est-elle la Conviction (vs FOMO / Peur / Urgence) ?', risk: 'Trading émotionnel', yesOk: true },
  { id: 'q7', text: 'Cette position reste-t-elle dans le sizing suggéré par ma conviction et mon score fondamental ?', risk: 'Position oversized', yesOk: true },
  { id: 'q8', text: 'Ai-je vérifié l\'historique de mes décisions sur ce ticker ? (Patterns d\'erreurs ?) — Répondez Non si vous avez des erreurs répétées.', risk: 'Erreurs récurrentes', yesOk: true },
]

export default function BiasChecker({ setActiveModule }) {
  const { state, dispatch } = useApp()
  const [step, setStep] = useState(1)
  const [ticker, setTicker] = useState('')
  const [action, setAction] = useState('Achat')
  const [amount, setAmount] = useState('')
  const [answers, setAnswers] = useState({})
  const [saved, setSaved] = useState(false)

  const setAnswer = (id, val) => setAnswers(a => ({ ...a, [id]: val }))

  const alertCount = QUESTIONS.filter(q => {
    const ans = answers[q.id]
    if (ans === undefined) return false
    return q.yesOk ? ans === 'Non' : ans === 'Oui'
  }).length

  const getVerdict = () => {
    if (alertCount <= 2) return { level: 'safe', emoji: '✅', label: 'Procède avec confiance', color: 'text-emerald-400', bg: 'bg-emerald-900/20 border-emerald-700/40' }
    if (alertCount <= 4) return { level: 'warning', emoji: '⚠️', label: 'Attends 24h et repose-toi la question', color: 'text-amber-400', bg: 'bg-amber-900/20 border-amber-700/40' }
    return { level: 'danger', emoji: '🛑', label: 'Stop — Reconsidère sérieusement', color: 'text-red-400', bg: 'bg-red-900/20 border-red-700/40' }
  }

  const answeredCount = Object.keys(answers).length
  const allAnswered = answeredCount === QUESTIONS.length

  const handleSave = () => {
    if (!ticker) return
    dispatch({
      type: 'ADD_BIAS_CHECK', payload: {
        date: new Date().toISOString().split('T')[0], ticker, action, amount: parseFloat(amount) || 0,
        answers, alertCount, verdict: getVerdict().label
      }
    })
    dispatch({
      type: 'ADD_DECISION', payload: {
        date: new Date().toISOString().split('T')[0], ticker, action, price: 0, quantity: 0,
        total: parseFloat(amount) || 0, rationale: `[Vérificateur de biais: ${alertCount} alerte(s)] ${QUESTIONS.filter(q => { const a = answers[q.id]; return q.yesOk ? a === 'Non' : a === 'Oui' }).map(q => q.risk).join(', ')}`,
        thesisStatus: 'Intact', emotion: alertCount <= 2 ? 'Conviction' : alertCount <= 4 ? 'Calme' : 'FOMO',
        source: 'Analyse propre', outcome: 'En cours', learningNote: ''
      }
    })
    setSaved(true)
  }

  const resetChecker = () => { setStep(1); setTicker(''); setAction('Achat'); setAmount(''); setAnswers({}); setSaved(false) }

  // Recent checks
  const recentChecks = state.biasChecks.slice(0, 5)

  const verdict = getVerdict()

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-slate-800 rounded-xl p-5 border border-amber-700/40">
        <div className="flex items-center gap-3 mb-2">
          <ShieldAlert className="text-amber-400" size={22} />
          <h2 className="text-white font-bold text-lg">Vérificateur de Biais Pré-Trade</h2>
        </div>
        <p className="text-slate-400 text-sm">Répondez honnêtement à ces 8 questions avant d'exécuter tout trade. Ce checklist vous protège de vos propres biais.</p>
      </div>

      {/* Step 1 — Identification */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <span className="bg-amber-500 text-slate-900 text-xs font-black rounded-full w-6 h-6 flex items-center justify-center">1</span>
          Identification du Trade
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <div><label className="text-xs text-slate-400 block mb-1">Ticker</label>
            <input value={ticker} onChange={e => setTicker(e.target.value.toUpperCase())} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm uppercase focus:outline-none focus:border-amber-500" placeholder="AAPL" />
          </div>
          <div><label className="text-xs text-slate-400 block mb-1">Action</label>
            <select value={action} onChange={e => setAction(e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">
              {['Achat', 'Vente', 'Renforcement', 'Allégement'].map(a => <option key={a}>{a}</option>)}
            </select>
          </div>
          <div><label className="text-xs text-slate-400 block mb-1">Montant (€)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="2000" />
          </div>
        </div>
        {ticker && (
          <div className="mt-3 bg-slate-700/40 rounded-lg p-3 text-xs text-slate-400">
            {(() => {
              const existing = state.portfolio.find(p => p.ticker === ticker)
              const decisions = state.decisions.filter(d => d.ticker === ticker)
              const errors = decisions.filter(d => d.outcome === 'Erreur' || d.emotion === 'FOMO')
              return (
                <div className="space-y-1">
                  {existing ? <p>📊 En portefeuille: <span className="text-white">{existing.shares} actions @ {existing.pru}€</span></p> : <p>⭕ Pas en portefeuille</p>}
                  <p>📋 {decisions.length} décision(s) historique(s) sur {ticker}</p>
                  {errors.length > 0 && <p className="text-red-400">⚠ {errors.length} erreur(s)/FOMO dans l'historique sur ce titre</p>}
                </div>
              )
            })()}
          </div>
        )}
      </div>

      {/* Step 2 — Questions */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <span className="bg-amber-500 text-slate-900 text-xs font-black rounded-full w-6 h-6 flex items-center justify-center">2</span>
          Questions ({answeredCount}/{QUESTIONS.length} répondues)
        </h3>
        <div className="space-y-3">
          {QUESTIONS.map((q, i) => {
            const ans = answers[q.id]
            const isAlert = ans !== undefined && (q.yesOk ? ans === 'Non' : ans === 'Oui')
            return (
              <div key={q.id} className={`rounded-xl p-4 border transition-colors ${isAlert ? 'bg-red-900/15 border-red-700/40' : ans ? 'bg-emerald-900/10 border-emerald-700/30' : 'bg-slate-700/30 border-slate-700/50'}`}>
                <div className="flex items-start gap-3 mb-3">
                  <span className={`shrink-0 text-xs font-black rounded-full w-5 h-5 flex items-center justify-center mt-0.5 ${isAlert ? 'bg-red-500/30 text-red-400' : ans ? 'bg-emerald-500/30 text-emerald-400' : 'bg-slate-600 text-slate-400'}`}>{i + 1}</span>
                  <p className="text-slate-200 text-sm leading-relaxed">{q.text}</p>
                </div>
                <div className="flex gap-3 ml-8">
                  {['Oui', 'Non'].map(v => (
                    <button key={v} onClick={() => setAnswer(q.id, v)} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${ans === v ? v === 'Oui' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white' : 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-white'}`}>
                      {v === 'Oui' ? <Check size={13} /> : <X size={13} />} {v}
                    </button>
                  ))}
                  {isAlert && <span className="ml-2 text-xs text-red-400 flex items-center gap-1"><AlertTriangle size={12} /> {q.risk}</span>}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Step 3 — Verdict */}
      {allAnswered && (
        <div className={`rounded-xl p-5 border ${verdict.bg}`}>
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
            <span className="bg-amber-500 text-slate-900 text-xs font-black rounded-full w-6 h-6 flex items-center justify-center">3</span>
            Verdict
          </h3>
          <div className="text-center py-4">
            <div className="text-5xl mb-3">{verdict.emoji}</div>
            <p className={`text-xl font-bold ${verdict.color}`}>{verdict.label}</p>
            <p className="text-slate-400 text-sm mt-2">{alertCount} alerte(s) détectée(s) sur 8 questions</p>
          </div>
          {alertCount > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Biais détectés:</p>
              {QUESTIONS.filter(q => { const a = answers[q.id]; return q.yesOk ? a === 'Non' : a === 'Oui' }).map(q => (
                <div key={q.id} className="flex items-center gap-2 text-sm">
                  <AlertTriangle size={13} className="text-red-400 shrink-0" />
                  <span className="text-red-300">{q.risk}</span>
                </div>
              ))}
            </div>
          )}
          {!saved ? (
            <div className="flex gap-3 mt-4">
              <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm transition-colors">
                <Save size={14} /> Logguer la décision
              </button>
              <button onClick={resetChecker} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors">Nouveau check</button>
            </div>
          ) : (
            <div className="mt-4 bg-emerald-900/20 border border-emerald-700/30 rounded-lg p-3">
              <p className="text-emerald-400 text-sm flex items-center gap-2"><CheckCircle size={14} /> Décision loggée dans le Carnet de Décisions.</p>
              <div className="flex gap-2 mt-2">
                <button onClick={() => setActiveModule('decisions')} className="text-xs text-amber-400 hover:text-amber-300 underline">Voir le carnet</button>
                <button onClick={resetChecker} className="text-xs text-slate-400 hover:text-white underline ml-2">Nouveau check</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent checks */}
      {recentChecks.length > 0 && (
        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
          <h3 className="text-white font-semibold mb-3 text-sm">Vérifications Récentes</h3>
          <div className="space-y-2">
            {recentChecks.map(c => (
              <div key={c.id} className="flex items-center justify-between text-sm bg-slate-700/40 rounded-lg px-3 py-2">
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 text-xs">{c.date}</span>
                  <span className="text-white font-bold">{c.ticker}</span>
                  <span className="text-slate-300">{c.action}</span>
                </div>
                <span className={`text-xs font-semibold ${c.alertCount <= 2 ? 'text-emerald-400' : c.alertCount <= 4 ? 'text-amber-400' : 'text-red-400'}`}>{c.alertCount} alerte(s)</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
