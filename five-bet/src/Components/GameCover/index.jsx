import React from 'react'
import { Box, Chip, Typography } from '@mui/material'
import { TIGER_COVER_SVG } from '../../Games/titles/golden-tiger/assets/symbols'

const THEMES = [
  { bg: 'linear-gradient(135deg, #4c1d95 0%, #1e1b4b 100%)', accent: '#c084fc', icon: '777' },
  { bg: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)', accent: '#38bdf8', icon: '♦' },
  { bg: 'linear-gradient(135deg, #701a75 0%, #1e1b4b 100%)', accent: '#f472b6', icon: '★' },
  { bg: 'linear-gradient(135deg, #0f766e 0%, #0f172a 100%)', accent: '#2dd4bf', icon: '♠' },
  { bg: 'linear-gradient(135deg, #9d174d 0%, #1e1b4b 100%)', accent: '#fb7185', icon: '♣' },
  { bg: 'linear-gradient(135deg, #3730a3 0%, #090d16 100%)', accent: '#818cf8', icon: '♥' },
]

const hashKey = (str) => {
  let h = 0
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) % 997
  }
  return Math.abs(h)
}

const GameCover = ({ name = '', prov = '' }) => {
  if (prov === 'FiveBet' && name === 'Golden Tiger') {
    return (
      <Box
        sx={{
          position: 'relative',
          height: 150,
          backgroundImage: `url("${TIGER_COVER_SVG}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 2,
          overflow: 'hidden',
        }}
      >
        <Chip
          label="ORIGINAL • PIXIJS"
          size="small"
          sx={{
            alignSelf: 'flex-start',
            bgcolor: 'rgba(20, 4, 4, 0.85)',
            color: '#fde047',
            fontWeight: 'bold',
            fontSize: '0.7rem',
            border: '1px solid #fbbf24',
          }}
        />
        <Typography
          variant="h6"
          fontWeight="bold"
          sx={{
            color: '#fef08a',
            lineHeight: 1.15,
            textShadow: '0 2px 10px rgba(0,0,0,0.9)',
            fontFamily: 'Georgia, serif',
          }}
        >
          Golden Tiger
        </Typography>
      </Box>
    )
  }

  const theme = THEMES[hashKey(`${prov}:${name}`) % THEMES.length]

  return (
    <Box
      sx={{
        position: 'relative',
        height: 150,
        background: theme.bg,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        p: 2,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          right: -12,
          top: -12,
          fontSize: '5.5rem',
          fontWeight: 'bold',
          color: theme.accent,
          opacity: 0.14,
          userSelect: 'none',
          pointerEvents: 'none',
        }}
      >
        {theme.icon}
      </Box>

      <Chip
        label={prov || 'SLOT'}
        size="small"
        sx={{
          alignSelf: 'flex-start',
          bgcolor: 'rgba(11, 14, 23, 0.75)',
          color: theme.accent,
          fontWeight: 'bold',
          fontSize: '0.72rem',
          border: `1px solid ${theme.accent}44`,
        }}
      />

      <Typography
        variant="h6"
        fontWeight="bold"
        sx={{
          color: '#ffffff',
          lineHeight: 1.15,
          textShadow: '0 2px 8px rgba(0,0,0,0.6)',
          zIndex: 1,
        }}
      >
        {name}
      </Typography>
    </Box>
  )
}

export default GameCover
