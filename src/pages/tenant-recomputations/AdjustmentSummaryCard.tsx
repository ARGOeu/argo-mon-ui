import Card from '@/components/Card'
import AdjustmentItems from './AdjustmentItems'
import DetailField from './DetailField'
import {
  adjustmentCategories,
  getSavedCategories,
} from './utils/recomputationForm'
import type { Recomputation } from '@/types/recomputations'

interface AdjustmentSummaryCardProps {
  recomputation: Recomputation
}

const AdjustmentSummaryCard = ({
  recomputation,
}: AdjustmentSummaryCardProps) => {
  const categories = getSavedCategories(recomputation)

  return (
    <Card>
      <section className="flex flex-col gap-1.5 px-6 pt-4 pb-5">
        <h2 className="section-title">Recalculation action</h2>

        {categories.length === 0 ? (
          <p className="text-sm text-muted">No actions available</p>
        ) : (
          <div className="flex flex-col gap-5">
            {categories.map((category) => (
              <div key={category} className="flex flex-col gap-3">
                <DetailField label="Action">
                  {
                    adjustmentCategories.find(
                      (option) => option.value === category,
                    )?.label
                  }
                </DetailField>
                <AdjustmentItems
                  category={category}
                  recomputation={recomputation}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </Card>
  )
}

export default AdjustmentSummaryCard
