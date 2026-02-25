# Pandemic Preparedness Scorecard

> Multi-domain health security assessment across 26 European countries — validated against COVID-19 real-world performance.

## What It Shows

- **Scorecard grid** — card per country with animated score arc, tier, COVID grade, mini domain bars
- **Domain deep-dive** — bar chart for any of 6 WHO JEE domains (Detection, Response, Health System, Governance, Communication, Countermeasures)
- **COVID validation** — scatter plot: preparedness score vs actual excess mortality — did it predict real-world performance?
- **Compare table** — full matrix of all countries × all domains with colour-coded values
- **Country detail** — radar vs EU average, all domain bars, COVID metrics, IHR compliance, narrative assessment

## Run It

```bash
npm install
npm run dev
```
No env vars. All data built-in.

## Data Sources

| Source | What |
|--------|------|
| GHS Index 2021 | Global Health Security Index (JHU/NTI) |
| WHO SPAR 2022 | IHR core capacity self-reports |
| WHO excess mortality | COVID-19 real-world performance |
| ECDC | EU surveillance capacity |

