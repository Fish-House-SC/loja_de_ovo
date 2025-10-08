// src/app/LoginScreen.js
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Alert, ActivityIndicator, TouchableOpacity } from 'react-native';
import { auth } from '../firebaseConfig';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigation } from '@react-navigation/native';

const API_URL = 'https://script.google.com/macros/s/AKfycbxPYaMiVLVZrl0Le0HFTtjs8GQfz2o912L3_MPS_iSDvxnIrXoosz2yrbJqSeIIiXfR/exec';

export default function LoginScreen() { 
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  const handleLogin = async () => {
    if (!email || !senha) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);

    try {
      // 1. Tente fazer a autenticação com o Firebase
      await signInWithEmailAndPassword(auth, email, senha);
      
      // Se a autenticação der certo, a lógica em App.js será ativada.
      // O App.js agora é responsável por buscar os dados da API e navegar.

      // Mostre um alerta de sucesso
      Alert.alert('Sucesso', 'Login realizado com sucesso!');

    } catch (error) {
      console.error(error);
      // O `catch` agora só lida com erros de autenticação do Firebase
      Alert.alert('Erro', 'Email ou senha incorretos.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>A autenticar...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Login do Cliente</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
      />
      <Button
        title="Entrar"
        onPress={handleLogin}
        color="#28a745"
      />
      
      <Text style={styles.textoCadastro}>Não tem uma conta?</Text>
      
      <TouchableOpacity onPress={() => navigation.navigate('CadastroCliente')}>
        <Text style={styles.textoLink}>Cadastre-se</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    width: '90%',
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 15,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  textoCadastro: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  textoLink: {
    color: '#007bff',
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 5,
  },
});