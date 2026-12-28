import { useEffect, useState } from 'react'
import { contact, frames, number, profile, wrap } from './profile'
import { shots } from './assets'
import {
  Picture,
  Arrows,
  Gallery,
  Lightbox,
  Thumbnails,
  useSwipe,
  Zoom,
  type SectionProps,
} from './Photos'
import { Modal } from './Modal'
import { Icon } from './Icon'

const links = ['Home', 'About', 'Gallery', 'Hobbies']
const fullName = profile.first + ' ' + profile.last

function Logo() {
  return (
    <a href="#home" className="logo" aria-label={fullName + ' — Home'}>
      <img src="./dt.svg" width="55" height="48" alt="" fetchPriority="low" />
    </a>
  )
}

function Header() {
  const [menu, setMenu] = useState(false)
  const [current, setCurrent] = useState('Home')
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const chapters = links.map((name) => document.getElementById(name.toLowerCase())!)
    const check = () => {
      const idx = chapters.reduce(
        (prev, section, i) =>
          section.getBoundingClientRect().top <= window.innerHeight * 0.29 ? i : prev,
        0,
      )
      setCurrent(links[idx])
      setCompact(window.scrollY > 32)
    }
    check()
    const desktop = matchMedia('(min-width: 921px)')
    const close = () => {
      if (desktop.matches) setMenu(false)
    }
    desktop.addEventListener('change', close)
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      desktop.removeEventListener('change', close)
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])

  const nav = (
    <nav aria-label="Main navigation">
      {links.map((name) => (
        <a
          key={name}
          href={'#' + name.toLowerCase()}
          aria-current={name === current ? 'location' : undefined}
          onClick={(event) => {
            if (!menu) return
            event.preventDefault()
            setMenu(false)
            requestAnimationFrame(() => {
              const id = name.toLowerCase()
              location.hash = id
              const target = document.getElementById(id)!
              target.focus({ preventScroll: true })
              target.scrollIntoView()
            })
          }}
        >
          {name}
        </a>
      ))}
      {contact && <a href={contact}>Contact</a>}
    </nav>
  )
  return (
    <header className={compact ? 'compact' : ''}>
      <Logo />
      <div className="desktop-nav">{nav}</div>
      <button
        className="menu-toggle js-only"
        aria-label="Open menu"
        aria-expanded={menu}
        aria-haspopup="dialog"
        onClick={() => setMenu(true)}
      >
        <Icon name="menu" size={26} />
      </button>
      {menu && (
        <Modal name="Menu" className="mobile-menu" dismiss={() => setMenu(false)}>
          <img className="mobile-logo" src="./dt.svg" width="46" alt="DT" />
          {nav}
        </Modal>
      )}
    </header>
  )
}

function Hero({ photos, open }: SectionProps) {
  const [index, setIndex] = useState(0)
  const move = (step: number) => setIndex((i) => wrap(i + step))
  const swipe = useSwipe(move)
  const picture = photos[index]
  return (
    <section id="home" className="hero" aria-labelledby="title" tabIndex={-1}>
      <div className="title-page">
        <div className="title-group">
          <p className="eyebrow">{profile.theme}</p>
          <h1 id="title">
            {profile.first} <em>{profile.last}</em>
          </h1>
          <p className="tagline">{profile.tagline}</p>
          <a className="explore" href="#gallery">
            <span>
              <Icon name="down" size={21} />
            </span>
            Explore the gallery
          </a>
        </div>
        <Thumbnails photos={photos} active={index} select={setIndex} />
      </div>
      <div className="cover-image" data-frame={index + 1} {...swipe}>
        <button
          aria-label={'Enlarge ' + frames[index].title}
          aria-haspopup="dialog"
          className="cover-open"
          onClick={() => open(index)}
        >
          <Picture
            image={picture}
            idx={index}
            key={index}
            priority
            size="(max-width: 920px) 100vw, 51vw"
          />
          <Zoom />
        </button>
        <div className="cover-controls">
          <div className="counter" aria-live="polite">
            <span>{number(index)}</span>
            <i>
              <b style={{ width: (index + 1) * 12.5 + '%' }} />
            </i>
            08
            <span className="sr-only">{frames[index].title}</span>
          </div>
          <Arrows move={move} />
        </div>
      </div>
    </section>
  )
}

function About({ photos, open }: SectionProps) {
  return (
    <section id="about" aria-labelledby="about-title" className="chapter about" tabIndex={-1}>
      <button
        className="about-photo"
        aria-label={'Enlarge ' + frames[1].title}
        aria-haspopup="dialog"
        onClick={() => open(1)}
        data-reveal=""
      >
        <Picture image={photos[1]} idx={1} size="(max-width:760px) 88vw, 36vw" />
        <Zoom />
      </button>
      <div className="about-text" data-reveal="">
        <p className="eyebrow">
          <span>01</span> About
        </p>
        <h2 id="about-title">
          A little <em>about me.</em>
        </h2>
        {profile.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  )
}

function Hobbies() {
  return (
    <section id="hobbies" className="chapter hobbies" aria-labelledby="hobbies-title" tabIndex={-1}>
      <div data-reveal="">
        <p className="eyebrow">
          <span>03</span> Hobbies
        </p>
        <h2 id="hobbies-title">
          A few things <em>I love doing.</em>
        </h2>
      </div>
      <ol>
        {profile.hobbies.map(([title, description], i) => (
          <li key={title} data-reveal="">
            <span>{number(i)}</span>
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Closing({ photos, open }: SectionProps) {
  return (
    <section className="closing" aria-labelledby="end-title">
      <button
        className="closing-photo"
        onClick={() => open(7)}
        aria-label={'Enlarge ' + frames[7].title}
        aria-haspopup="dialog"
      >
        <Picture image={photos[7]} idx={7} size="(max-width:760px) 100vw, 50vw" />
        <Zoom />
      </button>
      <div data-reveal="">
        <h2 id="end-title">
          {profile.closing[0]} <em>{profile.closing[1]}</em>
        </h2>
        {contact && (
          <a href={contact} className="contact">
            Say hello
          </a>
        )}
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer>
      <Logo />
      <p>
        © {new Date().getFullYear()} {fullName}
      </p>
      <a href="#home" className="back">
        Back to top <Icon name="up" size={18} />
      </a>
    </footer>
  )
}

function useReveals() {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return
          target.classList.add('enter')
          observer.unobserve(target)
        })
      },
      { rootMargin: '0px 0px -4% 0px' },
    )
    document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
}

export default function App() {
  const [view, setView] = useState<number | null>(null)
  useReveals()
  const shared = { photos: shots, open: setView }
  return (
    <>
      <a className="skip" href="#home">
        Skip to content
      </a>
      <Header />
      <main>
        <Hero {...shared} />
        <About {...shared} />
        <Gallery {...shared} />
        <Hobbies />
        <Closing {...shared} />
      </main>
      <Footer />
      {view !== null && <Lightbox photos={shots} initial={view} dismiss={() => setView(null)} />}
    </>
  )
}
