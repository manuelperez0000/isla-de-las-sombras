import { FaBullseye, FaDumbbell, FaHeart, FaRunning, FaTree } from "react-icons/fa"
import { PiAxeFill } from "react-icons/pi"
import { useGameStore } from "../store/gameStore.ts"
import { GiAxeInStump } from "react-icons/gi"
import { AiFillThunderbolt } from "react-icons/ai"
import { useSoundEffects } from "../hooks/useSoundEffects.ts"
const develop = import.meta.env.VITE_DEVELOP === "true"

const UserStats = () => {
    const { player, axe, tree, resetGame, setScene, setCurrentHistoryIndex, setDialog, setNewMaterial } = useGameStore()
    const { playClickSound, playHoverSound } = useSoundEffects()

    const handleResetGame = () => {
        playClickSound()
        resetGame()
        setScene(1)
        /*reset scene*/
        localStorage.removeItem('current-scene')
        localStorage.removeItem('game-storage')
        /*reset history index*/
        setCurrentHistoryIndex(0)
        setDialog(null)
        setNewMaterial(null)
    }
    return (
        <div className="playerStats">
            <div className="stats">
                <div className="stat">
                    <FaDumbbell />
                    <div>{player.strength}</div>
                </div>
                <div className="stat">
                    <FaRunning />
                    <div>{player.endurance}</div>
                </div>
                <div className="stat">
                    <FaBullseye />
                    <div>{player.precision}</div>
                </div>
                <div className="stat">
                    <PiAxeFill /> <span className={`${axe.durability <= 0 ? 'axe-broken' : 'text-warning'}`}>{axe.name}</span> Nivel {axe.level} <GiAxeInStump /> {axe.durability} <AiFillThunderbolt /> {axe.speed}
                </div>
                <div className="stat">
                    <FaTree /> <span className="text-warning">{tree.name}</span> Nivel {tree.level} <FaHeart /> {tree.health}
                </div>
                {develop && <button
                    onClick={handleResetGame}
                    onMouseEnter={playHoverSound}
                >
                    Reset Stats
                </button>}
            </div>
        </div>
    )
}

export default UserStats