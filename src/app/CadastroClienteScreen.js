import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Alert, ActivityIndicator } from 'react-native';
import { auth } from '../firebaseConfig';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useNavigation } from '@react-navigation/native';

const API_URL = 'https://script.google.com/macros/s/AKfycbxPYaMiVLVZrl0Le0HFTtjs8GQfz2o912L3_MPS_iSDvxnIrXoosz2yrbJqSeIIiXfR/exec';

export default function CadastroClienteScreen({ navigation }) {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  const [cep, setCep] = useState('');
  const [rua, setRua] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  
  const formatarTelefone = (text) => {
    let formattedText = text.replace(/\D/g, '');
    
    if (formattedText.length > 11) {
      formattedText = formattedText.substring(0, 11);
    }
    
    if (formattedText.length >= 11) {
      formattedText = `(${formattedText.substring(0, 2)}) ${formattedText.substring(2, 7)}-${formattedText.substring(7, 11)}`;
    } else if (formattedText.length >= 10) {
      formattedText = `(${formattedText.substring(0, 2)}) ${formattedText.substring(2, 6)}-${formattedText.substring(6, 10)}`;
    } else if (formattedText.length > 2) {
      formattedText = `(${formattedText.substring(0, 2)}) ${formattedText.substring(2, formattedText.length)}`;
    } else if (formattedText.length > 0) {
      formattedText = `(${formattedText.substring(0, formattedText.length)}`;
    }
    
    setTelefone(formattedText);
  };
  
  const buscarEnderecoPorCep = async (cep) => {
    if (cep.length !== 8) return;
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();
      if (!data.erro) {
        setRua(data.logradouro);
        setBairro(data.bairro);
        setCidade(data.localidade);
        setEstado(data.uf);
      } else {
        Alert.alert('Erro', 'CEP não encontrado.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível buscar o CEP.');
    }
  };

  const handleCadastro = async () => {
    if (!nome || !telefone || !email || !senha || !rua || !bairro || !cidade || !estado || !numero) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios.');
      return;
    }
    
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      Alert.alert('Erro', 'Por favor, insira um email válido.');
      return;
    }

    if (senha.length < 6) {
      Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, senha);
      const user = userCredential.user;
      

      const data = {
        ID: user.uid,
        Nome: nome,
        Telefone: telefone,
        Email: email,
        CEP: cep,
        Rua: rua,
        Bairro: bairro,
        Cidade: cidade,
        Estado: estado,
        Numero: numero,
        Complemento: complemento,
        Role: 'cliente',
      };

      const response = await fetch(`${API_URL}?sheet=Clientes`, {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao cadastrar cliente no Google Sheets.');
      }

      await response.text();
      Alert.alert('Sucesso', 'Cliente cadastrado com sucesso!', [
        { text: 'OK', onPress: () => navigation.navigate('Login') }
      ]);
      
      setNome('');
      setTelefone('');
      setEmail('');
      setSenha('');
      setCep('');
      setRua('');
      setBairro('');
      setCidade('');
      setEstado('');
      setNumero('');
      setComplemento('');
      
    } catch (error) {
      console.error("Erro durante o cadastro:", error);
      let errorMessage = 'Não foi possível cadastrar o cliente.';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Este email já está em uso.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'A senha é muito fraca.';
      }
      Alert.alert('Erro', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>A cadastrar cliente...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Dados do Cliente</Text>
      <TextInput
        style={styles.input}
        placeholder="Nome Completo"
        value={nome}
        onChangeText={setNome}
      />
      <TextInput
        style={styles.input}
        placeholder="Telefone"
        value={telefone}
        onChangeText={formatarTelefone}
        keyboardType="phone-pad"
      />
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
        placeholder="CEP"
        value={cep}
        onChangeText={(text) => {
          setCep(text);
          if (text.length === 8) {
            buscarEnderecoPorCep(text);
          }
        }}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Rua"
        value={rua}
        onChangeText={setRua}
      />
      <View style={styles.addressLine}>
        <TextInput
          style={[styles.input, styles.halfInput]}
          placeholder="Bairro"
          value={bairro}
          onChangeText={setBairro}
        />
        <TextInput
          style={[styles.input, styles.halfInput]}
          placeholder="Cidade - UF"
          value={cidade && estado ? `${cidade} - ${estado}` : ''}
          onChangeText={(text) => {
            const [c, e] = text.split(' - ');
            setCidade(c);
            setEstado(e);
          }}
        />
      </View>
      <TextInput
        style={styles.input}
        placeholder="Número"
        value={numero}
        onChangeText={setNumero}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Complemento (opcional)"
        value={complemento}
        onChangeText={setComplemento}
      />
      <TextInput
        style={styles.input}
        placeholder="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
      />
      <Text style={styles.textoComentario}>A senha deve ter no mínimo 6 caracteres</Text>
      <Button
        title="Cadastrar Cliente"
        onPress={handleCadastro}
        color="#841584"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 50,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    width: '90%',
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 15,
    paddingHorizontal: 10,
    borderRadius: 5,
    minHeight: 40,
  },
  textoComentario: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
    width: '90%',
  },
  addressLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
  },
  halfInput: {
    width: '48%',
    marginBottom: 15,
  },
});