import React, { useState } from 'react'
import { Box, Button, Chip, Typography } from '@mui/material'
import GoldenTigerPixiStage from './GoldenTigerPixiStage'
import { api } from '../../../Services/api'
import { useUsers } from '../../../Providers/Users'
import { toast } from 'react-toastify'

const DEFAULT_GRID = [
  [1, 2, 3],
  [2, 1, 4],
  [5, 6, 1],
]

const GoldenTigerGame = ({ onBack }) => {
  const { userInfo, loadUserInfo } = useUsers()
  const [grid, setGrid] = useState(DEFAULT_GRID)
  const [winLines, setWinLines] = useState([])
  const [multiplier, setMultiplier] = useState(1)
  const [totalWin, setTotalWin] = useState(0)
  const [wallet, setWallet] = useState(userInfo?.balance ?? 0)
  const [bet, setBet] = useState(5)
  const [spinning, setSpinning] = useState(false)

  const handleSpin = async () => {
    if (spinning) return
    setSpinning(true)
    try {
      const res = await api.post('/fivebet/goldentiger/spin', { cid: 1, bet: Number(bet) })
      setGrid(res.data.grid)
      setWinLines(res.data.winLines || [])
      setMultiplier(res.data.multiplier || 1)
      setTotalWin(res.data.totalWin || 0)
      setWallet(res.data.wallet)
      loadUserInfo()
    } catch (err) {
      const msg = err?.response?.data?.what || 'Erro ao girar Golden Tiger.'
      toast.error(msg, { toastId: 'gt-spin-err', theme: 'colored' })
    } finally {
      setSpinning(false)
    }
  }

  return (
    <Box
      sx={{
        p: { xs: 2, md: 4 },
        borderRadius: 4,
        background: 'radial-gradient(circle at 50% 0%, #991b1b 0%, #450a0a 55%, #140404 100%)',
        border: '2px solid #fbbf24',
        boxShadow: '0 0 40px rgba(251, 191, 36, 0.25)',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Chip label="FIVE BET ORIGINAL • PIXIJS 2D" size="small" sx={{ mb: 1, bgcolor: 'rgba(251,191,36,0.2)', color: '#fde047', fontWeight: 'bold' }} />
          <Typography variant="h4" fontWeight="bold" color="#fef08a" fontFamily="Georgia, serif">
            Golden Tiger
          </Typography>
        </Box>
        <Button variant="outlined" onClick={onBack} sx={{ color: '#fef08a', borderColor: 'rgba(254,240,138,0.4)' }}>
          Voltar ao Catálogo
        </Button>
      </Box>

      <GoldenTigerPixiStage grid={grid} winLines={winLines} spinning={spinning} />

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="caption" color="#fca5a5" display="block">
            SALDO VIRTUAL
          </Typography>
          <Typography variant="h5" fontWeight="bold" color="#fde047">
            {Number(wallet).toFixed(2)} créditos
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          {[5, 10, 25, 50].map((v) => (
            <Button
              key={v}
              size="small"
              variant={bet === v ? 'contained' : 'outlined'}
              onClick={() => setBet(v)}
              disabled={spinning}
              sx={{
                bgcolor: bet === v ? '#d97706' : 'transparent',
                borderColor: '#fbbf24',
                color: '#fef08a',
              }}
            >
              {v}
            </Button>
          ))}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {totalWin > 0 && (
            <Chip
              label={`PRÊMIO: +${totalWin.toFixed(2)}${multiplier > 1 ? ` (${multiplier}x)` : ''}`}
              sx={{ bgcolor: 'rgba(34,197,94,0.25)', color: '#4ade80', fontWeight: 'bold' }}
            />
          )}
          <Button
            variant="contained"
            size="large"
            onClick={handleSpin}
            disabled={spinning}
            sx={{
              px: 5,
              py: 1.5,
              borderRadius: 3,
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #f59e0b 0%, #dc2626 100%)',
              color: '#fff',
            }}
          >
            {spinning ? 'GIRANDO...' : 'GIRAR'}
          </Button>
        </Box>
      </Box>
    </Box>
  )
}

export default GoldenTigerGame
