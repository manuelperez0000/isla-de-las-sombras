import { useState, useEffect, useRef } from "react"
import history from "../models/initial.json"
import UserStats from "./userStats.tsx";
import { useSoundEffects } from "../hooks/useSoundEffects.ts"
import { useGameStore } from "../store/gameStore.ts"
import { GoogleGenerativeAI } from "@google/generative-ai";
import useProcessIaResponse from "../hooks/useProcessIaResponse.tsx";
import iaContext from "../services/iaContext.tsx";

const UserInterface = ({ scene }) => {
    const { setScene, currentHistoryIndex, setCurrentHistoryIndex, dialog, setNewMaterial, setDialog, newMaterial, newAxeName, newMaterialName, createAxe, tree, axe, player, updatePlayerStats } = useGameStore()
    const { processIaResponse } = useProcessIaResponse()
    const [userInput, setUserInput] = useState("")
    const currentApiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
    const [loading, setLoading] = useState(false)
    const [isCutting, setIsCutting] = useState(false)
    const [progress, setProgress] = useState(0)
    const [totalCuttingTime, setTotalCuttingTime] = useState(0)
    const { playClickSound, playHoverSound, playWoodCuttingSound, stopWoodCuttingSound } = useSoundEffects()
    const { updateAxe } = useGameStore()
    const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

    const generative = async () => {
        setLoading(true)

        try {
            const genAI = new GoogleGenerativeAI(currentApiKey);
            const model = genAI.getGenerativeModel({
                model: "models/gemini-2.5-flash",
                generationConfig: { responseMimeType: "application/json" }
            });

            const prompt = iaContext({ userInput, playerStats: player, axeStats: axe });

            const result = await model.generateContent(prompt);
            const response = await result.response;
            let text = response.text();
            text = text.replace(/```json\n?/, "").replace(/```/, "").trim();
            try {
                const jsonResponse = JSON.parse(text)[0];
                processIaResponse({ response: jsonResponse });
            } catch (error) {
                console.error("Error parsing JSON:", error);
                setDialog("La ia no respondio correctamente");
            }

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }

    }

    useEffect(() => {
        // Add sound effects to all buttons
        buttonRefs.current.forEach(button => {
            if (button) {
                button.addEventListener('click', playClickSound)
                button.addEventListener('mouseenter', playHoverSound)
            }
        })

        return () => {
            buttonRefs.current.forEach(button => {
                if (button) {
                    button.removeEventListener('click', playClickSound)
                    button.removeEventListener('mouseenter', playHoverSound)
                }
            })
        }
    }, [playClickSound, playHoverSound])

    const cut = () => {
        if (isCutting || axe.durability <= 0) return

        playClickSound()
        

        const tiempoTala = calcularTiempoTalaMs({
            vidaArbol: tree.health,
            fuerza: player.strength,
            precision: player.precision,
            velocidadHacha: axe.speed
        })
        console.log('Tiempo de tala:', tiempoTala / 1000, 's')

        setIsCutting(true)
        playWoodCuttingSound()
        setProgress(0)

        const totalCuttingTimeSeconds = tiempoTala / 1000
        setTotalCuttingTime(totalCuttingTimeSeconds) // Store total time in seconds

        const intervalTime = 50 // Update every 50ms for smooth progress
        console.log(`Starting cut - Total time: ${totalCuttingTimeSeconds.toFixed(2)}s, Interval: ${intervalTime}ms`)
        const startTime = Date.now()

        const progressInterval = setInterval(() => {
            const elapsedTime = (Date.now() - startTime) / 1000 // Convert to seconds
            const remainingTime = Math.max(0, totalCuttingTimeSeconds - elapsedTime)
            setProgress(remainingTime)


            if (remainingTime <= 0) {
                console.log('Tree cutting completed!')
                clearInterval(progressInterval)
                setIsCutting(false)
                setProgress(0)
                stopWoodCuttingSound()

                // Reduce axe durability by 1 point
                updateAxe({ durability: axe.durability - 1 })

                // Increase random player stat by 1-3 points
                increaseRandomStat()

                setScene(3)
            }
        }, intervalTime)
    }

    const increaseRandomStat = () => {
        const stats = ['strength', 'endurance', 'precision'];
        const randomStat = stats[Math.floor(Math.random() * stats.length)];
        const increaseAmount = Math.floor(Math.random() * 3) + 1; // Random between 1 and 3

        const statUpdate = {};
        statUpdate[randomStat] = player[randomStat] + increaseAmount;

        updatePlayerStats(statUpdate);

        console.log(`Increased ${randomStat} by ${increaseAmount} points`);
    };

    const calcularTiempoTalaMs = ({ vidaArbol, fuerza, precision, velocidadHacha }) => {
        const K = 16.66;
        const dps = (fuerza * precision * velocidadHacha) / K;
        const tiempoSegundos = vidaArbol / dps;
        return Math.round(tiempoSegundos * 1000);
    };

    return (
        <div className="interface">
            <div className="container">
                <div className="dialog">
                    <UserStats />
                    {scene === 1 ? (
                        <>
                            <h2>{history.history[currentHistoryIndex].seccion}</h2>
                            <div className="history">
                                {history.history[currentHistoryIndex].texto}
                            </div>
                        </>
                    ) : <>
                        {dialog}
                        {newMaterial &&
                            <div className="mt-3">
                                <div className="text-warning">
                                    Encontraste un nuevo material: {newMaterialName}
                                </div>
                                <button onClick={() => { createAxe(); setNewMaterial(false) }}> Crear nueva hacha: {newAxeName}</button>
                            </div>
                        }
                    </>}
                    <div className="d-flex justify-content-between mt-3">
                        {currentHistoryIndex === 0 || scene > 1 ? null : <button
                            ref={el => { buttonRefs.current[0] = el }}
                            disabled={currentHistoryIndex === 0}
                            onClick={() => setCurrentHistoryIndex(Math.max(0, currentHistoryIndex - 1))}
                        >
                            Anterior
                        </button>}
                        {scene > 1 && <div className="cutting-container">
                            <button
                                onMouseEnter={!isCutting && axe.durability > 0 ? playHoverSound : undefined}
                                onClick={cut}
                                disabled={isCutting || axe.durability <= 0}
                                className="cut-button"
                            >
                                {isCutting ? `Talando... ${progress.toFixed(2)}s` : (
                                    axe.durability <= 0 ?
                                        <span className="axe-broken-text">Tu hacha esta rota {axe.name}</span> :
                                        <>
                                            Talar {tree.name} con <span className={axe.durability <= 0 ? 'axe-broken' : ''}>{axe.name}</span> nivel {axe.level}
                                        </>
                                )}
                            </button>
                            {isCutting && (
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill"
                                        style={{ width: `${((totalCuttingTime - progress) / totalCuttingTime) * 100}%` }}
                                    ></div>
                                </div>
                            )}
                        </div>
                        }

                        {currentHistoryIndex !== history.history.length - 1 && (
                            <button
                                ref={el => { buttonRefs.current[1] = el }}
                                disabled={currentHistoryIndex === history.history.length - 1}
                                onClick={() => setCurrentHistoryIndex(Math.min(history.history.length - 1, currentHistoryIndex + 1))}
                            >
                                Siguiente
                            </button>
                        )}
                        {currentHistoryIndex === history.history.length - 1 && scene === 1 ? (
                            <button
                                ref={el => { buttonRefs.current[2] = el }}
                                className="bg-success text-white"
                                onClick={() => { setScene(2) }}
                            >
                                Continuar
                            </button>
                        ) : null}

                    </div>
                    {scene > 1 && (
                        <input value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && generative()} autoFocus type="text" className="w-100 mt-3 input-text" placeholder="Que deseas hacer?" />
                    )}
                    <div className="mt-3 text-center">
                        <div>
                            {'scene: ' + scene}
                        </div>
                        {loading && <span className="spinner spinner-border" />}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default UserInterface