import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'investpro_v1'

const defaultThemes = [
  { id: 't1', name: 'Défense Europe', icon: '🛡️', status: 'Actif', thesis: "Le réarmement européen s'accélère post-Ukraine. OTAN à 2% PIB pour tous les membres. Commandes en hausse sur 10 ans.", keyRisk: 'Cessez-le-feu global, réduction budgets défense', conviction: 5, events: [], linkedTickers: [] },
  { id: 't2', name: 'Space Economy', icon: '🚀', status: 'Actif', thesis: "Constellation de satellites LEO, télédétection, launch market compétitif. SpaceX crée le marché, les acteurs cotés en profitent.", keyRisk: 'Délais de lancement, dépendance contrats gouvernementaux', conviction: 4, events: [], linkedTickers: [] },
  { id: 't3', name: 'AI Infrastructure', icon: '🤖', status: 'Actif', thesis: "Data centers, puces spécialisées, réseau électrique pour l'IA. Capex massif des hyperscalers 2024-2027.", keyRisk: 'Bulle valorisation, régulation, saturation à court terme', conviction: 5, events: [], linkedTickers: [] },
  { id: 't4', name: 'Nucléaire & Énergie', icon: '⚛️', status: 'Actif', thesis: "Renaissance du nucléaire pour décarbonation + sécurité énergétique. SMR en développement, uranium en déficit structurel.", keyRisk: 'Accidents, coûts construction, alternatives renouvelables', conviction: 4, events: [], linkedTickers: [] },
  { id: 't5', name: 'Critical Minerals', icon: '⛏️', status: 'Surveillance', thesis: "Lithium, cobalt, terres rares : indispensables à la transition énergétique et à la défense. Géopolitique clé.", keyRisk: 'Prix cycliques, substitution technologique, Chine dominante', conviction: 3, events: [], linkedTickers: [] },
  { id: 't6', name: 'Cybersécurité', icon: '🔐', status: 'Actif', thesis: "Attaques en hausse, réglementation NIS2, budget cyber non-négociable pour entreprises et gouvernements.", keyRisk: 'Consolidation sectorielle, commoditisation des solutions', conviction: 4, events: [], linkedTickers: [] },
  { id: 't7', name: 'Géopolitique MO', icon: '🌍', status: 'Surveillance', thesis: "Tensions Moyen-Orient impactent pétrole, shipping, défense régionale. Surveiller escalades et prime de risque.", keyRisk: 'Désescalade rapide', conviction: 2, events: [], linkedTickers: [] },
]

const defaultBooks = [
  { id: 'b1', title: 'One Up on Wall Street', author: 'Peter Lynch', status: 'À lire', insight: "Investir dans ce qu'on connaît. Les particuliers ont un avantage sur les pros s'ils observent autour d'eux.", applicable: true, notes: '' },
  { id: 'b2', title: 'The Intelligent Investor', author: 'Benjamin Graham', status: 'À lire', insight: "Marge de sécurité et Mr Market. Traiter la bourse comme un associé irrationnel, pas comme un oracle.", applicable: true, notes: '' },
  { id: 'b3', title: 'Reminiscences of a Stock Operator', author: 'Edwin Lefèvre', status: 'À lire', insight: "La psychologie des marchés est intemporelle. Les erreurs de Livermore sont les mêmes aujourd'hui.", applicable: true, notes: '' },
  { id: 'b4', title: 'Thinking Fast and Slow', author: 'Daniel Kahneman', status: 'À lire', insight: "Système 1 (intuitif) vs Système 2 (analytique). La plupart des biais viennent du Système 1 non contrôlé.", applicable: true, notes: '' },
  { id: 'b5', title: 'Financial Statements', author: 'Thomas Ittelson', status: 'À lire', insight: "Comprendre le bilan, compte de résultat, cash flow. La base pour toute analyse fondamentale sérieuse.", applicable: true, notes: '' },
  { id: 'b6', title: 'Technical Analysis of Financial Markets', author: 'John Murphy', status: 'À lire', insight: "La bible de l'analyse technique. Patterns, indicateurs, intermarché. Complément à l'analyse fondamentale.", applicable: 'indirect', notes: '' },
  { id: 'b7', title: 'How to Make Money in Stocks', author: "William O'Neil", status: 'À lire', insight: "CANSLIM en détail. Acheter des leaders en breakout avec volume. Couper ses pertes à -7/-8%.", applicable: true, notes: '' },
  { id: 'b8', title: "Man's Search for Meaning", author: 'Viktor Frankl', status: 'À lire', insight: "Trouver du sens dans le processus, pas seulement le résultat. S'applique à la discipline d'investissement.", applicable: 'indirect', notes: '' },
  { id: 'b9', title: 'The Brain That Changes Itself', author: 'Norman Doidge', status: 'À lire', insight: "Neuroplasticité : les habitudes se câblent. Construire une routine d'investissement disciplinée.", applicable: 'indirect', notes: '' },
  { id: 'b10', title: 'The Little Book That Still Beats the Market', author: 'Joel Greenblatt', status: 'À lire', insight: "Magic Formula : combiner ROIC élevé et Earnings Yield élevé. Simple, backtesté, difficile à tenir psychologiquement.", applicable: true, notes: '' },
  { id: 'b11', title: "Winning the Loser's Game", author: 'Charles Ellis', status: 'À lire', insight: "La plupart des gérants sous-performent. Minimiser les erreurs plutôt que maximiser les gains.", applicable: true, notes: '' },
]

