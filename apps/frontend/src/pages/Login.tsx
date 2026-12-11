import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { api } from '../lib/api'
import { toast } from 'sonner'
import { AuthLayout } from '../components/AuthLayout'

export function Login() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const setToken = useAuthStore(state => state.setToken)

  const handleLogin = async (username: string, password: string) => {
    setLoading(true)
    try {
      const response = await api.post('/signin', { username, password })
      setToken(response.data.token)
      toast.success('Success', { description: 'Logged in successfully' })
      navigate('/perps')
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } } }
      toast.error('Error', {
        description: err.response?.data?.message || 'Login failed',
      })
    } finally {
      setLoading(false)
    }
  }

  return <AuthLayout mode="login" loading={loading} onSubmit={handleLogin} />
}
