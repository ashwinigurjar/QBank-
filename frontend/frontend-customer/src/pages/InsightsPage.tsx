import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { insightApi } from '../api/insightApi'
import SpendingDonut from '../components/insights/SpendingDonut'
import BudgetStatusCard from '../components/insights/BudgetStatusCard'
import AriaNudgeCard from '../components/insights/AriaNudgeCard'
import RecommendationCard from '../components/insights/RecommendationCard'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import Spinner from '../components/ui/Spinner'

export default function InsightsPage() {
  const queryClient = useQueryClient()
  const [showBudgetModal, setShowBudgetModal] = useState(false)
  const [budgetForm, setBudgetForm] = useState({ category: '', limitAmount: '' })

  const { data: insights, isLoading: insightsLoading } = useQuery({
    queryKey: ['insights'],
    queryFn: async () => {
      const res = await insightApi.getInsights()
      return res.data
    },
  })

  const { data: budgetsData } = useQuery({
    queryKey: ['budgets'],
    queryFn: async () => {
      const res = await insightApi.getBudgets()
      return res.data.budgets
    },
  })

  const refreshMutation = useMutation({
    mutationFn: () => insightApi.refreshInsights(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insights'] })
    },
  })

  const upsertBudgetMutation = useMutation({
    mutationFn: () =>
      insightApi.upsertBudget({
        category: budgetForm.category,
        limitAmount: parseFloat(budgetForm.limitAmount),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] })
      setShowBudgetModal(false)
      setBudgetForm({ category: '', limitAmount: '' })
    },
  })

  const CATEGORIES = ['Groceries', 'Transport', 'Dining', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'International', 'Other']

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-[#111827]">AI Insights</h1>
        <div className="flex gap-3">
          <Button onClick={() => setShowBudgetModal(true)} variant="secondary" size="sm">
            + Add Budget
          </Button>
          <Button
            onClick={() => refreshMutation.mutate()}
            loading={refreshMutation.isPending}
            size="sm"
          >
            Refresh Insights
          </Button>
        </div>
      </div>

      {insightsLoading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : !insights ? (
        <div className="bg-white rounded-card border border-[#E5E7EB] p-8 text-center">
          <div className="text-4xl mb-3">✦</div>
          <p className="text-sm text-[#6B7280] mb-4">
            No insights generated yet. Click "Refresh Insights" to generate your first AI analysis.
          </p>
        </div>
      ) : (
        <>
          {/* ARIA nudge */}
          <AriaNudgeCard nudge={insights.ariaNudge} generatedAt={insights.generatedAt} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Spending donut */}
            <div className="bg-white rounded-card border border-[#E5E7EB] p-5">
              <h2 className="text-sm font-semibold text-[#111827] mb-4">Spending Breakdown</h2>
              <SpendingDonut data={insights.spendingBreakdown} />
            </div>

            {/* Budgets */}
            <div className="bg-white rounded-card border border-[#E5E7EB] p-5">
              <h2 className="text-sm font-semibold text-[#111827] mb-4">Budget Status</h2>
              {budgetsData?.length ? (
                <div className="space-y-3">
                  {budgetsData.map((b) => <BudgetStatusCard key={b.id} budget={b} />)}
                </div>
              ) : (
                <p className="text-sm text-[#6B7280]">No budgets set. Add one to track spending.</p>
              )}
            </div>
          </div>

          {/* Recommendations */}
          {insights.recommendations?.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-[#111827] mb-4">Recommendations</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {insights.recommendations.map((rec, i) => (
                  <RecommendationCard key={i} title={rec.title} body={rec.body} index={i} />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <Modal open={showBudgetModal} onClose={() => setShowBudgetModal(false)} title="Set Budget">
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">Category</label>
            <select
              value={budgetForm.category}
              onChange={(e) => setBudgetForm((f) => ({ ...f, category: e.target.value }))}
              className="w-full py-2 px-4 border border-[#E5E7EB] rounded-lg text-sm bg-white"
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Input
            label="Monthly Limit (£)"
            type="number"
            value={budgetForm.limitAmount}
            onChange={(e) => setBudgetForm((f) => ({ ...f, limitAmount: e.target.value }))}
          />
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={() => setShowBudgetModal(false)} className="flex-1">Cancel</Button>
          <Button
            loading={upsertBudgetMutation.isPending}
            onClick={() => upsertBudgetMutation.mutate()}
            disabled={!budgetForm.category || !budgetForm.limitAmount}
            className="flex-1"
          >
            Save Budget
          </Button>
        </div>
      </Modal>
    </div>
  )
}
