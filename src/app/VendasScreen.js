import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Button, Alert, ActivityIndicator, Picker, TextInput } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';

const API_URL = 'https://script.google.com/macros/s/AKfycbxPYaMiVLVZrl0Le0HFTtjs8GQfz2o912L3_MPS_iSDvxnIrXoosz2yrbJqSeIIiXfR/exec';

export default function VendasScreen() {
  const [clientes, setClientes] = useState([]);
  const [estoque, setEstoque] = useState([]);
  const [clienteSelecionado, setClienteSelecionado] = useState('');
  const [produtoSelecionado, setProdutoSelecionado] = useState('');
  const [quantidade, setQuantidade] = useState(''); // Estado inicial vazio para o placeholder
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [isInputFocused, setIsInputFocused] = useState(false); // NOVO: Estado para o foco do input

  const fetchData = async () => {
    try {
      setLoading(true);
      const [clientesResponse, estoqueResponse] = await Promise.all([
        fetch(`${API_URL}?sheet=Clientes`),
        fetch(`${API_URL}?sheet=Estoque`),
      ]);

      const clientesData = await clientesResponse.json();
      const estoqueData = await estoqueResponse.json();

      const estoqueCorrigido = estoqueData.map(item => ({
        ...item,
        Quantidade: Number(item.Quantidade),
        Preco: Number(item.Preco),
        Ovos_Por_Unidade: Number(item.Ovos_Por_Unidade),
      }));

      setClientes(clientesData);
      setEstoque(estoqueCorrigido);

      if (clientesData && clientesData.length > 0) {
        setClienteSelecionado(clientesData[0].ID);
      }
      if (estoqueCorrigido && estoqueCorrigido.length > 0) {
        setProdutoSelecionado(estoqueCorrigido[0].ID);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchData();
    }
  }, [isFocused]);

  const handleRegistrarVenda = async () => {
    const produto = estoque.find(p => p.ID == produtoSelecionado);
    if (!produto) {
      Alert.alert('Erro', 'Produto não encontrado.');
      return;
    }

    const quantidadeDeCaixas = Number(quantidade);
    const quantidadeVendidaOvos = quantidadeDeCaixas * produto.Ovos_Por_Unidade;

    if (quantidadeVendidaOvos > produto.Quantidade) {
      Alert.alert('Atenção', `Não há quantidade suficiente em estoque! Disponível: ${produto.Quantidade}`);
      return;
    }

    const valorTotal = produto.Preco * quantidadeDeCaixas;

    const vendaData = {
      ID: new Date().getTime(),
      Data: new Date().toLocaleDateString('pt-BR'),
      ID_Cliente: clienteSelecionado,
      ID_Produto: produtoSelecionado,
      Quantidade_Vendida: quantidadeVendidaOvos,
      Valor_Total: valorTotal,
    };

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}?sheet=Vendas`, {
        method: 'POST',
        body: JSON.stringify(vendaData),
      });

      if (!response.ok) {
        throw new Error('Erro ao registrar a venda.');
      }

      await response.text();
      Alert.alert('Sucesso', 'Venda registrada com sucesso!');
      
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível registrar a venda.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>A carregar dados...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Registrar Venda</Text>

      <Text style={styles.label}>Cliente:</Text>
      {clientes.length > 0 ? (
        <Picker
          style={styles.picker}
          selectedValue={clienteSelecionado}
          onValueChange={(itemValue) => setClienteSelecionado(itemValue)}
        >
          {clientes.map(cliente => (
            <Picker.Item key={cliente.ID} label={cliente.Nome} value={cliente.ID} />
          ))}
        </Picker>
      ) : (
        <Text>Não há clientes cadastrados.</Text>
      )}

      <Text style={styles.label}>Produto:</Text>
      {estoque.length > 0 ? (
        <Picker
          style={styles.picker}
          selectedValue={produtoSelecionado}
          onValueChange={(itemValue) => setProdutoSelecionado(itemValue)}
        >
          {estoque.map(produto => (
            <Picker.Item key={produto.ID} label={produto.Produto} value={produto.ID} />
          ))}
        </Picker>
      ) : (
        <Text>Não há produtos em estoque.</Text>
      )}

      <Text style={styles.label}>Quantidade de caixas:</Text>
      <TextInput
        style={styles.input}
        placeholder={isInputFocused ? '' : 'Digite a quantidade de caixas'} // Lógica de placeholder
        value={quantidade}
        onChangeText={(text) => setQuantidade(text)}
        keyboardType="numeric"
        onFocus={() => setIsInputFocused(true)} // Seta o foco para true
        onBlur={() => setIsInputFocused(false)} // Seta o foco para false
      />

      <Button
        title="Registrar Venda"
        onPress={handleRegistrarVenda}
        color="#28a745"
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
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  label: {
    fontSize: 18,
    marginTop: 15,
  },
  picker: {
    width: '90%',
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 15,
    borderRadius: 5,
  },
  input: {
    width: '90%',
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 15,
    paddingHorizontal: 10,
    borderRadius: 5,
    fontSize: 16,
    textAlign: 'center',
  },
});