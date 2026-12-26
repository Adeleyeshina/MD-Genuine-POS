import { Image as ImageIcon, PlusCircle, Star, X } from 'lucide-react'
import AccordionCard from '@/components/shared/AccordionCard'
import FileDropzone from '@/components/shared/FileDropzone'
import Image from '@/components/ui/Image'
import { cn } from '@/lib/utils'

interface ProductImagesSectionProps {
  images: Array<string>
  featuredIndex: number
  onAddImages: (urls: Array<string>) => void
  onRemoveImage: (index: number) => void
  onSetFeatured: (index: number) => void
}

const ProductImagesSection = ({
  images,
  featuredIndex,
  onAddImages,
  onRemoveImage,
  onSetFeatured,
}: ProductImagesSectionProps) => {
  const handleFilesSelected = (files: Array<File>) => {
    const imageFiles = files.filter((file) => file.type.startsWith('image/'))
    if (imageFiles.length === 0) return
    const urls = imageFiles.map((file) => URL.createObjectURL(file))
    onAddImages(urls)
  }

  return (
    <AccordionCard title="Images" icon={<ImageIcon className="size-4" />}>
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 sm:gap-4">
        <FileDropzone
          accept="image/*"
          multiple
          onFilesSelected={handleFilesSelected}
          icon={<PlusCircle className="size-4 text-grey-400 mb-1" />}
          title="Add or Drop"
          className="w-full aspect-square sm:size-30 p-2"
        />

        {images.map((src, index) => {
          const isFeatured = index === featuredIndex

          return (
            <div
              key={src}
              className={cn(
                'relative w-full aspect-square sm:size-30 rounded-card border bg-light-500 p-1.5 transition-colors',
                isFeatured
                  ? 'border-brand-primary ring-2 ring-brand-primary/20'
                  : 'border-secondary-soft',
              )}
            >
              <Image
                src={src}
                alt={`Product preview ${index + 1}`}
                containerClassName="size-full rounded-md"
                className="size-full object-cover rounded-md"
              />

              <button
                type="button"
                onClick={() => onSetFeatured(index)}
                title={isFeatured ? 'Featured image' : 'Set as featured image'}
                className={cn(
                  'absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-xsmall font-semibold shadow-xs cursor-pointer transition-colors',
                  isFeatured
                    ? 'bg-brand-primary text-brand-white'
                    : 'bg-brand-white/90 text-grey-700 hover:bg-primary-100 hover:text-brand-primary',
                )}
              >
                <Star
                  className={cn('size-2.5', isFeatured && 'fill-current')}
                />
                <span>{isFeatured ? 'Featured' : 'Set Featured'}</span>
              </button>

              <button
                type="button"
                onClick={() => onRemoveImage(index)}
                aria-label={`Remove image ${index + 1}`}
                className="absolute -top-2 -right-2 size-5 rounded-full bg-danger text-brand-white flex items-center justify-center shadow-xs cursor-pointer hover:bg-danger-900"
              >
                <X className="size-3" />
              </button>
            </div>
          )
        })}
      </div>
    </AccordionCard>
  )
}

export default ProductImagesSection
