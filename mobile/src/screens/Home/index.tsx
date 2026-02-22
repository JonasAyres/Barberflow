import React, { useContext, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { AuthContext } from '../../contexts/AuthContext';
import { api } from '../../services/api';

export function Home() {
  const { signOut, token } = useContext(AuthContext);
  const [profissionais, setProfissionais] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarDados() {
      try {
        const response = await api.get('/Profissionais');
        setProfissionais(response.data);
      } catch (error) {
        console.error("Erro ao buscar profissionais:", error);
      } finally {
        setCarregando(false);
      }
    }
    carregarDados();
  }, []);

  return (
    <View className="flex-1 bg-slate-900 pt-16 px-6">
      <View className="flex-row justify-between items-center mb-8">
        <Text className="text-2xl font-bold text-white">BarberFlow</Text>
        <TouchableOpacity onPress={signOut} className="bg-slate-800 px-4 py-2 rounded-lg">
          <Text className="text-red-400 font-semibold">Sair</Text>
        </TouchableOpacity>
      </View>

      <Text className="text-slate-400 text-lg mb-4">Escolha um Profissional</Text>

      {carregando ? (
        <ActivityIndicator size="large" color="#8b5cf6" />
      ) : (
        <FlatList
          data={profissionais}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity className="bg-slate-800 p-4 rounded-xl mb-4 flex-row justify-between items-center border border-slate-700">
              <View>
                <Text className="text-white text-lg font-bold">{item.nome}</Text>
                <Text className="text-violet-400">{item.especialidade || 'Barbeiro'}</Text>
              </View>
              <View className="bg-slate-700 px-3 py-1 rounded-full">
                <Text className="text-slate-300 text-xs">Agendar</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text className="text-slate-500 mt-10 text-center">Nenhum profissional disponível.</Text>
          }
        />
      )}
    </View>
  );
}
