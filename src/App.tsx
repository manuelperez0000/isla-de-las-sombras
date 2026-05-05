import { useEffect } from 'react'
import scenes from "./services/scenes.ts"
import UserInterface from "./components/UserInterface.tsx"
import ModalInitial from './components/ModalInitial.tsx'
import { useGameStore } from './store/gameStore.ts'

function App() {

  const { scene, initializeGameStats } = useGameStore()

  useEffect(() => {
    initializeGameStats()
  }, [])

  return (
    <>
      <div className="scene" style={{ background: `url(${scenes[scene - 1]}) center/cover no-repeat` }}>
        <ModalInitial />
        <UserInterface scene={scene} />
      </div>
    </>
  )
}

export default App
