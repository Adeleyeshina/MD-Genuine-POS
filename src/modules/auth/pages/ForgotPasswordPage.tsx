import AuthLayout from '@/components/layout/AuthLayout'
import ForgotPasswordForm from '../components/ForgotPasswordForm'

const ForgotPasswordPage = () => {
  return (
    <AuthLayout heroSrc="/images/auth/forgot-password-hero.png">
      <ForgotPasswordForm />
    </AuthLayout>
  )
}

export default ForgotPasswordPage
