import SalesDashboardBody from '../components/SalesDashboardBody'
import SalesDashboardHeader from '../components/SalesDashboardHeader'

const SalesDashboardPage = () => {
  return (
    <div className="flex flex-col gap-5">
      <SalesDashboardHeader />
      <SalesDashboardBody />
    </div>
  )
}

export default SalesDashboardPage
