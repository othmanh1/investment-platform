import React, { useState } from 'react'
import { ChevronDown, ChevronUp, CheckSquare, Square, BookOpen } from 'lucide-react'
import { useApp } from '../context/AppContext'

const frameworks = [
  {
    id: 'lynch', title: 'Peter Lynch', subtitle: 'One Up on Wall Street', color: 'from-amber-600 to-amber-800', icon: '🦁',
    quote: '"Invest in what you know. Your edge is your everyday experience."',
    sections: [
      { title: '6 Catégories d\'Actions', content: `
**1. Slow Growers** — Grandes entreprises matures, croissance 2-4%/an. Exemple: utilities, télécoms. Cherchez: dividendes stables, payout ratio soutenable, bilan solide.

**2. Stalwarts** — Géants à croissance modérée (10-12%). Coca-Cola, L'Oréal, P&G. Sûrs mais pas de 10x. Acheter quand P/E est bas pour l'historique.

**3. Fast Growers** — Petites entreprises agressives, croissance >20%. Ici se cachent les 10-baggers. Cherchez: bilan sain, secteur non saturé, expansion reproducible.

**4. Cyclicals** — Auto, acier, chimie. Croissance forte en haut de cycle, pertes en bas. Le timing est tout. Acheter en bas du cycle, vendre quand P/E semble bas (attention: inverse des autres).

**5. Turnarounds** — Redressement. Nouveau management, restructuration. Potentiel énorme si réussi. Risque élevé.

**6. Asset Plays** — Valeur cachée au bilan. Immobilier, brevets, participation sous-valorisée. Cherchez: Net Asset Value >> Market Cap.` },
      { title: '10 Règles de Lynch', content: `
1. Investissez dans ce que vous comprenez profondément
2. La patience paie — Lynch gardait en moyenne 3-5 ans
3. Ignorez les prédictions de marché court terme
4. La vraie valeur d'une entreprise se crée sur plusieurs années
5. Un P/E raisonnable + forte croissance = PEG <1 idéal
6. Vérifiez régulièrement "la thèse tient-elle toujours ?"
7. N'ayez pas peur d'investir dans des industries "ennuyeuses"
8. Le pire ennemi de l'investisseur, c'est lui-même
9. La diversification ne protège pas d'une mauvaise analyse
10. Les entreprises qui croissent en récession méritent une prime` },
      { title: 'Checklist Avant d\'Acheter (Lynch)', content: `
☐ Je comprends le business model en 2 minutes ("One Up" story)
☐ J'ai identifié la catégorie Lynch et les caractéristiques correspondantes
☐ J'ai vérifié la croissance des EPS sur 5 ans
☐ Le PEG ratio est inférieur à 1 ou justifié
☐ Je connais le principal facteur de risque (ce qui tuerait la thèse)
☐ Le management est propriétaire ou aligné (insider ownership)
☐ L'endettement est soutenable (D/E < 0.5 idéal)
☐ La croissance peut durer encore 5 ans minimum` },
    ],
  },
  {
    id: 'graham', title: 'Benjamin Graham', subtitle: 'The Intelligent Investor', color: 'from-blue-600 to-blue-900', icon: '📐',
    quote: '"The stock market is a voting machine in the short run and a weighing machine in the long run."',
    sections: [
      { title: 'Mr. Market — Le Concept Clé', content: `
Imaginez que vous soyez associé avec Mr. Market, un partenaire très émotif. Chaque jour, il vous propose un prix pour racheter votre part — ou vendre la sienne.

Parfois, Mr. Market est euphorique et propose un prix astronomique. Parfois il est déprimé et vous offre votre part pour une bouchée de pain.

**L'insight de Graham**: vous n'êtes pas obligé de traiter avec lui. Profitez-en uniquement quand le prix est clairement avantageux. Ignorez-le quand son prix ne reflète pas la valeur réelle.

**Application**: La volatilité du marché est votre alliée, pas votre ennemie. Elle crée des opportunités d'achat et de vente à des prix irrationnels.` },
      { title: 'Marge de Sécurité', content: `
**Principe fondamental**: N'achetez jamais une action à sa valeur intrinsèque estimée. Exigez une décote.

- **Marge de 30-40%** pour les actions ordinaires  
- **Marge de 50%** pour les situations spéciales  
- La décote compense les erreurs d'estimation et les imprévus

**Calculateur simple**:
Valeur Intrinsèque = √(22.5 × EPS × Book Value Per Share)
(formule simplifiée de Graham)

Si VI = 100€ et prix = 60€ → marge de sécurité = 40% ✅
Si VI = 100€ et prix = 90€ → marge insuffisante ❌` },
      { title: '7 Critères Graham (Investisseur Défensif)', content: `
1. **Taille adéquate** — Chiffre d'affaires >500M€ (pour les grandes caps)
2. **Situation financière** — Current ratio >2, dette LT < fonds propres
3. **Dividendes** — Versés sans interruption depuis 20 ans minimum
4. **Pas de déficits** — Aucune perte sur 10 ans
5. **Croissance des bénéfices** — EPS en hausse de 33% sur 10 ans
6. **P/E modéré** — Ratio P/E <15 sur la moyenne 3 ans
7. **P/Book** — Ratio inférieur à 1.5 (ou P/E × P/B < 22.5)` },
    ],
  },
  {
    id: 'oneil', title: "William O'Neil", subtitle: 'CANSLIM', color: 'from-emerald-600 to-emerald-900', icon: '📈',
    quote: '"The whole secret to winning big in the stock market is not to be right all the time, but to lose the least amount possible when you\'re wrong."',
    sections: [
      { title: 'CANSLIM — Chaque Lettre en Détail', content: `
**C — Current Quarterly Earnings** (+25% minimum, en accélération)
Comparez le BPA du dernier trimestre avec le même trimestre N-1. Une accélération (20%→35%→50%) est le signal le plus fort.

**A — Annual Earnings** (+25% sur 3 ans, ROE >17%)
La croissance annuelle prouve la durabilité. Un bon trimestre peut être accidentel. Cinq ans, c'est un pattern.

**N — New** (nouveau produit, nouveau management, nouveau plus haut)
O'Neil: "Les actions qui ont fait les meilleures performances avaient toutes un 'N'." Contre-intuitif: achetez des actions à leur plus haut historique, pas en bas.

**S — Supply & Demand** (volume en hausse sur les jours de progression)
Volume fort = accumulation institutionnelle. Volume faible sur les hausses = méfiance.

**L — Leader** (RS Relative Strength >80e percentile)
Achetez les 20% meilleurs acteurs d'un secteur, pas les "pas chers".

**I — Institutional Sponsorship** (3-25 grands fonds actionnaires, en hausse)
Les institutionnels font les grands mouvements. Vous avez besoin d'eux.

**M — Market Direction** (3/4 des actions suivent le marché)
JAMAIS contre la tendance. En bear market, même les meilleures actions baissent.` },
    ],
  },
  {
    id: 'greenblatt', title: 'Joel Greenblatt', subtitle: 'Magic Formula', color: 'from-purple-600 to-purple-900', icon: '🔮',
    quote: '"The magic formula is not magic. It just makes sense."',
    sections: [
      { title: 'La Magic Formula — Principe', content: `
**Deux métriques, une formule**:

1. **Earnings Yield (rendement des bénéfices)** = EBIT / Enterprise Value
   - Plus c'est élevé, moins vous payez pour les bénéfices
   - Supérieur au traditionnel E/P car EV inclut la dette

2. **ROIC (Return on Invested Capital)** = EBIT / (Net Working Capital + Fixed Assets)
   - Mesure l'efficacité du capital investi
   - Supérieur au ROE car pas biaisé par le levier

**Méthode**: Classez 3000 actions. Somme des rangs (Earnings Yield + ROIC). Achetez le top 20-30. Rebalancez annuellement.

**Résultats backtestés**: ~30% annualisé sur 17 ans (1988-2004) vs 12% S&P500.

**Limite principale**: nécessite une discipline de fer (3 ans peuvent sous-performer), difficile psychologiquement à tenir.` },
    ],
  },
  {
    id: 'kahneman', title: 'Daniel Kahneman', subtitle: 'Biais Cognitifs', color: 'from-red-600 to-red-900', icon: '🧠',
    quote: '"Nothing in life is as important as you think it is while you are thinking about it."',
    sections: [
      { title: '8 Biais Majeurs de l\'Investisseur', content: `
**1. Biais d'Ancrage** — Votre cerveau s'accroche au prix d'achat. Si vous avez payé 50€ et que ça vaut 30€, vous attendez le retour à 50€. Solution: évaluez chaque jour comme si vous n'aviez pas de position.

**2. Biais de Confirmation** — Vous cherchez les informations qui confirment votre thèse. Solution: cherchez activement les arguments contre votre investissement.

**3. Aversion à la Perte** — Une perte de 100€ fait 2x plus "mal" qu'un gain de 100€ fait plaisir. Résultat: vous vendez trop tôt les gagnants, gardez trop longtemps les perdants. Solution: "effect de disposition" — inversez votre instinct.

**4. Excès de Confiance** — 80% des conducteurs se croient au-dessus de la moyenne. Pareil pour les investisseurs. Solution: tenez un journal de décisions, mesurez vos vrais résultats.

**5. Biais de Récence** — Ce qui s'est passé récemment semble permanent. Après une hausse: "ça va continuer". Après une baisse: "ça va s'effondrer". Solution: regardez les cycles longs.

**6. Biais de Disposition** — Vendre les gagnants trop tôt (prendre ses profits) et garder les perdants trop longtemps (espoir). Solution: appliquez une règle systématique de gestion.

**7. FOMO (Fear of Missing Out)** — Le cours monte de 20%, vous achetez au sommet. Solution: checklist de biais avant chaque achat.

**8. Comportement Grégaire** — Faire comme tout le monde est "safe". En investissement, c'est souvent fatal. Solution: analysez indépendamment avant de lire les opinions.` },
    ],
  },
]

