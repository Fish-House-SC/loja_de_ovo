// ClientVendaScreen.js
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Alert, ActivityIndicator } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

// URL da API, precisa estar aqui para o fetch
const API_URL = 'https://script.google.com/macros/s/AKfycbxPYaMiVLVZrl0Le0HFTtjs8GQfz2o912L3_MPS_iSDvxnIrXoosz2yrbJqSeIIiXfR/exec';

export default function ClientVendaScreen() {
    const route = useRoute();
    const navigation = useNavigation();

    // Recebe o produto e os dados do cliente da tela anterior
    const { produto, clienteData } = route.params;

    const [quantidade, setQuantidade] = useState('1');
    const [loading, setLoading] = useState(false);

    // Lógica de venda
    const confirmarVenda = async () => {
        // Validações
        if (!produto || Number(quantidade) <= 0) {
            Alert.alert('Atenção', 'Selecione um produto e uma quantidade válida.');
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
            ID_Cliente: clienteData.ID,
            ID_Produto: produto.ID,
            Quantidade_Vendida: quantidadeVendidaOvos,
            Valor_Total: valorTotal,
        };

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

            // Após a venda, retorna para a tela anterior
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
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0000ff" />
                <Text>Processando a venda...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>Comprar</Text>
            <Text style={styles.produtoNome}>{produto.Produto}</Text>
            <Text style={styles.produtoInfo}>Preço: R$ {produto.Preco} (por caixa)</Text>
            <Text style={styles.produtoInfo}>Estoque: {produto.Quantidade} ovos</Text>
            
            <TextInput
                style={styles.input}
                placeholder="Quantidade de caixas"
                value={quantidade}
                onChangeText={setQuantidade}
                keyboardType="numeric"
            />
            
            <View style={styles.buttonContainer}>
                <Button title="Confirmar Venda" onPress={confirmarVenda} color="#28a745" />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    produtoNome: {
        fontSize: 20,
        marginBottom: 5,
    },
    produtoInfo: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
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
    buttonContainer: {
        width: '100%',
    },
});