const defaultState = {
  portfolio: [],
  watchlist: [],
  decisions: [],
  analyses: [],
  themes: defaultThemes,
  macro: { context: '', fedRate: '', ecbRate: '', brentCrude: '', eurUsd: '', geopoliticalRisk: 'Medium', lastUpdated: null },
  books: defaultBooks,
  tax: { peaOpenDate: '', peaDeposits: 0, ctoRealizedGains: 0, ctoRealizedLosses: 0, cac40Ytd: 0 },
  settings: { inceptionDate: '', inceptionValue: 0, language: 'fr' },
  biasChecks: [],
  onboarded: false,
  marketContext: '',
}

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD': return { ...action.payload }
    case 'ADD_POSITION': return { ...state, portfolio: [...state.portfolio, { ...action.payload, id: Date.now().toString() }] }
    case 'UPDATE_POSITION': return { ...state, portfolio: state.portfolio.map(p => p.id === action.payload.id ? { ...p, ...action.payload } : p) }
    case 'DELETE_POSITION': return { ...state, portfolio: state.portfolio.filter(p => p.id !== action.payload) }
    case 'ADD_WATCHLIST': return { ...state, watchlist: [...state.watchlist, { ...action.payload, id: Date.now().toString() }] }
    case 'UPDATE_WATCHLIST': return { ...state, watchlist: state.watchlist.map(w => w.id === action.payload.id ? { ...w, ...action.payload } : w) }
    case 'DELETE_WATCHLIST': return { ...state, watchlist: state.watchlist.filter(w => w.id !== action.payload) }
    case 'ADD_DECISION': return { ...state, decisions: [{ ...action.payload, id: Date.now().toString() }, ...state.decisions] }
    case 'UPDATE_DECISION': return { ...state, decisions: state.decisions.map(d => d.id === action.payload.id ? { ...d, ...action.payload } : d) }
    case 'DELETE_DECISION': return { ...state, decisions: state.decisions.filter(d => d.id !== action.payload) }
    case 'SAVE_ANALYSIS': return { ...state, analyses: [{ ...action.payload, id: Date.now().toString(), date: new Date().toISOString() }, ...state.analyses.filter(a => !(a.ticker === action.payload.ticker && a.date === action.payload.date))] }
    case 'UPDATE_THEME': return { ...state, themes: state.themes.map(t => t.id === action.payload.id ? { ...t, ...action.payload } : t) }
    case 'ADD_THEME': return { ...state, themes: [...state.themes, { ...action.payload, id: Date.now().toString(), events: [], linkedTickers: [] }] }
    case 'DELETE_THEME': return { ...state, themes: state.themes.filter(t => t.id !== action.payload) }
    case 'UPDATE_MACRO': return { ...state, macro: { ...state.macro, ...action.payload, lastUpdated: new Date().toISOString() } }
    case 'UPDATE_BOOK': return { ...state, books: state.books.map(b => b.id === action.payload.id ? { ...b, ...action.payload } : b) }
    case 'UPDATE_TAX': return { ...state, tax: { ...state.tax, ...action.payload } }
    case 'UPDATE_SETTINGS': return { ...state, settings: { ...state.settings, ...action.payload } }
    case 'ADD_BIAS_CHECK': return { ...state, biasChecks: [{ ...action.payload, id: Date.now().toString() }, ...state.biasChecks] }
    case 'SET_MARKET_CONTEXT': return { ...state, marketContext: action.payload }
    case 'SET_ONBOARDED': return { ...state, onboarded: true }
    default: return state
  }
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, defaultState)
  const [lastSaved, setLastSaved] = React.useState(null)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        dispatch({ type: 'LOAD', payload: { ...defaultState, ...parsed } })
      }
    } catch (e) { console.error('Load error', e) }
  }, [])

  // Save on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      setLastSaved(new Date())
    } catch (e) { console.error('Save error', e) }
  }, [state])

  const exportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `investpro_backup_${new Date().toISOString().split('T')[0]}.json`; a.click()
    URL.revokeObjectURL(url)
  }, [state])

  const importJSON = useCallback((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try { dispatch({ type: 'LOAD', payload: JSON.parse(e.target.result) }) } catch (err) { alert('Fichier JSON invalide') }
    }
    reader.readAsText(file)
  }, [])

  // Computed values
  const totalValue = state.portfolio.reduce((s, p) => s + (p.shares * p.currentPrice || 0), 0)
  const totalCost = state.portfolio.reduce((s, p) => s + (p.shares * p.pru || 0), 0)
  const totalPnL = totalValue - totalCost

  return (
    <AppContext.Provider value={{ state, dispatch, lastSaved, exportJSON, importJSON, totalValue, totalCost, totalPnL }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() { return useContext(AppContext) }
