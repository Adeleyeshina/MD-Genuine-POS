import PageHeader from '@/components/shared/PageHeader'

interface PlaceholderPageProps {
  title: string
}

const PlaceholderPage = ({ title }: PlaceholderPageProps) => {
  return (
    <div className="flex flex-col">
      <PageHeader
        title={title}
        breadcrumbs={[{ label: 'Dashboard', to: '/dashboard' }, { label: title }]}
        showCollapseHeader
      />
      <div className="rounded-card bg-brand-white border border-secondary-soft p-6">
        <h2 className="heading-5 text-grey-900">{title}</h2>
        <p className="text-large text-grey-600 mt-1">
          This page is yet to be implemented.
        </p>
      </div>
    </div>
  )
}

export default PlaceholderPage
