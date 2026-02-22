import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';

interface AuthContextData {
  signed: boolean;
  token: string | null;
  loading: boolean;
  signIn: (email: string, senha: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function carregarToken() {
      try {
        const storedToken = await AsyncStorage.getItem('@BarberFlow:token');
        if (storedToken) {
          setToken(storedToken);
        }
      } catch (error) {
        console.error("Erro ao carregar token do AsyncStorage:", error);
      } finally {
        setLoading(false);
      }
    }
    carregarToken();
  }, []);

  async function signIn(email: string, senha: string) {
    try {
      const response = await api.post('/Auth/login', { email, senha });
      const { token } = response.data;
      
      await AsyncStorage.setItem('@BarberFlow:token', token);
      setToken(token);
    } catch (error) {
      throw new Error('E-mail ou senha inválidos.');
    }
  }

  async function signOut() {
    await AsyncStorage.removeItem('@BarberFlow:token');
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ signed: !!token, token, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
