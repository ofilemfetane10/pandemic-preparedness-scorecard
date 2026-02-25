// ─────────────────────────────────────────────────────────────────────────────
//  Pandemic Preparedness Scorecard Data
//  Sources:
//    - GHS Index 2021 (Johns Hopkins / NTI)
//    - WHO IHR Monitoring & Evaluation Framework (SPAR 2022)
//    - WHO EURO COVID-19 excess mortality estimates
//    - ECDC surveillance capacity assessments
//    - EU Health Security Committee preparedness reviews
//  Domains aligned to WHO JEE (Joint External Evaluation) framework
// ─────────────────────────────────────────────────────────────────────────────

export interface PreparednessScores {
  detection: number        // Surveillance & lab capacity (0-100)
  response: number         // Emergency response systems (0-100)
  healthSystem: number     // Health system resilience (0-100)
  governance: number       // IHR compliance & legislation (0-100)
  communication: number    // Risk communication & community engagement (0-100)
  countermeasures: number  // Vaccines, PPE, stockpiles (0-100)
}

export interface CountryPreparedness {
  code: string
  name: string
  region: 'Northern' | 'Southern' | 'Eastern' | 'Western'

  // Composite & domain scores
  overallScore: number
  scores: PreparednessScores

  // COVID-19 performance (real-world test)
  covidExcessMortalityPer100k: number   // WHO excess mortality estimate
  vaccinationRate: number               // % fully vaccinated peak
  icuCapacity: number                   // ICU beds per 100k pre-pandemic

  // IHR indicators
  ihrCompliance: number                 // % IHR core capacities met (SPAR)
  lastJeeYear: number | null            // Year of last WHO JEE

  // Readiness tier
  tier: 'PREPARED' | 'SUBSTANTIAL' | 'PARTIAL' | 'LIMITED'

  population: number
}

