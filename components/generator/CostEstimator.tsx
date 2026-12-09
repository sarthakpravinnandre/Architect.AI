'use client'

import { useState } from 'react'
import { CostEstimate, QualityTier } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import {
  Calculator,
  Download,
  IndianRupee,
  DollarSign,
  TrendingUp,
  FileSpreadsheet,
  Layers,
  Sparkles,
} from 'lucide-react'

interface CostEstimatorProps {
  costEstimate: CostEstimate
  onTierChange?: (tier: QualityTier, currency: 'INR' | 'USD') => void
}

const COLORS = ['#00d9ff', '#0099ff', '#00ff88', '#ffd700', '#ff6b9d', '#818cf8', '#a78bfa', '#38bdf8']

export function CostEstimator({ costEstimate, onTierChange }: CostEstimatorProps) {
  const [tier, setTier] = useState<QualityTier>(costEstimate.tier || 'standard')
  const [currency, setCurrency] = useState<'INR' | 'USD'>(costEstimate.currency || 'INR')

  const handleTierSelect = (t: QualityTier) => {
    setTier(t)
    onTierChange?.(t, currency)
  }

  const handleCurrencyToggle = () => {
    const nextCur = currency === 'INR' ? 'USD' : 'INR'
    setCurrency(nextCur)
    onTierChange?.(tier, nextCur)
  }

  const formatMoney = (val: number) => {
    if (currency === 'INR') {
      if (val >= 10000000) {
        return `₹${(val / 10000000).toFixed(2)} Cr`
      }
      return `₹${(val / 100000).toFixed(2)} L`
    }
    return `$${val.toLocaleString()}`
  }

  // Aggregate category sums for pie chart
  const categoryMap = new Map<string, number>()
  costEstimate.items.forEach((item) => {
    categoryMap.set(item.category, (categoryMap.get(item.category) || 0) + item.total)
  })

  const pieData = Array.from(categoryMap.entries()).map(([name, value], idx) => ({
    name,
    value,
    color: COLORS[idx % COLORS.length],
  }))

  const handleExportCSV = () => {
    const headers = 'Category,Description,Quantity,Unit,Rate,Total\n'
    const rows = costEstimate.items
      .map((i) => `"${i.category}","${i.description}",${i.quantity.toFixed(1)},"${i.unit}",${i.rate.toFixed(1)},${i.total.toFixed(0)}`)
      .join('\n')
    const csvContent = headers + rows
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `clarivo-boq-estimate-${Date.now()}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 @container">
      {/* Top Header & Quality Tier Selector */}
      <div className="flex flex-col @xl:flex-row justify-between items-start @xl:items-center gap-3 bg-card/60 p-3.5 @lg:p-4 rounded-xl border border-border/80">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Calculator className="w-4 h-4 @lg:w-5 @lg:h-5 text-primary shrink-0" />
            <h3 className="text-sm @lg:text-lg font-bold text-white tracking-tight leading-snug">
              Construction Cost & BOQ Estimator
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20 whitespace-nowrap">
              Live Material Index 2026
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Dynamic estimation covering structural, finishes, MEP, and statutory labor rates
          </p>
        </div>

        {/* Currency & CSV Export */}
        <div className="flex flex-wrap items-center gap-2 w-full @xl:w-auto shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={handleCurrencyToggle}
            className="h-8 text-xs gap-1"
          >
            {currency === 'INR' ? <IndianRupee className="w-3.5 h-3.5 text-primary" /> : <DollarSign className="w-3.5 h-3.5 text-accent" />}
            {currency === 'INR' ? 'INR (₹)' : 'USD ($)'}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={handleExportCSV}
            className="h-8 text-xs gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-accent" /> Export BOQ (CSV)
          </Button>
        </div>
      </div>

      {/* Quality Tier Selector Tabs */}
      <div className="glass-panel p-3 rounded-xl border border-border/80 flex flex-col @lg:flex-row items-start @lg:items-center justify-between gap-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 whitespace-nowrap">
          <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" /> Specification Tier:
        </span>
        <div className="grid grid-cols-2 @sm:grid-cols-4 @lg:flex items-center gap-1 bg-background/80 p-1 rounded-lg border border-border/60 w-full @lg:w-auto">
          {[
            { key: 'budget' as QualityTier, label: 'Economy', desc: 'Standard finishes' },
            { key: 'standard' as QualityTier, label: 'Standard', desc: 'Vitrified tiles & UPVC' },
            { key: 'premium' as QualityTier, label: 'Premium', desc: 'Italian marble & Home automation' },
            { key: 'luxury' as QualityTier, label: 'Ultra Luxury', desc: 'Architectural custom spec' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => handleTierSelect(t.key)}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold whitespace-nowrap text-center transition-all ${
                tier === t.key
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                  : 'text-muted-foreground hover:text-foreground hover:bg-card'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 @2xl:grid-cols-4 gap-3">
        <div className="glass-panel p-3.5 rounded-xl border border-border/80 min-w-0">
          <span className="text-[10px] @sm:text-[11px] font-semibold uppercase text-muted-foreground leading-tight block">Total Estimated Cost</span>
          <p className="text-lg @sm:text-xl @lg:text-2xl font-extrabold font-mono text-primary mt-1 break-words">{formatMoney(costEstimate.totalCost)}</p>
          <span className="text-[10px] text-muted-foreground leading-tight block mt-0.5">Inclusive of taxes & contingency</span>
        </div>

        <div className="glass-panel p-3.5 rounded-xl border border-border/80 min-w-0">
          <span className="text-[10px] @sm:text-[11px] font-semibold uppercase text-muted-foreground leading-tight block">Cost per Built-Up Area</span>
          <p className="text-lg @sm:text-xl @lg:text-2xl font-extrabold font-mono text-accent mt-1 break-words">
            {currency === 'INR' ? `₹${costEstimate.costPerSqft.toFixed(0)}` : `$${costEstimate.costPerSqft.toFixed(0)}`}
            <span className="text-[11px] font-normal text-muted-foreground whitespace-nowrap"> / sq.ft</span>
          </p>
          <span className="text-[10px] text-muted-foreground font-mono block mt-0.5">
            {currency === 'INR' ? `₹${costEstimate.costPerSqm.toLocaleString()}` : `$${costEstimate.costPerSqm.toLocaleString()}`} / m²
          </span>
        </div>

        <div className="glass-panel p-3.5 rounded-xl border border-border/80 min-w-0">
          <span className="text-[10px] @sm:text-[11px] font-semibold uppercase text-muted-foreground leading-tight block">Civil & Structural Base</span>
          <p className="text-lg @sm:text-xl @lg:text-2xl font-extrabold font-mono text-white mt-1 break-words">{formatMoney(costEstimate.materialCost * 0.45)}</p>
          <span className="text-[10px] text-muted-foreground leading-tight block mt-0.5">RCC M25 concrete & Fe500D steel</span>
        </div>

        <div className="glass-panel p-3.5 rounded-xl border border-border/80 min-w-0">
          <span className="text-[10px] @sm:text-[11px] font-semibold uppercase text-muted-foreground leading-tight block">Contingency Reserve</span>
          <p className="text-lg @sm:text-xl @lg:text-2xl font-extrabold font-mono text-[#ffd700] mt-1 break-words">{formatMoney(costEstimate.contingency)}</p>
          <span className="text-[10px] text-muted-foreground leading-tight block mt-0.5">8% site unforeseen buffer</span>
        </div>
      </div>

      {/* Visual Pie Chart & Breakdown */}
      <div className="grid grid-cols-1 @2xl:grid-cols-3 gap-4">
        {/* Pie Chart Card */}
        <div className="glass-panel p-4 rounded-xl border border-border/80 flex flex-col justify-between">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Cost Distribution
          </h4>
          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#080d1a" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload
                      return (
                        <div className="bg-[#0b1322] border border-border/80 p-2 rounded text-xs shadow-xl">
                          <p className="font-semibold text-white">{data.name}</p>
                          <p className="font-mono text-primary font-bold">{formatMoney(data.value)}</p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[10px] mt-2">
            {pieData.slice(0, 4).map((p) => (
              <div key={p.name} className="flex items-center gap-1.5 truncate">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                <span className="text-muted-foreground truncate">{p.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Itemized Table */}
        <div className="@2xl:col-span-2 glass-panel p-4 rounded-xl border border-border/80 min-w-0">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Itemized Bill of Quantities (BOQ)
          </h4>
          <div className="max-h-64 overflow-y-auto overflow-x-auto pr-1">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border/60 text-muted-foreground text-left">
                  <th className="pb-2 pr-2 font-semibold">Category & Spec</th>
                  <th className="pb-2 px-1.5 text-right font-semibold whitespace-nowrap">Qty</th>
                  <th className="pb-2 px-1.5 text-right font-semibold whitespace-nowrap">Unit Rate</th>
                  <th className="pb-2 pl-1.5 text-right font-semibold whitespace-nowrap">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {costEstimate.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-card/40">
                    <td className="py-2 pr-2 min-w-[120px]">
                      <p className="font-semibold text-foreground">{item.category}</p>
                      <p className="text-[10px] text-muted-foreground line-clamp-1">{item.description}</p>
                    </td>
                    <td className="py-2 px-1.5 text-right font-mono text-muted-foreground whitespace-nowrap">
                      {item.quantity.toFixed(0)} {item.unit}
                    </td>
                    <td className="py-2 px-1.5 text-right font-mono text-muted-foreground whitespace-nowrap">
                      {currency === 'INR' ? `₹${item.rate.toFixed(0)}` : `$${item.rate.toFixed(0)}`}
                    </td>
                    <td className="py-2 pl-1.5 text-right font-mono font-bold text-primary whitespace-nowrap">
                      {formatMoney(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
