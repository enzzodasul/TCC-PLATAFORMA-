import React, { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material'
import Header from '../../Components/Header'
import Footer from '../../Components/Footer'
import GameCover from '../../Components/GameCover'
import SlotMachine from '../../Components/SlotMachine/SlotMachine'
import { casinoApi } from '../../Services/casinoApi'
import { useUsers } from '../../Providers/Users'
import { toast } from 'react-toastify'

const PALETTES = [
  ['#4c1d95', '#1e1b4b'],
  ['#1e3a8a', '#0f172a'],
  ['#701a75', '#1e1b4b'],
  ['#0f766e', '#0f172a'],
  ['#9d174d', '#1e1b4b'],
  ['#3730a3', '#090d16'],
]

const getCoverGradient = (name = '', prov = '') => {
  const key = `${prov}:${name}`
  let hash = 0
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) % 997
  }
  const [c1, c2] = PALETTES[Math.abs(hash) % PALETTES.length]
  return `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`
}

const Casino = () => {
  const { userInfo, loadUserInfo } = useUsers()
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [providerFilter, setProviderFilter] = useState('all')
  const [activeSession, setActiveSession] = useState(null)
  const [bet, setBet] = useState(1)
  const [spinning, setSpinning] = useState(false)
  const [lastSpin, setLastSpin] = useState(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    casinoApi
      .listGames('all', true)
      .then((data) => {
        if (!mounted) return
        setGames(data?.list || [])
        setError(null)
      })
      .catch((err) => {
        if (!mounted) return
        const msg =
          err?.response?.status === 401
            ? 'Faça login para carregar o catálogo de jogos.'
            : err?.response?.data?.what || 'Erro ao conectar com o servidor Slotopol.'
        setError(msg)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const providers = useMemo(() => {
    const set = new Set(games.map((g) => g.prov).filter(Boolean))
    return ['all', ...Array.from(set).sort()]
  }, [games])

  const filteredGames = useMemo(() => {
    return games.filter((g) => {
      const matchesProv = providerFilter === 'all' || g.prov === providerFilter
      const q = search.trim().toLowerCase()
      const matchesSearch =
        !q ||
        (g.name && g.name.toLowerCase().includes(q)) ||
        (g.prov && g.prov.toLowerCase().includes(q))
      return matchesProv && matchesSearch
    })
  }, [games, providerFilter, search])

  const handleOpenGame = async (gameItem) => {
    const token = JSON.parse(localStorage.getItem('@GambleAPI:token') || 'null')
    const uid = JSON.parse(localStorage.getItem('@GambleAPI:userId') || 'null')
    if (!token || !uid) {
      toast.error('Faça login para iniciar uma sessão de jogo.', { theme: 'colored' })
      return
    }
    const alias = `${gameItem.prov}/${gameItem.name}`
    try {
      const res = await casinoApi.newGame(1, uid, alias)
      setActiveSession({
        gid: res.gid,
        name: gameItem.name,
        prov: gameItem.prov,
        game: res.game,
        wallet: res.wallet,
      })
      setLastSpin(null)
      loadUserInfo()
      toast.success(`Sessão iniciada: ${gameItem.name}`, { theme: 'colored' })
    } catch (err) {
      const msg =
        err?.response?.status === 401
          ? 'Sessão expirada. Faça login novamente.'
          : err?.response?.data?.what || 'Erro ao abrir sessão do jogo.'
      toast.error(msg, { theme: 'colored' })
    }
  }

  const handleSpin = async () => {
    if (!activeSession || spinning) return
    const lines = activeSession?.game?.sel || 100
    const totalBet = Number(bet) * lines
    const currentWallet = activeSession?.wallet ?? 0
    if (totalBet > currentWallet) {
      toast.warning(`Saldo insuficiente: aposta total (${totalBet}) excede seu saldo (${currentWallet.toFixed(2)}).`, {
        toastId: 'insufficient-balance',
        theme: 'colored',
      })
      return
    }
    setSpinning(true)
    try {
      await casinoApi.setSlotBet(activeSession.gid, Number(bet))
      const res = await casinoApi.spinSlot(activeSession.gid)
      setLastSpin(res)
      setActiveSession((prev) => ({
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
    <Box sx={{ bgcolor: '#0b0e17', color: '#f8fafc', minHeight: '100vh' }}>
      <Header />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Hero Banner */}
        <Box
          sx={{
            p: { xs: 3, md: 5 },
            mb: 4,
            borderRadius: 3,
            background: 'linear-gradient(120deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)',
            border: '1px solid rgba(167, 139, 250, 0.25)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box>
            <Chip
              label="MOTOR SLOTOPOL • AMBIENTE ACADÊMICO"
              size="small"
              sx={{ mb: 1.5, bgcolor: 'rgba(0, 229, 255, 0.15)', color: '#00e5ff', fontWeight: 'bold' }}
            />
            <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>
              Cassino Online — Vitrine de Jogos
            </Typography>
            <Typography variant="body1" sx={{ color: '#cbd5e1', maxWidth: 580 }}>
              Explore {games.length || 'os'} jogos reais integrados ao motor matemático Slotopol com créditos virtuais.
            </Typography>
          </Box>
          <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
            <Typography variant="caption" sx={{ color: '#94a3b8', display: 'block' }}>
              CARTEIRA VIRTUAL
            </Typography>
            <Typography variant="h5" fontWeight="bold" sx={{ color: '#38bdf8' }}>
              {(activeSession?.wallet ?? userInfo?.balance ?? 0).toFixed(2)} créditos
            </Typography>
          </Box>
        </Box>

        {activeSession && (
          <Box sx={{ mb: 4 }}>
            <SlotMachine
              session={activeSession}
              bet={bet}
              onBetChange={setBet}
              onSpin={handleSpin}
              spinning={spinning}
              lastSpin={lastSpin}
              onClose={() => setActiveSession(null)}
            />
          </Box>
        )}

        {/* Search and Provider Filters */}
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            mb: 4,
            flexWrap: 'wrap',
            alignItems: 'center',
            bgcolor: '#131826',
            p: 2,
            borderRadius: 2,
            border: '1px solid #1e293b',
          }}
        >
          <TextField
            placeholder="Buscar jogo ou provedor..."
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              minWidth: 260,
              flex: 1,
              input: { color: '#f8fafc' },
              fieldset: { borderColor: '#334155' },
            }}
          />
          <Select
            size="small"
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value)}
            sx={{
              minWidth: 200,
              color: '#f8fafc',
              fieldset: { borderColor: '#334155' },
            }}
          >
            {providers.map((p) => (
              <MenuItem key={p} value={p}>
                {p === 'all' ? 'Todos os Provedores' : p.toUpperCase()}
              </MenuItem>
            ))}
          </Select>
          <Chip
            label={`${filteredGames.length} jogos`}
            sx={{ bgcolor: '#1e293b', color: '#e2e8f0' }}
          />
        </Box>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#7c3aed' }} />
          </Box>
        )}

        {!loading && error && (
          <Box sx={{ p: 4, bgcolor: '#131826', borderRadius: 2, border: '1px solid #ef4444' }}>
            <Typography color="#fca5a5">{error}</Typography>
          </Box>
        )}

        {!loading && !error && filteredGames.length === 0 && (
          <Typography sx={{ color: '#94a3b8', py: 4, textAlign: 'center' }}>
            Nenhum jogo encontrado para os filtros selecionados.
          </Typography>
        )}

        <Grid container spacing={2.5}>
          {filteredGames.slice(0, 60).map((g, idx) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={`${g.prov}-${g.name}-${idx}`}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  bgcolor: '#131826',
                  color: '#f8fafc',
                  border: '1px solid #1e293b',
                  borderRadius: 2.5,
                  overflow: 'hidden',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    borderColor: '#7c3aed',
                  },
                }}
              >
                <GameCover name={g.name} prov={g.prov} />
                <CardContent sx={{ pb: 1 }}>
                  <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                    Grade {g.sx}x{g.sy} • {g.ln ? `${g.ln} linhas` : 'Especial'}
                  </Typography>
                </CardContent>
                <Box sx={{ p: 2, pt: 0 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={() => handleOpenGame(g)}
                    sx={{
                      bgcolor: '#7c3aed',
                      '&:hover': { bgcolor: '#6d28d9' },
                      fontWeight: 'bold',
                      textTransform: 'none',
                    }}
                  >
                    Jogar
                  </Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Game Session Modal */}
      <Dialog
        open={Boolean(activeSession)}
        onClose={() => setActiveSession(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { bgcolor: '#131826', color: '#f8fafc', border: '1px solid #334155', borderRadius: 3 },
        }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              {activeSession?.name}
            </Typography>
            <Typography variant="caption" sx={{ color: '#94a3b8' }}>
              {activeSession?.prov} • Sessão #{activeSession?.gid}
            </Typography>
          </Box>
          <Button size="small" variant="outlined" color="inherit" onClick={() => setActiveSession(null)}>
            Sair
          </Button>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 3, p: 2, bgcolor: '#0b0e17', borderRadius: 2 }}>
            <Typography variant="caption" sx={{ color: '#94a3b8' }}>
              SALDO VIRTUAL ATUAL
            </Typography>
            <Typography variant="h5" fontWeight="bold" sx={{ color: '#38bdf8' }}>
              {(activeSession?.wallet ?? 0).toFixed(2)} créditos
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
            <TextField
              label="Aposta (créditos)"
              type="number"
              size="small"
              value={bet}
              onChange={(e) => setBet(Math.max(1, Number(e.target.value)))}
              sx={{ width: 160, input: { color: '#f8fafc' }, label: { color: '#94a3b8' }, fieldset: { borderColor: '#334155' } }}
            />
            <Button
              variant="contained"
              onClick={handleSpin}
              disabled={spinning}
              sx={{ bgcolor: '#7c3aed', '&:hover': { bgcolor: '#6d28d9' }, fontWeight: 'bold', px: 4 }}
            >
              {spinning ? 'Girando...' : 'Girar (Spin)'}
            </Button>
          </Box>

          {lastSpin && (
            <Box sx={{ mt: 2, p: 2, bgcolor: '#0b0e17', borderRadius: 2, border: '1px solid #1e293b' }}>
              <Typography variant="body2" sx={{ color: '#e2e8f0' }}>
                Saldo após giro: <strong>{lastSpin.wallet?.toFixed?.(2) ?? lastSpin.wallet}</strong> créditos
              </Typography>
              {lastSpin.wins && (
                <Typography variant="body2" sx={{ color: '#4ade80', mt: 0.5 }}>
                  Premiações: {JSON.stringify(lastSpin.wins)}
                </Typography>
              )}
            </Box>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </Box>
  )
}

export default Casino
