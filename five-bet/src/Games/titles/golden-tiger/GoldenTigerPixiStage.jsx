import React, { useEffect, useRef } from 'react'
import * as PIXI from 'pixi.js'
import { Box } from '@mui/material'
import { GOLDEN_TIGER_SYMBOLS } from './assets/symbols'

const GoldenTigerPixiStage = ({ grid, winLines = [], spinning = false }) => {
  const containerRef = useRef(null)
  const appRef = useRef(null)

  useEffect(() => {
    let destroyed = false
    const initPixi = async () => {
      if (!containerRef.current) return
      const app = new PIXI.Application()
      await app.init({
        width: 500,
        height: 380,
        backgroundColor: 0x160404,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      })
      if (destroyed || !containerRef.current) {
        app.destroy(true)
        return
      }
      containerRef.current.innerHTML = ''
      containerRef.current.appendChild(app.canvas)
      appRef.current = app

      // Floating gold particles
      const particles = []
      for (let i = 0; i < 18; i += 1) {
        const p = new PIXI.Graphics()
        p.circle(0, 0, 2 + (i % 3))
        p.fill({ color: 0xfde047, alpha: 0.45 })
        p.x = (i * 29) % 500
        p.y = (i * 41) % 380
        app.stage.addChild(p)
        particles.push({ gfx: p, speed: 0.4 + (i % 4) * 0.25 })
      }

      // Ornamental double gold frame
      const outerFrame = new PIXI.Graphics()
      outerFrame.roundRect(10, 10, 480, 360, 18)
      outerFrame.stroke({ width: 4, color: 0xfbbf24 })
      app.stage.addChild(outerFrame)

      const cellW = 140
      const cellH = 102
      const startX = 32
      const startY = 30

      const winSet = new Set()
      winLines.forEach((wl) => {
        if (wl.line >= 1) winSet.add(wl.symbol)
      })

      const cellContainers = []
      for (let c = 0; c < 3; c += 1) {
        for (let r = 0; r < 3; r += 1) {
          const symId = grid?.[c]?.[r] || ((c + r) % 7) + 1
          const sym = GOLDEN_TIGER_SYMBOLS[symId] || GOLDEN_TIGER_SYMBOLS[1]
          const x = startX + c * (cellW + 8)
          const y = startY + r * (cellH + 8)

          const cell = new PIXI.Container()
          cell.x = x + cellW / 2
          cell.y = y + cellH / 2

          const card = new PIXI.Graphics()
          card.roundRect(-cellW / 2, -cellH / 2, cellW, cellH, 12)
          card.fill({ color: sym.bg })
          const isHit = !spinning && winSet.has(symId)
          card.stroke({ width: isHit ? 3.5 : 1.5, color: isHit ? 0xfde047 : 0xb45309 })
          cell.addChild(card)

          const txt = new PIXI.Text({
            text: spinning ? '•••' : sym.name,
            style: {
              fontFamily: 'Georgia, serif',
              fontSize: 16,
              fontWeight: 'bold',
              fill: sym.color,
            },
          })
          txt.anchor.set(0.5)
          txt.y = -6
          cell.addChild(txt)

          const badge = new PIXI.Text({
            text: sym.badge,
            style: {
              fontFamily: 'Arial, sans-serif',
              fontSize: 11,
              fontWeight: 'bold',
              fill: 0xfef08a,
            },
          })
          badge.anchor.set(0.5)
          badge.y = 20
          cell.addChild(badge)

          app.stage.addChild(cell)
          cellContainers.push({ cell, isHit, baseScale: 1 })
        }
      }

      let tick = 0
      app.ticker.add(() => {
        tick += 0.08
        particles.forEach((p) => {
          p.gfx.y -= p.speed
          if (p.gfx.y < 10) p.gfx.y = 370
        })
        cellContainers.forEach((item, idx) => {
          if (spinning) {
            item.cell.y += Math.sin(tick * 2 + idx) * 1.5
          } else if (item.isHit) {
            const s = 1 + Math.sin(tick) * 0.03
            item.cell.scale.set(s)
          }
        })
      })
    }

    initPixi()
    return () => {
      destroyed = true
      if (appRef.current) {
        appRef.current.destroy(true)
        appRef.current = null
      }
    }
  }, [grid, winLines, spinning])

  return (
    <Box
      ref={containerRef}
      sx={{
        width: '100%',
        maxWidth: 500,
        mx: 'auto',
        '& canvas': { width: '100% !important', height: 'auto !important', borderRadius: 3 },
      }}
    />
  )
}

export default GoldenTigerPixiStage
