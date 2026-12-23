import React, { useEffect, useState } from 'react'
import { Box, keyframes } from '@mui/material'
import SlotSymbol from './SlotSymbol'

const reelSpinAnim = keyframes`
  0% { transform: translateY(-10px); filter: blur(1px); }
  50% { transform: translateY(10px); filter: blur(2px); }
  100% { transform: translateY(-10px); filter: blur(1px); }
`

const SlotReel = ({ symbols = [], hits = [], spinning = false, stopDelay = 0 }) => {
  const [localSpin, setLocalSpin] = useState(false)

  useEffect(() => {
    if (spinning) {
      setLocalSpin(true)
      return undefined
    }
    const timer = setTimeout(() => {
      setLocalSpin(false)
    }, stopDelay)
    return () => clearTimeout(timer)
  }, [spinning, stopDelay])

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        p: 1,
        bgcolor: '#090d16',
        borderRadius: 2,
        border: '1px solid #1e293b',
        animation: localSpin ? `${reelSpinAnim} 0.16s linear infinite` : 'none',
      }}
    >
      {symbols.map((symId, rowIdx) => (
        <SlotSymbol key={rowIdx} id={symId} isHit={Boolean(hits[rowIdx])} />
      ))}
    </Box>
  )
}

export default SlotReel
