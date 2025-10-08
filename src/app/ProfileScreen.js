import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useIsFocused, useRoute } from '@react-navigation/native'; // Adicione useRoute

const API_URL = 'https://script.google.com/macros/s/AKfycbxPYaMiVLVZrl0Le0HFTtjs8GQfz2o912L3_MPS_iSDvxnIrXoosz2yrbJqSeIIiXfR/exec';

// Receba as props "props" ou "route", e não "clienteData" diretamente
export default function ProfileScreen() { 
  const [historicoCompras, setHistoricoCompras] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();
  const route = useRoute();
  
  // Obtenha clienteData de route.params
  const { clienteData } = route.params || {};

  const fetchHistorico = async () => {
    if (!clienteData || !clienteData.ID) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}?sheet=Vendas&clienteId=${clienteData.ID}`);
      const vendasData = await response.json();
      setHistoricoCompras(vendasData);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar o histórico de compras.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchHistorico();
    }
  }, [isFocused]);

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text style={styles.infoText}>Data: {new Date(item.Data).toLocaleDateString('pt-BR')}</Text>
      <Text style={styles.infoText}>Produto ID: {item.ID_Produto}</Text>
      <Text style={styles.infoText}>Quantidade: {item.Quantidade_Vendida}</Text>
      <Text style={styles.infoText}>Valor Total: R$ {item.Valor_Total}</Text>
    </View>
  );

  if (!clienteData) {
    return (
      <View style={styles.container}>
        <Text style={styles.titulo}>Nenhum cliente logado.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Olá, {clienteData.Nome}</Text>
      <Text style={styles.subTitulo}>Seu Perfil</Text>
      <View style={styles.perfilInfo}>
        <Text style={styles.perfilText}>Email: {clienteData.Email}</Text>
        <Text style={styles.perfilText}>Telefone: {clienteData.Telefone}</Text>
        <Text style={styles.perfilText}>Morada: {clienteData.Morada}</Text>
      </View>
      
      <Text style={styles.subTitulo}>Histórico de Compras</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : historicoCompras.length > 0 ? (
        <FlatList
          data={historicoCompras}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <Text>Nenhuma compra encontrada.</Text>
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
    marginBottom: 10,
  },
  subTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  perfilInfo: {
    width: '100%',
    backgroundColor: '#f1f1f1',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  perfilText: {
    fontSize: 16,
    marginBottom: 5,
  },
  listContent: {
    paddingBottom: 20,
    width: '100%',
  },
  item: {
    backgroundColor: '#e6f3ff',
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    width: '100%',
  },
  infoText: {
    fontSize: 16,
    marginBottom: 5,
  },
});