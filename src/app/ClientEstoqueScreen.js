import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert, Button, Modal, TextInput, TouchableOpacity } from 'react-native';
import { useIsFocused, useNavigation, useRoute } from '@react-navigation/native';

// Importe o novo componente ProductCard
import ProductCard from '../components/ProductCard';

const API_URL = 'https://script.google.com/macros/s/AKfycbxPYaMiVLVZrl0Le0HFTtjs8GQfz2o912L3_MPS_iSDvxnIrXoosz2yrbJqSeIIiXfR/exec';

export default function ClientEstoqueScreen() {
  const [estoque, setEstoque] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const route = useRoute();

  const { clienteData } = route.params || {};
  
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [quantidade, setQuantidade] = useState('1');

  useEffect(() => {
    console.log('📦 Parâmetros recebidos:', route.params);
  }, []);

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
        Ovos_Por_Unidade: Number(item.Ovos_Por_Unidade),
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

  const handleComprar = (produto) => {
    setProdutoSelecionado(produto);
    setIsModalVisible(true);
  };

  const confirmarCompra = async (produto) => {
    if (!produto || Number(quantidade) <= 0) {
      Alert.alert('Atenção', 'Selecione um produto e uma quantidade válida.');
      return;
    }
    
    const quantidadeDeCaixas = Number(quantidade);
    const quantidadeVendidaOvos = quantidadeDeCaixas * produto.Ovos_Por_Unidade;

    if (quantidadeVendidaOvos > produto.Quantidade) {
      Alert.alert('Atenção', `Não há quantidade suficiente em estoque! Disponível: ${produtoSelecionado.Quantidade}`);
      return;
    }

    const valorTotal = produto.Preco * quantidadeDeCaixas;
    const vendaData = {
      ID: new Date().getTime(),
      Data: new Date().toLocaleDateString('pt-BR'),
      ID_Cliente: clienteData.ID,
      ID_Produto: produto.ID,
      Quantidade_Vendida: quantidadeVendidaOvos,
      Valor_Total: valorTotal,
    };

    setIsModalVisible(false);
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}?sheet=Vendas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(vendaData),
      });

      if (!response.ok) {
        throw new Error('Erro ao registrar a venda.');
      }
      await response.text();
      Alert.alert('Sucesso', 'Venda registrada com sucesso!');
      fetchEstoque();
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível registrar a venda.');
    } finally {
      setLoading(false);
    }
  };

  /*const renderItem = ({ item }) => (
    <ProductCard produto={item} onComprar={handleComprar} />
  );*/

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text style={styles.produtoNome}>{item.Produto}</Text>
      <Text style={styles.produtoDesc}>{item.Descrição}</Text>
      <Text style={styles.produtoInfo}>Preço: R$ {item.Preco} (por caixa)</Text>
      <Text style={styles.produtoInfo}>Estoque: {item.Quantidade} ovos</Text>
      <Button
        title="Comprar"
        onPress={() => handleComprar(item)}
        color="#28a745"
      />
    </View>
  );

  return (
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

      {/* Modal de compra */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Comprar {produtoSelecionado?.Produto}</Text>
            <TextInput
              style={styles.input}
              placeholder="Quantidade de caixas"
              value={quantidade}
              onChangeText={text => setQuantidade(text)}
              keyboardType="numeric"
            />
            <View style={styles.modalButtons}>
              <Button title="Cancelar" onPress={() => setIsModalVisible(false)} color="#999" />
              <Button 
                title="Confirmar" 
                onPress={() => confirmarCompra(produtoSelecionado)} // Removido o argumento aqui
                color="#007bff" />
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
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
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  input: {
    width: '100%',
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 15,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
  },
});