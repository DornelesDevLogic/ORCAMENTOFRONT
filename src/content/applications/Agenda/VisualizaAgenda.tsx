import React, { useState, useEffect } from 'react';
import { TextField, Button } from '@mui/material';
import './CSS/FormularioAgenda.css';

interface VisualizaAgendaProps {
  idOrca: number;
  onClose: () => void;
}

const VisualizaAgenda: React.FC<VisualizaAgendaProps> = ({ idOrca, onClose }) => {
  const [agenda, setAgenda] = useState<any>(null);
  const [fetchError, setFetchError] = useState(false);

  useEffect(() => {
    fetch(`http://10.1.4.194:5070/get-agenda/${idOrca}`)
      .then((response) => response.json())
      .then((data) => {
        setAgenda(data);
        setFetchError(false);
      })
      .catch((error) => {
        console.error('Erro ao buscar dados da agenda:', error);
        setFetchError(true);
      });
  }, [idOrca]);

  if (fetchError) {
    return <p style={{ color: 'red' }}>Erro ao carregar os dados da agenda. Verifique a conexão.</p>;
  }

  if (!agenda) {
    return <p>Carregando...</p>;
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Visualizar Agenda</h2>
        <div className="section-container">
          <div className="section-title">Cliente</div>
          <TextField
            label="Nome do Cliente"
            value={agenda.orcamento.CLIENTE}
            variant="outlined"
            fullWidth
            InputProps={{
              readOnly: true,
            }}
            style={{ marginBottom: '10px' }}
          />
          <TextField
            label="Nome do Pet"
            value={agenda.orcamento.NOME_ANIMAL}
            variant="outlined"
            fullWidth
            InputProps={{
              readOnly: true,
            }}
            style={{ marginBottom: '10px' }}
          />
        </div>
        <div className="section-container">
          <div className="section-title">Tipo de Serviço</div>
          <TextField
            label="Tipo de Serviço"
            value={agenda.orcamento.TIPO_SERVICO}
            variant="outlined"
            fullWidth
            InputProps={{
              readOnly: true,
            }}
            style={{ marginBottom: '10px' }}
          />
        </div>
        <div className="section-container">
          <div className="section-title">Produtos</div>
          {agenda.produtos.map((produto: any) => (
            <TextField
              key={produto.COD_PROD}
              label="Produto"
              value={`Código: ${produto.COD_PROD}, Quantidade: ${produto.QTD}, Valor: ${produto.VALORLIQ}`}
              variant="outlined"
              fullWidth
              InputProps={{
                readOnly: true,
              }}
              style={{ marginBottom: '10px' }}
            />
          ))}
        </div>
        <div className="section-container">
          <div className="section-title">Vendedor</div>
          <TextField
            label="Nome do Vendedor"
            value={agenda.orcamento.PROFISSIONAL}
            variant="outlined"
            fullWidth
            InputProps={{
              readOnly: true,
            }}
            style={{ marginBottom: '10px' }}
          />
        </div>
        <div className="section-container">
          <div className="section-title">Endereço</div>
          <TextField
            label="Endereço"
            value={agenda.orcamento.ENDERECO_CONT}
            variant="outlined"
            fullWidth
            InputProps={{
              readOnly: true,
            }}
            style={{ marginBottom: '10px' }}
          />
          <TextField
            label="CEP"
            value={agenda.orcamento.CEP_CONT}
            variant="outlined"
            fullWidth
            InputProps={{
              readOnly: true,
            }}
            style={{ marginBottom: '10px' }}
          />
        </div>
        <div className="section-container">
          <div className="section-title">Datas</div>
          <TextField
            label="Data de Agendamento"
            value={new Date(agenda.orcamento.DATA_AGENDAMENTO).toLocaleString()}
            variant="outlined"
            fullWidth
            InputProps={{
              readOnly: true,
            }}
            style={{ marginBottom: '10px' }}
          />
          <TextField
            label="Data de Entrega"
            value={new Date(agenda.orcamento.DATA_ENTREGA).toLocaleString()}
            variant="outlined"
            fullWidth
            InputProps={{
              readOnly: true,
            }}
            style={{ marginBottom: '10px' }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
          <Button variant="contained" color="secondary" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VisualizaAgenda;