import React, { useEffect, useRef } from 'react'
import * as PIXI from 'pixi.js'
import { Box } from '@mui/material'

const SYMBOLS = {
  1: { name: 'TIGRE', color: 0xfde047, bg: 0x7f1d1d },
  2: { name: 'OURO', color: 0xfbbf24, bg: 0x78350f },
  3: { name: 'JADE', color: 0x34d399, bg: 0x064e3b },
  4: { name: 'ENVELOPE', color: 0xf87171, bg: 0x991b1b },
  5: { name: 'FOGOS', color: 0xfb923c, bg: 0x7c2d12 },
  6: { name: 'TANGERINA', color: 0xfacc15, bg: 0x713f12 },
  7: { name: 'LANTERNA', color: 0xf43f5e, bg: 0x881337 },
}

const GoldenTigerPixiStage = ({ grid, winLines = [], spinning = false }) => {
  const containerRef = useRef(null)
  const appRef = useRef(null)

  useEffect(() => {
    let destroyed = false
    const initPixi = async () => {
      if (!containerRef.current) return
      const app = new PIXI.Application()
      await app.init({
        width: 480,
        height: 360,
        backgroundColor: 0x1a0505,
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

      // Decorative gold frame
      const frame = new PIXI.Graphics()
      frame.roundRect(12, 12, 456, 336, 16)
      frame.stroke({ width: 4, color: 0xfbbf24 })
      app.stage.addChild(frame)

      const cellW = 136
      const cellH = 98
      const startX = 30
      const startY = 28

      const winSet = new Set()
      winLines.forEach((wl) => {
        // Highlight all cells when there is a win
        if (wl.line >= 1) winSet.add(wl.symbol)
      })

      for (let c = 0; c < 3; c += 1) {
        for (let r = 0; r < 3; r += 1) {
          const symId = grid?.[c]?.[r] || ((c + r) % 7) + 1
          const sym = SYMBOLS[symId] || SYMBOLS[1]
          const x = startX + c * (cellW + 8)
          const y = startY + r * (cellH + 8)

          const card = new PIXI.Graphics()
          card.roundRect(x, y, cellW, cellH, 12)
          card.fill({ color: sym.bg })
          const isHit = !spinning && winSet.has(symId)
          card.stroke({ width: isHit ? 3 : 1.5, color: isHit ? 0xfde047 : 0xb45309 })
          app.stage.addChild(card)

          const txt = new PIXI.Text({
            text: spinning ? '...' : sym.name,
            style: {
              fontFamily: 'Georgia, serif',
              fontSize: 16,
              fontWeight: 'bold',
              fill: sym.color,
            },
          })
          txt.anchor.set(0.5)
          txt.x = x + cellW / 2
          txt.y = y + cellH / 2
          app.stage.addChild(txt)
        }
      }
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
        maxWidth: 480,
        mx: 'auto',
        '& canvas': { width: '100% !important', height: 'auto !important', borderRadius: 3 },
      }}
    />
  )
}

export default GoldenTigerPixiStage