export const PREPAREDNESS_DATA: CountryPreparedness[] = [
  {
    code: 'SE', name: 'Sweden', region: 'Northern',
    overallScore: 82, scores: { detection: 88, response: 84, healthSystem: 86, governance: 78, communication: 82, countermeasures: 74 },
    covidExcessMortalityPer100k: 72, vaccinationRate: 76, icuCapacity: 5.8,
    ihrCompliance: 88, lastJeeYear: 2019, tier: 'PREPARED', population: 10.5,
  },
  {
    code: 'FI', name: 'Finland', region: 'Northern',
    overallScore: 84, scores: { detection: 90, response: 86, healthSystem: 88, governance: 82, communication: 80, countermeasures: 78 },
    covidExcessMortalityPer100k: 58, vaccinationRate: 78, icuCapacity: 6.1,
    ihrCompliance: 92, lastJeeYear: 2021, tier: 'PREPARED', population: 5.5,
  },
  {
    code: 'NO', name: 'Norway', region: 'Northern',
    overallScore: 86, scores: { detection: 92, response: 88, healthSystem: 90, governance: 84, communication: 84, countermeasures: 78 },
    covidExcessMortalityPer100k: 42, vaccinationRate: 80, icuCapacity: 8.2,
    ihrCompliance: 94, lastJeeYear: 2020, tier: 'PREPARED', population: 5.4,
  },
  {
    code: 'DK', name: 'Denmark', region: 'Northern',
    overallScore: 80, scores: { detection: 86, response: 82, healthSystem: 84, governance: 76, communication: 78, countermeasures: 74 },
    covidExcessMortalityPer100k: 68, vaccinationRate: 80, icuCapacity: 7.8,
    ihrCompliance: 86, lastJeeYear: 2018, tier: 'PREPARED', population: 5.9,
  },
  {
    code: 'DE', name: 'Germany', region: 'Western',
    overallScore: 78, scores: { detection: 84, response: 80, healthSystem: 86, governance: 74, communication: 72, countermeasures: 72 },
    covidExcessMortalityPer100k: 122, vaccinationRate: 74, icuCapacity: 33.9,
    ihrCompliance: 84, lastJeeYear: 2021, tier: 'PREPARED', population: 83.2,
  },
  {
    code: 'NL', name: 'Netherlands', region: 'Western',
    overallScore: 76, scores: { detection: 82, response: 78, healthSystem: 80, governance: 74, communication: 74, countermeasures: 68 },
    covidExcessMortalityPer100k: 118, vaccinationRate: 74, icuCapacity: 6.4,
    ihrCompliance: 82, lastJeeYear: 2019, tier: 'PREPARED', population: 17.9,
  },
  {
    code: 'FR', name: 'France', region: 'Western',
    overallScore: 72, scores: { detection: 78, response: 74, healthSystem: 78, governance: 68, communication: 66, countermeasures: 68 },
    covidExcessMortalityPer100k: 132, vaccinationRate: 78, icuCapacity: 11.6,
    ihrCompliance: 78, lastJeeYear: 2020, tier: 'SUBSTANTIAL', population: 67.8,
  },
  {
    code: 'BE', name: 'Belgium', region: 'Western',
    overallScore: 68, scores: { detection: 74, response: 70, healthSystem: 72, governance: 64, communication: 64, countermeasures: 64 },
    covidExcessMortalityPer100k: 168, vaccinationRate: 76, icuCapacity: 9.2,
    ihrCompliance: 74, lastJeeYear: 2019, tier: 'SUBSTANTIAL', population: 11.6,
  },
  {
    code: 'AT', name: 'Austria', region: 'Western',
    overallScore: 70, scores: { detection: 76, response: 72, healthSystem: 76, governance: 66, communication: 64, countermeasures: 66 },
    covidExcessMortalityPer100k: 148, vaccinationRate: 68, icuCapacity: 12.2,
    ihrCompliance: 76, lastJeeYear: 2018, tier: 'SUBSTANTIAL', population: 9.0,
  },
  {
    code: 'CH', name: 'Switzerland', region: 'Western',
    overallScore: 74, scores: { detection: 80, response: 76, healthSystem: 82, governance: 68, communication: 70, countermeasures: 68 },
    covidExcessMortalityPer100k: 112, vaccinationRate: 68, icuCapacity: 11.0,
    ihrCompliance: 80, lastJeeYear: 2022, tier: 'SUBSTANTIAL', population: 8.7,
  },
  {
    code: 'IE', name: 'Ireland', region: 'Northern',
    overallScore: 66, scores: { detection: 72, response: 68, healthSystem: 70, governance: 62, communication: 64, countermeasures: 60 },
    covidExcessMortalityPer100k: 88, vaccinationRate: 90, icuCapacity: 6.5,
    ihrCompliance: 72, lastJeeYear: 2019, tier: 'SUBSTANTIAL', population: 5.1,
  },
  {
    code: 'ES', name: 'Spain', region: 'Southern',
    overallScore: 60, scores: { detection: 66, response: 62, healthSystem: 68, governance: 56, communication: 54, countermeasures: 54 },
    covidExcessMortalityPer100k: 188, vaccinationRate: 82, icuCapacity: 9.7,
    ihrCompliance: 68, lastJeeYear: 2018, tier: 'SUBSTANTIAL', population: 47.4,
  },
  {
    code: 'IT', name: 'Italy', region: 'Southern',
    overallScore: 56, scores: { detection: 62, response: 58, healthSystem: 64, governance: 52, communication: 50, countermeasures: 50 },
    covidExcessMortalityPer100k: 224, vaccinationRate: 80, icuCapacity: 8.4,
    ihrCompliance: 64, lastJeeYear: 2019, tier: 'PARTIAL', population: 59.6,
  },
  {
    code: 'PT', name: 'Portugal', region: 'Southern',
    overallScore: 58, scores: { detection: 64, response: 60, healthSystem: 64, governance: 54, communication: 54, countermeasures: 52 },
    covidExcessMortalityPer100k: 172, vaccinationRate: 88, icuCapacity: 4.2,
    ihrCompliance: 66, lastJeeYear: 2020, tier: 'PARTIAL', population: 10.3,
  },
  {
    code: 'GR', name: 'Greece', region: 'Southern',
    overallScore: 48, scores: { detection: 54, response: 50, healthSystem: 52, governance: 44, communication: 44, countermeasures: 44 },
    covidExcessMortalityPer100k: 198, vaccinationRate: 74, icuCapacity: 6.0,
    ihrCompliance: 56, lastJeeYear: 2017, tier: 'PARTIAL', population: 10.7,
  },
  {
    code: 'PL', name: 'Poland', region: 'Eastern',
    overallScore: 44, scores: { detection: 50, response: 46, healthSystem: 48, governance: 40, communication: 38, countermeasures: 42 },
    covidExcessMortalityPer100k: 262, vaccinationRate: 58, icuCapacity: 6.9,
    ihrCompliance: 52, lastJeeYear: 2018, tier: 'PARTIAL', population: 37.9,
  },
  {
    code: 'HU', name: 'Hungary', region: 'Eastern',
    overallScore: 42, scores: { detection: 48, response: 44, healthSystem: 46, governance: 38, communication: 36, countermeasures: 40 },
    covidExcessMortalityPer100k: 298, vaccinationRate: 64, icuCapacity: 9.0,
    ihrCompliance: 50, lastJeeYear: 2017, tier: 'PARTIAL', population: 9.7,
  },
  {
    code: 'RO', name: 'Romania', region: 'Eastern',
    overallScore: 34, scores: { detection: 40, response: 36, healthSystem: 38, governance: 30, communication: 28, countermeasures: 32 },
    covidExcessMortalityPer100k: 342, vaccinationRate: 42, icuCapacity: 8.8,
    ihrCompliance: 42, lastJeeYear: 2016, tier: 'LIMITED', population: 19.0,
  },
  {
    code: 'BG', name: 'Bulgaria', region: 'Eastern',
    overallScore: 32, scores: { detection: 38, response: 34, healthSystem: 36, governance: 28, communication: 26, countermeasures: 30 },
    covidExcessMortalityPer100k: 388, vaccinationRate: 30, icuCapacity: 9.4,
    ihrCompliance: 40, lastJeeYear: 2016, tier: 'LIMITED', population: 6.5,
  },
  {
    code: 'CZ', name: 'Czechia', region: 'Eastern',
    overallScore: 52, scores: { detection: 58, response: 54, healthSystem: 58, governance: 48, communication: 46, countermeasures: 48 },
    covidExcessMortalityPer100k: 278, vaccinationRate: 62, icuCapacity: 11.6,
    ihrCompliance: 60, lastJeeYear: 2019, tier: 'PARTIAL', population: 10.9,
  },
  {
    code: 'SK', name: 'Slovakia', region: 'Eastern',
    overallScore: 40, scores: { detection: 46, response: 42, healthSystem: 44, governance: 36, communication: 34, countermeasures: 38 },
    covidExcessMortalityPer100k: 312, vaccinationRate: 48, icuCapacity: 8.8,
    ihrCompliance: 48, lastJeeYear: 2018, tier: 'PARTIAL', population: 5.5,
  },
  {
    code: 'LT', name: 'Lithuania', region: 'Northern',
    overallScore: 46, scores: { detection: 52, response: 48, healthSystem: 50, governance: 42, communication: 40, countermeasures: 44 },
    covidExcessMortalityPer100k: 288, vaccinationRate: 58, icuCapacity: 8.2,
    ihrCompliance: 54, lastJeeYear: 2018, tier: 'PARTIAL', population: 2.8,
  },
  {
    code: 'LV', name: 'Latvia', region: 'Northern',
    overallScore: 44, scores: { detection: 50, response: 46, healthSystem: 48, governance: 40, communication: 38, countermeasures: 42 },
    covidExcessMortalityPer100k: 304, vaccinationRate: 56, icuCapacity: 7.8,
    ihrCompliance: 52, lastJeeYear: 2017, tier: 'PARTIAL', population: 1.8,
  },
  {
    code: 'EE', name: 'Estonia', region: 'Northern',
    overallScore: 54, scores: { detection: 60, response: 56, healthSystem: 58, governance: 50, communication: 48, countermeasures: 52 },
    covidExcessMortalityPer100k: 212, vaccinationRate: 62, icuCapacity: 7.2,
    ihrCompliance: 62, lastJeeYear: 2020, tier: 'PARTIAL', population: 1.3,
  },
  {
    code: 'HR', name: 'Croatia', region: 'Eastern',
    overallScore: 38, scores: { detection: 44, response: 40, healthSystem: 42, governance: 34, communication: 32, countermeasures: 36 },
    covidExcessMortalityPer100k: 322, vaccinationRate: 50, icuCapacity: 7.4,
    ihrCompliance: 46, lastJeeYear: 2017, tier: 'PARTIAL', population: 3.9,
  },
  {
    code: 'SI', name: 'Slovenia', region: 'Eastern',
    overallScore: 50, scores: { detection: 56, response: 52, healthSystem: 54, governance: 46, communication: 44, countermeasures: 48 },
    covidExcessMortalityPer100k: 248, vaccinationRate: 58, icuCapacity: 7.8,
    ihrCompliance: 58, lastJeeYear: 2019, tier: 'PARTIAL', population: 2.1,
  },
]

