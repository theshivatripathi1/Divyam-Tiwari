import { useRef, type ReactNode, type Touch } from 'react'

// A fast swipe can suppress the next synthetic click on a touch screen.
// Handle a short stationary touch once, keeping native clicks for mice and keys.
export function TapButton({
  label,
  act,
  children,
  className,
}: {
  label: string
  act: () => void
  children: ReactNode
  className?: string
}) {
  const start = useRef<Touch | null>(null)
  return (
    <button
      aria-label={label}
      className={className}
      onClick={act}
      onTouchStart={(e) => {
        start.current = e.touches.length === 1 ? e.touches[0] : null
      }}
      onTouchCancel={() => {
        start.current = null
      }}
      onTouchEnd={(e) => {
        const touch = start.current
        start.current = null
        const end = e.changedTouches[0]
        if (!touch || !end || !e.cancelable || e.touches.length) return
        e.preventDefault()
        if (Math.hypot(touch.clientX - end.clientX, touch.clientY - end.clientY) < 12) act()
      }}
    >
      {children}
    </button>
  )
}
