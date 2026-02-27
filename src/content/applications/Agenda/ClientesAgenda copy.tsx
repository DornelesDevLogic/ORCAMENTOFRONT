import React, { useState } from 'react';
import { TextField } from '@mui/material';
import './CSS/Clientes.css';
import _ from 'lodash';

type ClientesAgendaProps = {
  onClientSelect: (client: any) => void;
  onCancel: () => void;
};

// Define o tipo para os pets e clientes, se necessário
type Pet = {
  NOME_PET: string;
  PET_RACA: string;
  PET_ID: number;
};

type Cliente = {
  COD_CLI: number;
  NOME_CLI: string;
  ENDERE_CLI: string;
  NRO_ENDERECO_CLI: string;
  CEP_CLI: string;
  BAIRRO_CLI: string;
  CGC_CLI: string;
  FONE2_CLI: string | null;
  CELULAR: string;
  PETS: Pet[];
};

function ClientesAgenda({ onClientSelect, onCancel }: ClientesAgendaProps) {
  const [searchClient, setSearchClient] = useState('');
  const [searchPet, setSearchPet] = useState('');
  const [clients, setClients] = useState<Cliente[]>([]);
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);
  const [showClientForm, setShowClientForm] = useState(true);

  const handleSearchChange = async () => {
    if (searchClient.length > 1 || searchPet.length > 1) {
      try {
        const url = `http://10.1.4.194:5070/consultarClientePet?nome_cli=${searchClient.toUpperCase()}&nome_pet=${searchPet.toUpperCase()}`;
        const response = await fetch(url);
        const data = await response.json();
        setClients(data); // Atualiza a lista de clientes com o retorno do backend
      } catch (error) {
        console.error('Erro ao buscar clientes:', error);
      }
    } else {
      setClients([]); // Limpa a lista se a pesquisa for muito curta
    }
  };

  const handleClientSelect = (client: any) => {
    console.log('Cliente selecionado:', client);
    console.log('PET_ID recebido:', client.PET_ID);
    onClientSelect(client); // Envia o cliente selecionado para o componente pai
    setSelectedClient(client); // Armazena o cliente selecionado localmente
    setShowClientForm(false); // Esconde o formulário de pesquisa
    setSearchClient('');
    setSearchPet('');
    setClients([]);
  };

  const handleClearSelectedClient = () => {
    setSelectedClient(null);
    onClientSelect(null); // Reseta a seleção de cliente no componente pai
    setShowClientForm(true); // Mostra novamente o formulário de pesquisa
  };

  // Agrupa os clientes pelo código
  const groupedClients = _.groupBy(clients, 'COD_CLI');

  return (
    <div>
      {/* Exibe o cliente selecionado */}
      {!showClientForm && selectedClient && (
        <div>
          <p>
            Cliente: {selectedClient.COD_CLI} {selectedClient.NOME_CLI} | Fone: {selectedClient.FONE2_CLI} Cel: {selectedClient.CELULAR} | 
            Endereço: {selectedClient.ENDERE_CLI} {selectedClient.NRO_ENDERECO_CLI} | Pet: {selectedClient.PETS[0]?.NOME_PET} | 
            Raça: {selectedClient.PETS[0]?.PET_RACA} | PET_ID: {selectedClient.PETS[0]?.PET_ID}
            <button onClick={handleClearSelectedClient} style={{ marginLeft: '10px', color: 'red' }}>X</button>
          </p>
        </div>
      )}

      {/* Formulário de pesquisa de clientes */}
      {showClientForm && (
        <div className="client-form">
          <TextField
            className="textfield"
            label="Pesquisar por nome do cliente"
            variant="outlined"
            value={searchClient}
            onChange={(e) => {
              setSearchClient(e.target.value);
              handleSearchChange();
            }}
          />
          <TextField
            className="textfield"
            label="Pesquisar por nome do pet"
            variant="outlined"
            value={searchPet}
            onChange={(e) => {
              setSearchPet(e.target.value);
              handleSearchChange();
            }}
          />
          {clients.length > 0 && (
            <ul className="client-list">
              {Object.entries(groupedClients).map(([codCli, pets]) => {
                const petsArray = pets as any[]; // Cast para informar ao TypeScript que é uma array
                return (
                  <li key={codCli} style={{ paddingBottom: '10px', borderBottom: '1px solid #ddd' }}>
                    <strong>
                      {petsArray[0].NOME_CLI} | Código: {codCli}
                    </strong>
                    <ul>
                      {petsArray.map((pet) => (
                        <li
                          key={pet.PET_ID}
                          onClick={() => handleClientSelect({ ...petsArray[0], ...pet })}
                          style={{ cursor: 'pointer', padding: '5px 0' }}
                        >
                          Pet: {pet.NOME_PET} | Raça: {pet.PET_RACA} | PET_ID: {pet.PET_ID}
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default ClientesAgenda;
