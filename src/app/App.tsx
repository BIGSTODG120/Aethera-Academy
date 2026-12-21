import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { lazy, Suspense, type ReactNode } from 'react'

import { AcademyProvider, useAcademy } from './academy/store'
import { Shell } from './components/Shell'
import { MusicProvider } from './components/MusicProvider'
import { PageLoading } from './components/PageLoading'
import { SoundProvider } from './components/SoundProvider'
import { VoiceProvider } from './components/VoiceProvider'
import { Home } from './pages/Home'

// Every page but Home is its own chunk, fetched when it is opened. Home is the
// first screen, so it stays in the entry bundle: the landing page never waits
// on a second request, and a lab page carries the question bank it needs
// instead of every visitor downloading all of it.
const ColorLearn = lazy(() => import('./pages/ColorLearn').then((m) => ({ default: m.ColorLearn })))
const Stickers = lazy(() => import('./pages/Stickers').then((m) => ({ default: m.Stickers })))
const Art = lazy(() => import('./pages/Art').then((m) => ({ default: m.Art })))
const Builder = lazy(() => import('./pages/Builder').then((m) => ({ default: m.Builder })))
const Certificate = lazy(() => import('./pages/Certificate').then((m) => ({ default: m.Certificate })))
const Challenge = lazy(() => import('./pages/Challenge').then((m) => ({ default: m.Challenge })))
const Coach = lazy(() => import('./pages/Coach').then((m) => ({ default: m.Coach })))
const Curriculum = lazy(() => import('./pages/Curriculum').then((m) => ({ default: m.Curriculum })))
const Flashcards = lazy(() => import('./pages/Flashcards').then((m) => ({ default: m.Flashcards })))
const Games = lazy(() => import('./pages/Games').then((m) => ({ default: m.Games })))
const Mastery = lazy(() => import('./pages/Mastery').then((m) => ({ default: m.Mastery })))
const Music = lazy(() => import('./pages/Music').then((m) => ({ default: m.Music })))
const Parent = lazy(() => import('./pages/Parent').then((m) => ({ default: m.Parent })))
const Plan = lazy(() => import('./pages/Plan').then((m) => ({ default: m.Plan })))
const Play = lazy(() => import('./pages/Play').then((m) => ({ default: m.Play })))
const Progress = lazy(() => import('./pages/Progress').then((m) => ({ default: m.Progress })))
const Projects = lazy(() => import('./pages/Projects').then((m) => ({ default: m.Projects })))
const Quest = lazy(() => import('./pages/Quest').then((m) => ({ default: m.Quest })))
const Review = lazy(() => import('./pages/Review').then((m) => ({ default: m.Review })))
const Rewards = lazy(() => import('./pages/Rewards').then((m) => ({ default: m.Rewards })))
const Services = lazy(() => import('./pages/Services').then((m) => ({ default: m.Services })))
const Session = lazy(() => import('./pages/Session').then((m) => ({ default: m.Session })))
const Trace = lazy(() => import('./pages/Trace').then((m) => ({ default: m.Trace })))
const Welcome = lazy(() => import('./pages/Welcome').then((m) => ({ default: m.Welcome })))
const Worksheet = lazy(() => import('./pages/Worksheet').then((m) => ({ default: m.Worksheet })))
const WordPractice = lazy(() => import('./pages/WordPractice').then((m) => ({ default: m.WordPractice })))
const QuestionLibrary = lazy(() => import('./pages/QuestionLibrary').then((m) => ({ default: m.QuestionLibrary })))

// A saved block belongs to the learner who was working, so a switch remounts
// the page and reads the new child's block instead of the old one's.
function KeyedSession() {
  const { activeId } = useAcademy()
  return <Session key={activeId ?? 'no-learner'} />
}

function KeyedCreative({ page }: { page: 'art' | 'trace' | 'color' }) {
  const { activeId } = useAcademy()
  return <div key={activeId ?? 'no-learner'}>{page === 'art' ? <Art /> : page === 'trace' ? <Trace /> : <ColorLearn />}</div>
}

function Guard({ children }: { children: ReactNode }) {
  const { data } = useAcademy()
  if (!data.profile) return <Navigate to="/welcome" replace />
  return <>{children}</>
}

// The build can be served from the site root or from a sub-path (GitHub Pages),
// so the router follows Vite's base instead of assuming "/".
const base = import.meta.env.BASE_URL
const basename = base === '/' ? '/' : base.replace(/\/$/, '')

export function App() {
  return (
    <AcademyProvider>
      <SoundProvider>
      <MusicProvider>
      <VoiceProvider>
      <BrowserRouter basename={basename}>
        <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/welcome" element={<Welcome />} />
          <Route
            element={
              <Guard>
                <Shell />
              </Guard>
            }
          >
            <Route index element={<Home />} />
            <Route path="quest/:trackId" element={<Quest />} />
            <Route path="review" element={<Review />} />
            <Route path="progress" element={<Progress />} />
            <Route path="mastery" element={<Mastery />} />
            <Route path="challenge" element={<Challenge />} />
            <Route path="play" element={<Play />} />
            <Route path="services" element={<Services />} />
            <Route path="curriculum" element={<Curriculum />} />
            <Route path="question-library" element={<QuestionLibrary />} />
            <Route path="word-practice" element={<WordPractice />} />
            <Route path="flashcards" element={<Flashcards />} />
            <Route path="games" element={<Games />} />
            <Route path="games/:game" element={<Games />} />
            <Route path="builder" element={<Builder />} />
            <Route path="coach" element={<Coach />} />
            <Route path="rewards" element={<Rewards />} />
            <Route path="plan" element={<Plan />} />
            <Route path="certificate" element={<Certificate />} />
            <Route path="worksheet" element={<Worksheet />} />
            <Route path="trace" element={<KeyedCreative page="trace" />} />
            <Route path="art" element={<KeyedCreative page="art" />} />
            <Route path="color-learn/*" element={<KeyedCreative page="color" />} />
            <Route path="music" element={<Music />} />
            <Route path="stickers" element={<Stickers />} />
            <Route path="projects" element={<Projects />} />
            <Route path="session" element={<KeyedSession />} />
            <Route path="parent" element={<Parent />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
      </VoiceProvider>
      </MusicProvider>
      </SoundProvider>
    </AcademyProvider>
  )
}
