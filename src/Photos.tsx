import { TapButton } from './TapButton'
import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from 'react'
import { frames, number, wrap } from './profile'
import { type Asset } from './assets'
import { Icon } from './Icon'
import { Modal } from './Modal'

export type SectionProps = { photos: Asset[]; open: (i: number) => void }
export function Picture({
  image,
  idx,
  size,
  full = false,
  priority = false,
}: {
  image: Asset
  idx: number
  size: string
  full?: boolean
  priority?: boolean
}) {
  const [failed, setFailed] = useState('')
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    // A prerendered image can fail before React attaches its error listener.
    const img = ref.current
    if (img?.complete && img.naturalWidth === 0) setFailed(image.src)
  }, [image.src])
  const frame = frames[idx]
  const alt = frame.alt
  if (failed === image.src)
    return (
      <span className="failed" role="img" aria-label={alt}>
        <span>Frame {number(idx)} unavailable</span>
      </span>
    )
  return (
    <img
      ref={ref}
      src={image.src}
      srcSet={full ? undefined : image.srcSet}
      sizes={!full && image.srcSet ? size : undefined}
      alt={alt}
      width={image.width}
      height={image.height}
      decoding="async"
      loading={priority || full ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailed(image.src)}
      draggable={false}
      style={{ objectPosition: full ? 'center' : frame.position }}
    />
  )
}

export function useSwipe(change: (delta: number) => void) {
  const gesture = useRef<[number, number] | null>(null)
  return {
    onTouchStart: (e: TouchEvent) => {
      gesture.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null
    },
    onTouchEnd: (e: TouchEvent) => {
      if (!gesture.current || !e.changedTouches.length) return
      const dx = e.changedTouches[0].clientX - gesture.current[0]
      const dy = e.changedTouches[0].clientY - gesture.current[1]
      if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        if (e.cancelable) e.preventDefault()
        change(dx > 0 ? -1 : 1)
      }
      gesture.current = null
    },
  }
}

export function Arrows({ move }: { move: (step: number) => void }) {
  return (
    <div className="arrows js-only">
      <TapButton act={() => move(-1)} label="Previous image">
        <Icon name="left" />
      </TapButton>
      <TapButton act={() => move(1)} label="Next image">
        <Icon name="right" />
      </TapButton>
    </div>
  )
}

export function Thumbnails({
  photos,
  active,
  select,
}: {
  photos: Asset[]
  active: number
  select: (i: number) => void
}) {
  return (
    <div className="thumbnails js-only" role="group" aria-label="Choose an image">
      {photos.map((p, i) => (
        <button
          aria-label={'Show ' + number(i) + ', ' + frames[i].title}
          aria-pressed={active === i}
          onClick={() => select(i)}
          key={i}
        >
          <img loading="lazy" src={p.thumb} width="64" height="80" alt="" draggable="false" />
        </button>
      ))}
    </div>
  )
}

export function Zoom() {
  return (
    <span className="zoom js-only">
      <Icon name="expand" size={23} />
    </span>
  )
}

export function Gallery({ photos, open }: SectionProps) {
  return (
    <section id="gallery" aria-labelledby="gallery-title" className="gallery chapter" tabIndex={-1}>
      <div className="gallery-heading">
        <div>
          <p className="eyebrow">
            <span>02</span> Gallery
          </p>
          <h2 id="gallery-title">
            Moments, <em>in no particular order.</em>
          </h2>
        </div>
      </div>
      <div className="collection">
        {photos.map((p, i) => (
          <figure
            className={'shot shot-' + (i + 1)}
            data-reveal=""
            key={i}
            style={{ '--pause': (i % 3) * 65 + 'ms' } as CSSProperties}
          >
            <button
              onClick={() => open(i)}
              aria-label={'Open ' + number(i) + ', ' + frames[i].title}
              aria-haspopup="dialog"
            >
              <Picture
                image={p}
                idx={i}
                size="(max-width: 690px) 90vw, (max-width: 1440px) 48vw, 740px"
              />
              <Zoom />
            </button>
            <figcaption>
              <span>{number(i)}</span>
              {frames[i].title}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

export function Lightbox({
  photos,
  initial,
  dismiss,
}: {
  photos: Asset[]
  initial: number
  dismiss: () => void
}) {
  const [index, setIndex] = useState(initial)
  const move = (step: number) => setIndex((i) => wrap(i + step))
  const swipe = useSwipe(move)
  const photo = photos[index]
  useEffect(() => {
    const adjacent = new Image()
    adjacent.fetchPriority = 'low'
    adjacent.src = photos[wrap(index + 1)].src
  }, [photos, index])
  return (
    <Modal name="Image viewer" className="lightbox" move={move} dismiss={dismiss}>
      <div className="viewer-label" aria-live="polite">
        <span>
          {number(index)} <span>/</span> 08
        </span>
        <span>{frames[index].title}</span>
      </div>
      <div
        className="stage"
        {...swipe}
        onClick={(e) => {
          if (e.target === e.currentTarget) dismiss()
        }}
      >
        <Picture key={index} image={photo} size="100vw" idx={index} full />
      </div>
      <Arrows move={move} />
      <Thumbnails photos={photos} active={index} select={setIndex} />
    </Modal>
  )
}
