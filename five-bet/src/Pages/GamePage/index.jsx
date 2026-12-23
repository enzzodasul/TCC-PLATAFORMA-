import React, { useEffect, useState } from 'react'
import { useHistory, useParams } from 'react-router-dom'
import { Box, Button, Chip, CircularProgress, Container, Typography } from '@mui/material'
import Header from '../../Components/Header'
import SlotMachine from '../../Components/SlotMachine/SlotMachine'
import GoldenTigerGame from '../../Games/titles/golden-tiger/GoldenTigerGame'
import { casinoApi } from '../../Services/casinoApi'
import { getGameConfig } from '../../Games/gameRegistry'
import { useUsers } from '../../Providers/Users'
import { toast } from 'react-toastify'

const GamePage = () => {
  const { gameId } = useParams()
  const history = useHistory()
  const { loadUserInfo } = useUsers()
  const alias = decodeURIComponent(gameId || '')
  const config = getGameConfig(alias)

  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [bet, setBet] = useState(1)
  const [spinning, setSpinning] = useState(false)
  const [lastSpin, setLastSpin] = useState(null)

  const isGoldenTiger = alias === 'FiveBet/Golden Tiger'

  useEffect(() => {
    if (isGoldenTiger) {
      setLoading(false)
      return undefined
    }
    let mounted = true
    const token = JSON.parse(localStorage.getItem('@GambleAPI:token') || 'null')
    const uid = JSON.parse(localStorage.getItem('@GambleAPI:userId') || 'null')

    if (!token || !uid) {
      setError('Faça login para iniciar uma sessão de jogo.')
      setLoading(false)
      return undefined
    }

    setLoading(true)
    casinoApi
      .newGame(1, uid, alias)
      .then((res) => {
        if (!mounted) return
        setSession({
          gid: res.gid,
          name: config.name,
          prov: config.prov,
          game: res.game,
          wallet: res.wallet,
        })
        setError(null)
        loadUserInfo()
      })
      .catch((err) => {
        if (!mounted) return
        const status = err?.response?.status
        const detail = err?.response?.data?.what || err?.message || 'Erro desconhecido'
        const msg =
          status === 401
            ? 'Sessão expirada ou não autenticada. Faça login novamente.'
            : `Não foi possível iniciar a sessão (${alias})${status ? ` [HTTP ${status}]` : ''}: ${detail}`
        setError(msg)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [alias])

  const handleSpin = async () => {
    if (!session || spinning) return
    const lines = session?.game?.sel || 100
    const totalBet = Number(bet) * lines
    const currentWallet = session?.wallet ?? 0
    if (totalBet > currentWallet) {
      toast.warning(`Saldo insuficiente: aposta total (${totalBet}) excede seu saldo (${currentWallet.toFixed(2)}).`, {
        toastId: 'insufficient-balance',
        theme: 'colored',
      })
      return
    }
    setSpinning(true)
    try {
      await casinoApi.setSlotBet(session.gid, Number(bet))
      const res = await casinoApi.spinSlot(session.gid)
      setLastSpin(res)
      setSession((prev) => ({
        ...prev,
        game: res.game || prev.game,
        wallet: res.wallet ?? prev.wallet,
      }))
      loadUserInfo()
    } catch (err) {
      const status = err?.response?.status
      const detail = err?.response?.data?.what || err?.message || 'Erro desconhecido'
      toast.error(`Erro ao executar giro${status ? ` (HTTP ${status})` : ''}: ${detail}`, {
        toastId: 'spin-error',
        theme: 'colored',
      })
    } finally {
      setSpinning(false)
    }
  }

  return (
    <Box sx={{ background: config.stageBg, minHeight: '100vh', color: '#f8fafc', pb: 6 }}>
      <Header />
      <Container maxWidth="lg" sx={{ pt: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Chip
              label={`${config.prov} • ${config.category}`}
              size="small"
              sx={{ mb: 1, bgcolor: 'rgba(0,0,0,0.45)', color: config.accent, fontWeight: 'bold' }}
            />
            <Typography variant="h4" fontWeight="bold">
              {config.name}
            </Typography>
            <Typography variant="body2" sx={{ color: '#cbd5e1' }}>
              {config.tagline}
            </Typography>
          </Box>
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => history.push('/casino')}
            sx={{ borderColor: 'rgba(255,255,255,0.3)', color: '#f8fafc' }}
          >
            Voltar ao Catálogo
          </Button>
        </Box>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress sx={{ color: config.accent }} />
          </Box>
        )}

        {!loading && error && (
          <Box sx={{ p: 4, bgcolor: 'rgba(15, 23, 42, 0.85)', borderRadius: 3, border: '1px solid #ef4444' }}>
            <Typography color="#fca5a5" sx={{ mb: 2 }}>
              {error}
            </Typography>
            <Button variant="contained" onClick={() => history.push('/casino')}>
              Voltar ao Catálogo
            </Button>
          </Box>
        )}

        {!loading && !error && isGoldenTiger && (
          <GoldenTigerGame onBack={() => history.push('/casino')} />
        )}

        {!loading && !error && !isGoldenTiger && session && (
          <SlotMachine
            session={session}
            config={config}
            bet={bet}
            onBetChange={setBet}
            onSpin={handleSpin}
            spinning={spinning}
            lastSpin={lastSpin}
            onClose={() => history.push('/casino')}
          />
        )}
      </Container>
    </Box>
  )
}

export default GamePage
