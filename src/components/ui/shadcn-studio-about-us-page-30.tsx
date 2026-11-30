'use client'

import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'

import { AnimatePresence, motion, useInView } from 'motion/react'
import { ChevronLeftIcon, ChevronRightIcon, Code2, Palette, Sparkles, Terminal, ArrowUpRight, Zap, Users } from 'lucide-react'

import { cn } from '@/lib/utils'

const Card = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot='card'
    className={cn(
      'bg-card text-card-foreground ring-foreground/10 flex flex-col gap-4 overflow-hidden rounded-xl py-4 text-sm ring-1',
      className
    )}
    {...props}
  />
)

const CardContent = ({ className, ...props }: ComponentProps<'div'>) => (
  <div data-slot='card-content' className={cn('px-4', className)} {...props} />
)

const Badge = ({ className, ...props }: ComponentProps<'span'>) => (
  <span
    data-slot='badge'
    className={cn(
      'bg-secondary text-secondary-foreground inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap',
      className
    )}
    {...props}
  />
)

export interface CarouselImage {
  src: string
  alt: string
}

export interface MusicPlayerData {
  coverSrc: string
  coverAlt: string
  eyeSrc: string
  artist: string
  title: string
  durationSeconds: number
  initialSeconds: number
}

export interface TripFolderData {
  title: string
  badge: string
  photos: [string, string, string]
  photoAlt: string
  folderFrontSrc: string
}

export interface SurpriseNoteData {
  notes: string[]
  noteSrc: string
  message: string
}

export interface AboutUsPage30Props {
  eyebrow?: string
  heading?: string
  carouselImages?: CarouselImage[]
  music?: MusicPlayerData
  trip?: TripFolderData
  surprise?: SurpriseNoteData
  className?: string
}

const U = "https://images.unsplash.com/photo-"

