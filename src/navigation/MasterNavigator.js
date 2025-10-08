// src/navigation/MasterNavigator.js
import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Button } from 'react-native';

import EstoqueScreen from '../app/EstoqueScreen';
import VendasScreen from '../app/VendasScreen';
import HistoricoVendasScreen from '../app/HistoricoVendasScreen';
import MovimentacaoEstoqueScreen from '../app/MovimentacaoEstoqueScreen';
import ControleEstoqueScreen from '../app/ControleEstoqueScreen';

// ... importe as outras telas do master

const Drawer = createDrawerNavigator();

export default function MasterNavigator({ logout }) {
  return (
    <Drawer.Navigator initialRouteName="Estoque">
      <Drawer.Screen 
        name="Estoque" 
        component={EstoqueScreen} 
      />
      <Drawer.Screen 
        name="Vendas" 
        component={VendasScreen} 
      />
      <Drawer.Screen 
        name="Historico Vendas" 
        component={HistoricoVendasScreen} 
      />
      <Drawer.Screen 
        name="Movimentação Estoque" 
        component={MovimentacaoEstoqueScreen} 
      />
      <Drawer.Screen 
        name="Controle Estoque" 
        component={ControleEstoqueScreen} 
      />
      {/* ... Adicione as outras telas do master aqui */}
      <Drawer.Screen 
        name="Sair"
        component={() => null}
        listeners={{ drawerItemPress: (e) => { e.preventDefault(); logout(); } }}
        options={{ title: 'Sair' }}
      />
    </Drawer.Navigator>
  );
}