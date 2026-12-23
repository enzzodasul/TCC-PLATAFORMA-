import React, { createContext, useContext, useEffect, useState } from 'react'
import { useHistory } from 'react-router-dom'
import { api, apiSports } from '../../Services/api'
import { toast } from 'react-toastify'
import { DashboardContext } from '../Dashboard'

export const UsersContext = createContext()

export const UsersProvider = ({ children }) => {
  const [afiliatesList, setAfiliatesList] = useState([])
  const [usersList, setUsersList] = useState([])
  const userToken = JSON.parse(localStorage.getItem('@GambleAPI:token'))
  const userId = JSON.parse(localStorage.getItem('@GambleAPI:userId'))
  const [userInfo, setUserInfo] = useState({})
  const { chooseTab } = React.useContext(DashboardContext)
  const [imagem, setImagem] = useState('')

  const getProfilePic = () => {
    // Slotopol does not store profile pictures; keep safe fallback
  }

  useEffect(() => {
    loadUserInfo()
  }, [])

  const history = useHistory()

  const loadUsersList = () => {
    // User list is restricted in Slotopol; no-op for regular users
  }

  const loadUserInfo = () => {
    const token = JSON.parse(localStorage.getItem('@GambleAPI:token'))
    const uid = JSON.parse(localStorage.getItem('@GambleAPI:userId'))
    if (token && uid) {
      api
        .post('/prop/get', { cid: 1, uid })
        .then((res) => {
          setUserInfo({
            id: uid,
            balance: res.data?.wallet ?? 0,
            ...res.data,
          })
        })
        .catch((err) => console.log(err))
    }
  }

  const addBalance = () => {
    toast.info('Créditos virtuais são gerenciados exclusivamente pelo servidor.', {
      theme: 'colored',
    })
  }

  const subBalance = () => {
    toast.info('Débitos são processados exclusivamente pelo motor de jogos no servidor.', {
      theme: 'colored',
    })
  }

  const registerUser = (
    data,
    referral,
    closeModalRegister,
    openModalLogin
  ) => {
    const payload = {
      email: data.email,
      secret: data.password,
      name: data.name || data.email.split('@')[0],
    }
    api
      .post('/signup', payload)
      .then(() => {
        toast.success('Cadastro realizado com sucesso!', {
          theme: 'colored',
        })
        closeModalRegister()
        openModalLogin()
      })
      .catch((error) => {
        console.log(error)
        toast.error('Falha no cadastro. Verifique os dados e tente novamente.', {
          theme: 'colored',
        })
      })
  }

  const loginUser = (data, handleChange, closeModalLogin) => {
    const payload = {
      email: data.email,
      secret: data.password,
    }
    api
      .post('/signin', payload)
      .then((response) => {
        localStorage.setItem(
          '@GambleAPI:token',
          JSON.stringify(response.data.access)
        )
        localStorage.setItem(
          '@GambleAPI:refresh',
          JSON.stringify(response.data.refresh)
        )
        localStorage.setItem(
          '@GambleAPI:userId',
          JSON.stringify(response.data.uid)
        )
        loadUserInfo()
        history.push('/casino')

        handleChange(true)
        closeModalLogin()
        chooseTab('RecentActivity')

        toast.success('Login realizado com sucesso!', {
          theme: 'colored',
        })
      })
      .catch((error) => {
        console.log(error)
        toast.error('Credenciais inválidas. Tente novamente.', {
          theme: 'colored',
        })
      })
  }

  const afiliateUser = (data) => {
    const users = usersList
    const findReferredbyCode = users.find(
      ({ myAffiliateCode }) => myAffiliateCode === data.user.referredByCode
    )

    console.log(data)

    const userAfiliate = {
      timestamp: new Date().getTime(),
      level: 1,
      username: data.user.name,
      email: data.user.email,
      userId: data.user.id,
      affiliateUserId: findReferredbyCode.id,
    }

    console.log(new Date())

    api
      .post(`/affiliates`, userAfiliate, {
        headers: {
          Authorization: `Bearer ${data.accessToken}`,
        },
      })
      .then((_) => console.log('Payment success'))
      .catch((err) => console.log(err))
  }

  const listAfiliates = () => {
    api
      .get('/affiliates')
      .then((res) => setAfiliatesList(res.data))
      .catch((err) => console.log(err))
  }

  const affiliateBalance = () => {
    const qtyAffiliates = afiliatesList.filter(
      (item) => item.affiliateUserId === userId
    )
    const value = qtyAffiliates.length * 30
    console.log(qtyAffiliates)
    return value
  }

  const affiliateTotal = () => {
    const qtyAffiliates = afiliatesList.filter(
      (item) => item.affiliateUserId === userId
    )

    return qtyAffiliates.length
  }

  useEffect(() => {
    loadUsersList()
  }, [])

  useEffect(() => {
    loadUserInfo()
  }, [])

  useEffect(() => {
    listAfiliates()
  }, [])

  useEffect(() => {}, [usersList])
  useEffect(() => {}, [userInfo])

  return (
    <UsersContext.Provider
      value={{
        usersList,
        addBalance,
        userToken,
        registerUser,
        loginUser,
        loadUserInfo,
        afiliatesList,
        affiliateBalance,
        userInfo,
        userId,
        subBalance,
        affiliateTotal,
        imagem,
        setImagem,
      }}
    >
      {children}
    </UsersContext.Provider>
  )
}

export const useUsers = () => useContext(UsersContext)
