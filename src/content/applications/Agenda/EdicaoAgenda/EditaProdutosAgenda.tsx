import React, { useState, useEffect } from 'react';
import TextField from '@mui/material/TextField';
import '../CSS/Produtos.css';
import { ProdutoAgenda } from '../ProdutosAgenda';

interface EditaProdutosAgendaProps {
  produtos: ProdutoAgenda[];
  onUpdate: (produtos: ProdutoAgenda[]) => void;
}

const EditaProdutosAgenda: React.FC<EditaProdutosAgendaProps> = ({ produtos, onUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<ProdutoAgenda[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<ProdutoAgenda[]>(produtos);
  const [totalValue, setTotalValue] = useState(0);

  // Sincroniza selectedProducts com produtos
  useEffect(() => {
    setSelectedProducts(produtos);
  }, [produtos]);

  // Atualiza o valor total sempre que selectedProducts mudar
  useEffect(() => {
    setTotalValue(selectedProducts.reduce((acc, prod) => acc + calculateTotalWithDiscount(prod), 0));
  }, [selectedProducts]);

  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toUpperCase();
    setSearchTerm(term);

    if (term.length > 3) {
      try {
        const response = await fetch(`http://10.1.4.194:5070/produtos?desc_pro=${term}`);
        const data: ProdutoAgenda[] = await response.json();
        setProducts(data);
      } catch (error) {
        console.error('Erro ao buscar produtos:', error);
      }
    } else {
      setProducts([]);
    }
  };

  const handleProductSelect = (product: ProdutoAgenda) => {
    const updatedProducts = [...selectedProducts, { ...product, quantidade: 1, desconto: 0 }];
    setSelectedProducts(updatedProducts);
    onUpdate(updatedProducts); // Notifica o componente pai
    setSearchTerm('');
    setProducts([]);
  };

  const handleRemoveProduct = (productId: number) => {
    const updatedProducts = selectedProducts.filter((p) => p.COD_PRO !== productId);
    setSelectedProducts(updatedProducts);
    onUpdate(updatedProducts); // Notifica o componente pai
  };

  const handleQuantityChange = (productId: number, quantidade: number) => {
    const updatedProducts = selectedProducts.map((p) =>
      p.COD_PRO === productId ? { ...p, quantidade } : p
    );
    setSelectedProducts(updatedProducts);
    onUpdate(updatedProducts); // Notifica o componente pai
  };

  const handleDescontoChange = (productId: number, desconto: number) => {
    const updatedProducts = selectedProducts.map((p) =>
      p.COD_PRO === productId ? { ...p, desconto } : p
    );
    setSelectedProducts(updatedProducts);
    onUpdate(updatedProducts); // Notifica o componente pai
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const calculateTotalWithDiscount = (product: ProdutoAgenda) => {
    const discountValue = product.PRECO * (product.desconto / 100);
    return (product.PRECO - discountValue) * product.quantidade;
  };

  return (
    <div>
      <h3>Produtos</h3>
      <TextField
        style={{ marginBottom: '10px', width: '100%' }}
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

      <ul>
        {selectedProducts.map((prod) => (
          <li key={prod.COD_PRO} className="selected-product-item">
            <div className="product-info">
              <span>Cod: {prod.COD_PRO} - {prod.DESC_PRO}</span>
              <span>Preço: {formatPrice(prod.PRECO)}</span>
              <input
                type="number"
                min="1"
                value={prod.quantidade}
                onChange={(e) => handleQuantityChange(prod.COD_PRO, Number(e.target.value))}
              />
              <input
                type="number"
                min="0"
                max="100"
                value={prod.desconto}
                onChange={(e) => handleDescontoChange(prod.COD_PRO, Number(e.target.value))}
              />
              <span>Total: {formatPrice(calculateTotalWithDiscount(prod))}</span>
              <button onClick={() => handleRemoveProduct(prod.COD_PRO)}>Remover</button>
            </div>
          </li>
        ))}
      </ul>

      <div className="total-value">
        <strong>Total Geral:</strong> {formatPrice(totalValue)}
      </div>
    </div>
  );
};

export default EditaProdutosAgenda;