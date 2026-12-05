import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  Menu,
  X,
} from 'lucide-react'
import { products } from './data/products'
import './App.css'

gsap.registerPlugin(ScrollTrigger)

const image = (name) => `${import.meta.env.BASE_URL}images/${name}.jpg`
const collections = [
  ['Women', '01 / THE FORM', 'women-editorial', 'Adult model in a tailored dark suit'],
  ['Men', '02 / THE LAYER', 'men-editorial', 'Adult model in a clean white shirt'],
  ['Accessories', '03 / THE FINISH', 'accessories-editorial', 'A pared-back natural canvas tote bag'],
  ['Knitwear', '04 / THE TEXTURE', 'about-editorial', 'Adult model in a textured ivory knit'],
  ['Dresses', '05 / THE MOVEMENT', 'featured-editorial', 'Adult model in a long-sleeve dress'],
]
const categories = ['All pieces', ...collections.map(([title]) => title)]

function Collections({ onSelect }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const stageRef = useRef(null)
  const swipeStart = useRef(null)
  const suppressClick = useRef(false)
  const count = collections.length

  const move = (direction) => {
    setActiveIndex((index) => (index + direction + count) % count)
  }

  useEffect(() => {
    const stage = stageRef.current
    let previousTime = -Infinity
    let distance = 0
    let moved = false

    const onWheel = (event) => {
      if (event.ctrlKey || event.metaKey) return
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : event.shiftKey ? event.deltaY : 0
      if (!delta) return

      event.preventDefault()
      if (event.timeStamp - previousTime > 160) {
        distance = 0
        moved = false
      }
      previousTime = event.timeStamp
      if (moved) return

      distance += event.deltaMode === 0 ? delta : delta * 40
      if (Math.abs(distance) >= 28) {
        setActiveIndex((index) => (index + Math.sign(distance) + count) % count)
        moved = true
      }
    }

    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => stage.removeEventListener('wheel', onWheel)
  }, [count])

  const startSwipe = (event) => {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    swipeStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }

  const endSwipe = (event) => {
    const start = swipeStart.current
    if (start?.id !== event.pointerId) return
    swipeStart.current = null
    const x = event.clientX - start.x
    const y = event.clientY - start.y
    if (Math.abs(x) < 30 || Math.abs(x) <= Math.abs(y)) return
    suppressClick.current = true
    move(x < 0 ? 1 : -1)
  }

  const navigateWithKeys = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowLeft' ? -1 : 1)
    if (event.target.closest('.collection-tile')) stageRef.current.focus({ preventScroll: true })
  }

  return (
    <section className="collections" id="collections" aria-labelledby="collections-title" onKeyDown={navigateWithKeys}>
      <div className="collection-intro section-wrap">
        <div className="section-heading">
          <span className="eyebrow">The runway edit / 01</span>
          <h2 id="collections-title">A wardrobe in motion.</h2>
          <p>Five points of view. One considered wardrobe, made to be worn your way.</p>
        </div>
        <span className="collection-side-note">Autumn — Winter 2026</span>
      </div>
      <div
        className="collection-stage"
        ref={stageRef}
        role="group"
        aria-label="Category gallery. Use the left and right arrow keys to browse."
        tabIndex={0}
        onPointerDown={startSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={() => { swipeStart.current = null }}
      >
        {collections.map(([title, label, photo, alt], index) => {
          const offset = (index - activeIndex + count + 2) % count - 2
          const hidden = Math.abs(offset) > 1

          return (
            <a
              className={`collection-tile collection-${title.toLowerCase()}`}
              data-offset={offset}
              aria-hidden={hidden || undefined}
              tabIndex={hidden ? -1 : 0}
              href="#new-arrivals"
              key={title}
              onDragStart={(event) => event.preventDefault()}
              onClick={(event) => {
                if (suppressClick.current && event.detail > 0) {
                  event.preventDefault()
                  suppressClick.current = false
                  return
                }
                onSelect(title)
              }}
            >
              <img src={image(photo)} alt={alt} loading="lazy" />
              <span className="collection-label"><span>{label}</span><strong>{title}</strong><ArrowUpRight size={20} /></span>
            </a>
          )
        })}
      </div>
      <div className="collection-controls">
        <button type="button" aria-label="Previous collection" onClick={() => move(-1)}><ChevronLeft size={19} /></button>
        <span className="collection-position" aria-live="polite" aria-atomic="true">
          <strong>{collections[activeIndex][0]}</strong>
          <span>{activeIndex + 1} / {count}</span>
        </span>
        <button type="button" aria-label="Next collection" onClick={() => move(1)}><ChevronRight size={19} /></button>
      </div>
    </section>
  )
}