const DEFAULT_CAROUSEL_IMAGES: CarouselImage[] = [
  { src: U + "1500648767791-00dcc994a43e?w=400&q=80", alt: "Team member photo 1" },
  { src: "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=400&q=80", alt: "Team member photo 2" },
  { src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80", alt: "Team member photo 3" },
  { src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80", alt: "Team member photo 4" },
]

const DEFAULT_MUSIC: MusicPlayerData = {
  coverSrc: U + "1511671782779-c97d3d27a1d4?w=300&q=80",
  coverAlt: "See you again cover art",
  eyeSrc: U + "1535713875002-d1d0cf377fde?w=60&q=80",
  artist: "Tyler",
  title: "See you again",
  durationSeconds: 181,
  initialSeconds: 74
}

const DEFAULT_TRIP: TripFolderData = {
  title: "Spain trip",
  badge: "78 photos",
  photos: [
    U + "1460925895917-afdab827c52f?w=300&q=80",
    U + "1551288049-bebda4e38f71?w=300&q=80",
    U + "1517694712202-14dd9538aa97?w=300&q=80",
  ] as [string, string, string],
  photoAlt: "Snapshot from a Spain trip photo collection",
  folderFrontSrc: U + "1460925895917-afdab827c52f?w=300&q=80"
}

const DEFAULT_SURPRISE: SurpriseNoteData = {
  notes: [
    'Grab it and get surprise',
    'Did you try it again? You silly gullible',
    'Noob :)',
    "Don't try, U can't",
    'Haha, you fall for everything!',
    'Come on, I gave up <'
  ],
  noteSrc: U + "1455390582262-044cdead277a?w=120&q=80",
  message: 'I have a surprise for you \uD83D\uDE43'
}

const NOTE_POSITIONS = [
  'top-[10%] left-[12%] -rotate-8',
  'top-[4%] left-[62%] rotate-10',
  'top-[3%] left-[3%] -rotate-6',
  'top-[54%] left-[68%] rotate-12',
  'top-[45%] left-[36%] rotate-4',
  '-top-[2%] -left-[3%] -rotate-10'
]

const FOLDER_PHOTO_MOTION = [
  {
    collapsed: 'rotate-2 -translate-y-[48%]',
    hover: 'group-hover/folder:rotate-3 group-hover/folder:-translate-y-[52%] group-hover/folder:translate-x-1 group-hover/folder:scale-90',
    expanded: '-translate-x-16 -translate-y-18 -rotate-[10deg] scale-110'
  },
  {
    collapsed: '-translate-y-[43%]',
    hover: 'group-hover/folder:-translate-y-[47%] group-hover/folder:scale-90',
    expanded: '-translate-y-18 scale-110'
  },
  {
    collapsed: '-rotate-2 -translate-y-[38%]',
    hover: 'group-hover/folder:-rotate-3 group-hover/folder:-translate-y-[42%] group-hover/folder:-translate-x-1 group-hover/folder:scale-90',
    expanded: 'translate-x-16 -translate-y-16 rotate-[10deg] scale-110'
  }
]

const EQ_BAR_DELAYS = [0, 0.15, 0.3]

const formatTime = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

const onToggleKey = (toggle: () => void) => (event: KeyboardEvent<HTMLElement>) => {
  if (event.target !== event.currentTarget) return
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    toggle()
  }
}

const Reveal = ({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) => {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, filter: 'blur(10px)', y: 50 }}
      animate={isInView ? { opacity: 1, filter: 'blur(0px)', y: 0 } : { opacity: 0, filter: 'blur(10px)', y: 50 }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

const ProfileCarousel = ({ images }: { images: CarouselImage[] }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(true)

  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) { v.play(); setIsPlaying(true) }
    else { v.pause(); setIsPlaying(false) }
  }

  return (
    <div
      role='group'
      aria-roledescription='video'
      aria-label='Profile video'
      className='relative row-span-2 h-130 overflow-hidden rounded-3xl bg-black'
    >
      <video
        ref={videoRef}
        src='/kaibrossi_pindown.io_1795449286.mp4'
        autoPlay
        loop
        muted
        playsInline
        className='absolute inset-0 size-full object-cover'
      />
      {/* Navigation arrows overlay */}
      <button
        type='button'
        onClick={() => { const v = videoRef.current; if (v) { v.currentTime = Math.max(0, v.currentTime - 5) } }}
        className='group/prev dark focus-visible:ring-ring absolute inset-y-0 left-0 flex w-1/4 items-center justify-start pl-3 outline-none focus-visible:ring-2 focus-visible:ring-inset'
      >
        <span className='from-background/30 absolute inset-0 bg-linear-to-r to-transparent opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover/prev:opacity-100 group-focus-visible/prev:opacity-100' />
        <ChevronLeftIcon className='text-foreground relative size-5 -translate-x-2 opacity-50 transition-all duration-300 group-hover/prev:translate-x-0 group-hover/prev:opacity-100 group-focus-visible/prev:translate-x-0 group-focus-visible/prev:opacity-100' />
        <span className='sr-only'>Rewind 5 seconds</span>
      </button>
      <button
        type='button'
        onClick={() => { const v = videoRef.current; if (v) { v.currentTime = Math.min(v.duration || 0, v.currentTime + 5) } }}
        className='group/next dark focus-visible:ring-ring absolute inset-y-0 right-0 flex w-1/4 items-center justify-end pr-3 outline-none focus-visible:ring-2 focus-visible:ring-inset'
      >
        <span className='from-background/30 absolute inset-0 bg-linear-to-l to-transparent opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover/next:opacity-100 group-focus-visible/next:opacity-100' />
        <ChevronRightIcon className='text-foreground relative size-5 translate-x-2 opacity-50 transition-all duration-300 group-hover/next:translate-x-0 group-hover/next:opacity-100 group-focus-visible/next:translate-x-0 group-focus-visible/next:opacity-100' />
        <span className='sr-only'>Forward 5 seconds</span>
      </button>
      {/* Play/pause button */}
      <button
        type='button'
        onClick={togglePlay}
        className='absolute bottom-4 left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-background/40 backdrop-blur-sm transition-opacity hover:bg-background/60'
        aria-label={isPlaying ? 'Pause video' : 'Play video'}
      >
        {isPlaying ? (
          <svg width='16' height='16' viewBox='0 0 16 16' fill='currentColor' className='text-foreground'>
            <rect x='4' y='3' width='3' height='10' rx='1' />
            <rect x='9' y='3' width='3' height='10' rx='1' />
          </svg>
        ) : (
          <svg width='16' height='16' viewBox='0 0 16 16' fill='currentColor' className='text-foreground'>
            <path d='M5 3l8 5-8 5V3z' />
          </svg>
        )}
      </button>
    </div>
  )
}

