import React, { useState } from 'react';
import './Css/Produtos.css';
import TextField from '@mui/material/TextField';

export interface Produto {
  DESC_PRO: string;
  PRECO: number;
  ESTOQUE: number;
  COD_PRO:number;
  FK_ID_DADOSPRO:number;
}

interface ProdutosProps {
  onAddProduct: (product: Produto) => void;
}

const Produtos: React.FC<ProdutosProps> = ({ onAddProduct }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<Produto[]>([]);

  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toUpperCase();
    
    setSearchTerm(term);

    if (term.length > 3) {
      try {
        const response = await fetch(`http://10.1.4.194:5070/produtos?desc_pro=${term}`);
        const data: Produto[] = await response.json();
        setProducts(data);
      } catch (error) {
        console.error('Erro ao buscar produtos:', error);
      }
    } else {
      setProducts([]);
    }
  };

  const handleProductSelect = (product: Produto) => {
    onAddProduct(product);
    setSearchTerm('');
    setProducts([]);
  };

 

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  return (
    <div>
    <h3 style={{ marginLeft: '5px' }}>Selecione os Produtos</h3>

    <TextField 
      style={{ marginLeft: '10px',width: 400, height: 50}}
      id="search-products"
      label="Pesquisar por descrição"
      variant="outlined"
      value={searchTerm}
      onChange={handleSearchChange}
      
    />

    {products.length > 0 && (
      <ul className="product-list">
        {products.map((prod, index) => (
          <li key={index} className="product-item" onClick={() => handleProductSelect(prod)}>
            Cod:{prod.COD_PRO} | {prod.DESC_PRO} | Preço: {formatPrice(prod.PRECO)} | Estoque: {prod.ESTOQUE}
          </li>
        ))}
      </ul>
    )}
  </div>
  );
};

export default Produtos;
