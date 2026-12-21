import { useEffect, useState } from 'react'

// AzappLogin 服务地址(同源相对路径,由前端代理;或 VITE_LOGIN_URL 指定)
const API_BASE = import.meta.env.VITE_LOGIN_URL || ''

export function OAuthCallback() {
  const [status, setStatus] = useState('正在处理登录...')

  useEffect(() => {
    async function handleCallback() {
      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')
      const error = params.get('error')

      if (error || !code) {
        setStatus('登录失败: ' + (error || '缺少授权码'))
        return
      }

      try {
        // 通过后端转发到 AzappLogin 简化端点消费授权码并签发会话
        const res = await fetch(
          `${API_BASE}/api/auth/oauth/login?code=${encodeURIComponent(code)}` +
          `&client_id=azkpop&redirect_uri=${encodeURIComponent(window.location.origin + '/oauth/callback')}`
        )
        const data = await res.json()

        if (data.success && data.data?.user) {
          if (data.data.token) {
            localStorage.setItem('azkpop_token', data.data.token)
          }
          localStorage.setItem('azkpop_user', JSON.stringify(data.data.user))
          setStatus('登录成功！正在跳转...')
          window.location.href = '/'
        } else {
          setStatus('登录失败: ' + (data.message || '未知错误'))
        }
      } catch (e) {
        setStatus('网络错误，无法完成登录')
      }
    }

    handleCallback()
  }, [])

  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      height: '100vh', fontFamily: 'system-ui', fontSize: '18px'
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔐</div>
        <div>{status}</div>
      </div>
    </div>
  )
}
