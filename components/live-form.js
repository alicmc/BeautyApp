'use client'
import { useRouter } from 'next/navigation'

// A GET form that updates the URL in place, so changing a filter doesn't jump to the top of the page.
export function LiveForm({auto = false, children, ...props}) {
  const router = useRouter()
  const go = form => {
    const query = new URLSearchParams()
    for (const [key, value] of new FormData(form)) if (value !== '') query.append(key, value)
    router.replace(query.size ? '/?' + query : '/', {scroll: false})
  }
  return <form action="/" {...props}
    onSubmit={event => { event.preventDefault(); go(event.currentTarget) }}
    onChange={auto ? event => { if (event.target.type === 'checkbox' || event.target.tagName === 'SELECT') go(event.currentTarget) } : undefined}>
    {children}
  </form>
}
