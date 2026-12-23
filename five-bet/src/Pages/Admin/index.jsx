import React, { useEffect, useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import Header from '../../Components/Header'
import Footer from '../../Components/Footer'
import { api } from '../../Services/api'

const Admin = () => {
  const [users, setUsers] = useState([])
  const [walletLogs, setWalletLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    Promise.all([api.get('/admin/users'), api.get('/admin/history?limit=50')])
      .then(([uRes, hRes]) => {
        if (!mounted) return
        setUsers(uRes.data?.users || [])
        setWalletLogs(hRes.data?.walletLogs || [])
        setError(null)
      })
      .catch((err) => {
        if (!mounted) return
        const status = err?.response?.status
        if (status === 401 || status === 403) {
          setError('Acesso restrito a administradores autenticados.')
        } else {
          setError(err?.response?.data?.what || 'Erro ao carregar painel administrativo.')
        }
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  return (
    <>
      <Header />
      <Container maxWidth="lg" sx={{ py: 4, minHeight: '75vh' }}>
        <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
          Painel Administrativo
        </Typography>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        )}

        {!loading && error && (
          <Card sx={{ bgcolor: 'background.paper', p: 3 }}>
            <Typography color="error.main">{error}</Typography>
          </Card>
        )}

        {!loading && !error && (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Usuários Cadastrados ({users.length})
                  </Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>UID</TableCell>
                        <TableCell>Nome</TableCell>
                        <TableCell>E-mail</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {users.map((u) => (
                        <TableRow key={u.uid}>
                          <TableCell>{u.uid}</TableCell>
                          <TableCell>{u.name}</TableCell>
                          <TableCell>{u.email}</TableCell>
                          <TableCell>{u.status}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Histórico de Movimentações Virtuais ({walletLogs.length})
                  </Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>ID</TableCell>
                        <TableCell>UID</TableCell>
                        <TableCell>CID</TableCell>
                        <TableCell>Valor</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {walletLogs.map((w, idx) => (
                        <TableRow key={w.ID || idx}>
                          <TableCell>{w.ID}</TableCell>
                          <TableCell>{w.UID}</TableCell>
                          <TableCell>{w.CID}</TableCell>
                          <TableCell>{w.Wallet}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Container>
      <Footer />
    </>
  )
}

export default Admin
