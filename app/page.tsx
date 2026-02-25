'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Cell, ScatterChart, Scatter,
  ReferenceLine, Legend,
} from 'recharts'
import { TIER_CONFIG, DOMAINS, GRADE_COLORS, type CountryPreparedness, type DomainKey } from '@/lib/data'

interface EnrichedCountry extends CountryPreparedness { covidGrade: string }

function fmt(n: number) { return n.toLocaleString() }

function TierBadge({ tier }: { tier: keyof typeof TIER_CONFIG }) {
  const c = TIER_CONFIG[tier]
  return (
    <span className="tier-badge" style={{ color: c.text, background: c.bg + 'cc', borderColor: c.color }}>
      {c.label}
    </span>
  )
}

function GradeBadge({ grade }: { grade: string }) {
  const color = GRADE_COLORS[grade] ?? '#475569'
  return (
    <span className="grade-badge" style={{ color, borderColor: color + '66', background: color + '18' }}>
      {grade}
    </span>
  )
}

function ScoreArc({ score, color, size = 80 }: { score: number; color: string; size?: number }) {
  const r = size * 0.38
  const cx = size / 2, cy = size / 2
  const circ = 2 * Math.PI * r
  const fill = (score / 100) * circ
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e2d4a" strokeWidth="6" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="6"
        strokeDasharray={`${fill} ${circ}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.8s ease' }}
      />
    </svg>
  )
}

function ChartTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: '8px', padding: '10px 14px', fontSize: '11px', fontFamily: 'DM Mono' }}>
      <div style={{ color: 'var(--text-mid)', marginBottom: '6px' }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
          <span style={{ color: p.color ?? 'var(--orange)' }}>{p.name}</span>
          <span style={{ color: 'var(--text)' }}>{Number(p.value).toFixed(0)}</span>
        </div>
      ))}
    </div>
  )
}

export default function Home() {
  const [data, setData] = useState<EnrichedCountry[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<string | null>('NO')
  const [view, setView] = useState<'scorecard' | 'domains' | 'covid' | 'compare'>('scorecard')
  const [activeDomain, setActiveDomain] = useState<DomainKey>('detection')
  const [filterRegion, setFilterRegion] = useState('ALL')
  const [euAvgScore, setEuAvgScore] = useState(0)
  const [euAvgExcess, setEuAvgExcess] = useState(0)

  useEffect(() => {
    fetch('/api/preparedness')
      .then(r => r.json())
      .then(j => {
        setData(j.data)
        setEuAvgScore(j.euAvgScore)
        setEuAvgExcess(j.euAvgExcess)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = useMemo(() =>
    filterRegion === 'ALL' ? data : data.filter(d => d.region === filterRegion),
    [data, filterRegion])

  const selectedCountry = data.find(d => d.code === selected)
  const preparedCount = data.filter(d => d.tier === 'PREPARED').length
  const limitedCount = data.filter(d => d.tier === 'LIMITED').length

  // Radar for selected
  const radarData = selectedCountry ? DOMAINS.map(dom => ({
    domain: dom.label,
    score: selectedCountry.scores[dom.key],
    euAvg: Math.round(data.reduce((s, c) => s + c.scores[dom.key], 0) / (data.length || 1)),
  })) : []

  // Domain bar chart
  const domainBar = [...filtered]
    .sort((a, b) => b.scores[activeDomain] - a.scores[activeDomain])
    .map(d => ({ name: d.code, score: d.scores[activeDomain], tier: d.tier }))

  // COVID scatter: preparedness vs excess mortality
  const covidScatter = filtered.map(d => ({
    code: d.code, name: d.name,
    x: d.overallScore, y: d.covidExcessMortalityPer100k,
    tier: d.tier, grade: d.covidGrade, vax: d.vaccinationRate,
  }))

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '13px', fontFamily: 'DM Mono', color: 'var(--orange)', letterSpacing: '0.2em', marginBottom: '8px' }}>
            INITIALISING PREPAREDNESS ASSESSMENT
          </div>
          <div style={{ fontFamily: 'DM Mono', fontSize: '11px', color: 'var(--text-dim)' }}>
            GHS INDEX · WHO SPAR · ECDC · {data.length} COUNTRIES
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>

      {/* ── Header ───────────────────────────────────────────────── */}
      <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-screen-2xl mx-auto px-6 py-5">
          {/* Alert bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', padding: '8px 12px', background: 'var(--orange-dim)', border: '1px solid var(--orange)', borderRadius: '6px' }}>
            <span style={{ color: 'var(--orange)', fontSize: '11px', fontFamily: 'DM Mono', letterSpacing: '0.15em' }}>
               EU PREPAREDNESS STATUS · {limitedCount} COUNTRIES AT LIMITED READINESS · {preparedCount} COUNTRIES PREPARED
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <div className="label mb-2">GHS Index 2021 · WHO SPAR 2022 · {data.length} EU/EEA Countries</div>
              <h1 style={{ fontSize: 'clamp(24px, 3.5vw, 40px)', fontWeight: 700, color: 'var(--text)', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                Pandemic Preparedness<br />
                <span style={{ color: 'var(--orange)' }}>Scorecard</span>
              </h1>
              <p style={{ fontSize: '13px', color: 'var(--text-mid)', marginTop: '8px', maxWidth: '480px', lineHeight: 1.6 }}>
                Multi-domain assessment of health security capacity across 6 WHO JEE pillars,
                validated against real-world COVID-19 excess mortality performance.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              {[
                { label: 'EU Avg Score', value: euAvgScore, unit: '/ 100', color: 'var(--blue)' },
                { label: 'Prepared', value: preparedCount, unit: 'countries', color: 'var(--green)' },
                { label: 'Limited', value: limitedCount, unit: 'countries', color: 'var(--red)' },
              ].map(s => (
                <div key={s.label} className="panel" style={{ padding: '12px 16px', minWidth: '100px' }}>
                  <div className="label mb-1">{s.label}</div>
                  <div style={{ fontSize: '28px', fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
                  <div style={{ fontFamily: 'DM Mono', fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px' }}>{s.unit}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-5">

        {/* ── Controls ─────────────────────────────────────────────── */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            {[
              { id: 'scorecard', label: '◉ Scorecard' },
              { id: 'domains',   label: '⬡ Domains' },
              { id: 'covid',     label: 'COVID Test' },
              { id: 'compare',   label: '⟺ Compare' },
            ].map(v => (
              <button key={v.id} onClick={() => setView(v.id as any)}
                style={{
                  fontFamily: 'DM Sans', fontSize: '12px', fontWeight: 500,
                  padding: '6px 14px', borderRadius: '6px', cursor: 'pointer',
                  border: `1px solid ${view === v.id ? 'var(--orange)' : 'var(--border)'}`,
                  background: view === v.id ? 'var(--orange-dim)' : 'transparent',
                  color: view === v.id ? 'var(--orange)' : 'var(--text-mid)',
                }}
              >
                {v.label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '4px', marginLeft: 'auto' }}>
            {['ALL', 'Northern', 'Western', 'Southern', 'Eastern'].map(r => (
              <button key={r} onClick={() => setFilterRegion(r)}
                style={{
                  fontFamily: 'DM Mono', fontSize: '9px', letterSpacing: '0.1em',
                  padding: '5px 12px', borderRadius: '6px', cursor: 'pointer',
                  border: `1px solid ${filterRegion === r ? 'var(--border2)' : 'var(--border)'}`,
                  background: filterRegion === r ? 'var(--surface2)' : 'transparent',
                  color: filterRegion === r ? 'var(--text)' : 'var(--text-dim)',
                  textTransform: 'uppercase',
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* ── Main Grid ─────────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 360px' : '1fr', gap: '20px', alignItems: 'start' }}>

          {/* Left panel */}
          <div>

            {/* ── SCORECARD VIEW ── */}
            {view === 'scorecard' && (
              <div className="animate-in">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px' }}>
                  {filtered.map(c => {
                    const tc = TIER_CONFIG[c.tier]
                    return (
                      <div
                        key={c.code}
                        className={`country-card ${selected === c.code ? 'selected' : ''}`}
                        onClick={() => setSelected(selected === c.code ? null : c.code)}
                        style={{ padding: '14px' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                          <div>
                            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text)', lineHeight: 1 }}>{c.name}</div>
                            <div style={{ fontFamily: 'DM Mono', fontSize: '9px', color: 'var(--text-dim)', marginTop: '2px' }}>{c.region}</div>
                          </div>
                          <GradeBadge grade={c.covidGrade} />
                        </div>

                        {/* Score arc + number */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                          <div style={{ position: 'relative', width: '56px', height: '56px' }}>
                            <ScoreArc score={c.overallScore} color={tc.color} size={56} />
                            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <span style={{ fontFamily: 'DM Mono', fontSize: '13px', fontWeight: 500, color: tc.color }}>{c.overallScore}</span>
                            </div>
                          </div>
                          <div>
                            <TierBadge tier={c.tier} />
                            <div style={{ fontFamily: 'DM Mono', fontSize: '9px', color: 'var(--text-dim)', marginTop: '4px' }}>
                              IHR: {c.ihrCompliance}%
                            </div>
                          </div>
                        </div>

                        {/* Mini domain bars */}
                        {DOMAINS.slice(0, 3).map(d => (
                          <div key={d.key} style={{ marginBottom: '3px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                              <span style={{ fontFamily: 'DM Mono', fontSize: '8px', color: 'var(--text-dim)' }}>{d.label}</span>
                              <span style={{ fontFamily: 'DM Mono', fontSize: '8px', color: 'var(--text-dim)' }}>{c.scores[d.key]}</span>
                            </div>
                            <div className="domain-bar-track">
                              <div className="domain-bar-fill" style={{ width: `${c.scores[d.key]}%`, background: tc.color, opacity: 0.7 }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  })}
                </div>
                <div className="label" style={{ marginTop: '10px' }}>
                  COVID grade (A–F) based on WHO excess mortality · IHR = WHO SPAR compliance %
                </div>
              </div>
            )}

            {/* ── DOMAINS VIEW ── */}
            {view === 'domains' && (
              <div className="panel animate-in" style={{ padding: '0' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                  <div className="label mb-3">Select WHO JEE Domain</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {DOMAINS.map(d => (
                      <button key={d.key} onClick={() => setActiveDomain(d.key)}
                        style={{
                          fontFamily: 'DM Sans', fontSize: '12px', fontWeight: 500,
                          padding: '6px 14px', borderRadius: '6px', cursor: 'pointer',
                          border: `1px solid ${activeDomain === d.key ? 'var(--orange)' : 'var(--border)'}`,
                          background: activeDomain === d.key ? 'var(--orange-dim)' : 'transparent',
                          color: activeDomain === d.key ? 'var(--orange)' : 'var(--text-mid)',
                        }}
                      >
                        {d.icon} {d.label}
                      </button>
                    ))}
                  </div>
                  <div style={{ marginTop: '8px', fontFamily: 'DM Mono', fontSize: '10px', color: 'var(--text-dim)' }}>
                    {DOMAINS.find(d => d.key === activeDomain)?.desc}
                  </div>
                </div>
                <div style={{ padding: '20px' }}>
                  <ResponsiveContainer width="100%" height={340}>
                    <BarChart data={domainBar} margin={{ left: -10, right: 10 }}>
                      <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: 'var(--text-dim)', fontSize: 9, fontFamily: 'DM Mono' }} />
                      <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-dim)', fontSize: 9, fontFamily: 'DM Mono' }} />
                      <Tooltip content={<ChartTip />} />
                      <ReferenceLine y={euAvgScore} stroke="var(--blue)" strokeDasharray="4 3"
                        label={{ value: 'EU avg', position: 'right', fill: 'var(--blue)', fontSize: 9 }} />
                      <Bar dataKey="score" name={DOMAINS.find(d => d.key === activeDomain)?.label} radius={[4, 4, 0, 0]}>
                        {domainBar.map((d, i) => (
                          <Cell key={i} fill={TIER_CONFIG[d.tier as keyof typeof TIER_CONFIG].color} opacity={0.85} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* ── COVID TEST VIEW ── */}
            {view === 'covid' && (
              <div className="panel animate-in" style={{ padding: '0' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                  <div className="label mb-1">Preparedness Score vs COVID-19 Excess Mortality</div>
                  <p style={{ fontSize: '12px', color: 'var(--text-mid)' }}>
                    Real-world validation: did higher-scoring countries actually perform better during COVID-19?
                    Countries top-left (high score, low mortality) passed the test.
                  </p>
                </div>
                <div style={{ padding: '20px' }}>
                  <ResponsiveContainer width="100%" height={360}>
                    <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: -10 }}>
                      <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" />
                      <XAxis dataKey="x" name="Preparedness Score" type="number" domain={[25, 95]}
                        tick={{ fill: 'var(--text-dim)', fontSize: 9, fontFamily: 'DM Mono' }}
                        label={{ value: 'Preparedness Score (0–100)', position: 'insideBottom', offset: -10, fill: 'var(--text-dim)', fontSize: 10 }}
                      />
                      <YAxis dataKey="y" name="Excess Mortality /100k" type="number"
                        tick={{ fill: 'var(--text-dim)', fontSize: 9, fontFamily: 'DM Mono' }}
                        label={{ value: 'Excess deaths /100k', angle: -90, position: 'insideLeft', fill: 'var(--text-dim)', fontSize: 10 }}
                      />
                      <Tooltip cursor={{ strokeDasharray: '3 3', stroke: 'var(--border2)' }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null
                          const d = payload[0].payload
                          return (
                            <div style={{ background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: '8px', padding: '10px 14px', fontSize: '11px', fontFamily: 'DM Mono' }}>
                              <div style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: '14px', color: 'var(--text)', marginBottom: '4px' }}>{d.name}</div>
                              <div style={{ color: 'var(--orange)' }}>Score: {d.x}/100</div>
                              <div style={{ color: 'var(--red)' }}>Excess deaths: {d.y}/100k</div>
                              <div style={{ color: 'var(--blue)' }}>Vaccination: {d.vax}%</div>
                              <div style={{ color: GRADE_COLORS[d.grade] }}>COVID grade: {d.grade}</div>
                            </div>
                          )
                        }}
                      />
                      <ReferenceLine x={euAvgScore} stroke="var(--blue)" strokeDasharray="4 3" />
                      <ReferenceLine y={euAvgExcess} stroke="var(--orange)" strokeDasharray="4 3" />
                      <Scatter data={covidScatter}>
                        {covidScatter.map((d, i) => (
                          <Cell key={i} fill={GRADE_COLORS[d.grade]} opacity={0.85} r={8} />
                        ))}
                      </Scatter>
                    </ScatterChart>
                  </ResponsiveContainer>
                  {/* Grade legend */}
                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '8px', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
                    {Object.entries(GRADE_COLORS).map(([g, c]) => (
                      <div key={g} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: c, display: 'inline-block' }} />
                        <span style={{ fontFamily: 'DM Mono', fontSize: '9px', color: 'var(--text-dim)' }}>Grade {g}</span>
                      </div>
                    ))}
                    <span style={{ fontFamily: 'DM Mono', fontSize: '9px', color: 'var(--text-faint)', marginLeft: '4px' }}>
                      Based on WHO excess mortality estimates
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ── COMPARE VIEW ── */}
            {view === 'compare' && (
              <div className="panel animate-in" style={{ padding: '20px' }}>
                <div className="label mb-4">All Countries — Full Domain Scorecard</div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', minWidth: '700px', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border2)' }}>
                        {['Country', 'Overall', ...DOMAINS.map(d => d.label), 'IHR %', 'COVID', 'Tier'].map(h => (
                          <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'DM Mono', fontSize: '8px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 400 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map(c => (
                        <tr
                          key={c.code}
                          style={{
                            borderBottom: '1px solid var(--border)',
                            cursor: 'pointer',
                            background: selected === c.code ? 'var(--surface2)' : 'transparent',
                            borderLeft: selected === c.code ? '2px solid var(--orange)' : '2px solid transparent',
                          }}
                          onClick={() => setSelected(selected === c.code ? null : c.code)}
                        >
                          <td style={{ padding: '10px 12px' }}>
                            <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text)' }}>{c.name}</div>
                          </td>
                          <td style={{ padding: '10px 12px' }}>
                            <span style={{ fontFamily: 'DM Mono', fontSize: '14px', fontWeight: 500, color: TIER_CONFIG[c.tier].color }}>{c.overallScore}</span>
                          </td>
                          {DOMAINS.map(d => (
                            <td key={d.key} style={{ padding: '10px 12px', fontFamily: 'DM Mono', fontSize: '11px', color: c.scores[d.key] >= 70 ? 'var(--green)' : c.scores[d.key] >= 50 ? 'var(--amber)' : 'var(--red)' }}>
                              {c.scores[d.key]}
                            </td>
                          ))}
                          <td style={{ padding: '10px 12px', fontFamily: 'DM Mono', fontSize: '11px', color: 'var(--text-mid)' }}>{c.ihrCompliance}%</td>
                          <td style={{ padding: '10px 12px' }}><GradeBadge grade={c.covidGrade} /></td>
                          <td style={{ padding: '10px 12px' }}><TierBadge tier={c.tier} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* ── Detail Panel ──────────────────────────────────────────── */}
          {selected && selectedCountry && (
            <div className="panel animate-in" style={{ padding: '22px', position: 'sticky', top: '80px' }}>
              {/* Header */}
              <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div className="label mb-1">{selectedCountry.region} Europe · {selectedCountry.code}</div>
                    <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', lineHeight: 1.1 }}>{selectedCountry.name}</h2>
                  </div>
                  <button onClick={() => setSelected(null)} style={{ color: 'var(--text-dim)', fontSize: '20px', background: 'none', border: 'none', cursor: 'pointer' }}>×</button>
                </div>
                <div style={{ marginTop: '10px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <TierBadge tier={selectedCountry.tier} />
                  <GradeBadge grade={selectedCountry.covidGrade} />
                </div>
              </div>

              {/* Overall score */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '18px' }}>
                <div style={{ position: 'relative', width: '80px', height: '80px' }}>
                  <ScoreArc score={selectedCountry.overallScore} color={TIER_CONFIG[selectedCountry.tier].color} size={80} />
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontFamily: 'DM Mono', fontSize: '18px', fontWeight: 500, color: TIER_CONFIG[selectedCountry.tier].color, lineHeight: 1 }}>
                      {selectedCountry.overallScore}
                    </span>
                    <span style={{ fontFamily: 'DM Mono', fontSize: '8px', color: 'var(--text-dim)' }}>/100</span>
                  </div>
                </div>
                <div>
                  <div className="label mb-1">Overall Score</div>
                  <div style={{ fontFamily: 'DM Mono', fontSize: '11px', color: 'var(--text-mid)' }}>
                    IHR Compliance: {selectedCountry.ihrCompliance}%
                  </div>
                  <div style={{ fontFamily: 'DM Mono', fontSize: '11px', color: 'var(--text-mid)' }}>
                    Last JEE: {selectedCountry.lastJeeYear ?? 'Not completed'}
                  </div>
                  <div style={{ fontFamily: 'DM Mono', fontSize: '11px', color: 'var(--text-mid)' }}>
                    ICU beds: {selectedCountry.icuCapacity}/100k
                  </div>
                </div>
              </div>

              {/* Radar */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px', marginBottom: '16px' }}>
                <div className="label mb-2">Domain Profile vs EU Average</div>
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="var(--border2)" />
                    <PolarAngleAxis dataKey="domain" tick={{ fill: 'var(--text-dim)', fontSize: 9, fontFamily: 'DM Mono' }} />
                    <Radar name={selectedCountry.name} dataKey="score"
                      stroke="var(--orange)" fill="var(--orange)" fillOpacity={0.2} />
                    <Radar name="EU Avg" dataKey="euAvg"
                      stroke="var(--text-dim)" fill="var(--text-dim)" fillOpacity={0.06} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* All 6 domains */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px', marginBottom: '16px' }}>
                <div className="label mb-3">Domain Scores</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {DOMAINS.map(d => {
                    const val = selectedCountry.scores[d.key]
                    const color = val >= 70 ? 'var(--green)' : val >= 50 ? 'var(--amber)' : 'var(--red)'
                    return (
                      <div key={d.key}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                          <span style={{ fontFamily: 'DM Mono', fontSize: '10px', color: 'var(--text-mid)' }}>{d.icon} {d.label}</span>
                          <span style={{ fontFamily: 'DM Mono', fontSize: '10px', fontWeight: 500, color }}>{val}</span>
                        </div>
                        <div className="domain-bar-track">
                          <div className="domain-bar-fill" style={{ width: `${val}%`, background: color }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* COVID performance */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px', marginBottom: '16px' }}>
                <div className="label mb-2">COVID-19 Real-World Test</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {[
                    { label: 'Excess deaths', value: `${selectedCountry.covidExcessMortalityPer100k}`, unit: 'per 100k', color: 'var(--red)' },
                    { label: 'Vaccination peak', value: `${selectedCountry.vaccinationRate}%`, unit: 'fully vaccinated', color: 'var(--green)' },
                  ].map(m => (
                    <div key={m.label} style={{ background: 'var(--surface2)', borderRadius: '6px', padding: '10px', border: '1px solid var(--border)' }}>
                      <div className="label mb-1" style={{ fontSize: '8px' }}>{m.label}</div>
                      <div style={{ fontFamily: 'DM Mono', fontSize: '16px', fontWeight: 500, color: m.color, lineHeight: 1 }}>{m.value}</div>
                      <div style={{ fontFamily: 'DM Mono', fontSize: '8px', color: 'var(--text-dim)', marginTop: '2px' }}>{m.unit}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Assessment */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
                <div className="label mb-2">Preparedness Assessment</div>
                <p style={{ fontSize: '12px', lineHeight: 1.7, color: 'var(--text-mid)' }}>
                  {selectedCountry.tier === 'PREPARED' &&
                    `${selectedCountry.name} is among Europe's most prepared health systems, scoring ${selectedCountry.overallScore}/100 across all 6 WHO JEE domains. Strong detection and response capacity combined with ${selectedCountry.ihrCompliance}% IHR compliance. COVID-19 excess mortality of ${selectedCountry.covidExcessMortalityPer100k}/100k validated real-world preparedness.`}
                  {selectedCountry.tier === 'SUBSTANTIAL' &&
                    `${selectedCountry.name} has substantial preparedness capacity (${selectedCountry.overallScore}/100) but faces gaps in key domains. IHR compliance of ${selectedCountry.ihrCompliance}% indicates partially met core capacities. The COVID-19 excess mortality of ${selectedCountry.covidExcessMortalityPer100k}/100k reflects both preparedness gaps and pandemic-specific factors.`}
                  {selectedCountry.tier === 'PARTIAL' &&
                    `${selectedCountry.name} has partial pandemic preparedness (${selectedCountry.overallScore}/100), with notable weaknesses in detection, governance, and countermeasure stockpiling. COVID-19 excess deaths of ${selectedCountry.covidExcessMortalityPer100k}/100k — significantly above the EU average of ${euAvgExcess}/100k — demonstrate real-world impact of these gaps.`}
                  {selectedCountry.tier === 'LIMITED' &&
                    `${selectedCountry.name} has limited pandemic preparedness (${selectedCountry.overallScore}/100) — the weakest category. Systemic gaps across all 6 WHO JEE domains, low IHR compliance (${selectedCountry.ihrCompliance}%), and COVID excess mortality of ${selectedCountry.covidExcessMortalityPer100k}/100k indicate an urgent need for EU-supported health security investment.`}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── Footer / Methodology ─────────────────────────────────── */}
        <div className="panel" style={{ padding: '20px' }}>
          <div className="label mb-4">Framework & Sources</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {[
              { label: 'GHS Index 2021', text: 'Johns Hopkins / NTI Global Health Security Index. 195 countries across 6 categories, 37 indicators, 85 sub-indicators. Scores 0–100.' },
              { label: 'WHO SPAR 2022', text: 'State Party Annual Reporting under IHR (2005). 13 core capacity indicators self-reported by member states. Validated by JEE missions.' },
              { label: 'COVID Validation', text: 'WHO excess mortality estimates (2021–2022). Grade A < 80/100k through F > 300/100k excess deaths, age-standardised.' },
              { label: 'JEE Framework', text: 'WHO Joint External Evaluation. Independent validation of IHR core capacities. Last JEE completion year shown per country.' },
            ].map(m => (
              <div key={m.label}>
                <div className="label mb-1">{m.label}</div>
                <p style={{ fontSize: '11px', color: 'var(--text-dim)', lineHeight: 1.6 }}>{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
