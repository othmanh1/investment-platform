import React, { useState, useMemo } from 'react'
import { Save, Calculator } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { useApp } from '../context/AppContext'
import { fmt, fmtEur, fmtPct } from '../utils/helpers'

export default function Tax() {
  const { state, dispatch, totalValue, totalCost, totalPnL } = useApp()
  const { tax, settings, portfolio, decisions } = state
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [sim, setSim] = useState(null)

  const peaAge = useMemo(() => {
    if (!tax.peaOpenDate) return null
    const diff = (new Date() - new Date(tax.peaOpenDate)) / (365.25 * 86400000)
    return diff
  }, [tax.peaOpenDate])

  const peaOlderThan5 = peaAge !== null && peaAge >= 5
  const pnlPeA = portfolio.filter(p => p.account === 'PEA').reduce((s, p) => s + (p.currentPrice - p.pru) * p.shares, 0)
  const pnlCTO = portfolio.filter(p => p.account === 'CTO').reduce((s, p) => s + (p.currentPrice - p.pru) * p.shares, 0)

  const netTaxableCTO = (parseFloat(tax.ctoRealizedGains) || 0) - (parseFloat(tax.ctoRealizedLosses) || 0)
  const estimatedTax = netTaxableCTO > 0 ? netTaxableCTO * 0.30 : 0

  const simulateWithdraw = () => {
    const w = parseFloat(withdrawAmount) || 0
    if (!w) return
    const totalPEA = portfolio.filter(p => p.account === 'PEA').reduce((s, p) => s + p.shares * p.currentPrice, 0)
    const costPEA = portfolio.filter(p => p.account === 'PEA').reduce((s, p) => s + p.shares * p.pru, 0)
    const gainRatio = totalPEA > 0 ? (totalPEA - costPEA) / totalPEA : 0
    const gainsInWithdrawal = w * gainRatio
    const tax172 = peaOlderThan5 ? gainsInWithdrawal * 0.172 : gainsInWithdrawal * 0.30
    setSim({ w, gainsInWithdrawal, tax172, netAmount: w - tax172, rate: peaOlderThan5 ? 17.2 : 30 })
  }

  // YTD Performance
  const ytdPerf = useMemo(() => {
    const ytd = ((totalValue - totalCost) / totalCost) * 100
    const cac40Ytd = parseFloat(tax.cac40Ytd) || 0
    return { portfolio: ytd, cac40: cac40Ytd, alpha: ytd - cac40Ytd }
  }, [totalValue, totalCost, tax.cac40Ytd])

  // Best/worst decisions
  const closedDecisions = decisions.filter(d => d.outcome === 'Bon call' || d.outcome === 'Erreur')
  const best = closedDecisions.filter(d => d.outcome === 'Bon call').sort((a, b) => (b.total || 0) - (a.total || 0))[0]
  const worst = closedDecisions.filter(d => d.outcome === 'Erreur').sort((a, b) => (a.total || 0) - (b.total || 0))[0]

  // Inception perf
  const inceptionPerf = settings.inceptionValue > 0 ? ((totalValue - settings.inceptionValue) / settings.inceptionValue) * 100 : null

  const update = (k, v) => dispatch({ type: 'UPDATE_TAX', payload: { [k]: v } })
  const updateSettings = (k, v) => dispatch({ type: 'UPDATE_SETTINGS', payload: { [k]: v } })

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Performance Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Valeur Totale', value: fmtEur(totalValue), sub: null },
          { label: 'P&L Latent', value: `${totalPnL >= 0 ? '+' : ''}${fmtEur(totalPnL)}`, sub: fmtPct((totalPnL / Math.max(totalCost, 1)) * 100), color: totalPnL >= 0 ? 'text-emerald-400' : 'text-red-400' },
          { label: 'Perf. YTD', value: fmtPct(ytdPerf.portfolio), sub: `CAC40: ${ytdPerf.cac40 >= 0 ? '+' : ''}${fmt(ytdPerf.cac40, 1)}%`, color: ytdPerf.portfolio >= 0 ? 'text-emerald-400' : 'text-red-400' },
          { label: 'Alpha vs CAC40', value: fmtPct(ytdPerf.alpha), sub: 'différentiel', color: ytdPerf.alpha >= 0 ? 'text-emerald-400' : 'text-red-400' },
        ].map(({ label, value, sub, color }) => (
          <div key={label} className="bg-slate-800 rounded-xl p-4 border border-slate-700">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">{label}</p>
            <p className={`text-xl font-bold ${color || 'text-white'}`}>{value}</p>
            {sub && <p className={`text-xs mt-0.5 ${color ? color : 'text-slate-400'}`}>{sub}</p>}
          </div>
        ))}
      </div>

      {/* Performance settings */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Calculator size={16} className="text-amber-400" /> Paramètres de Performance</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div><label className="text-xs text-slate-400 block mb-1">Date de début (inception)</label><input type="date" value={settings.inceptionDate} onChange={e => updateSettings('inceptionDate', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
          <div><label className="text-xs text-slate-400 block mb-1">Capital initial (€)</label><input type="number" value={settings.inceptionValue} onChange={e => updateSettings('inceptionValue', parseFloat(e.target.value) || 0)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
          <div><label className="text-xs text-slate-400 block mb-1">CAC40 YTD (%)</label><input type="number" step="0.1" value={tax.cac40Ytd} onChange={e => update('cac40Ytd', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="5.2" /></div>
          {inceptionPerf !== null && <div className="bg-amber-900/20 border border-amber-700/30 rounded-xl p-3 text-center"><p className="text-slate-400 text-xs">Perf. Inception</p><p className={`text-xl font-bold ${inceptionPerf >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{fmtPct(inceptionPerf)}</p></div>}
        </div>
      </div>

      {/* Best/Worst */}
      {(best || worst) && (
        <div className="grid grid-cols-2 gap-4">
          {best && <div className="bg-emerald-900/20 border border-emerald-700/30 rounded-xl p-4"><p className="text-emerald-400 text-xs font-bold uppercase mb-1">🏆 Meilleur Call</p><p className="text-white font-bold">{best.ticker}</p><p className="text-slate-300 text-sm">{best.action} — {best.date}</p><p className="text-emerald-400 text-sm">{fmtEur(best.total)}</p></div>}
          {worst && <div className="bg-red-900/20 border border-red-700/30 rounded-xl p-4"><p className="text-red-400 text-xs font-bold uppercase mb-1">📉 Plus Grosse Erreur</p><p className="text-white font-bold">{worst.ticker}</p><p className="text-slate-300 text-sm">{worst.action} — {worst.date}</p><p className="text-red-400 text-sm">{fmtEur(worst.total)}</p></div>}
        </div>
      )}

      {/* PEA Section */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-white font-bold mb-4">🏦 PEA — Plan d'Épargne en Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
          <div><label className="text-xs text-slate-400 block mb-1">Date d'ouverture PEA</label><input type="date" value={tax.peaOpenDate} onChange={e => update('peaOpenDate', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
          <div><label className="text-xs text-slate-400 block mb-1">Versements totaux (€)</label><input type="number" value={tax.peaDeposits} onChange={e => update('peaDeposits', parseFloat(e.target.value) || 0)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
          {peaAge !== null && (
            <div className={`rounded-xl p-3 text-center ${peaOlderThan5 ? 'bg-emerald-900/20 border border-emerald-700/30' : 'bg-amber-900/20 border border-amber-700/30'}`}>
              <p className="text-slate-400 text-xs">Ancienneté PEA</p>
              <p className={`text-xl font-bold ${peaOlderThan5 ? 'text-emerald-400' : 'text-amber-400'}`}>{fmt(peaAge, 1)} ans</p>
              <p className={`text-xs mt-1 ${peaOlderThan5 ? 'text-emerald-400' : 'text-amber-400'}`}>{peaOlderThan5 ? '✅ Exonéré (PS 17.2% seulement)' : `⏳ ${fmt(5 - peaAge, 1)} ans restants`}</p>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-slate-700/40 rounded-xl p-3">
            <p className="text-slate-400 text-xs">Valeur PEA actuelle</p>
            <p className="text-white font-bold">{fmtEur(portfolio.filter(p => p.account === 'PEA').reduce((s, p) => s + p.shares * p.currentPrice, 0))}</p>
          </div>
          <div className="bg-slate-700/40 rounded-xl p-3">
            <p className="text-slate-400 text-xs">P&L Latent PEA</p>
            <p className={`font-bold ${pnlPeA >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{pnlPeA >= 0 ? '+' : ''}{fmtEur(pnlPeA)}</p>
          </div>
        </div>
        <div className="border-t border-slate-700 pt-4">
          <p className="text-slate-400 text-sm font-semibold mb-3">Simulateur de Retrait PEA</p>
          <div className="flex gap-3 items-end">
            <div className="flex-1"><label className="text-xs text-slate-400 block mb-1">Montant à retirer (€)</label><input type="number" value={withdrawAmount} onChange={e => setWithdrawAmount(e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="10000" /></div>
            <button onClick={simulateWithdraw} className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm transition-colors">Simuler</button>
          </div>
          {sim && (
            <div className={`mt-3 p-4 rounded-xl border ${peaOlderThan5 ? 'bg-emerald-900/15 border-emerald-700/30' : 'bg-amber-900/15 border-amber-700/30'}`}>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><span className="text-slate-400">Retrait brut:</span> <span className="text-white font-semibold">{fmtEur(sim.w)}</span></div>
                <div><span className="text-slate-400">Dont plus-values:</span> <span className="text-white font-semibold">{fmtEur(sim.gainsInWithdrawal)}</span></div>
                <div><span className="text-slate-400">Taux applicable:</span> <span className="text-white font-semibold">{sim.rate}% {peaOlderThan5 ? '(PS uniquement)' : '(PFU)'}</span></div>
                <div><span className="text-slate-400">Impôt estimé:</span> <span className="text-red-400 font-semibold">-{fmtEur(sim.tax172)}</span></div>
                <div className="col-span-2"><span className="text-slate-400">Net reçu:</span> <span className={`font-bold ${peaOlderThan5 ? 'text-emerald-400' : 'text-amber-400'}`}>{fmtEur(sim.netAmount)}</span></div>
              </div>
            </div>
          )}
          <p className="text-slate-500 text-xs mt-2">⚠ Rappel: tout retrait avant 5 ans entraîne la clôture du PEA. Après 5 ans, seuls les prélèvements sociaux (17.2%) s'appliquent.</p>
        </div>
        <div className="mt-3 bg-slate-700/30 rounded-lg p-3 text-xs text-slate-400">
          <p>📋 Plafond versements PEA: <span className="text-white">150 000€</span></p>
          <p className="mt-1">Versements actuels: <span className="text-white">{fmtEur(tax.peaDeposits || 0)}</span> — Marge restante: <span className="text-emerald-400">{fmtEur(Math.max(0, 150000 - (tax.peaDeposits || 0)))}</span></p>
        </div>
      </div>

      {/* CTO Section */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-white font-bold mb-4">🌍 CTO — Compte-Titres Ordinaire (Interactive Brokers)</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
          <div><label className="text-xs text-slate-400 block mb-1">Plus-values réalisées (€)</label><input type="number" value={tax.ctoRealizedGains} onChange={e => update('ctoRealizedGains', parseFloat(e.target.value) || 0)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
          <div><label className="text-xs text-slate-400 block mb-1">Moins-values réalisées (€)</label><input type="number" value={tax.ctoRealizedLosses} onChange={e => update('ctoRealizedLosses', parseFloat(e.target.value) || 0)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
          <div className="bg-slate-700/40 rounded-xl p-3">
            <p className="text-slate-400 text-xs">P&L Latent CTO</p>
            <p className={`font-bold ${pnlCTO >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{pnlCTO >= 0 ? '+' : ''}{fmtEur(pnlCTO)}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-700/40 rounded-xl p-3 text-center">
            <p className="text-slate-400 text-xs">Solde Net Imposable</p>
            <p className={`font-bold ${netTaxableCTO >= 0 ? 'text-white' : 'text-emerald-400'}`}>{fmtEur(netTaxableCTO)}</p>
          </div>
          <div className="bg-red-900/20 border border-red-700/20 rounded-xl p-3 text-center">
            <p className="text-slate-400 text-xs">PFU 30% estimé</p>
            <p className="text-red-400 font-bold">{fmtEur(estimatedTax)}</p>
          </div>
          <div className="bg-slate-700/40 rounded-xl p-3 text-center">
            <p className="text-slate-400 text-xs">Net après impôt</p>
            <p className="text-white font-bold">{fmtEur(netTaxableCTO - estimatedTax)}</p>
          </div>
        </div>
        <div className="mt-4 bg-slate-700/30 rounded-lg p-3 text-xs text-slate-400 space-y-1">
          <p>📋 L'IFU (Imprimé Fiscal Unique) est généré par Interactive Brokers en février de l'année suivante.</p>
          <p>📋 PFU (Prélèvement Forfaitaire Unique) = 12.8% IR + 17.2% PS = <span className="text-white">30% total</span>.</p>
          <p>📋 Option barème progressif possible si votre TMI est inférieure à 12.8%.</p>
        </div>
      </div>
    </div>
  )
}
