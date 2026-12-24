import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Image from '@/components/ui/Image'

interface AuthLayoutProps {
  children: ReactNode
  heroSrc?: string
}

const AuthLayout = ({
  children,
  heroSrc = '/images/auth/login-hero.png',
}: AuthLayoutProps) => {
  return (
    <main className="min-h-screen w-full bg-light-500 p-0 lg:p-6 flex items-stretch justify-center">
      <div className="w-full max-w-348 rounded-none lg:rounded-card bg-brand-white overflow-hidden grid grid-cols-1 lg:grid-cols-2 shadow-xs">
        {/* Left: Form Panel */}
        <div className="flex flex-col justify-between p-6 sm:p-10 bg-brand-white/95 backdrop-blur-md">
          <div className="flex justify-center">
            <Link to="/" className="flex items-center gap-2.5">
              <Image
                src="/images/icons/brand-mark.svg"
                alt="MD Genuine POS"
                containerClassName="size-9 shrink-0"
                className="size-full object-contain"
              />
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="heading-4 font-extrabold text-brand-secondary tracking-tight">
                  MD Genuine
                </span>
                <span className="rounded-sm bg-primary-100 border border-primary-300 px-1.5 py-0.5 text-xsmall font-bold text-brand-primary tracking-wider">
                  POS
                </span>
              </div>
            </Link>
          </div>

          <div className="w-full max-w-105 mx-auto my-auto py-8">{children}</div>
        </div>

        {/* Right: Hero Image */}
        <div className="hidden lg:block relative min-w-0 overflow-hidden min-h-160">
          <Image
            src={heroSrc}
            alt="POS counter preview"
            containerClassName="absolute inset-0 size-full"
            className="size-full object-cover"
          />
        </div>
      </div>
    </main>
  )
}

export default AuthLayout
