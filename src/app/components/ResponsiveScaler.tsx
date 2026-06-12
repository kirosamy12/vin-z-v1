import { useEffect, useRef, useState, ReactNode } from 'react'

const DESIGN_WIDTH = 1440

interface Props {
  children: ReactNode
}

export default function ResponsiveScaler({ children }: Props) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Small delay to let Figma components mount before measuring
    const timer = setTimeout(() => setReady(true), 80)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const update = () => {
      const vw = window.innerWidth
      const scale = Math.min(vw / DESIGN_WIDTH, 1)
      if (wrapperRef.current) {
        wrapperRef.current.style.setProperty('--page-scale', String(scale))
        const inner = wrapperRef.current.firstElementChild as HTMLElement
        if (inner) {
          const naturalHeight = inner.scrollHeight
          wrapperRef.current.style.height = `${naturalHeight * scale}px`
        }
      }
    }

    if (ready) {
      update()
      window.addEventListener('resize', update)
      return () => window.removeEventListener('resize', update)
    }
  }, [ready])

  return (
    <div ref={wrapperRef} style={{ overflow: 'hidden', minHeight: ready ? undefined : '100vh' }}>
      {/* Loading skeleton */}
      {!ready && (
        <div className="fixed inset-0 bg-white z-50 flex flex-col gap-6 p-8">
          <div className="skeleton h-10 w-48 rounded-lg" />
          <div className="skeleton h-[400px] w-full rounded-2xl" />
          <div className="flex gap-4">
            <div className="skeleton h-[280px] flex-1 rounded-2xl" />
            <div className="skeleton h-[280px] flex-1 rounded-2xl" />
            <div className="skeleton h-[280px] flex-1 rounded-2xl" />
            <div className="skeleton h-[280px] flex-1 rounded-2xl" />
          </div>
        </div>
      )}
      <div
        className="figma-page-wrapper"
        style={{ opacity: ready ? 1 : 0, transition: 'opacity 0.3s ease' }}
      >
        {children}
      </div>
    </div>
  )
}
