// src/components/ProductCard.js
import React from 'react';
import { View, Text, Image, StyleSheet, Button } from 'react-native';

const ProductCard = ({ produto, onComprar }) => {
  return (
    <View style={styles.card}>
      <Image
        style={styles.image}
        source={{ uri: produto.Imagem_URL }}
      />
      
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  image: {
    width: 100,
    height: 100,
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
  },
  infoContainer: {
    flex: 1,
    padding: 15,
  },
  produtoNome: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  produtoDesc: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  produtoInfo: {
    fontSize: 16,
    marginBottom: 5,
  },
});

export default ProductCard;