const MusicPlayerCard = ({ music }: { music: MusicPlayerData }) => {
  const [expanded, setExpanded] = useState(true)
  const [seconds, setSeconds] = useState(music.initialSeconds)
  const { durationSeconds } = music
  useEffect(() => {
    const id = setInterval(() => { setSeconds(prev => (prev + 1) % (durationSeconds + 1)) }, 1000)
    return () => clearInterval(id)
  }, [durationSeconds])
  const toggle = () => setExpanded(prev => !prev)
  return (
    <Card role='button' tabIndex={0} aria-expanded={expanded} aria-label={`${music.title} by ${music.artist}, toggle player details`} onClick={toggle} onKeyDown={onToggleKey(toggle)}
      className='ring-foreground/10 bg-muted focus-visible:ring-ring relative cursor-pointer gap-0 overflow-hidden rounded-3xl p-0 shadow-none ring-1 outline-none focus-visible:ring-2'>
      <div className={cn('relative overflow-hidden transition-all duration-500', expanded ? 'h-32 rounded-[0_0_50%_50%/0_0_70%_70%]' : 'h-55 rounded-b-2xl md:h-full')}>
        <img src={music.coverSrc} alt={music.coverAlt} loading='lazy' className='absolute inset-0 size-full object-cover' />
      </div>
      <div className={cn('absolute top-0 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500', expanded ? 'opacity-100' : 'opacity-0')}>
        <img src={music.eyeSrc} alt='' aria-hidden='true' loading='lazy' className='ring-background/40 size-8 rounded-full object-cover ring-2' />
      </div>
      <div className={cn('grid transition-[grid-template-rows] duration-500', expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className='overflow-hidden'>
          <div className={cn('space-y-1.5 px-4 py-4 text-center transition-all duration-3000', expanded ? 'opacity-100 blur-none' : 'opacity-0 blur-lg')}>
            <span aria-hidden='true' className='text-muted-foreground mx-auto flex h-3 w-fit items-center gap-0.5'>
              {EQ_BAR_DELAYS.map(delay => (
                <motion.span key={delay} initial={{ scaleY: 0.3 }} animate={{ scaleY: [0.3, 1, 0.3] }} transition={{ duration: 0.9, ease: 'easeInOut', repeat: Infinity, delay }} className='h-full w-0.5 origin-center rounded-full bg-current' />
              ))}
            </span>
            <p className='text-muted-foreground text-xs'>{music.artist}</p>
            <p className='text-sm font-medium'>{music.title}</p>
            <div className='bg-muted-foreground/30 mx-auto h-px w-6' />
            <p className='text-muted-foreground flex items-center justify-center gap-1 text-xs tabular-nums'>
              <span className='flex'>
                {formatTime(seconds).split('').map((char, i) => (
                  <span key={i} className='relative inline-grid overflow-hidden'>
                    <AnimatePresence mode='popLayout' initial={false}>
                      <motion.span key={char} initial={{ y: '100%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ duration: 0.3, ease: 'easeInOut' }} className='col-start-1 row-start-1'>{char}</motion.span>
                    </AnimatePresence>
                  </span>
                ))}
              </span>
              <span>/ {formatTime(durationSeconds)}</span>
            </p>
          </div>
        </div>
      </div>
    </Card>
  )
}

const TripFolderCard = ({ trip }: { trip: TripFolderData }) => {
  const [expanded, setExpanded] = useState(false)
  const toggle = () => setExpanded(prev => !prev)
  return (
    <Card role='button' tabIndex={0} aria-expanded={expanded} aria-label={`${trip.title}, ${trip.badge}. Toggle photo folder`} onClick={toggle} onKeyDown={onToggleKey(toggle)}
      className='ring-foreground/10 bg-muted focus-visible:ring-ring cursor-pointer justify-end gap-5 overflow-visible rounded-3xl shadow-none ring-1 outline-none focus-visible:ring-2'>
      <CardContent>
        <div className='group/folder relative flex aspect-video items-end justify-center'>
          <div className='border-foreground/10 bg-muted absolute bottom-0 left-1/2 z-0 h-36 w-40 -translate-x-1/2 rounded-xl border' />
          {trip.photos.map((src, i) => (
            <div key={src} style={{ zIndex: i + 1 }} className={cn('absolute aspect-290/230 h-auto w-36 overflow-hidden transition-all duration-500', expanded ? FOLDER_PHOTO_MOTION[i].expanded : cn(FOLDER_PHOTO_MOTION[i].collapsed, FOLDER_PHOTO_MOTION[i].hover))}>
              <img src={src} alt={trip.photoAlt} loading='lazy' className='size-full object-cover' />
            </div>
          ))}
          <div className={cn('relative z-10 origin-bottom transition-transform duration-500', 'transform-[perspective(2000px)_rotateX(-25deg)]', !expanded && 'hover:transform-[perspective(3000px)_rotateX(-35deg)]', expanded && 'transform-[perspective(4000px)_rotateX(-45deg)]')}>
            <img src={trip.folderFrontSrc} alt='' aria-hidden='true' loading='lazy' className='w-40' />
          </div>
        </div>
      </CardContent>
      <CardContent>
        <div className='flex items-center justify-center gap-3'>
          <p className='text-foreground text-xl font-medium text-nowrap xl:text-2xl'>{trip.title}</p>
          <Badge className='text-foreground bg-background dark:text-primary/70 h-6.5 rounded-sm font-light'>{trip.badge}</Badge>
        </div>
      </CardContent>
    </Card>
  )
}

interface Founder {
  id: string
  name: string
  role: string
  tagline: string
  bio: string
  skills: string[]
  icon: typeof Code2
  color: string
}

const FOUNDERS: Founder[] = [
  {
    id: 'areeb',
    name: 'Areeb',
    role: 'Full-Stack Architect & Core Systems',
    tagline: 'High-performance Backends & Automation',
    bio: 'Crafts robust server architectures, scalable APIs, and automated Python pipelines. Dedicated to rock-solid data integrity, fast APIs, and system reliability.',
    skills: ['Next.js', 'Python', 'Node.js', 'PostgreSQL', 'Prisma', 'REST APIs', 'Cloud'],
    icon: Code2,
    color: 'from-blue-500/20 via-indigo-500/10 to-transparent'
  },
  {
    id: 'ahsan',
    name: 'Ahsan',
    role: 'Creative Technologist & Frontend Lead',
    tagline: 'Fluid Interactive UI/UX & Motion',
    bio: 'Transforms complex ideas into captivating digital interfaces with fluid GSAP/Framer animations, 3D interactive graphics, and pixel-perfect design craft.',
    skills: ['React 19', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'GSAP', 'Three.js', 'UI/UX'],
    icon: Palette,
    color: 'from-purple-500/20 via-pink-500/10 to-transparent'
  }
]

const FoundersIntro = () => {
  const [selected, setSelected] = useState<'both' | 'areeb' | 'ahsan'>('both')

  return (
    <div className='flex flex-col gap-3.5 p-1 sm:p-2'>
      {/* Top Header with live status & tab switcher */}
      <div className='flex flex-wrap items-center justify-between gap-2.5'>
        <div className='flex items-center gap-2'>
          <span className='relative flex size-2.5'>
            <span className='absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75' />
            <span className='relative inline-flex size-2.5 rounded-full bg-emerald-500' />
          </span>
          <span className='text-xs font-mono tracking-wider text-muted-foreground uppercase'>The Creators</span>
        </div>

        {/* Tab Controls */}
        <div className='flex items-center rounded-xl bg-background/80 p-1 ring-1 ring-foreground/10 backdrop-blur-md'>
          <button
            type='button'
            onClick={() => setSelected('both')}
            className={cn(
              'relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
              selected === 'both' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {selected === 'both' && (
              <motion.span
                layoutId='founderPill'
                className='absolute inset-0 rounded-lg bg-muted shadow-sm ring-1 ring-foreground/10'
                transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
              />
            )}
            <span className='relative z-10 flex items-center gap-1.5'>
              <Users className='size-3.5' /> Duo
            </span>
          </button>
          <button
            type='button'
            onClick={() => setSelected('areeb')}
            className={cn(
              'relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
              selected === 'areeb' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {selected === 'areeb' && (
              <motion.span
                layoutId='founderPill'
                className='absolute inset-0 rounded-lg bg-muted shadow-sm ring-1 ring-foreground/10'
                transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
              />
            )}
            <span className='relative z-10 flex items-center gap-1.5'>
              <Code2 className='size-3.5 text-blue-500' /> Areeb
            </span>
          </button>
          <button
            type='button'
            onClick={() => setSelected('ahsan')}
            className={cn(
              'relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
              selected === 'ahsan' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {selected === 'ahsan' && (
              <motion.span
                layoutId='founderPill'
                className='absolute inset-0 rounded-lg bg-muted shadow-sm ring-1 ring-foreground/10'
                transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
              />
            )}
            <span className='relative z-10 flex items-center gap-1.5'>
              <Palette className='size-3.5 text-purple-500' /> Ahsan
            </span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <AnimatePresence mode='wait'>
        {selected === 'both' ? (
          <motion.div
            key='both'
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className='grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5'
          >
            {/* Areeb Card */}
            <div
              onClick={() => setSelected('areeb')}
              className='group/card cursor-pointer rounded-2xl border border-border/40 bg-background/50 p-3.5 transition-all duration-300 hover:border-blue-500/40 hover:bg-background/80 hover:shadow-md'
            >
              <div className='flex items-center justify-between mb-2'>
                <div className='flex items-center gap-2'>
                  <div className='flex size-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500 ring-1 ring-blue-500/20'>
                    <Code2 className='size-4' />
                  </div>
                  <div>
                    <h3 className='text-sm font-semibold text-foreground group-hover/card:text-blue-500 transition-colors'>Areeb</h3>
                    <p className='text-[11px] text-muted-foreground'>Full-Stack Architect</p>
                  </div>
                </div>
                <ArrowUpRight className='size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover/card:opacity-100' />
              </div>
              <p className='text-xs text-muted-foreground line-clamp-2 leading-relaxed'>
                Building scalable backend architectures, high-performance APIs, and custom Python automation.
              </p>
              <div className='mt-2.5 flex flex-wrap gap-1'>
                {['Next.js', 'Python', 'PostgreSQL', 'APIs'].map(s => (
                  <span key={s} className='rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground'>
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Ahsan Card */}
            <div
              onClick={() => setSelected('ahsan')}
              className='group/card cursor-pointer rounded-2xl border border-border/40 bg-background/50 p-3.5 transition-all duration-300 hover:border-purple-500/40 hover:bg-background/80 hover:shadow-md'
            >
              <div className='flex items-center justify-between mb-2'>
                <div className='flex items-center gap-2'>
                  <div className='flex size-7 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500 ring-1 ring-purple-500/20'>
                    <Palette className='size-4' />
                  </div>
                  <div>
                    <h3 className='text-sm font-semibold text-foreground group-hover/card:text-purple-500 transition-colors'>Ahsan</h3>
                    <p className='text-[11px] text-muted-foreground'>Creative Technologist</p>
                  </div>
                </div>
                <ArrowUpRight className='size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover/card:opacity-100' />
              </div>
              <p className='text-xs text-muted-foreground line-clamp-2 leading-relaxed'>
                Crafting fluid interactions, 3D web visuals, and high-impact design systems with GSAP and Motion.
              </p>
              <div className='mt-2.5 flex flex-wrap gap-1'>
                {['React 19', 'Tailwind', 'GSAP', 'UI/UX'].map(s => (
                  <span key={s} className='rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground'>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          (() => {
            const founder = FOUNDERS.find(f => f.id === selected)!
            const Icon = founder.icon
            return (
              <motion.div
                key={founder.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className='relative overflow-hidden rounded-2xl border border-border/50 bg-background/70 p-4'
              >
                <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2'>
                  <div className='flex items-center gap-2.5'>
                    <div className='flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20'>
                      <Icon className='size-4' />
                    </div>
                    <div>
                      <div className='flex items-center gap-2'>
                        <h3 className='text-sm font-semibold text-foreground'>{founder.name}</h3>
                        <span className='rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary'>
                          {founder.tagline}
                        </span>
                      </div>
                      <p className='text-xs text-muted-foreground'>{founder.role}</p>
                    </div>
                  </div>
                </div>

                <p className='text-xs text-muted-foreground leading-relaxed'>
                  {founder.bio}
                </p>

                <div className='mt-2.5 flex flex-wrap items-center gap-1.5'>
                  <span className='text-[10px] font-mono text-muted-foreground/80 mr-1'>Stack:</span>
                  {founder.skills.map(skill => (
                    <span
                      key={skill}
                      className='inline-flex items-center rounded-md border border-border/60 bg-muted/70 px-2 py-0.5 font-mono text-[10px] text-foreground'
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            )
          })()
        )}
      </AnimatePresence>

      <div className='flex items-center justify-between pt-1 text-[11px] text-muted-foreground/80 border-t border-border/30'>
        <span className='flex items-center gap-1.5'>
          <Zap className='size-3 text-amber-500' /> Dual Core: Precision Systems + World-Class Aesthetics
        </span>
        <span className='font-mono text-[10px] uppercase tracking-wider'>premiergrowth</span>
      </div>
    </div>
  )
}

const AboutUsPage30 = ({
  eyebrow = '// About us',
  heading = 'The minds behind the pixels',
  carouselImages = DEFAULT_CAROUSEL_IMAGES,
  music = DEFAULT_MUSIC,
  trip = DEFAULT_TRIP,
  surprise = DEFAULT_SURPRISE,
  className
}: AboutUsPage30Props) => {
  return (
    <section id="about" className={cn('bg-background py-8 sm:py-16 lg:py-24', className)}>
      <div className='mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:space-y-16 lg:px-8'>
        <div className='space-y-2'>
          <Reveal>
            <p className='text-primary text-lg font-medium italic sm:text-xl'>{eyebrow}</p>
          </Reveal>
          <Reveal delay={0.2}>
            <h2 className='text-2xl font-semibold sm:text-3xl lg:text-4xl'>{heading}</h2>
          </Reveal>
        </div>
        <Reveal delay={0.4} className='grid grid-cols-1 gap-6 md:grid-cols-[380px_1fr]'>
          <ProfileCarousel images={carouselImages} />
          <div className='flex flex-col gap-4'>
            {/* Single HD video frame — replaces music player + trip folder */}
            <div className='relative overflow-hidden rounded-3xl ring-1 ring-foreground/10 bg-black min-h-[280px] sm:min-h-[300px] h-[300px]'>
              <video
                src='/about-video.mp4'
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className='absolute inset-0 size-full object-cover'
              />
              {/* Subtle gradient overlay for depth */}
              <div className='absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none' />
            </div>
            {/* Animated Founders Intro (Areeb & Ahsan) */}
            <Card className='ring-foreground/10 bg-muted/60 border border-border/40 overflow-visible rounded-3xl shadow-none ring-1 p-2 sm:p-3'>
              <CardContent className='h-full p-2'>
                <FoundersIntro />
              </CardContent>
            </Card>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default AboutUsPage30
