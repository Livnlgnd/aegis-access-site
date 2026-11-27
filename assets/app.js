(() => {
  const config = window.SITE_CONFIG || {}
  const $ = (selector, scope = document) => scope.querySelector(selector)
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)]

  const money = (value) => {
    const number = Number(value)
    if (!Number.isFinite(number)) return ''
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(number)
  }

  const email = config.email || 'sales@example.com'

  $$('[data-price]').forEach((node) => {
    const value = config.pricing?.[node.dataset.price]
    if (value !== undefined) node.textContent = money(value)
  })

  $$('[data-buy]').forEach((button) => {
    button.addEventListener('click', () => {
      const tier = button.dataset.buy
      if (config.checkoutEndpoint) {
        const url = new URL(config.checkoutEndpoint)
        url.searchParams.set('tier', tier)
        window.location.href = url.toString()
        return
      }
      const label = button.closest('.price-card')?.querySelector('.price-name')?.textContent || tier
      const subject = encodeURIComponent(`${config.brand} — ${label} inquiry`)
      const body = encodeURIComponent(
        `Hello ${config.company || config.brand},\n\nI am interested in the ${label} edition of ${config.brand}.\n\nSite:\nDoors:\nTimeline:\n\nThanks,`,
      )
      window.location.href = `mailto:${email}?subject=${subject}&body=${body}`
    })
  })

  const header = $('[data-header]')
  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 8)
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })

  const nav = $('[data-nav]')
  const toggle = $('[data-nav-toggle]')
  toggle?.addEventListener('click', () => {
    const open = nav?.classList.toggle('open')
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false')
  })
  $$('.nav a').forEach((link) =>
    link.addEventListener('click', () => {
      nav?.classList.remove('open')
      toggle?.setAttribute('aria-expanded', 'false')
    }),
  )

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in')
          observer.unobserve(entry.target)
        }
      }
    },
    { threshold: 0.12 },
  )
  $$('.reveal').forEach((node) => observer.observe(node))

  $('[data-contact-form]')?.addEventListener('submit', (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const subject = encodeURIComponent(
      `${config.brand} inquiry — ${data.get('company') || data.get('name') || 'New lead'}`,
    )
    const lines = [
      `Name: ${data.get('name') || ''}`,
      `Company: ${data.get('company') || ''}`,
      `Email: ${data.get('email') || ''}`,
      '',
      `Details: ${data.get('message') || ''}`,
      '',
      `Source: ${window.location.href}`,
    ]
    window.location.href = `mailto:${email}?subject=${subject}&body=${encodeURIComponent(lines.join('\n'))}`
  })

  const year = new Date().getFullYear()
  $$('[data-year]').forEach((node) => {
    node.textContent = String(year)
  })
})()
