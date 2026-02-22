import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Nota: Para testar no emulador Android, 'localhost' mapeia para o proprio celular. 
// Nota: Para testar no emulador Android, usamos 10.0.2.2.
const BASE_URL = 'http://10.0.2.2:5050/api';

export const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('@BarberFlow:token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
