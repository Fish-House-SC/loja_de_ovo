
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Button, Alert, ActivityIndicator, TouchableOpacity, Modal, TextInput } from 'react-native';
import { Picker } from '@react-native-picker/picker';

const API_URL = 'https://script.google.com/macros/s/AKfycbxPYaMiVLVZrl0Le0HFTtjs8GQfz2o912L3_MPS_iSDvxnIrXoosz2yrbJqSeIIiXfR/exec';

const motivosEntrada = ['Ovos colocados', 'Volta para o estoque'];
const motivosSaida = ['Quebra', 'Doação', 'Perda', 'Consumo'];
const tipoMap = {
    'Entrada': 1,
    'Saída': 2
};

export default function ControleEstoqueScreen() {
  const [estoque, setEstoque] = useState([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [tipoMovimentacao, setTipoMovimentacao] = useState('');
  const [motivoSelecionado, setMotivoSelecionado] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const fetchEstoque = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}?sheet=Estoque`);
      const data = await response.json();
      
      const dadosCorrigidos = data.map(item => ({
        ...item,
        Quantidade: Number(item.Quantidade),
        Preco: Number(item.Preco),
      }));

      setEstoque(dadosCorrigidos);
      if (dadosCorrigidos.length > 0) {
        setProdutoSelecionado(dadosCorrigidos[0].ID);
        setMotivoSelecionado(motivosEntrada[0]);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível carregar os produtos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEstoque();
  }, []);

  const handleMovimentacao = (tipo) => {
    const produto = estoque.find(p => p.ID == produtoSelecionado);
    if (!produto || quantidade <= 0) {
      Alert.alert('Atenção', 'Selecione um produto e uma quantidade válida.');
      return;
    }
    
    if (tipo === 'Saída' && quantidade > produto.Quantidade) {
        Alert.alert('Atenção', 'Você não tem quantidade suficiente para remover.');
        return;
    }

    setTipoMovimentacao(tipo);
    setMotivoSelecionado((tipo === 'Entrada') ? motivosEntrada[0] : motivosSaida[0]);
    setIsModalVisible(true);
  };

  const confirmarMovimentacao = async () => {
    const produto = estoque.find(p => p.ID == produtoSelecionado);
    
    const movimentacaoData = {
      ID: new Date().getTime(),
      ID_Produto: produtoSelecionado,
      ID_Tipo: tipoMap[tipoMovimentacao],
      Quantidade: Number(quantidade),
      Motivo: motivoSelecionado
    };

    setIsModalVisible(false);
    setLoading(true);

    try {
      // Cria um novo objeto com a chave "data" para a API
      const dataToSend = { data: movimentacaoData };

      const response = await fetch(`${API_URL}?sheet=Movimentacao`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', // Adicionado para corrigir o "Failed to fetch"
        },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        throw new Error('Erro ao registrar a movimentação.');
      }
      
      await response.text();
      Alert.alert('Sucesso', `Movimentação de ${tipoMovimentacao} registrada!`);
      
      fetchEstoque();
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível registrar a movimentação.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>A carregar produtos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Controle de Estoque</Text>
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
        <Text>Nenhum produto em estoque.</Text>
      )}

      <Text style={styles.label}>Quantidade:</Text>
      <TextInput
        style={styles.input}
        placeholder={isFocused ? '' : 'Digite a quantidade'}
        value={quantidade}
        onChangeText={(text) => setQuantidade(text)}
        keyboardType="numeric"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      />

      <View style={styles.botoesAcaoContainer}>
        <Button
          title="Remover"
          onPress={() => handleMovimentacao('Saída')}
          color="#dc3545"
        />
        <Button
          title="Adicionar"
          onPress={() => handleMovimentacao('Entrada')}
          color="#28a745"
        />
      </View>

      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Motivo da {tipoMovimentacao}</Text>
            <Picker
              style={styles.pickerModal}
              selectedValue={motivoSelecionado}
              onValueChange={(itemValue) => setMotivoSelecionado(itemValue)}
            >
              {tipoMovimentacao === 'Entrada' ? 
                motivosEntrada.map(motivo => <Picker.Item key={motivo} label={motivo} value={motivo} />) :
                motivosSaida.map(motivo => <Picker.Item key={motivo} label={motivo} value={motivo} />)
              }
            </Picker>
            <View style={styles.modalButtons}>
              <Button title="Cancelar" onPress={() => setIsModalVisible(false)} color="#999" />
              <Button title="Confirmar" onPress={confirmarMovimentacao} color="#007bff" />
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
  botoesAcaoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
    marginTop: 20,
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
  pickerModal: {
    width: '100%',
    marginBottom: 10,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
  },
});
