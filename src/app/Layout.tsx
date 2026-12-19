import { useEffect, useRef } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { Toaster } from '../components/Toaster'
import { useCatalogue } from '../store/useCatalogue'
import styles from './Layout.module.css'

/** The frame around every screen: header, the screen itself, toasts and the footer. */
export function Layout() {
  const load = useCatalogue((state) => state.load)
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const lastPathname = useRef(pathname)

  useEffect(() => void load(), [load])

  // After moving to another screen, start keyboard and screen reader users at its top.
  useEffect(() => {
    if (lastPathname.current === pathname) return
    lastPathname.current = pathname
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <Header />
      <main id="main" ref={main} tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <Toaster />
      <Footer />
      <ScrollRestoration />
    </>
  )
}
