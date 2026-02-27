// Orcamento.tsx
import React, { useState, useRef } from 'react';
import Clientes, { Cliente } from './Clientes';
import Produtos, { Produto } from './Produtos';
import VendedorSelector, { Vendedor } from './VendedorSelector';
import { handlePrint } from './printUtils';
import './Css/index.css';

interface ProdutoOrcamento extends Produto {
  quantidade: number;
}

const Orcamento: React.FC<{ onSave: () => void }> = ({ onSave }) => {
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<ProdutoOrcamento[]>([]);
  const [editingProduct, setEditingProduct] = useState<Produto | null>(null);
  const [newPrice, setNewPrice] = useState<number | null>(null);
  const [selectedVendedor, setSelectedVendedor] = useState<Vendedor | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const handleClientSelect = (client: Cliente) => {
    setSelectedClient(client);
  };

  const handleCancelClientClick = () => {
    setSelectedClient(null);
    setSelectedProducts([]);
  };

  const handleAddProduct = (product: Produto) => {
    const existingProduct = selectedProducts.find((p) => p.DESC_PRO === product.DESC_PRO);
    if (existingProduct) {
      setSelectedProducts((prevProducts) =>
        prevProducts.map((p) =>
          p.DESC_PRO === product.DESC_PRO ? { ...p, quantidade: p.quantidade + 1 } : p
        )
      );
    } else {
      setSelectedProducts((prevProducts) => [...prevProducts, { ...product, quantidade: 1 }]);
    }
  };

  const handleRemoveProduct = (product: Produto) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.filter((p) => p.DESC_PRO !== product.DESC_PRO)
    );
  };

  const handleEditProduct = (product: Produto) => {
    setEditingProduct(product);
    setNewPrice(product.PRECO);
  };

  const handleSaveNewPrice = () => {
    if (editingProduct && newPrice !== null) {
      setSelectedProducts((prevProducts) =>
        prevProducts.map((p) =>
          p.DESC_PRO === editingProduct.DESC_PRO ? { ...p, PRECO: newPrice } : p
        )
      );
      setEditingProduct(null);
      setNewPrice(null);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSaveNewPrice();
    }
  };

  const handleIncreaseQuantity = (product: ProdutoOrcamento) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.map((p) =>
        p.DESC_PRO === product.DESC_PRO ? { ...p, quantidade: p.quantidade + 1 } : p
      )
    );
  };

  const handleQuantityChange = (product: ProdutoOrcamento, quantidade: number) => {
    setSelectedProducts((prevProducts) =>
      prevProducts.map((p) =>
        p.DESC_PRO === product.DESC_PRO ? { ...p, quantidade } : p
      )
    );
  };

  const getTotalItem = (product: ProdutoOrcamento) => {
    return product.PRECO * product.quantidade;
  };

  const totalSum = selectedProducts.reduce((total, prod) => total + getTotalItem(prod), 0);

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleVendedorSelect = (vendedor: Vendedor) => {
    setSelectedVendedor(vendedor);
  };

  const handleSave = () => {
    const idOrca = Math.floor(Math.random() * 100000);
    const orcamento = {
      COD_FILIAL: 1,
      EST_FILIAL: 1,
      CLI_ORCA: selectedClient?.COD_CLI,
      CLI_FILIAL: 1,
      CLIENTE: selectedClient?.NOME_CLI,
      CODVEND: selectedVendedor ? selectedVendedor.cod_vend : null,
      VEND_FILIAL: selectedVendedor?.EMPRESA,
      DATA_ORCA: new Date().toISOString().split('T')[0],
      VAL_PRODUTOS: totalSum,
      VALOR: totalSum,
      DESC_TOTAL_UNIT: 0,
      CODE_WEB: 'WEB001',
      DADOS: 'Web',
      STATUS: 1,
      SUB_TOTAL: totalSum,
      FRETE: 0,
      VALOR_FRETE: 0
    };

    const produtos = selectedProducts.map((product) => ({
      COD_FILIAL: 1,
      FILIAL_ORCA: 1,
      EST_FILIAL: product.ESTOQUE,
      FK_ID_DADOSPRO: product.FK_ID_DADOSPRO,
      FK_COD_FILIAL: 1,
      COD_PROD: product.COD_PRO,
      VALORLIQ: product.PRECO,
      DESCONTO: 0,
      DESC_UNITARIO: 0,
      DESC_RAT_UNITARIO: 0,
      QTD: product.quantidade,
      CUSTO: 0,
      PRECO_TABELA: product.PRECO,
      STATUS_VENDIDO: 1,
      VALOR_FRETE: 0
    }));

    console.log('Orçamento:', { orcamento, produtos });

    fetch('http://10.1.4.194:5070/inserir-orcamento', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ orcamento, produtos })
    })
      .then(response => response.json())
      .then(data => {
        console.log('Orçamento inserido com sucesso:', data);
        onSave(); // Chama a função para notificar que o orçamento foi salvo
      })
      .catch(error => {
        console.error('Erro ao inserir orçamento:', error);
      });
  };

  return (
    <div>
      <Clientes onSelectClient={handleClientSelect} onCancel={handleCancelClientClick} />

      {!selectedClient && <h2>Selecione um cliente</h2>}

      {selectedClient && (
        <div>
          <Produtos onAddProduct={handleAddProduct} />
          <h3>Produtos </h3>
          <ul>
            {selectedProducts.map((prod, index) => (
              <li key={index} className="product-item">
                <div className="product-info">
                  <span> Cod:{prod.COD_PRO} | {prod.DESC_PRO} | Preço: {formatPrice(prod.PRECO)}  | QTD: {prod.quantidade} </span>
                  <span> | Total: {formatPrice(getTotalItem(prod))} </span>
                </div>
                <span> Estoque: {prod.ESTOQUE}</span>
                <div className="product-buttons">
                  <button className="no-print" onClick={() => handleIncreaseQuantity(prod)}>+</button>
                  <button className="no-print" onClick={() => handleRemoveProduct(prod)}>Excluir</button>
                  <button className="no-print" onClick={() => handleEditProduct(prod)}>Alterar valor</button>
                  {editingProduct && editingProduct.DESC_PRO === prod.DESC_PRO && (
                    <span>
                      <input
                        type="number"
                        value={newPrice !== null ? newPrice : prod.PRECO}
                        onChange={(e) => setNewPrice(Number(e.target.value))}
                        onKeyPress={handleKeyPress}
                        style={{ marginLeft: '10px' }}
                      />
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <VendedorSelector onSelect={handleVendedorSelect} />
          {selectedVendedor && <h3>Vendedor Selecionado: {selectedVendedor.nome_vend}</h3>}
          <h3>Total: {formatPrice(totalSum)}</h3>
          <button className="no-print" onClick={handleSave}>Salvar</button>
          <button className="no-print" onClick={() => handlePrint(printRef)}>Imprimir</button>
        </div>
      )}

      <div ref={printRef} className="print-area">
        {selectedClient && (
          <div className="print-only">
            <h2>Cliente: {selectedClient.NOME_CLI}</h2>
            {selectedVendedor && <h3>Vendedor: {selectedVendedor.nome_vend}</h3>}
            <h4>Total: {formatPrice(totalSum)}</h4>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orcamento;
