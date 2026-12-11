import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AxiosError } from 'axios'
import { api } from '../lib/api'
import { toast } from 'sonner'
import { AuthLayout } from '../components/AuthLayout'

export function Signup() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSignup = async (username: string, password: string) => {
    setLoading(true)
    try {
      await api.post('/signup', { username, password })
      toast.success('Success', {
        description: 'Account created. Please log in.',
      })
      navigate('/login')
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>
      toast.error('Error', {
        description: axiosError.response?.data?.message || 'Signup failed',
      })
    } finally {
      setLoading(false)
    }
  }

  return <AuthLayout mode="signup" loading={loading} onSubmit={handleSignup} />
}
