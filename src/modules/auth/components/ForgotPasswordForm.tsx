import { Mail } from 'lucide-react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { sanitizeInput, validateSafeInput } from '@/lib/sanitize'

interface ForgotPasswordFormValues {
  email: string
}

const ForgotPasswordForm = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    defaultValues: { email: '' },
  })

  const onSubmit = (values: ForgotPasswordFormValues) => {
    const cleanEmail = sanitizeInput(values.email)
    toast.success(`Reset instructions sent to ${cleanEmail}`)
    reset()
  }

  return (
    <div className="flex flex-col gap-5 w-full">
      <div className="flex flex-col gap-1">
        <h1 className="heading-2 text-grey-900">Forgot password?</h1>
        <p className="text-xlarge text-grey-600">
          If you forgot your password, well, then we&apos;ll email you
          instructions to reset your password.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
        noValidate
      >
        <Input
          label="Email Address"
          type="email"
          required
          placeholder="Enter your email"
          error={errors.email?.message}
          rightIcon={<Mail className="size-4" />}
          {...register('email', {
            required: 'Email address is required',
            validate: validateSafeInput,
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Please enter a valid email address',
            },
          })}
        />

        <Button type="submit" size="lg" className="w-full h-10 text-large">
          Submit
        </Button>
      </form>

      <p className="text-center text-large text-grey-600">
        Return to{' '}
        <Link
          to="/login"
          className="font-medium text-grey-900 hover:text-brand-primary transition-colors"
        >
          Login
        </Link>
      </p>
    </div>
  )
}

export default ForgotPasswordForm
