import React, { useState, useRef } from 'react';
import Clientes, { Cliente } from './Clientes';
import Produtos, { Produto } from './Produtos';
import VendedorSelector, { Vendedor } from './VendedorSelector';
import { handlePrint } from './printUtils';
import ListaOrcamentos from './ListaOrcamentos';
import LoadingSpinner from './LoadingSpinner'; // Importando o LoadingSpinner
import './Css/index.css';

interface ProdutoOrcamento extends Produto {
  quantidade: number;
}

function DashboardCrypto() {
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<ProdutoOrcamento[]>([]);
  const [editingProduct, setEditingProduct] = useState<Produto | null>(null);
  const [newPrice, setNewPrice] = useState<number | null>(null);
  const [selectedVendedor, setSelectedVendedor] = useState<Vendedor | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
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
    setLoading(true); // Inicia o carregamento
    setSuccessMessage(''); // Reseta a mensagem de sucesso

    
      // Verifica se há produtos selecionados
  if (selectedProducts.length === 0) {
    setSuccessMessage('Erro: É necessário adicionar pelo menos um produto.');
    setLoading(false); // Para o carregamento
    return; // Impede a continuação
  }

  // Verifica se um vendedor foi selecionado
  if (!selectedVendedor) {
    setSuccessMessage('Erro: É necessário selecionar um vendedor.');
    setLoading(false); // Para o carregamento
    return; // Impede a continuação
  }

  const idOrca = Math.floor(Math.random() * 100000);
  const orcamento = {
    COD_FILIAL: 1,
    EST_FILIAL: 1,
    CLI_ORCA: selectedClient.COD_CLI,
    CLI_FILIAL: 1,
    CLIENTE: selectedClient.NOME_CLI,
    CODVEND: selectedVendedor ? selectedVendedor.cod_vend : null,
    VEND_FILIAL: selectedVendedor ? selectedVendedor.EMPRESA : null,
    DATA_ORCA: new Date().toISOString().split('T')[0],
    VAL_PRODUTOS: totalSum,
    VALOR: totalSum,
    DESC_TOTAL_UNIT: 0,
    CODE_WEB: 'WEB001',
    DADOS: 'Some additional data',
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
      setSuccessMessage('Orçamento salvo com sucesso!');

      // Recarregar a página imediatamente
      window.location.reload(); // Recarrega a página
    })
    .catch(error => {
      console.error('Erro ao inserir orçamento:', error);
      setSuccessMessage('Erro ao salvar o orçamento. Tente novamente.');
    })
    .finally(() => {
      setLoading(false);
    });
};

  return (
    <div>
      {/* Renderizar o componente Clientes */}
      <Clientes onSelectClient={handleClientSelect} onCancel={handleCancelClientClick} />

      {/* Condicionalmente renderizar ListaOrcamentos apenas se selectedClient for nulo */}
      {!selectedClient && <ListaOrcamentos />}

      {/* Renderizar os produtos e outras seções apenas se o cliente foi selecionado */}
      {selectedClient && (
        <div>
          {/* Exibir as informações de produtos, vendedor e o botão de salvar */}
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

          {loading ? ( // Mostrar o spinner durante o carregamento
            <LoadingSpinner />
                        
          ) : (
            <button className="no-print" onClick={handleSave}>
              {loading ? 'Salvando...' : 'Salvar'}
           
            </button>
            
          )}
          

          {successMessage && (
            <p className="success-message" style={{ color: 'green', fontWeight: 'bold' }}>
              {successMessage}
            </p>
          )}
          <button className="no-print" onClick={() => handlePrint(printRef)}>Imprimir</button>
        </div>
      )}
    </div>
  );
}

export default DashboardCrypto;
