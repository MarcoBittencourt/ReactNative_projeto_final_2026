import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    carregarSessao();
  }, []);

  async function carregarSessao() {
    try {
      const token = await AsyncStorage.getItem('@adocao:token');
      if (token) {
        const { data } = await api.get('/usuarios/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsuario(data);
      }
    } catch (error) {
      await AsyncStorage.removeItem('@adocao:token');
      setUsuario(null);
    } finally {
      setLoadingAuth(false);
    }
  }

  async function login(email, senha) {
    const { data } = await api.post('/auth/login', { email, senha });
    console.log('RESPOSTA /auth/login:', JSON.stringify(data));

    const token =
      typeof data === 'string'
        ? data
        : data?.token || data?.tokenJWT || data?.accessToken || data?.jwt;

    if (!token) {
      throw new Error(`Token não encontrado na resposta: ${JSON.stringify(data)}`);
    }

    await AsyncStorage.setItem('@adocao:token', String(token));

    const perfilRes = await api.get('/usuarios/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    setUsuario(perfilRes.data);
  }

  async function logout() {
    await AsyncStorage.removeItem('@adocao:token');
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, setUsuario, loadingAuth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}