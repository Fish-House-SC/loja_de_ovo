// src/navigation/ClientNavigator.js
import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';

import ClientEstoqueScreen from '../app/ClientEstoqueScreen';
import ProfileScreen from '../app/ProfileScreen';
import ClientVendaScreen from '../app/ClientVendaScreen';

const Drawer = createDrawerNavigator();

export default function ClientNavigator({ clienteData, logout }) {
  return (
    <Drawer.Navigator initialRouteName="ClientEstoque">
      <Drawer.Screen 
        name="ClientEstoque" 
        component={ClientEstoqueScreen} 
        initialParams={{ clienteData: clienteData }} 
      />
      <Drawer.Screen 
        name="Profile" 
        component={ProfileScreen} 
        initialParams={{ clienteData: clienteData }} 
      />
      <Drawer.Screen 
        name="Venda" 
        component={ClientVendaScreen} 
      />
      <Drawer.Screen
        name="Sair"
        component={() => null}
        listeners={{
          drawerItemPress: (e) => {
            e.preventDefault();
            logout();
          },
        }}
      />
    </Drawer.Navigator>
  );
}