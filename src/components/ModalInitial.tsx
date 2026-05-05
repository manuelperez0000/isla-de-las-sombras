import { useState } from 'react'
import fondoMusic from '../assets/sounds/fondo.mp3'
import { useSoundEffects } from '../hooks/useSoundEffects.ts'

const ModalInitial = () => {

    const [isPlaying, setIsPlaying] = useState(false)
    const { playClickSound, playHoverSound } = useSoundEffects()

    const init = () => {
        console.log('init')
        playClickSound()
        const music = new Audio(fondoMusic)
        music.volume = 0.1
        music.loop = true
        music.play().catch(error => {
            console.log('Audio playback failed:', error)
        })
        setIsPlaying(true)
    }

    if (isPlaying) {
        return null
    }

    return (
        <div className="bg-modal">
            <h1>Bienvenido a la isla de las sombras</h1>
            <p>En este lugar se esconden secretos y desafíos que te retaran a superar pruebas de habilidad y destreza.</p>
            <p>¿Estás listo para comenzar?</p>
            <button onClick={init} onMouseEnter={playHoverSound}>Comenzar</button>
        </div>
    )
}

export default ModalInitial