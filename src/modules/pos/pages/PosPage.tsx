import { useBusinessStore } from '@/modules/settings'
import PosDesign1 from '../components/PosDesign1'
import PosDesign2 from '../components/PosDesign2'
import PosDesign3 from '../components/PosDesign3'
import PosDesign4 from '../components/PosDesign4'
import PosDesign5 from '../components/PosDesign5'
import PosShell from '../components/PosShell'

// Switches POS UI shell based on tenant features.posLayout while sharing one store.
const PosPage = () => {
  const posLayout = useBusinessStore((s) => s.features.posLayout)

  const renderDesign = () => {
    switch (posLayout) {
      case 'design-2':
        return <PosDesign2 />
      case 'design-3':
        return <PosDesign3 />
      case 'design-4':
        return <PosDesign4 />
      case 'design-5':
        return <PosDesign5 />
      case 'design-1':
      default:
        return <PosDesign1 />
    }
  }

  return <PosShell>{renderDesign()}</PosShell>
}

export default PosPage
