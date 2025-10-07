import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert, Button } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useIsFocused } from '@react-navigation/native';

const API_URL = 'https://script.google.com/macros/s/AKfycbxPYaMiVLVZrl0Le0HFTtjs8GQfz2o912L3_MPS_iSDvxnIrXoosz2yrbJqSeIIiXfR/exec';

export default function EstoqueScreen() {
  const [estoque, setEstoque] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  const fetchEstoque = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}?sheet=Estoque`);
      if (!response.ok) {
        throw new Error(`Erro na rede! Status: ${response.status}`);
      }
      const textData = await response.text();
      const data = JSON.parse(textData);
      
      const dadosCorrigidos = data.map(item => ({
        ...item,
        Quantidade: Number(item.Quantidade),
        Preco: Number(item.Preco),
      }));

      if (Array.isArray(dadosCorrigidos)) {
        setEstoque(dadosCorrigidos);
      } else {
        throw new Error("Formato de dados inválido.");
      }
    } catch (error) {
      console.error("Erro na busca de dados:", error);
      Alert.alert('Erro', `Não foi possível carregar os dados do estoque.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchEstoque();
    }
  }, [isFocused]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>A carregar estoque...</Text>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text style={styles.produtoNome}>{item.Produto}</Text>
      <Text style={styles.produtoDesc}>{item.Descrição}</Text>
      <Text style={styles.produtoInfo}>Preço: R$ {item.Preco}</Text>
      <Text style={styles.produtoInfo}>Quantidade: {item.Quantidade}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.titulo}>Estoque de Ovos</Text>
        {estoque.length > 0 ? (
          <FlatList
            data={estoque}
            keyExtractor={(item, index) => item.ID.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
          />
        ) : (
          <Text>Nenhum produto em estoque.</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
    paddingBottom: 20,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 20,
  },
  item: {
    backgroundColor: '#f9f9f9',
    padding: 20,
    marginVertical: 8,
    borderRadius: 10,
    width: '100%',
  },
  produtoNome: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  produtoDesc: {
    fontSize: 14,
    color: '#666',
  },
  produtoInfo: {
    fontSize: 16,
    marginTop: 5,
  },
  buttonContainer: {
    marginTop: 20,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
});