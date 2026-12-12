import { getCsrfToken } from '@/app/api/instance'

export async function startSocialLogin(provider: 'yandex' | 'vk') {
  const url = `/accounts/${provider}/login/`
  const csrfToken = await getCsrfToken()
  if (!csrfToken) {
    window.location.assign(url + '?next=%2F')
    return
  }

  const form = document.createElement('form')
  form.method = 'POST'
  form.action = url

  for (const [name, value] of Object.entries({ csrfmiddlewaretoken: csrfToken, next: '/' })) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.appendChild(input)
  }

  document.body.appendChild(form)
  form.submit()
  form.remove()
}
