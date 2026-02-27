import React, { useState } from 'react';
import './Css/Clientes.css';
import { Button } from '@mui/material';
import TextField from '@mui/material/TextField';
import ListaOrcamentos from './ListaOrcamentos';

export interface Cliente {
  COD_CLI: string;
  NOME_CLI: string;
  FONE2_CLI: number;
  ENDERE_CLI: string;
  NRO_ENDERECO_CLI: number;
  CELULAR: number;
}

interface ClientesProps {
  onSelectClient: (client: Cliente) => void;
  onCancel: () => void;
  onNewOrcamento?: () => void; // Tornar opcional
}

const Clientes: React.FC<ClientesProps> = ({ onSelectClient, onCancel, onNewOrcamento }) => {
  const [showClientForm, setShowClientForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [clients, setClients] = useState<Cliente[]>([]);
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);
  const [numeroPedido, setNumeroPedido] = useState<number | null>(null);
  const [mostrarOrcamentos, setMostrarOrcamentos] = useState(false); // Começa oculto

  const handleInsertClientClick = async () => {
    setShowClientForm(true);
    setMostrarOrcamentos(false); // Mantém ListaOrcamentos oculto
    if (onNewOrcamento) {
      onNewOrcamento(); // Chamar a função ao clicar em "Novo orçamento"
    }
    try {
      const response = await fetch('http://10.1.4.194:5070/novo-id-orca');
      const data = await response.json();
      setNumeroPedido(data.novoIdOrca);
      console.log('Numero do Pedido:', data.novoIdOrca);
    } catch (error) {
      console.error('Erro ao obter novo ID_ORCA:', error);
    }
  };

  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toUpperCase();
    setSearchTerm(term);

    if (term.length > 3) {
      try {
        const response = await fetch(`http://10.1.4.194:5070/clientes?nome_cli=${term}`);
        const data: Cliente[] = await response.json();
        setClients(data);
      } catch (error) {
        console.error('Erro ao buscar clientes:', error);
      }
    } else {
      setClients([]);
    }
  };

  const handleClientSelect = (client: Cliente) => {
    onSelectClient(client);
    setSelectedClient(client);
    setShowClientForm(false);
    setSearchTerm('');
    setClients([]);
    setMostrarOrcamentos(false); // Esconde ListaOrcamentos quando um cliente é selecionado
  };

  const handleClearSelectedClient = () => {
    setSelectedClient(null);
    onSelectClient(null);
    setMostrarOrcamentos(true); // Mostra ListaOrcamentos novamente ao limpar o cliente selecionado
  };

  return (
    <div>
      <h1 style={{ marginLeft: '5px' }}></h1>

      {!showClientForm && (
        <>
          {numeroPedido && (
            <p style={{ marginLeft: '5px', marginTop: '10px' }}>Número: {numeroPedido}</p>
          )}
          {!selectedClient && (
            <Button style={{ marginLeft: '5px' }} variant="contained" color="success" onClick={handleInsertClientClick}>
              Novo orçamento
            </Button>
          )}

          {/* Renderiza ListaOrcamentos condicionalmente */}
          {mostrarOrcamentos && <ListaOrcamentos />}

          {selectedClient && (
            <>
              <p>
                Cliente: {selectedClient.COD_CLI} {selectedClient.NOME_CLI} | Fone: {selectedClient.FONE2_CLI} Cel: {selectedClient.CELULAR} | Endereço: {selectedClient.ENDERE_CLI} {selectedClient.NRO_ENDERECO_CLI}
                <button className="buttonAlert" onClick={handleClearSelectedClient}>X</button>
              </p>
            </>
          )}
        </>
      )}

      {showClientForm && (
        <div className="client-form">
          <h3 style={{ marginLeft: '5px' }}><label>Selecione o cliente</label></h3>
          <TextField
            style={{ marginLeft: '5px', marginBottom: '10px', width: 400, height: 50 }}
            id="search-products"
            label="Pesquisar por nome"
            variant="outlined"
            value={searchTerm}
            onChange={handleSearchChange}
          />
          {clients.length > 0 && (
            <ul className="client-list">
              {clients.map((cli) => (
                <li key={cli.COD_CLI} className="client-item" onClick={() => handleClientSelect(cli)}>
                  {cli.NOME_CLI} | Código: {cli.COD_CLI} | Telefone: {cli.FONE2_CLI} {cli.CELULAR} | Endereço: {cli.ENDERE_CLI}
                </li>
              ))}
            </ul>
          )}
          <div>
            <Button style={{ marginLeft: '5px', marginTop: '5px', marginBlockEnd:'500px' }} variant="contained" color="primary" onClick={onCancel}>Cancelar</Button>
            
          </div>
        </div>
      )}
    </div>
  );
};

export default Clientes;
