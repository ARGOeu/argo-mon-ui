import { useParams } from 'react-router-dom'
import Button from '@/components/Button'
import PageHeader from '@/components/PageHeader'

const TenantRecomputations = () => {
  const { id: tenantId } = useParams<{ id: string }>()

  return (
    <div className="page-container">
      <PageHeader
        title="Recomputations"
        subtitle="Recalculate availability and reliability results for a past period"
      >
        <Button
          variant="primary"
          size="md"
          href={`/tenants/${tenantId}/recomputations/create`}
        >
          Declare recomputation
        </Button>
      </PageHeader>
    </div>
  )
}

export default TenantRecomputations
