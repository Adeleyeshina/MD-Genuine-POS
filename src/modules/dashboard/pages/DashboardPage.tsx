import BottomAnalyticsSection from '../components/BottomAnalyticsSection'
import DashboardKpiSection from '../components/DashboardKpiSection'
import ProductActivitySection from '../components/ProductActivitySection'
import SalesPurchaseSection from '../components/SalesPurchaseSection'
import SalesTransactionsSection from '../components/SalesTransactionsSection'

const DashboardPage = () => {
  return (
    <div className="flex flex-col gap-5">
      <DashboardKpiSection />
      <SalesPurchaseSection />
      <ProductActivitySection />
      <SalesTransactionsSection />
      <BottomAnalyticsSection />
    </div>
  )
}

export default DashboardPage