function FrameworkCard({ fw }) {
  const [open, setOpen] = useState(false)
  const [openSections, setOpenSections] = useState({})
  const toggleSection = (i) => setOpenSections(s => ({ ...s, [i]: !s[i] }))

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-4 p-5 text-left hover:bg-slate-700/30 transition-colors">
        <span className="text-3xl">{fw.icon}</span>
        <div className="flex-1">
          <h3 className="text-white font-bold text-lg">{fw.title}</h3>
          <p className="text-slate-400 text-sm">{fw.subtitle}</p>
        </div>
        {open ? <ChevronUp className="text-slate-400" /> : <ChevronDown className="text-slate-400" />}
      </button>
      {open && (
        <div className="border-t border-slate-700 p-5 space-y-4">
          <blockquote className="border-l-4 border-amber-500 pl-4 text-amber-200 italic text-sm">{fw.quote}</blockquote>
          {fw.sections.map((section, i) => (
            <div key={i} className="bg-slate-700/30 rounded-xl overflow-hidden">
              <button onClick={() => toggleSection(i)} className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-700/50 transition-colors">
                <span className="text-white font-semibold text-sm">{section.title}</span>
                {openSections[i] ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
              </button>
              {openSections[i] && (
                <div className="px-4 pb-4">
                  <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                    {section.content.split('\n').map((line, j) => {
                      if (line.startsWith('**') && line.endsWith('**')) {
                        return <p key={j} className="font-bold text-amber-300 mt-3 mb-1">{line.replace(/\*\*/g, '')}</p>
                      }
                      if (line.match(/^\*\*.+\*\*/)) {
                        return <p key={j} className="text-slate-200 mb-1.5">{line.replace(/\*\*(.+?)\*\*/g, (_, m) => `**${m}**`).split('**').map((part, k) => k % 2 === 1 ? <strong key={k} className="text-white">{part}</strong> : part)}</p>
                      }
                      if (line.startsWith('☐')) return <p key={j} className="flex items-start gap-2 text-slate-300 mb-1"><span className="text-slate-500 mt-0.5">{line.substring(0, 1)}</span><span>{line.substring(1)}</span></p>
                      if (line.trim() === '') return <div key={j} className="h-2" />
                      return <p key={j} className="text-slate-300 mb-1.5">{line}</p>
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const STATUS_COLORS = { 'À lire': 'bg-slate-700 text-slate-300', 'En cours': 'bg-blue-900/40 text-blue-400', 'Terminé': 'bg-emerald-900/40 text-emerald-400', 'Relu': 'bg-amber-900/40 text-amber-400' }
const STATUSES = ['À lire', 'En cours', 'Terminé', 'Relu']

function BookItem({ book, onUpdate }) {
  const [notesOpen, setNotesOpen] = useState(false)
  const [notes, setNotes] = useState(book.notes || '')
  const isDone = book.status === 'Terminé' || book.status === 'Relu'
  return (
    <div className={`bg-slate-800 rounded-xl p-4 border ${isDone ? 'border-emerald-700/40' : 'border-slate-700'}`}>
      <div className="flex items-start gap-3">
        <span className="text-2xl mt-0.5">{isDone ? '📗' : '📘'}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <p className="text-white font-semibold text-sm">{book.title}</p>
              <p className="text-slate-400 text-xs">{book.author}</p>
            </div>
            <select value={book.status} onChange={e => onUpdate({ status: e.target.value })} className={`text-xs font-semibold px-2 py-1 rounded cursor-pointer focus:outline-none ${STATUS_COLORS[book.status]}`}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          {book.insight && <p className="text-slate-400 text-xs mt-2 italic leading-relaxed">{book.insight}</p>}
          <button onClick={() => setNotesOpen(!notesOpen)} className="text-xs text-amber-400 hover:text-amber-300 mt-2 transition-colors">
            {notesOpen ? 'Fermer notes' : 'Mes notes'}
          </button>
          {notesOpen && (
            <div className="mt-2">
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-xs resize-none focus:outline-none focus:border-amber-500" placeholder="Mes notes de lecture..." />
              <button onClick={() => onUpdate({ notes })} className="text-xs px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg transition-colors mt-1">Sauvegarder</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Learning() {
  const { state, dispatch } = useApp()
  const [tab, setTab] = useState('frameworks')
  const books = state.books
  const done = books.filter(b => b.status === 'Terminé' || b.status === 'Relu').length

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 bg-slate-800 rounded-xl p-1 border border-slate-700 w-fit">
        {[{ id: 'frameworks', label: '📚 Frameworks' }, { id: 'reading', label: '📖 Liste de Lecture' }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${tab === t.id ? 'bg-amber-500 text-slate-900' : 'text-slate-400 hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'frameworks' && (
        <div className="space-y-4">
          {frameworks.map(fw => <FrameworkCard key={fw.id} fw={fw} />)}
        </div>
      )}

      {tab === 'reading' && (
        <div>
          {/* Progress */}
          <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 mb-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white font-bold flex items-center gap-2"><BookOpen size={16} className="text-amber-400" /> Progression</h3>
              <span className="text-amber-400 font-bold">{done}/{books.length} livres</span>
            </div>
            <div className="bg-slate-700 rounded-full h-3 overflow-hidden">
              <div className="bg-gradient-to-r from-amber-600 to-amber-400 h-full rounded-full transition-all" style={{ width: `${books.length ? (done / books.length) * 100 : 0}%` }} />
            </div>
            <p className="text-slate-400 text-xs mt-2">{done} terminés, {books.filter(b => b.status === 'En cours').length} en cours, {books.filter(b => b.status === 'À lire').length} à lire</p>
          </div>
          <div className="space-y-3">
            {books.map(book => (
              <BookItem key={book.id} book={book} onUpdate={(updates) => dispatch({ type: 'UPDATE_BOOK', payload: { ...book, ...updates } })} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
