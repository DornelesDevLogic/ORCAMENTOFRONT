import React, { useState, useEffect } from 'react';
import TextField from '@mui/material/TextField';
import './CSS/Produtos.css';

export interface ProdutoAgenda {
  COD_PRO: number;
  FK_ID_DADOSPRO: number;
  DESC_PRO: string;
  PRECO: number;
  ESTOQUE: number;
  quantidade: number;
  desconto: number;

}

interface ProdutosAgendaProps {
  onAddProduct: (product: ProdutoAgenda) => void;
  onUpdateProduct: (product: ProdutoAgenda) => void;
  onRemoveProduct: (productId: number) => void;
  onSelect: React.Dispatch<React.SetStateAction<ProdutoAgenda[]>>;
  produtos: ProdutoAgenda[]; // Adicione essa linha para que o componente receba os produtos
}

const ProdutosAgenda: React.FC<ProdutosAgendaProps> = ({ onAddProduct, onUpdateProduct, onRemoveProduct, onSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<ProdutoAgenda[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<ProdutoAgenda[]>([]);
  const [totalValue, setTotalValue] = useState(0);

  useEffect(() => {
    // Atualiza o valor total ao alterar produtos selecionados
    const total = selectedProducts.reduce((acc, prod) => acc + calculateTotalWithDiscount(prod), 0);
    setTotalValue(total);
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
    const existingProduct = selectedProducts.find((p) => p.COD_PRO === product.COD_PRO);
    if (existingProduct) {
      onUpdateProduct({ ...existingProduct, quantidade: existingProduct.quantidade + 1 });
    } else {
      const newProduct = { ...product, quantidade: 1, desconto: 0 };
      setSelectedProducts((prev) => [...prev, newProduct]);
      onAddProduct(newProduct);
    }
    setSearchTerm('');
    setProducts([]);

    onSelect([...selectedProducts, product]);
  };

  const handleRemoveProduct = (productId: number) => {
    setSelectedProducts((prev) => prev.filter((p) => p.COD_PRO !== productId));
    onRemoveProduct(productId);
  };

  const handleQuantityChange = (productId: number, quantidade: number) => {
    setSelectedProducts((prev) =>
      prev.map((p) => (p.COD_PRO === productId ? { ...p, quantidade } : p))
    );
    const product = selectedProducts.find((p) => p.COD_PRO === productId);
    if (product) onUpdateProduct({ ...product, quantidade });
  };

  const handleDescontoChange = (productId: number, desconto: number) => {
    setSelectedProducts((prev) =>
      prev.map((p) => (p.COD_PRO === productId ? { ...p, desconto } : p))
    );
    const product = selectedProducts.find((p) => p.COD_PRO === productId);
    if (product) onUpdateProduct({ ...product, desconto });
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
      <h3 style={{ marginLeft: '5px' }}>Selecione os Produtos</h3>
      <TextField
        style={{ marginLeft: '10px', width: 400, height: 50 }}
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

      <h3>Produtos Selecionados</h3>
      
      <ul>
  {selectedProducts.map((prod) => (
    <li key={prod.COD_PRO} className="selected-product-item">
      <div className="product-info">
        <div className="product-field code">Cod: {prod.COD_PRO}</div>
        <div className="product-field description">{prod.DESC_PRO}</div>
        <div className="product-field price">Preço: {formatPrice(prod.PRECO)}</div>
        <div className="product-field quantity">
          QTD:
          <input
            type="number"
            min="1"
            value={prod.quantidade}
            onChange={(e) => handleQuantityChange(prod.COD_PRO, Number(e.target.value))}
          />
        </div>
        <div className="product-field discount">
          Desconto(%):
          <input
            type="number"
            min="0"
            max="100"
            value={prod.desconto}
            onChange={(e) => handleDescontoChange(prod.COD_PRO, Number(e.target.value))}
          />
        </div>
        <div className="product-field total">
          Total: {formatPrice(calculateTotalWithDiscount(prod))}
        </div>
        <button onClick={() => handleRemoveProduct(prod.COD_PRO)} className="remove-button">Remover</button>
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

export default ProdutosAgenda;
