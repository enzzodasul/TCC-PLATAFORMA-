import { api } from './api'

export const casinoApi = {
  listGames: async (include = 'all', sort = true) => {
    const res = await api.get('/game/list', {
      params: { inc: include, exc: 'keno', sort },
    })
    return res.data
  },

  newGame: async (cid, uid, alias) => {
    const res = await api.post('/game/new', { cid, uid, alias })
    return res.data
  },

  getGameInfo: async (gid) => {
    const res = await api.post('/game/info', { gid })
    return res.data
  },

  setSlotBet: async (gid, bet) => {
    const res = await api.post('/slot/bet/set', { gid, bet })
    return res.data
  },

  spinSlot: async (gid) => {
    const res = await api.post('/slot/spin', { gid })
    return res.data
  },

  collectSlot: async (gid) => {
    const res = await api.post('/slot/collect', { gid })
    return res.data
  },
}
