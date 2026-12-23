import React from 'react'
import { Box, Typography } from '@mui/material'

export const SYMBOL_MAP = {
  1: { label: 'WILD', bg: 'linear-gradient(135deg, #7c3aed, #4c1d95)', color: '#fde047', shape: 'diamond' },
  2: { label: 'CROWN', bg: 'linear-gradient(135deg, #d97706, #78350f)', color: '#fef08a', shape: 'crown' },
  3: { label: 'STAR', bg: 'linear-gradient(135deg, #0284c7, #0c4a6e)', color: '#bae6fd', shape: 'star' },
  4: { label: 'BELL', bg: 'linear-gradient(135deg, #ca8a04, #713f12)', color: '#fef08a', shape: 'hex' },
  5: { label: 'GEM', bg: 'linear-gradient(135deg, #16a34a, #14532d)', color: '#bbf7d0', shape: 'diamond' },
  6: { label: 'ROYAL', bg: 'linear-gradient(135deg, #9333ea, #3b0764)', color: '#e9d5ff', shape: 'circle' },
  7: { label: 'RUBY', bg: 'linear-gradient(135deg, #db2777, #831843)', color: '#fbcfe8', shape: 'diamond' },
  8: { label: 'SUN', bg: 'linear-gradient(135deg, #ea580c, #7c2d12)', color: '#fed7aa', shape: 'star' },
  9: { label: 'GOLD', bg: 'linear-gradient(135deg, #eab308, #713f12)', color: '#fef9c3', shape: 'hex' },
  10: { label: 'SEVEN', bg: 'linear-gradient(135deg, #dc2626, #7f1d1d)', color: '#fecaca', shape: 'circle' },
}

const SymbolSvg = ({ shape, color }) => {
  if (shape === 'diamond') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <polygon points="12,2 22,12 12,22 2,12" fill={color} fillOpacity="0.9" stroke="#fff" strokeWidth="1.2" />
      </svg>
    )
  }
  if (shape === 'star') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <polygon points="12,2 15,9 22,9 16.5,14 18.5,21 12,17 5.5,21 7.5,14 2,9 9,9" fill={color} fillOpacity="0.9" stroke="#fff" strokeWidth="1" />
      </svg>
    )
  }
  if (shape === 'crown') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M3 18H21L19 7L14.5 12L12 5L9.5 12L5 7L3 18Z" fill={color} fillOpacity="0.92" stroke="#fff" strokeWidth="1.2" />
      </svg>
    )
  }
  if (shape === 'hex') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill={color} fillOpacity="0.88" stroke="#fff" strokeWidth="1.2" />
      </svg>
    )
  }
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" fill={color} fillOpacity="0.88" stroke="#fff" strokeWidth="1.2" />
    </svg>
  )
}

const SlotSymbol = ({ id, isHit = false }) => {
  const sym = SYMBOL_MAP[id] || {
    label: `SYM ${id}`,
    bg: 'linear-gradient(135deg, #334155, #0f172a)',
    color: '#e2e8f0',
    shape: 'hex',
  }

  return (
    <Box
      sx={{
        height: 76,
        borderRadius: 2,
        background: sym.bg,
        border: isHit ? '2px solid #fde047' : '1px solid rgba(255,255,255,0.16)',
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
      <SymbolSvg shape={sym.shape} color={sym.color} />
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
