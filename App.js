import 'react-native-gesture-handler';
import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { signOut } from 'firebase/auth'; // Importa a função de logout do Firebase

import EstoqueScreen from './EstoqueScreen';
import CadastroClienteScreen from './CadastroClienteScreen';
import VendasScreen from './VendasScreen';
import HistoricoVendasScreen from './HistoricoVendasScreen';
import ControleEstoqueScreen from './ControleEstoqueScreen';
import MovimentacaoEstoqueScreen from './MovimentacaoEstoqueScreen';
import LoginScreen from './LoginScreen';
import ProfileScreen from './ProfileScreen';
import ClientEstoqueScreen from './ClientEstoqueScreen';
import { auth } from './firebaseConfig'; // Importa a instância de autenticação do Firebase

const Drawer = createDrawerNavigator();

export default function App() {
  const [usuario, setUsuario] = useState(null);
  
  const handleLoginSuccess = (userData) => {
    setUsuario(userData);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth); // Desloga o usuário do Firebase
      setUsuario(null); // Limpa o estado do usuário
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };
  
  const renderDrawer = () => {
    if (!usuario) {
      return (
        <Drawer.Navigator initialRouteName="Login">
          <Drawer.Screen 
            name="Login" 
            component={(props) => <LoginScreen {...props} onLoginSuccess={handleLoginSuccess} />} 
            options={{ title: 'Login do Cliente' }} 
          />
          <Drawer.Screen 
            name="CadastroCliente" 
            component={CadastroClienteScreen} 
            options={{ title: 'Cadastrar Cliente' }} 
          />
        </Drawer.Navigator>
      );
    } else if (usuario.Role === 'master') {
      return (
        <Drawer.Navigator initialRouteName="Estoque">
          <Drawer.Screen 
            name="Estoque" 
            component={EstoqueScreen} 
            options={{ title: 'Estoque de Ovos' }} 
          />
          <Drawer.Screen 
            name="CadastroCliente" 
            component={CadastroClienteScreen} 
            options={{ title: 'Cadastrar Cliente' }} 
          />
          <Drawer.Screen 
            name="Vendas" 
            component={VendasScreen} 
            options={{ title: 'Registrar Venda' }} 
          />
          <Drawer.Screen 
            name="HistoricoVendas" 
            component={HistoricoVendasScreen} 
            options={{ title: 'Histórico de Vendas' }} 
          />
          <Drawer.Screen 
            name="ControleEstoque" 
            component={ControleEstoqueScreen} 
            options={{ title: 'Controle de Estoque' }} 
          />
          <Drawer.Screen 
            name="MovimentacaoEstoque" 
            component={MovimentacaoEstoqueScreen} 
            options={{ title: 'Histórico de Estoque' }} 
          />
          <Drawer.Screen
            name="Sair"
            component={() => null} // O componente pode ser nulo ou uma tela vazia
            options={{
              title: 'Sair',
              onPress: handleLogout,
            }}
          />
        </Drawer.Navigator>
      );
    } else { // Se o usuário for um cliente
      return (
        <Drawer.Navigator initialRouteName="ClientEstoque">
          <Drawer.Screen 
            name="ClientEstoque" 
            component={(props) => <ClientEstoqueScreen {...props} clienteData={usuario} />} 
            options={{ title: 'Estoque de Ovos' }} 
          />
          <Drawer.Screen 
            name="Profile" 
            component={(props) => <ProfileScreen {...props} clienteData={usuario} />} 
            options={{ title: 'Meu Perfil' }} 
          />
          <Drawer.Screen
            name="Sair"
            component={() => null}
            options={{
              title: 'Sair',
              onPress: handleLogout,
            }}
          />
        </Drawer.Navigator>
      );
    }
  };

  return (
    <NavigationContainer>
      {renderDrawer()}
    </NavigationContainer>
  );
}