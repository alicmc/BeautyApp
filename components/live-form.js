'use client'
import { useLayoutEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

// A GET form that updates the URL in place, so changing a filter doesn't jump to the top of the page.
// Content above the form can change size (the home feed hides once you search), so the form is
// kept at the same spot on screen across the update.
export function LiveForm({auto = false, base = '/', children, ...props}) {
  const router = useRouter()
  const form = useRef(null)
  const anchor = useRef(null)
  const params = useSearchParams()
  useLayoutEffect(() => {
    if (anchor.current === null) return
    window.scrollBy(0, form.current.getBoundingClientRect().top - anchor.current)
    anchor.current = null
  }, [params])
  const go = el => {
    const query = new URLSearchParams()
    for (const [key, value] of new FormData(el)) if (value !== '') query.append(key, value)
    anchor.current = el.getBoundingClientRect().top
    router.replace(query.size ? base + '?' + query : base, {scroll: false})
  }
  return <form action={base} ref={form} {...props}
    onSubmit={event => { event.preventDefault(); go(event.currentTarget) }}
    onChange={auto ? event => { if (event.target.type === 'checkbox' || event.target.tagName === 'SELECT') go(event.currentTarget) } : undefined}>
    {children}
  </form>
}
