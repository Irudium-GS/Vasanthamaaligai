import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useCart } from '../../contexts/CartContext'
import { useWishlist } from '../../contexts/WishlistContext'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginFormData = z.infer<typeof loginSchema>

function LoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setUser } = useAuth()
  const { refreshCart } = useCart()
  const { refreshWishlist } = useWishlist()

  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  // ✅ Load success message once from location state
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message)
      window.history.replaceState({}, document.title) // Remove message from URL state
    }
  }, [location.state])

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true)
      setServerError('')
      setSuccessMessage(null)

      const formData = new FormData()
      formData.append('email', data.email)
      formData.append('password', data.password)

      const response = await fetch('http://localhost/MR_LION/backend/login.php', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      })

      const result = await response.json()

      if (result.status === 'success') {
        // Get user session
        const userRes = await fetch('http://localhost/MR_LION/backend/get_user_session.php', {
          method: 'GET',
          credentials: 'include',
        })

        const sessionResult = await userRes.json()

        if (userRes.ok && sessionResult.status === 'authenticated' && sessionResult.user) {
          setUser(sessionResult.user)
          refreshCart()
          refreshWishlist()

          // ✅ Redirect based on role
          navigate(sessionResult.user.role === 'admin' ? '/admin-panel' : '/products')
          window.location.reload() // ✅ Ensure session applies immediately
        } else {
          throw new Error('Login succeeded but session not available')
        }
      } else {
        setServerError(result.message || 'Invalid credentials')
      }
    } catch (error: any) {
      console.error('Login error:', error)
      setServerError(error.message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {successMessage && (
        <div className="p-3 bg-green-100 text-green-700 rounded-md text-sm">
          {successMessage}
        </div>
      )}

      {serverError && (
        <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
          {serverError}
        </div>
      )}

      <div>
        <label htmlFor="email" className="form-label">Email Address</label>
        <input
          type="email"
          id="email"
          {...register('email')}
          className="form-input"
        />
        {errors.email && <p className="form-error">{errors.email.message}</p>}
      </div>

      <div>
        <label htmlFor="password" className="form-label">Password</label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            id="password"
            {...register('password')}
            className="form-input pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <p className="form-error">{errors.password.message}</p>}
      </div>

      <button type="submit" disabled={isLoading} className="btn btn-primary w-full">
        {isLoading ? 'Signing In...' : 'Sign In'}
      </button>

      <div className="text-center text-sm text-gray-600 mt-6">
        Don’t have an account? <Link to="/register" className="text-primary">Create one</Link>
      </div>
    </form>
  )
}

export default LoginForm
