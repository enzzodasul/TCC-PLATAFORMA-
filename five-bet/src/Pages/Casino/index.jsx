import React, { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Grid,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material'
import Header from '../../Components/Header'
import Footer from '../../Components/Footer'
import { casinoApi } from '../../Services/casinoApi'
import { useUsers } from '../../Providers/Users'
import { toast } from 'react-toastify'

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
        setError(err?.response?.data?.what || 'Faça login para carregar o catálogo de jogos.')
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
        (g.prov && g.prov.toLowerCase().includes(q)) ||
        (g.aliases && g.aliases.some((a) => a.toLowerCase().includes(q)))
      return matchesProv && matchesSearch
    })
  }, [games, providerFilter, search])

  const handleOpenGame = async (gameItem) => {
    const uid = JSON.parse(localStorage.getItem('@GambleAPI:userId') || 'null')
    if (!uid) {
      toast.error('Faça login para iniciar uma sessão de jogo.', { theme: 'colored' })
      return
    }
    const alias = gameItem.aliases?.[0] || gameItem.name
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
      toast.error(err?.response?.data?.what || 'Erro ao abrir sessão do jogo.', {
        theme: 'colored',
      })
    }
  }

  const handleSpin = async () => {
    if (!activeSession) return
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
      toast.error(err?.response?.data?.what || 'Erro ao executar giro.', {
        theme: 'colored',
      })
    } finally {
      setSpinning(false)
    }
  }

  return (
    <>
      <Header />
      <Container maxWidth="lg" sx={{ py: 4, minHeight: '75vh' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h4" fontWeight="bold">
            Cassino — Catálogo Slotopol
          </Typography>
          <Chip
            label={`Saldo Virtual: ${(activeSession?.wallet ?? userInfo?.balance ?? 0).toFixed(2)} créditos`}
            color="primary"
            variant="outlined"
          />
        </Box>

        {activeSession && (
          <Card sx={{ mb: 4, bgcolor: 'background.paper', border: '1px solid #2e3440' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  {activeSession.name} ({activeSession.prov}) — Sessão #{activeSession.gid}
                </Typography>
                <Button size="small" variant="outlined" onClick={() => setActiveSession(null)}>
                  Fechar Jogo
                </Button>
              </Box>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
                <TextField
                  label="Aposta (créditos)"
                  type="number"
                  size="small"
                  value={bet}
                  onChange={(e) => setBet(Math.max(1, Number(e.target.value)))}
                  sx={{ width: 160 }}
                />
                <Button variant="contained" onClick={handleSpin} disabled={spinning}>
                  {spinning ? 'Girando...' : 'Girar (Spin)'}
                </Button>
              </Box>
              {lastSpin && (
                <Box sx={{ mt: 2, p: 2, bgcolor: '#141821', borderRadius: 1 }}>
                  <Typography variant="body2">
                    SID: {lastSpin.sid} | Saldo Atualizado: {lastSpin.wallet?.toFixed?.(2) ?? lastSpin.wallet}
                  </Typography>
                  {lastSpin.wins && (
                    <Typography variant="body2" color="success.main">
                      Premiações: {JSON.stringify(lastSpin.wins)}
                    </Typography>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        )}

        <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          <TextField
            label="Buscar jogo ou provedor"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: 260 }}
          />
          <Select
            size="small"
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value)}
            sx={{ minWidth: 180 }}
          >
            {providers.map((p) => (
              <MenuItem key={p} value={p}>
                {p === 'all' ? 'Todos os Provedores' : p.toUpperCase()}
              </MenuItem>
            ))}
          </Select>
        </Box>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        )}

        {!loading && error && (
          <Typography color="warning.main" sx={{ py: 3 }}>
            {error}
          </Typography>
        )}

        {!loading && !error && filteredGames.length === 0 && (
          <Typography color="text.secondary" sx={{ py: 3 }}>
            Nenhum jogo encontrado para os filtros selecionados.
          </Typography>
        )}

        <Grid container spacing={2}>
          {filteredGames.slice(0, 60).map((g, idx) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={`${g.prov}-${g.name}-${idx}`}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <CardContent>
                  <Chip label={g.prov || 'slot'} size="small" sx={{ mb: 1 }} />
                  <Typography variant="subtitle1" fontWeight="bold">
                    {g.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {g.sx}x{g.sy} | {g.ln ? `${g.ln} linhas` : 'Keno / Especial'}
                  </Typography>
                </CardContent>
                <Box sx={{ p: 2, pt: 0 }}>
                  <Button fullWidth variant="contained" size="small" onClick={() => handleOpenGame(g)}>
                    Jogar
                  </Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
      <Footer />
    </>
  )
}

export default Casino
