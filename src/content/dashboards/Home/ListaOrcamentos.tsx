import React, { useEffect, useState } from 'react';
import './Css/ListaOrcamentos.css'; // Importando um arquivo CSS
import EditarOrcamento from './EditarOrcamento'; // Importa o componente de edição

interface Orcamento {
  ID_ORCA: number;
  CLI_ORCA: number;
  CLIENTE: string;
  DATA_ORCA: string;
  STATUS: string;
  VALOR: number;
  HORA: string;
  NOME_VEND: string;
  ITENS: Array<{ ID_ITEM: number; DESCRICAO: string; QUANTIDADE: number; VALOR: number }>;
}

const ListaOrcamentos: React.FC = () => {
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([]);
  const [filtros, setFiltros] = useState({
    cliente: '',
    data: '',
    id: '',
    vendedor: '',
    status: ''
  });
  const [orcamentoSelecionado, setOrcamentoSelecionado] = useState<Orcamento | null>(null);

  const buscarOrcamentos = () => {
    const query = new URLSearchParams(filtros).toString();
    const url = `http://localhost:5070/pesquisar-orcamentos?${query}`;
    console.log('Requisição para:', url);  // Adicionando o console.log aqui
    
    fetch(url)
      .then(response => {
        if (!response.ok) {
          throw new Error('Erro na requisição');
        }
        return response.json();
      })
      .then(data => {
        const dataLimite = new Date();
        dataLimite.setDate(dataLimite.getDate() - 7);
        const orcamentosFiltrados = data.filter((orc: Orcamento) => {
          const dataOrcamento = new Date(orc.DATA_ORCA);
          return dataOrcamento >= dataLimite;
        });
        const orcamentosOrdenados = orcamentosFiltrados.sort((a: Orcamento, b: Orcamento) => a.ID_ORCA - b.ID_ORCA);
        setOrcamentos(orcamentosOrdenados);
      })
      .catch(error => console.error('Erro ao buscar orçamentos:', error));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    buscarOrcamentos();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiltros({
      ...filtros,
      [e.target.name]: e.target.value
    });
  };

  const mapearStatus = (status: string): string => {
    const statusNum = Number(status);
    switch (statusNum) {
      case 1:
        return 'Orçamento';
      case 2:
        return 'Pedido';
      case 3:
        return 'Nota Fiscal';
      case 4:
        return 'Cancelado';
      default:
        return 'Desconhecido';
    }
  };

  useEffect(() => {
    buscarOrcamentos();
  }, []);

  return (
    <div className="container">
      {orcamentoSelecionado ? (
        <EditarOrcamento
          orcamento={orcamentoSelecionado}
          onCancel={() => setOrcamentoSelecionado(null)}
          onSave={(orcamentoAtualizado) => {
            // Lógica para salvar o orçamento no backend
            fetch(`http://10.1.4.194:5070/atualizar-orcamento/${orcamentoAtualizado.ID_ORCA}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(orcamentoAtualizado),
            })
              .then(response => {
                if (!response.ok) {
                  throw new Error('Erro ao atualizar orçamento');
                }
                return response.json();
              })
              .then(() => {
                setOrcamentoSelecionado(null);
                buscarOrcamentos(); // Atualiza a lista após a edição
              })
              .catch(error => console.error('Erro ao atualizar orçamento:', error));
          }}
        />
      ) : (
        <>
          <h2>Lista de Orçamentos</h2>
          <form className="filter-form" onSubmit={handleSubmit}>
            <input
              type="text"
              name="cliente"
              placeholder="Cliente"
              value={filtros.cliente}
              onChange={handleChange}
            />
            <input
              type="date"
              name="data"
              value={filtros.data}
              onChange={handleChange}
            />
            <input
              type="number"
              name="id"
              placeholder="ID Orçamento"
              value={filtros.id}
              onChange={handleChange}
            />
            <input
              type="text"
              name="vendedor"
              placeholder="Vendedor"
              value={filtros.vendedor}
              onChange={handleChange}
            />
            <input
              type="text"
              name="status"
              placeholder="Status"
              value={filtros.status}
              onChange={handleChange}
            />
            <button type="submit">Pesquisar</button>
          </form>
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>ID Orçamento</th>
                  <th>Cliente</th>
                  <th>Data</th>
                  <th>Situação</th>
                  <th>Valor</th>
                  <th>Hora</th>
                  <th>Vendedor</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {orcamentos.length > 0 ? (
                  orcamentos.map(orc => (
                    <tr key={orc.ID_ORCA}>
                      <td>{orc.ID_ORCA}</td>
                      <td>{orc.CLIENTE.trim()}</td>
                      <td>{new Date(orc.DATA_ORCA).toLocaleDateString('pt-BR')}</td>
                      <td>{mapearStatus(orc.STATUS)}</td>
                      <td>{orc.VALOR.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                      <td>{orc.HORA}</td>
                      <td>{orc.NOME_VEND.trim()}</td>
                      <td>
                        <button onClick={() => setOrcamentoSelecionado(orc)}>✏️ Editar</button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8}>Nenhum orçamento encontrado</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default ListaOrcamentos;