function Header({ wishlistCount, onWishlistClick }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <a className="wordmark" href="#home" aria-label="Vogue Atelier home" onClick={closeMenu}>
        VOGUE<span className="wordmark-period">.</span>
      </a>
      <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        <a href="#home" onClick={closeMenu}>Home</a>
        <a href="#collections" onClick={closeMenu}>Collections</a>
        <a href="#new-arrivals" onClick={closeMenu}>New arrivals</a>
        <a href="#about" onClick={closeMenu}>About</a>
        <a href="#contact" onClick={closeMenu}>Contact</a>
      </nav>
      <div className="header-actions">
        <button className="icon-button wishlist-link" type="button" onClick={onWishlistClick} aria-label={`View wishlist, ${wishlistCount} saved`}>
          <Heart size={19} strokeWidth={1.5} />
          <span className="wishlist-count">{wishlistCount}</span>
        </button>
        <button
          className="icon-button menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </header>
  )
}

function SectionHeading({ eyebrow, title, copy, light = false }) {
  return (
    <div className={`section-heading${light ? ' section-heading-light' : ''}`} data-reveal>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </div>
  )
}

function ProductCard({ product, isWishlisted, onWishlist, onOpen }) {
  return (
    <article className="product-card" data-reveal>
      <button className="product-image-button" type="button" onClick={() => onOpen(product)} aria-label={`View details for ${product.name}`}>
        <img src={image(product.image)} alt={product.alt} loading="lazy" />
        <span className="product-view">View piece <ArrowUpRight size={15} /></span>
      </button>
      <button
        className={`product-heart${isWishlisted ? ' is-saved' : ''}`}
        type="button"
        aria-label={`${isWishlisted ? 'Remove' : 'Add'} ${product.name} ${isWishlisted ? 'from' : 'to'} wishlist`}
        aria-pressed={isWishlisted}
        onClick={() => onWishlist(product.id)}
      >
        <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} strokeWidth={1.5} />
      </button>
      <div className="product-meta">
        <div>
          <h3>{product.name}</h3>
          <p>{product.category} · {product.type}</p>
        </div>
        <span className="product-price">${product.price}</span>
      </div>
    </article>
  )
}

function ProductRailControls({ onScroll }) {
  return (
    <div className="product-rail-controls" aria-label="Product carousel controls">
      <button className="rail-arrow" type="button" aria-label="Scroll products left" onClick={() => onScroll(-1)}>
        <ChevronLeft size={18} />
      </button>
      <button className="rail-arrow" type="button" aria-label="Scroll products right" onClick={() => onScroll(1)}>
        <ChevronRight size={18} />
      </button>
    </div>
  )
}

