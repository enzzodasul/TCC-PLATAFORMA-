import React from 'react'
import { Box, Typography } from '@mui/material'

export const SYMBOL_MAP = {
  1: { label: 'JOKER', icon: '🃏', bg: 'linear-gradient(135deg, #7c3aed, #4c1d95)', color: '#fde047' },
  2: { label: 'CROWN', icon: '👑', bg: 'linear-gradient(135deg, #d97706, #78350f)', color: '#fef08a' },
  3: { label: 'STAR', icon: '⭐', bg: 'linear-gradient(135deg, #0284c7, #0c4a6e)', color: '#bae6fd' },
  4: { label: 'BELL', icon: '🔔', bg: 'linear-gradient(135deg, #ca8a04, #713f12)', color: '#fef08a' },
  5: { label: 'MELON', icon: '🍉', bg: 'linear-gradient(135deg, #16a34a, #14532d)', color: '#bbf7d0' },
  6: { label: 'GRAPE', icon: '🍇', bg: 'linear-gradient(135deg, #9333ea, #3b0764)', color: '#e9d5ff' },
  7: { label: 'PLUM', icon: '🍑', bg: 'linear-gradient(135deg, #db2777, #831843)', color: '#fbcfe8' },
  8: { label: 'ORANGE', icon: '🍊', bg: 'linear-gradient(135deg, #ea580c, #7c2d12)', color: '#fed7aa' },
  9: { label: 'LEMON', icon: '🍋', bg: 'linear-gradient(135deg, #eab308, #713f12)', color: '#fef9c3' },
  10: { label: 'CHERRY', icon: '🍒', bg: 'linear-gradient(135deg, #dc2626, #7f1d1d)', color: '#fecaca' },
}

const SlotSymbol = ({ id, isHit = false }) => {
  const sym = SYMBOL_MAP[id] || {
    label: `#${id}`,
    icon: '🎰',
    bg: 'linear-gradient(135deg, #334155, #0f172a)',
    color: '#e2e8f0',
  }

  return (
    <Box
      sx={{
        height: 76,
        borderRadius: 2,
        background: sym.bg,
        border: isHit ? '2px solid #fde047' : '1px solid rgba(255,255,255,0.14)',
        boxShadow: isHit ? '0 0 18px rgba(253, 224, 71, 0.75)' : 'inset 0 2px 6px rgba(0,0,0,0.45)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.25s ease',
        transform: isHit ? 'scale(1.04)' : 'scale(1)',
        userSelect: 'none',
      }}
    >
      <Typography sx={{ fontSize: '1.9rem', lineHeight: 1 }}>{sym.icon}</Typography>
      <Typography
        sx={{
          fontSize: '0.62rem',
          fontWeight: 'bold',
          letterSpacing: 0.8,
          color: sym.color,
          mt: 0.4,
        }}
      >
        {sym.label}
      </Typography>
    </Box>
  )
}

export default SlotSymbol
