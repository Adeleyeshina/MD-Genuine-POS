import { Eye, EyeOff, Mail } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import Button from '@/components/ui/Button'
import Image from '@/components/ui/Image'
import Input from '@/components/ui/Input'
import { sanitizeInput, validateSafeInput } from '@/lib/sanitize'

interface LoginFormValues {
  email: string
  password: string
  rememberMe: boolean
}

const LoginForm = () => {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  })

  const onSubmit = (values: LoginFormValues) => {
    const cleanEmail = sanitizeInput(values.email)
    toast.success(`Signed in as ${cleanEmail}`)
    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="flex flex-col gap-5 w-full">
      <div className="flex flex-col gap-1">
        <h1 className="heading-2 text-grey-900">Sign In</h1>
        <p className="text-xlarge text-grey-600">
          Access the MD Genuine POS panel using your email and passcode.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
        noValidate
      >
        <Input
          label="Email"
          type="email"
          required
          placeholder="Enter your email"
          error={errors.email?.message}
          rightIcon={<Mail className="size-4" />}
          {...register('email', {
            required: 'Email is required',
            validate: validateSafeInput,
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Please enter a valid email address',
            },
          })}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          required
          placeholder="Enter your password"
          error={errors.password?.message}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="text-grey-500 hover:text-grey-800 cursor-pointer flex items-center"
            >
              {showPassword ? (
                <Eye className="size-4" />
              ) : (
                <EyeOff className="size-4" />
              )}
            </button>
          }
          {...register('password', {
            required: 'Password is required',
            validate: validateSafeInput,
          })}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 cursor-pointer text-large sm:text-xlarge text-grey-600 whitespace-nowrap">
            <input
              type="checkbox"
              className="accent-brand-primary size-4 rounded-control cursor-pointer"
              {...register('rememberMe')}
            />
            <span>Remember Me</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-large sm:text-xlarge font-medium text-orange hover:underline whitespace-nowrap"
          >
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full h-10 text-large">
          Sign In
        </Button>
      </form>

      <div className="flex items-center justify-center gap-2">
        <span className="h-px w-6 bg-secondary-soft" />
        <span className="text-large font-medium text-grey-600">OR</span>
        <span className="h-px w-6 bg-secondary-soft" />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          aria-label="Continue with Facebook"
          className="flex items-center justify-center rounded-card bg-info p-2.5 sm:p-3.5 hover:opacity-90 cursor-pointer transition-opacity"
        >
          <Image
            src="/images/icons/auth-facebook.svg"
            alt="Facebook"
            containerClassName="size-5 sm:size-6"
            className="size-full object-contain"
          />
        </button>

        <button
          type="button"
          aria-label="Continue with Google"
          className="flex items-center justify-center rounded-card border border-secondary-soft bg-brand-white p-2.5 sm:p-3.5 hover:bg-light-500 cursor-pointer transition-colors"
        >
          <Image
            src="/images/icons/auth-google.svg"
            alt="Google"
            containerClassName="size-5 sm:size-6"
            className="size-full object-contain"
          />
        </button>

        <button
          type="button"
          aria-label="Continue with Apple"
          className="flex items-center justify-center rounded-card bg-brand-dark p-2.5 sm:p-3.5 hover:opacity-90 cursor-pointer transition-opacity"
        >
          <Image
            src="/images/icons/auth-apple.svg"
            alt="Apple"
            containerClassName="size-5 sm:size-6"
            className="size-full object-contain"
          />
        </button>
      </div>
    </div>
  )
}

export default LoginForm
