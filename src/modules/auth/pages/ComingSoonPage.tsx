import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import Button from '@/components/ui/Button'
import Image from '@/components/ui/Image'
import Input from '@/components/ui/Input'
import { sanitizeInput, validateSafeInput } from '@/lib/sanitize'
import CountdownTimer from '../components/CountdownTimer'
import { useAuthStore } from '../stores/authStore'

interface SubscribeFormValues {
  email: string
}

const SOCIAL_LINKS = [
  { name: 'Facebook', icon: '/images/icons/facebook.svg', href: '#facebook' },
  { name: 'Instagram', icon: '/images/icons/instagram.svg', href: '#instagram' },
  { name: 'Twitter', icon: '/images/icons/twitter.svg', href: '#twitter' },
  { name: 'Pinterest', icon: '/images/icons/pinterest.svg', href: '#pinterest' },
  { name: 'LinkedIn', icon: '/images/icons/linkedin.svg', href: '#linkedin' },
]

const ComingSoonPage = () => {
  const hasPermission = useAuthStore((s) => s.hasPermission)
  const homePath = hasPermission('dashboard:view') ? '/dashboard' : '/pos'

  const targetDate = useMemo(() => {
    const date = new Date()
    date.setDate(date.getDate() + 54)
    return date
  }, [])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SubscribeFormValues>()

  const onSubmit = (data: SubscribeFormValues) => {
    const cleanEmail = sanitizeInput(data.email)
    toast.success(`We will notify ${cleanEmail} when we launch!`)
    reset()
  }

  return (
    <main className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-light-500">
      <Image
        src="/images/status/coming-soon-bg.png"
        alt=""
        aria-hidden="true"
        containerClassName="!absolute inset-0 pointer-events-none"
        className="size-full object-cover"
      />

      <section className="relative z-10 w-full max-w-200 rounded-card bg-brand-white/95 backdrop-blur-xs p-6 sm:p-10 flex flex-col items-center gap-8 sm:gap-10 text-center shadow-lg">
        <Link
          to={homePath}
          aria-label="Go to home"
          title="Back to Home"
          className="hover:opacity-90 transition-opacity"
        >
          <Image
            src="/images/icons/brand-mark.svg"
            alt="MD Genuine POS"
            containerClassName="size-16 shrink-0"
            className="size-full object-contain"
          />
        </Link>

        <div className="flex flex-col items-center gap-1">
          <p className="heading-2 text-grey-600">Our Website is</p>
          <h1 className="text-[40px] sm:text-[60px] font-bold leading-tight tracking-tight">
            <span className="text-brand-primary">COMING</span>{' '}
            <span className="text-brand-secondary">SOON</span>
          </h1>
          <p className="text-xlarge text-grey-600 max-w-105">
            Please check back later, We are working hard to get everything just
            right.
          </p>
        </div>

        <CountdownTimer targetDate={targetDate} />

        <div className="w-full flex flex-col items-center gap-2">
          <p className="text-xlarge font-semibold text-grey-900">
            Subscribe to get notified!
          </p>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="w-full"
            noValidate
          >
            <Input
              type="email"
              placeholder="Enter Your Email"
              className="text-xlarge py-1.5"
              error={errors.email?.message}
              rightIcon={
                <Button type="submit" size="lg" className="h-9.25 px-4 text-large">
                  Subscribe
                </Button>
              }
              {...register('email', {
                required: 'Please enter your email address',
                validate: validateSafeInput,
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Please enter a valid email address',
                },
              })}
            />
          </form>
        </div>

        <div className="flex items-center justify-center gap-1">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.name}
              href={item.href}
              aria-label={item.name}
              className="size-8 rounded-control overflow-hidden hover:opacity-90 transition-opacity"
            >
              <Image
                src={item.icon}
                alt={item.name}
                containerClassName="size-8"
                className="size-full object-contain"
              />
            </a>
          ))}
        </div>
      </section>
    </main>
  )
}

export default ComingSoonPage
