// src/App.js
import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { View, ActivityIndicator } from 'react-native';

import AuthNavigator from './navigation/AuthNavigator';
import ClientNavigator from './navigation/ClientNavigator';
import MasterNavigator from './navigation/MasterNavigator';

import { auth } from './firebaseConfig';

const API_URL = 'https://script.google.com/macros/s/AKfycbxPYaMiVLVZrl0Le0HFTtjs8GQfz2o912L3_MPS_iSDvxnIrXoosz2yrbJqSeIIiXfR/exec';

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const response = await fetch(`${API_URL}?sheet=Clientes&clienteEmail=${user.email}`);
          const data = await response.json();
          
          // CORREÇÃO: Crie um objeto limpo com todos os dados necessários
          const clienteLimpo = {
            ID: data.ID,
            Nome: data.Nome,
            Telefone: data.Telefone,
            Email: data.Email,
            CEP: data.CEP,
            Rua: data.Rua,
            Bairro: data.Bairro,
            Cidade: data.Cidade,
            Estado: data.Estado,
            Numero: data.Numero,
            Complemento: data.Complemento,
            Role: data.Role,
          };
          setUsuario(clienteLimpo);
          
        } catch (error) {
          console.error("Erro ao buscar dados do usuário:", error);
          setUsuario(null);
        }
      } else {
        setUsuario(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUsuario(null);
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  const renderAppNavigator = () => {
    if (usuario && usuario.Role === 'master') {
      return <MasterNavigator logout={handleLogout} />;
    }
    if (usuario && usuario.Role === 'cliente') {
      return <ClientNavigator clienteData={usuario} logout={handleLogout} />;
    }
    return <AuthNavigator />;
  };

  return (
    <NavigationContainer>
      {renderAppNavigator()}
    </NavigationContainer>
  );
}