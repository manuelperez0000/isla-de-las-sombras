import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import playerModel from '../models/playerModel.json'
import axeModel from '../models/axeModel.json'
import treeModel from '../models/treeModel.json'

interface Player {
    name: string
    strength: number
    endurance: number
    precision: number
}

interface Axe {
    name: string
    level: number
    durability: number
    speed: number
}

interface Tree {
    name: string
    level: number
    health: number
}

interface GameState {
    scene: number
    currentHistoryIndex: number
    player: Player
    axe: Axe
    tree: Tree
    dialog: string
    setScene: (scene: number) => void
    setCurrentHistoryIndex: (index: number) => void
    updatePlayerStats: (stats: Partial<Player>) => void
    updateAxe: (axe: Partial<Axe>) => void
    updateTree: (tree: Partial<Tree>) => void
    resetGame: () => void
    setDialog: (dialog: string) => void
    newMaterial: boolean
    setNewMaterial: (material: boolean) => void
    initializeGameStats: () => void
    newMaterialName: string | null
    setNewMaterialName: (name: string | null) => void
    newAxeName: string | null
    setNewAxeName: (name: string | null) => void
    createAxe: () => void
}

export const useGameStore = create<GameState>()(
    persist(
        (set): GameState => ({
            dialog: "",
            setDialog: (dialog) => set({ dialog }),
            scene: 1,
            newMaterialName: null,
            setNewMaterialName: (name) => set({ newMaterialName: name }),
            newAxeName: null,
            setNewAxeName: (name) => set({ newAxeName: name }),
            newMaterial: false,
            setNewMaterial: (material) => set({ newMaterial: material }),
            currentHistoryIndex: 0,
            player: playerModel,
            axe: axeModel,
            tree: treeModel,
            setScene: (scene) => set({ scene }),
            setCurrentHistoryIndex: (index) => set({ currentHistoryIndex: index }),
            updatePlayerStats: (stats) => set((state) => ({
                player: { ...state.player, ...stats }
            })),
            updateAxe: (axe) => set((state) => ({
                axe: { ...state.axe, ...axe }
            })),
            updateTree: (tree) => set((state) => ({
                tree: { ...state.tree, ...tree }
            })),
            createAxe: () => set((state) => ({
                axe: { 
                    ...state.axe,
                    name: state.newAxeName || state.axe.name,
                    level: state.axe.level + 1,
                    durability: axeModel.durability + state.axe.level,
                    speed: Math.round(state.axe.speed * 1.1)
                 }
            })),
            resetGame: () => set({
                scene: 1,
                currentHistoryIndex: 0,
                player: playerModel,
                axe: axeModel,
                tree: treeModel
            }),
            initializeGameStats: () => {
                const savedStats = localStorage.getItem('game-storage')

                if (savedStats) {
                    const stats = JSON.parse(savedStats)
                    console.log(stats)
                    set({
                        player: stats?.player || playerModel,
                        axe: stats?.axe || axeModel,
                        tree: stats?.tree || treeModel
                    })
                } else {
                    localStorage.setItem('game-storage', JSON.stringify({
                        player: playerModel,
                        axe: axeModel,
                        tree: treeModel
                    }))
                }
            }
        }),
        {
            name: 'game-storage'
        }
    )
)
