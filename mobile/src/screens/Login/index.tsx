import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { AuthContext } from '../../contexts/AuthContext';

export function Login() {
  const { signIn } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleLogin() {
    if (!email || !senha) return;
    
    setCarregando(true);
    try {
      await signIn(email, senha);
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Não foi possível fazer login");
      setCarregando(false);
    }
  }

  return (
    <View className="flex-1 justify-center px-6 bg-slate-900">
      <View className="items-center mb-10">
        <Text className="text-4xl font-bold text-white mb-2">BarberFlow</Text>
        <Text className="text-slate-400">Entre para agendar seu corte</Text>
      </View>

      <View className="space-y-4">
        <TextInput
          className="bg-slate-800 text-white px-4 py-3 rounded-xl border border-slate-700"
          placeholder="Seu E-mail"
          placeholderTextColor="#9ca3af"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          className="bg-slate-800 text-white px-4 py-3 rounded-xl border border-slate-700"
          placeholder="Sua Senha"
          placeholderTextColor="#9ca3af"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
        />

        <TouchableOpacity 
          className="bg-violet-600 p-4 rounded-xl mt-4 items-center"
          onPress={handleLogin}
          disabled={carregando}
        >
          <Text className="text-white font-bold text-lg">
            {carregando ? 'Entrando...' : 'Entrar'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