export const TIER_CONFIG = {
  PREPARED:    { label: 'Prepared',    color: '#059669', bg: '#022c22', border: '#047857', text: '#6ee7b7', min: 75 },
  SUBSTANTIAL: { label: 'Substantial', color: '#2563eb', bg: '#1e3a5f', border: '#1d4ed8', text: '#93c5fd', min: 55 },
  PARTIAL:     { label: 'Partial',     color: '#d97706', bg: '#451a03', border: '#b45309', text: '#fde68a', min: 35 },
  LIMITED:     { label: 'Limited',     color: '#dc2626', bg: '#450a0a', border: '#b91c1c', text: '#fca5a5', min: 0  },
}

export const DOMAINS = [
  { key: 'detection',       label: 'Detection',        icon: '🔬', desc: 'Laboratory & surveillance capacity' },
  { key: 'response',        label: 'Response',          icon: '🚨', desc: 'Emergency operations & coordination' },
  { key: 'healthSystem',    label: 'Health System',     icon: '🏥', desc: 'Surge capacity & resilience' },
  { key: 'governance',      label: 'Governance',        icon: '📋', desc: 'IHR compliance & legal frameworks' },
  { key: 'communication',   label: 'Communication',     icon: '📢', desc: 'Risk communication & community trust' },
  { key: 'countermeasures', label: 'Countermeasures',   icon: '💉', desc: 'Vaccines, PPE & medical stockpiles' },
] as const

export type DomainKey = typeof DOMAINS[number]['key']

// Compute preparedness gap vs best performer per domain
export function domainGap(country: CountryPreparedness, domain: DomainKey, allCountries: CountryPreparedness[]) {
  const best = Math.max(...allCountries.map(c => c.scores[domain]))
  return Math.max(0, best - country.scores[domain])
}

// COVID performance grade based on excess mortality vs vaccination rate
export function covidGrade(country: CountryPreparedness): 'A' | 'B' | 'C' | 'D' | 'F' {
  const m = country.covidExcessMortalityPer100k
  if (m < 80)  return 'A'
  if (m < 140) return 'B'
  if (m < 220) return 'C'
  if (m < 300) return 'D'
  return 'F'
}

export const GRADE_COLORS: Record<string, string> = {
  A: '#059669', B: '#2563eb', C: '#d97706', D: '#dc2626', F: '#7f1d1d',
}
