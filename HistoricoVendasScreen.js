import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';

const API_URL = 'https://script.google.com/macros/s/AKfycbxPYaMiVLVZrl0Le0HFTtjs8GQfz2o912L3_MPS_iSDvxnIrXoosz2yrbJqSeIIiXfR/exec';

export default function HistoricoVendasScreen() {
  const [clientes, setClientes] = useState([]);
  const [vendas, setVendas] = useState([]);
  const [clienteSelecionado, setClienteSelecionado] = useState('');
  const [loading, setLoading] = useState(true);

  // Função para buscar clientes e as vendas do cliente selecionado
  const fetchData = async () => {
    try {
      setLoading(true);
      const clientesResponse = await fetch(`${API_URL}?sheet=Clientes`);
      const clientesData = await clientesResponse.json();
      setClientes(clientesData);

      // Define o primeiro cliente como selecionado por padrão
      if (clientesData.length > 0) {
        setClienteSelecionado(clientesData[0].ID);
        // Busca as vendas do primeiro cliente
        fetchVendas(clientesData[0].ID);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar os clientes.');
      setLoading(false);
    }
  };

  // Função para buscar as vendas de um cliente específico
  const fetchVendas = async (clienteId) => {
    try {
      setLoading(true);
      const vendasResponse = await fetch(`${API_URL}?sheet=Vendas&clienteId=${clienteId}`);
      const vendasData = await vendasResponse.json();
      setVendas(vendasData);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar as vendas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Recarrega as vendas sempre que um cliente é selecionado
  useEffect(() => {
    if (clienteSelecionado) {
      fetchVendas(clienteSelecionado);
    }
  }, [clienteSelecionado]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>A carregar dados...</Text>
      </View>
    );
  }

  const renderItem = ({ item }) => {
  const dataVenda = new Date(item.Data).toLocaleDateString('pt-BR');
  const horaVenda = new Date(item.Data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={styles.item}>
      <Text style={styles.vendaInfo}>Data: {dataVenda} às {horaVenda}</Text>
      <Text style={styles.vendaInfo}>Produto: {item.ProdutoNome}</Text>
      <Text style={styles.vendaInfo}>Quantidade: {item.Quantidade_Vendida}</Text>
      <Text style={styles.vendaInfo}>Valor Total: R$ {item.Valor_Total}</Text>
    </View>
  );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Histórico de Vendas</Text>
      <Text style={styles.label}>Selecione um Cliente:</Text>
      <Picker
        style={styles.picker}
        selectedValue={clienteSelecionado}
        onValueChange={(itemValue) => setClienteSelecionado(itemValue)}
      >
        {clientes.map(cliente => (
          <Picker.Item key={cliente.ID} label={cliente.Nome} value={cliente.ID} />
        ))}
      </Picker>

      {vendas.length > 0 ? (
        <FlatList
          data={vendas}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
        />
      ) : (
        <Text>Nenhuma venda encontrada para este cliente.</Text>
      )}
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
  },
  item: {
    backgroundColor: '#e6f3ff',
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    width: '90%',
  },
  vendaInfo: {
    fontSize: 16,
    marginBottom: 5,
  },
});