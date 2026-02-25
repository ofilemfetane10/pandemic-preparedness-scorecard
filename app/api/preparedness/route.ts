import { NextResponse } from 'next/server'
import { PREPAREDNESS_DATA, covidGrade } from '@/lib/data'

export async function GET() {
  const enriched = PREPAREDNESS_DATA.map(c => ({
    ...c,
    covidGrade: covidGrade(c),
  })).sort((a, b) => b.overallScore - a.overallScore)

  const euAvgScore = Math.round(enriched.reduce((s, c) => s + c.overallScore, 0) / enriched.length)
  const euAvgExcess = Math.round(enriched.reduce((s, c) => s + c.covidExcessMortalityPer100k, 0) / enriched.length)

  return NextResponse.json({
    data: enriched,
    euAvgScore,
    euAvgExcess,
    source: 'GHS Index 2021 + WHO SPAR 2022 + WHO excess mortality',
  })
}
