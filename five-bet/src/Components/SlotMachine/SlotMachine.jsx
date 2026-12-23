import React, { useState } from 'react'
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Typography,
} from '@mui/material'
import SlotReel from './SlotReel'
import { SYMBOL_MAP } from './SlotSymbol'

const playTone = (freq, duration = 0.08) => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    gain.gain.setValueAtTime(0.06, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + duration)
  } catch {
    // Audio optional
  }
}

const SlotMachine = ({
  session,
  config,
  bet,
  onBetChange,
  onSpin,
  spinning,
  lastSpin,
  onClose,
}) => {
  const [soundOn, setSoundOn] = useState(true)
  const [paytableOpen, setPaytableOpen] = useState(false)

  const grid = session?.game?.grid || [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [1, 2, 3, 4],
    [9, 10, 5, 6],
    [7, 8, 9, 10],
  ]
  const hits = session?.game?.hits || [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  const lines = session?.game?.sel || 100
  const totalBet = Number(bet) * lines
  const currentWallet = session?.wallet ?? 0
  const insufficientBalance = totalBet > currentWallet
  const winsCount = Array.isArray(lastSpin?.wins) ? lastSpin.wins.length : 0
  const totalWon = Array.isArray(lastSpin?.wins)
    ? lastSpin.wins.reduce((sum, w) => sum + (Number(w?.pay) || 0), 0)
    : 0

  const handleSpinClick = () => {
    if (soundOn) playTone(440, 0.1)
    onSpin()
  }

  return (
    <Box
      sx={{
        background: config?.cabinetBg || '#0d111c',
        fontFamily: config?.fontFamily || 'inherit',
        borderRadius: 4,
        border: `2px solid ${config?.border || '#7c3aed'}`,
        boxShadow: `0 0 40px ${config?.border || '#7c3aed'}40`,
        overflow: 'hidden',
      }}
    >
      {/* Top Cabinet Bar */}
      <Box
        sx={{
          px: 3,
          py: 2,
          background: 'linear-gradient(90deg, #1e1b4b 0%, #4c1d95 100%)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="h5" fontWeight="bold" color="#fff">
            {session?.name || '100 Jokers'}
          </Typography>
          <Chip
            label={`${session?.prov || 'AGT'} • ${lines} Linhas`}
            size="small"
            sx={{ bgcolor: 'rgba(0,0,0,0.4)', color: '#38bdf8', fontWeight: 'bold' }}
          />
          <Chip
            label={`Sessão #${session?.gid}`}
            size="small"
            sx={{ bgcolor: 'rgba(0,0,0,0.35)', color: '#cbd5e1' }}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <IconButton
            size="small"
            onClick={() => setSoundOn((s) => !s)}
            sx={{ color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.2)' }}
            title={soundOn ? 'Desativar som' : 'Ativar som'}
          >
            {soundOn ? '🔊' : '🔇'}
          </IconButton>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setPaytableOpen(true)}
            sx={{ color: '#fde047', borderColor: 'rgba(253,224,71,0.4)' }}
          >
            Tabela
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            onClick={onClose}
            sx={{ color: '#f8fafc', borderColor: 'rgba(255,255,255,0.3)' }}
          >
            Voltar ao Catálogo
          </Button>
        </Box>
      </Box>

      {/* 5x4 Reels Area */}
      <Box sx={{ p: { xs: 1.5, md: 3 }, bgcolor: '#070a12' }}>
        <Box
          sx={{
            display: 'flex',
            gap: { xs: 0.75, md: 1.5 },
            p: { xs: 1, md: 2 },
            borderRadius: 3,
            bgcolor: '#111827',
            border: '2px solid #334155',
          }}
        >
          {grid.map((reelSymbols, reelIdx) => (
            <SlotReel
              key={reelIdx}
              symbols={reelSymbols}
              hits={hits[reelIdx] || []}
              spinning={spinning}
              stopDelay={reelIdx * 160}
            />
          ))}
        </Box>
      </Box>

      {/* Controls & Balance Bar */}
      <Box
        sx={{
          px: 3,
          py: 2.5,
          bgcolor: '#131826',
          borderTop: '1px solid #1e293b',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block' }}>
            SALDO VIRTUAL
          </Typography>
          <Typography variant="h5" fontWeight="bold" sx={{ color: '#38bdf8' }}>
            {(session?.wallet ?? 0).toFixed(2)} créditos
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="caption" sx={{ color: '#94a3b8', mr: 1 }}>
            APOSTA/LINHA:
          </Typography>
          {[1, 2, 5, 10].map((v) => (
            <Button
              key={v}
              size="small"
              variant={Number(bet) === v ? 'contained' : 'outlined'}
              onClick={() => onBetChange(v)}
              disabled={spinning}
              sx={{
                minWidth: 42,
                bgcolor: Number(bet) === v ? '#7c3aed' : 'transparent',
                borderColor: '#334155',
                color: '#f8fafc',
              }}
            >
              {v}
            </Button>
          ))}
          <Typography variant="caption" sx={{ color: '#cbd5e1', ml: 1 }}>
            (Total: {totalBet})
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {insufficientBalance && (
            <Chip
              label="Saldo insuficiente para esta aposta"
              sx={{ bgcolor: 'rgba(239,68,68,0.2)', color: '#fca5a5', fontWeight: 'bold' }}
            />
          )}
          {!insufficientBalance && lastSpin && (
            <Chip
              label={
                winsCount > 0
                  ? `🎉 ${winsCount} linha(s) premiada(s)${totalWon > 0 ? ` (+${totalWon})` : ''}!`
                  : 'Sem premiação neste giro'
              }
              sx={{
                bgcolor: winsCount > 0 ? 'rgba(34,197,94,0.2)' : '#1e293b',
                color: winsCount > 0 ? '#4ade80' : '#94a3b8',
                fontWeight: 'bold',
              }}
            />
          )}
          <Button
            variant="contained"
            size="large"
            onClick={handleSpinClick}
            disabled={spinning || insufficientBalance}
            sx={{
              px: 5,
              py: 1.4,
              borderRadius: 3,
              fontWeight: 'bold',
              fontSize: '1.05rem',
              background: 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
              boxShadow: '0 4px 20px rgba(124, 58, 237, 0.5)',
              '&:hover': {
                background: 'linear-gradient(135deg, #6d28d9 0%, #be185d 100%)',
              },
            }}
          >
            {spinning ? 'GIRANDO...' : 'SPIN'}
          </Button>
        </Box>
      </Box>

      {/* Paytable Dialog */}
      <Dialog
        open={paytableOpen}
        onClose={() => setPaytableOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { bgcolor: '#131826', color: '#f8fafc', border: '1px solid #334155' } }}
      >
        <DialogTitle>Símbolos — {session?.name || '100 Jokers'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
            {Object.entries(SYMBOL_MAP).map(([id, sym]) => (
              <Grid item xs={6} sm={4} key={id}>
                <Box sx={{ p: 1.5, borderRadius: 2, background: sym.bg, textAlign: 'center' }}>
                  <Typography sx={{ fontSize: '1.6rem' }}>{sym.icon}</Typography>
                  <Typography variant="caption" fontWeight="bold" color={sym.color}>
                    ID {id} • {sym.label}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
      </Dialog>
    </Box>
  )
}

export default SlotMachine