function ProductModal({ product, isWishlisted, onWishlist, onClose }) {
  useEffect(() => {
    if (!product) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.classList.add('modal-open')
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.classList.remove('modal-open')
    }
  }, [product, onClose])

  if (!product) return null

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="modal-close icon-button" type="button" aria-label="Close product details" onClick={onClose}><X size={20} /></button>
        <div className="modal-image"><img src={image(product.image)} alt={product.alt} /></div>
        <div className="modal-copy">
          <span className="eyebrow">{product.category} / {product.type}</span>
          <h2 id="modal-title">{product.name}</h2>
          <p className="modal-price">${product.price}</p>
          <p>{product.description}</p>
          <button className="button button-dark modal-wishlist" type="button" onClick={() => onWishlist(product.id)}>
            <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
            {isWishlisted ? 'Saved to wishlist' : 'Save to wishlist'}
          </button>
          <span className="demo-note">A considered piece for the everyday. Shopping is not enabled in this concept.</span>
        </div>
      </section>
    </div>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <a className="wordmark wordmark-light" href="#home">VOGUE<span className="wordmark-period">.</span></a>
          <p>Considered design.<br />A wardrobe without a season.</p>
        </div>
        <div className="footer-links">
          <span className="eyebrow">Explore</span>
          <a href="#collections">Collections</a>
          <a href="#new-arrivals">New arrivals</a>
          <a href="#about">Our story</a>
        </div>
        <div className="footer-links">
          <span className="eyebrow">Get in touch</span>
          <a href="mailto:hello@vogueatelier.example">hello@vogueatelier.example</a>
          <a href="#contact">Join the journal</a>
        </div>
        <a className="social-link" href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
          <Camera size={19} strokeWidth={1.5} /><ArrowUpRight size={13} />
        </a>
      </div>
      <div className="footer-bottom">
        <span>© 2026 VOGUE ATELIER — AN INDEPENDENT PORTFOLIO CONCEPT.</span>
        <span>Not affiliated with Vogue magazine.</span>
      </div>
    </footer>
  )
}

