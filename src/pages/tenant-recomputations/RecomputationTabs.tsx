import { useNavigate } from 'react-router-dom'
import Tabs from '@/components/Tabs'
import type { TabItem } from '@/components/Tabs'

type RecomputationTab = 'recomputations' | 'requests'

interface RecomputationTabsProps {
  tenantId: string
  activeTab: RecomputationTab
  className?: string
}

const tabs: TabItem[] = [
  { id: 'recomputations', label: 'Recomputations' },
  { id: 'requests', label: 'Requests' },
]

const RecomputationTabs = ({
  tenantId,
  activeTab,
  className,
}: RecomputationTabsProps) => {
  const navigate = useNavigate()
  const basePath = `/tenants/${tenantId}/recomputations`

  const handleChange = (id: string) =>
    navigate(id === 'requests' ? `${basePath}/requests` : basePath)

  return (
    <Tabs
      tabs={tabs}
      activeTab={activeTab}
      onChange={handleChange}
      className={className}
    />
  )
}

export default RecomputationTabs
