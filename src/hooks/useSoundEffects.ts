import { useEffect, useRef } from 'react'
import clickSound from '../assets/sounds/click.mp3'
import hoverSound from '../assets/sounds/hover.mp3'
import woodCuttingSound from '../assets/sounds/woodCutting.mp3'

export const useSoundEffects = () => {
    const clickAudioRef = useRef<HTMLAudioElement | null>(null)
    const hoverAudioRef = useRef<HTMLAudioElement | null>(null)
    const woodCuttingAudioRef = useRef<HTMLAudioElement | null>(null)

    useEffect(() => {
        clickAudioRef.current = new Audio(clickSound)
        hoverAudioRef.current = new Audio(hoverSound)
        woodCuttingAudioRef.current = new Audio(woodCuttingSound)
        
        // Set volume for hover sound to be quieter
        if (hoverAudioRef.current) {
            hoverAudioRef.current.volume = 0.9
        }
        if (clickAudioRef.current) {
            clickAudioRef.current.volume = 0.9
        }
        if (woodCuttingAudioRef.current) {
            woodCuttingAudioRef.current.volume = 0.9
        }

        return () => {
            if (clickAudioRef.current) {
                clickAudioRef.current.pause()
                clickAudioRef.current = null
            }
            if (hoverAudioRef.current) {
                hoverAudioRef.current.pause()
                hoverAudioRef.current = null
            }
            if (woodCuttingAudioRef.current) {
                woodCuttingAudioRef.current.pause()
                woodCuttingAudioRef.current = null
            }
        }
    }, [])

    const playClickSound = () => {
        if (clickAudioRef.current) {
            clickAudioRef.current.currentTime = 0
            clickAudioRef.current.play().catch(error => {
                console.log('Click sound failed:', error)
            })
        }
    }
    
    const playWoodCuttingSound = () => {
        if (woodCuttingAudioRef.current) {
            woodCuttingAudioRef.current.currentTime = 0
            woodCuttingAudioRef.current.play().catch(error => {
                console.log('Wood cutting sound failed:', error)
            })
        }
    }

    const stopWoodCuttingSound = () => {
        if (woodCuttingAudioRef.current) {
            woodCuttingAudioRef.current.pause()
            woodCuttingAudioRef.current.currentTime = 0
        }
    }

    const playHoverSound = () => {
        if (hoverAudioRef.current) {
            hoverAudioRef.current.currentTime = 0
            hoverAudioRef.current.play().catch(error => {
                console.log('Hover sound failed:', error)
            })
        }
    }

    const addSoundToButton = (buttonElement: HTMLButtonElement | null) => {
        if (!buttonElement) return

        const handleClick = () => playClickSound()
        const handleMouseEnter = () => playHoverSound()

        buttonElement.addEventListener('click', handleClick)
        buttonElement.addEventListener('mouseenter', handleMouseEnter)

        return () => {
            buttonElement.removeEventListener('click', handleClick)
            buttonElement.removeEventListener('mouseenter', handleMouseEnter)
        }
    }

    return { playClickSound, playHoverSound, playWoodCuttingSound, stopWoodCuttingSound, addSoundToButton }
}