function App() {
  const rootRef = useRef(null)
  const productTrackRef = useRef(null)
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem('vogue-atelier-wishlist') || '[]')
      return Array.isArray(saved) ? saved.filter((id) => products.some((product) => product.id === id)) : []
    } catch (error) {
      console.error('Unable to read the saved wishlist.', error)
      return []
    }
  })
  const [activeFilter, setActiveFilter] = useState('All pieces')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [newsletterStatus, setNewsletterStatus] = useState('')

  useEffect(() => {
    try {
      window.localStorage.setItem('vogue-atelier-wishlist', JSON.stringify(wishlist))
    } catch (error) {
      console.error('Unable to save the wishlist in this browser.', error)
    }
  }, [wishlist])

  useEffect(() => {
    const root = rootRef.current
    const media = gsap.matchMedia(root)
    media.add({
      reduceMotion: '(prefers-reduced-motion: reduce)',
      desktop: '(min-width: 761px)',
      finePointer: '(pointer: fine)',
    }, ({ conditions }) => {
      if (conditions.reduceMotion) return undefined

      gsap.fromTo('.hero-copy > *', { y: 22, autoAlpha: 0 }, {
        y: 0,
        autoAlpha: 1,
        duration: 0.8,
        stagger: 0.11,
        ease: 'power2.out',
        delay: 0.12,
      })
      gsap.fromTo('.hero-model-wrap', { y: 45, autoAlpha: 0, rotationY: -8 }, {
        y: 0,
        autoAlpha: 1,
        rotationY: -3,
        duration: 1.15,
        delay: 0.18,
        ease: 'power3.out',
      })
      gsap.fromTo('.hero-photo-card', { y: 36, autoAlpha: 0, rotation: 0 }, {
        y: 0,
        autoAlpha: 1,
        rotation: (index) => index ? 7 : -7,
        duration: 0.9,
        delay: 0.42,
        stagger: 0.12,
        ease: 'power2.out',
      })
      gsap.fromTo('.hero-orbit', { scale: 0.8, autoAlpha: 0 }, {
        scale: 1,
        autoAlpha: 1,
        duration: 1,
        delay: 0.32,
        ease: 'power2.out',
      })
      gsap.utils.toArray('[data-reveal]').forEach((element) => {
        gsap.fromTo(element, { y: 24, autoAlpha: 0 }, {
          y: 0,
          autoAlpha: 1,
          duration: 0.75,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            toggleActions: 'play reverse play reverse',
          },
        })
      })
      gsap.utils.toArray('[data-reveal-image]').forEach((element) => {
        gsap.fromTo(element, { clipPath: 'inset(5% 5% 5% 5%)', scale: 1.04 }, {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            toggleActions: 'play reverse play reverse',
          },
        })
      })
      if (conditions.desktop) {
        gsap.to('.hero-art', {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.5 },
        })
        gsap.utils.toArray('.featured-panel').forEach((panel, index) => {
          gsap.fromTo(panel, { clipPath: 'inset(0% 0% 100% 0%)' }, {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: '.featured',
              start: 'top 76%',
              end: 'center 38%',
              scrub: 0.65,
            },
          })
          gsap.to(panel.querySelector('img'), {
            yPercent: index === 1 ? -9 : 9,
            scale: 1.06,
            ease: 'none',
            scrollTrigger: {
              trigger: '.featured',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65,
            },
          })
        })
        gsap.utils.toArray('[data-parallax]').forEach((element) => {
          gsap.to(element, {
            yPercent: -6,
            ease: 'none',
            scrollTrigger: { trigger: element.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          })
        })
      }

      ScrollTrigger.refresh()

      if (conditions.desktop && conditions.finePointer) {
        const hero = root.querySelector('.hero')
        const heroPortrait = root.querySelector('.hero-model-wrap')
        const heroCards = root.querySelectorAll('.hero-photo-card')
        const heroCopy = root.querySelector('.hero-copy')
        const handleHeroMove = (event) => {
          const bounds = hero.getBoundingClientRect()
          const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
          const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2
          gsap.to(heroPortrait, {
            x: x * 18,
            y: y * -12,
            rotationX: y * 3.5,
            rotationY: -3 - x * 5,
            duration: 0.8,
            ease: 'power2.out',
          })
          gsap.to(heroCards[0], { x: -x * 15, y: -y * 9, duration: 0.9, ease: 'power2.out' })
          gsap.to(heroCards[1], { x: x * 11, y: y * 8, duration: 0.9, ease: 'power2.out' })
          gsap.to(heroCopy, { x: -x * 5, y: -y * 3, duration: 0.8, ease: 'power2.out' })
        }
        const resetHero = () => {
          gsap.to(heroPortrait, { x: 0, y: 0, rotationX: 0, rotationY: -3, duration: 0.9, ease: 'power2.out' })
          gsap.to(heroCards, { x: 0, y: 0, duration: 0.9, ease: 'power2.out' })
          gsap.to(heroCopy, { x: 0, y: 0, duration: 0.9, ease: 'power2.out' })
        }
        const handleProductMove = (event) => {
          if (event.pointerType !== 'mouse') return
          const card = event.target.closest('.product-card')
          if (!card) return
          const bounds = card.getBoundingClientRect()
          const x = (event.clientX - bounds.left) / bounds.width - 0.5
          const y = (event.clientY - bounds.top) / bounds.height - 0.5
          card.style.willChange = 'transform'
          gsap.to(card, {
            rotationX: -y * 5,
            rotationY: x * 6,
            transformPerspective: 900,
            duration: 0.35,
            ease: 'power2.out',
          })
        }
        const handleProductLeave = (event) => {
          const card = event.target.closest('.product-card')
          if (!card || card.contains(event.relatedTarget)) return
          gsap.to(card, {
            rotationX: 0,
            rotationY: 0,
            duration: 0.5,
            ease: 'power2.out',
            onComplete: () => { card.style.willChange = '' },
          })
        }

        hero.addEventListener('pointermove', handleHeroMove)
        hero.addEventListener('pointerleave', resetHero)
        root.addEventListener('pointermove', handleProductMove)
        root.addEventListener('pointerout', handleProductLeave)
        return () => {
          hero.removeEventListener('pointermove', handleHeroMove)
          hero.removeEventListener('pointerleave', resetHero)
          root.removeEventListener('pointermove', handleProductMove)
          root.removeEventListener('pointerout', handleProductLeave)
        }
      }

      return undefined
    })
    return () => media.revert()
  }, [])

  const toggleWishlist = (id) => {
    setWishlist((current) => current.includes(id)
      ? current.filter((savedId) => savedId !== id)
      : [...current, id])
  }

  const scrollProducts = (direction) => {
    const track = productTrackRef.current
    if (!track) return
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    track.scrollBy({ left: direction * track.clientWidth * 0.82, behavior })
  }

  const showWishlist = () => {
    setActiveFilter('Wishlist')
    document.querySelector('#new-arrivals')?.scrollIntoView({ behavior: 'smooth' })
  }

  const visibleProducts = products.filter((product) => {
    if (activeFilter === 'Wishlist') return wishlist.includes(product.id)
    return activeFilter === 'All pieces' || product.category === activeFilter || product.type === activeFilter
  })

  const submitNewsletter = (event) => {
    event.preventDefault()
    const email = new FormData(event.currentTarget).get('email')
    if (typeof email !== 'string' || !email.trim()) return
    setNewsletterStatus(`Thank you — ${email.trim()} is on the list. This is a demo subscription.`)
    event.currentTarget.reset()
  }

  return (
    <div ref={rootRef}>
      <Header wishlistCount={wishlist.length} onWishlistClick={showWishlist} />
      <main>
        <section className="hero" id="home">
          <div className="hero-art" aria-label="Campaign portraits">
            <div className="hero-orbit" aria-hidden="true" />
            <span className="hero-oversized-mark" aria-hidden="true">VOGUE</span>
            <div className="hero-model-wrap">
              <img className="hero-model" src={image('hero-editorial')} alt="Adult model in a camel tailored coat over a knit layer" fetchPriority="high" />
              <span className="hero-model-caption">The winter edit / 01</span>
            </div>
            <figure className="hero-photo-card hero-photo-card-dress">
              <img src={image('featured-editorial')} alt="Adult model wearing a long-sleeve floral dress" />
              <figcaption>Soft form, strong feeling.</figcaption>
            </figure>
            <figure className="hero-photo-card hero-photo-card-tailoring">
              <img src={image('women-editorial')} alt="Adult model wearing a tailored dark suit" />
              <figcaption>Made to move.</figcaption>
            </figure>
            <span className="hero-edition">VOGUE ATELIER <i>—</i> 2026</span>
          </div>
          <div className="hero-copy">
            <span className="hero-kicker">The considered wardrobe · 2026</span>
            <h1>Style beyond<br /><em>seasons.</em></h1>
            <p>Thoughtful pieces, made to move with you — today, and every day after.</p>
            <a className="button button-yellow" href="#collections">Explore collection <ArrowRight size={16} /></a>
          </div>
          <a className="hero-scroll" href="#collections"><ArrowDownRight size={16} /> Enter the collection</a>
          <span className="hero-index">01 / 04</span>
        </section>

        <Collections onSelect={setActiveFilter} />

        <div className="runway-marquee" aria-label="Considered by nature, made to move">
          <div className="runway-marquee-track" aria-hidden="true">
            {[0, 1, 2, 3].map((item) => (
              <span className="marquee-phrase" key={item}>
                <span>Considered by nature</span><i>✳</i><span>Made to move</span><i>✳</i>
              </span>
            ))}
          </div>
        </div>

        <section className="new-arrivals section-wrap" id="new-arrivals">
          <div className="arrivals-top">
            <SectionHeading eyebrow="The current edit / 08 pieces" title="Pieces in motion." copy="A tactile study in shape, softness and everyday intention." />
            <ProductRailControls onScroll={scrollProducts} />
          </div>
          <div className="filter-row" role="group" aria-label="Filter products by category">
            {[...categories, ...(wishlist.length ? ['Wishlist'] : [])].map((category) => (
              <button
                className={`filter-button${activeFilter === category ? ' is-active' : ''}`}
                type="button"
                key={category}
                aria-pressed={activeFilter === category}
                onClick={() => setActiveFilter(category)}
              >
                {category}{category === 'Wishlist' && <span className="filter-count">{wishlist.length}</span>}
              </button>
            ))}
          </div>
          {visibleProducts.length ? (
            <div className="product-rail" ref={productTrackRef} aria-label="New arrivals product showcase">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlist.includes(product.id)}
                  onWishlist={toggleWishlist}
                  onOpen={setSelectedProduct}
                />
              ))}
            </div>
          ) : (
            <div className="empty-wishlist"><Heart size={21} strokeWidth={1.4} /><p>Your wishlist is still a blank page.</p><button className="text-link" type="button" onClick={() => setActiveFilter('All pieces')}>Find something to love <ArrowRight size={15} /></button></div>
          )}
        </section>

        <section className="featured" id="featured">
          <div className="featured-runway" aria-label="The soft structure collection campaign">
            <figure className="featured-panel featured-panel-left">
              <img src={image('hero-editorial')} alt="Adult model in a camel tailored coat" loading="lazy" />
              <figcaption>01 / The layer</figcaption>
            </figure>
            <figure className="featured-panel featured-panel-center">
              <img src={image('featured-editorial')} alt="Adult model in a long-sleeve floral dress" loading="lazy" />
              <figcaption>02 / Soft structure</figcaption>
            </figure>
            <figure className="featured-panel featured-panel-right">
              <img src={image('about-editorial')} alt="Adult model in an ivory textured knit" loading="lazy" />
              <figcaption>03 / The quiet detail</figcaption>
            </figure>
          </div>
          <div className="featured-copy" data-reveal>
            <span className="eyebrow">The soft structure collection / 04</span>
            <h2>Ease, with<br /><em>intention.</em></h2>
            <a className="button button-yellow" href="#new-arrivals">Discover the collection <ArrowRight size={16} /></a>
          </div>
          <span className="featured-index">Autumn — Winter / 2026</span>
        </section>

        <section className="about" id="about">
          <div className="about-layout">
            <div className="about-copy" data-reveal>
              <span className="eyebrow">Notes on getting dressed / 26</span>
              <h2>Make room<br />for <em>yourself.</em></h2>
              <p>We believe a wardrobe should feel like a point of view, not a set of rules. VOGUE ATELIER brings together thoughtful layers, familiar shapes and the freedom to wear them your own way.</p>
              <a className="text-link" href="#contact">Read our point of view <ArrowRight size={15} /></a>
            </div>
            <figure className="about-photo about-photo-main" data-reveal>
              <img src={image('about-editorial')} alt="Adult model in a softly textured ivory knit" loading="lazy" data-parallax />
              <figcaption>01 — The pieces we return to</figcaption>
            </figure>
            <figure className="about-photo about-photo-inset" data-reveal-image>
              <img src={image('women-editorial')} alt="Adult model in a precise dark tailored suit" loading="lazy" />
              <figcaption>Uniform, reimagined.</figcaption>
            </figure>
            <span className="about-masthead" aria-hidden="true">ATELIER / 26</span>
            <p className="about-quote">“Wear less of what you are told. More of what feels like you.”</p>
            <span className="about-stamp">Wear it<br />your way.</span>
          </div>
        </section>

        <section className="newsletter" id="contact">
          <div className="newsletter-inner" data-reveal>
            <div className="contact-copy">
              <span className="eyebrow">A note, now and then / 05</span>
              <h2>Stay<br /><em>curious.</em></h2>
              <p>New chapters, thoughtful edits, and a little inspiration for the everyday.</p>
            </div>
            <div className="contact-form-wrap">
              <form className="newsletter-form" onSubmit={submitNewsletter}>
                <label className="visually-hidden" htmlFor="newsletter-email">Your email address</label>
                <input id="newsletter-email" name="email" type="email" placeholder="Your email address" autoComplete="email" required />
                <button type="submit" aria-label="Subscribe to the newsletter"><ArrowRight size={20} /></button>
              </form>
              <span className="newsletter-disclaimer">A demo form for this portfolio concept. No emails are collected or sent.</span>
              <p className="newsletter-status" aria-live="polite">{newsletterStatus}</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ProductModal
        product={selectedProduct}
        isWishlisted={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onWishlist={toggleWishlist}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  )
}

export default App
