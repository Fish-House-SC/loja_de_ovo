import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, Alert, Picker } from 'react-native';

const API_URL = 'https://script.google.com/macros/s/AKfycbxPYaMiVLVZrl0Le0HFTtjs8GQfz2o912L3_MPS_iSDvxnIrXoosz2yrbJqSeIIiXfR/exec';

export default function MovimentacaoEstoqueScreen() {
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [movimentacoesFiltradas, setMovimentacoesFiltradas] = useState([]);
  const [estoque, setEstoque] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [filtroTipo, setFiltroTipo] = useState('Todos');
  const [filtroProduto, setFiltroProduto] = useState('Todos');

  const fetchDados = async () => {
    try {
      setLoading(true);
      const [movResponse, estoqueResponse] = await Promise.all([
        fetch(`${API_URL}?sheet=Movimentacao`),
        fetch(`${API_URL}?sheet=Estoque`),
      ]);
      const movimentacoesData = await movResponse.json();
      const estoqueData = await estoqueResponse.json();

      const dadosComNomes = movimentacoesData.map(mov => {
        const produto = estoqueData.find(p => p.ID == mov.ID_Produto);
        return {
          ...mov,
          ProdutoNome: produto ? produto.Produto : 'Produto não encontrado'
        };
      });
      
      setMovimentacoes(dadosComNomes);
      setMovimentacoesFiltradas(dadosComNomes);
      setEstoque(estoqueData);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDados();
  }, []);

  const aplicarFiltros = () => {
    let dados = [...movimentacoes];
    
    if (filtroTipo !== 'Todos') {
      dados = dados.filter(mov => mov.Tipo.trim() === filtroTipo);
    }

    if (filtroProduto !== 'Todos') {
      dados = dados.filter(mov => mov.ID_Produto == filtroProduto);
    }
    
    setMovimentacoesFiltradas(dados);
  };

  useEffect(() => {
    aplicarFiltros();
  }, [filtroTipo, filtroProduto, movimentacoes]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>A carregar dados...</Text>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text style={styles.productName}>{item.ProdutoNome}</Text>
      <Text style={styles.dateText}>Data: {new Date(item.Data).toLocaleDateString('pt-BR')}</Text>
      <Text style={styles.quantityText}>Quantidade: {item.Quantidade}</Text>
      <Text style={styles.reasonText}>Motivo: {item.Motivo}</Text>
      <Text style={[styles.typeText, { color: item.Tipo.trim() === 'Entrada' ? '#28a745' : '#dc3545' }]}>Tipo: {item.Tipo}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Histórico de Estoque</Text>
      <View style={styles.filtrosContainer}>
        <Picker
          selectedValue={filtroTipo}
          style={styles.picker}
          onValueChange={(itemValue) => setFiltroTipo(itemValue)}
        >
          <Picker.Item label="Todos os Tipos" value="Todos" />
          <Picker.Item label="Entrada" value="Entrada" />
          <Picker.Item label="Saída" value="Saída" />
        </Picker>

        <Picker
          selectedValue={filtroProduto}
          style={styles.picker}
          onValueChange={(itemValue) => setFiltroProduto(itemValue)}
        >
          <Picker.Item label="Todos os Produtos" value="Todos" />
          {estoque.map(produto => (
            <Picker.Item key={produto.ID} label={produto.Produto} value={produto.ID} />
          ))}
        </Picker>
      </View>
      
      {movimentacoesFiltradas.length > 0 ? (
        <FlatList
          data={movimentacoesFiltradas}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <Text style={styles.nenhumEncontrado}>Nenhuma movimentação encontrada com este filtro.</Text>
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
  listContent: {
    paddingBottom: 20,
    width: '100%',
  },
  filtrosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  picker: {
    width: '48%',
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
  },
  item: {
    backgroundColor: '#e6f3ff',
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
  },
  typeText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quantityText: {
    fontSize: 16,
    color: '#333',
  },
  reasonText: {
    fontSize: 16,
    color: '#333',
    fontStyle: 'italic',
  },
  nenhumEncontrado: {
    marginTop: 20,
    fontSize: 16,
    color: '#999',
  },
});