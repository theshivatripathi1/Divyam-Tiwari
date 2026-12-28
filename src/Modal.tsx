import { TapButton } from './TapButton'
import { useEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'

export function Modal({
  children,
  name,
  className,
  dismiss,
  move,
}: {
  children: ReactNode
  name: string
  className: string
  dismiss: () => void
  move?: (step: number) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const modal = ref.current!
    const original = document.activeElement
    const previous = document.documentElement.style.overflow
    modal.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      modal.close()
      document.documentElement.style.overflow = previous
      if (original instanceof HTMLElement) original.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      aria-label={name}
      ref={ref}
      className={className}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move?.(-1)
        if (e.key === 'ArrowRight') move?.(1)
        if (e.key !== 'Tab') return
        const targets = Array.from(
          ref.current!.querySelectorAll<HTMLElement>('button:enabled,a[href]'),
        ).filter((el) => el.getClientRects().length)
        const end = targets[targets.length - 1]
        const start = targets[0]
        if (e.target === start && e.shiftKey) {
          e.preventDefault()
          end?.focus()
        }
        if (e.target === end && !e.shiftKey) {
          e.preventDefault()
          start.focus()
        }
      }}
    >
      <TapButton label="Close" className="close" act={dismiss}>
        <Icon name="close" size={25} />
      </TapButton>
      {children}
    </dialog>
  )
}
