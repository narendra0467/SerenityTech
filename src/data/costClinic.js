/* Figures of the "$240K Defender for Cloud surprise" story — edit them here only.
   Read by: /cost-clinic (CostOptimization.jsx: story heading, both paragraphs,
   stat column), /results (ResultsPage.jsx: summary heading, paragraph, stat
   column) and the home page (Hero.jsx KPI card; home/ExploreHub.jsx Cost Clinic
   card title, labels and the length of its savings bar).

   Not derived from this file: the calculator on /cost-clinic (it works from
   Microsoft list prices) and the "~23 million transactions a day" in the story
   paragraphs. If a figure changes here, re-read those two paragraphs. */
const headline = '$240K' // yearly Defender for Cloud charges before the fix
const savingsPct = 80 // share of that bill removed by the plan change

export const defender = {
  headline,
  savingsPct,
  annualCost: `~${headline}/yr`,
  savings: `~${savingsPct}%`,
  effort: '1 afternoon',
}

export const defenderStats = [
  { value: defender.annualCost, label: 'what the legacy plan was costing' },
  { value: defender.savings, label: 'cut from the Defender bill' },
  { value: defender.effort, label: 'to implement the fix' },
]
