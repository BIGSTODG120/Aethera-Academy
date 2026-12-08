import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import type { ReactNode } from 'react'

import { AcademyProvider, useAcademy } from './academy/store'
import { Shell } from './components/Shell'
import { MusicProvider } from './components/MusicProvider'
import { SoundProvider } from './components/SoundProvider'
import { VoiceProvider } from './components/VoiceProvider'
import { Art } from './pages/Art'
import { Builder } from './pages/Builder'
import { Music } from './pages/Music'
import { Projects } from './pages/Projects'
import { Session } from './pages/Session'
import { Trace } from './pages/Trace'
import { Coach } from './pages/Coach'
import { Certificate } from './pages/Certificate'
import { Curriculum } from './pages/Curriculum'
import { Plan } from './pages/Plan'
import { Rewards } from './pages/Rewards'
import { Flashcards } from './pages/Flashcards'
import { Games } from './pages/Games'
import { Home } from './pages/Home'
import { Play } from './pages/Play'
import { Services } from './pages/Services'
import { Parent } from './pages/Parent'
import { Progress } from './pages/Progress'
import { Quest } from './pages/Quest'
import { Review } from './pages/Review'
import { Welcome } from './pages/Welcome'
import { Worksheet } from './pages/Worksheet'

// A saved block belongs to the learner who was working, so a switch remounts
// the page and reads the new child's block instead of the old one's.
function KeyedSession() {
  const { activeId } = useAcademy()
  return <Session key={activeId ?? 'no-learner'} />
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
            <Route path="play" element={<Play />} />
            <Route path="services" element={<Services />} />
            <Route path="curriculum" element={<Curriculum />} />
            <Route path="flashcards" element={<Flashcards />} />
            <Route path="games" element={<Games />} />
            <Route path="games/:game" element={<Games />} />
            <Route path="builder" element={<Builder />} />
            <Route path="coach" element={<Coach />} />
            <Route path="rewards" element={<Rewards />} />
            <Route path="plan" element={<Plan />} />
            <Route path="certificate" element={<Certificate />} />
            <Route path="worksheet" element={<Worksheet />} />
            <Route path="trace" element={<Trace />} />
            <Route path="art" element={<Art />} />
            <Route path="music" element={<Music />} />
            <Route path="projects" element={<Projects />} />
            <Route path="session" element={<KeyedSession />} />
            <Route path="parent" element={<Parent />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </VoiceProvider>
      </MusicProvider>
      </SoundProvider>
    </AcademyProvider>
  )
}
