import React, { useState } from 'react';
import { TextField, Button, IconButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import ClientesAgenda from './ClientesAgenda';
import TiposServico from './TiposServico';
import ProdutosAgenda, { ProdutoAgenda } from './ProdutosAgenda';
import VendedorSelector from './VendedorAgenda';
import ImprimirAgendamento from './ImprimirAgendamento'; // Importe o componente de impressão
import './CSS/FormularioAgenda.css';

interface FormularioAgendaProps {
  horario: Date;
  onClose: () => void;
  onSaveSuccess?: () => void; // Nova prop para callback de sucesso
}

interface TipoServico {
  descricao: string;
  duracao: number; // Agora duracao será um número para o cálculo de tempo
}

const FormularioAgenda: React.FC<FormularioAgendaProps> = ({
  horario,
  onClose
}) => {
  const [cliente, setCliente] = useState<{
    nome: string;
    BAIRRO_CLI: string;
    CEP_CLI: string;
    ENDERE_CLI: string;
    pet: string;
    COD_CLI: number;
    PET_ID: number;
    PET_RACA: string;
  } | null>(null);
  const [showClientesAgenda, setShowClientesAgenda] = useState(true);
  const [tipoServicoSelecionado, setTipoServicoSelecionado] =
    useState<TipoServico | null>(null);
  const [produtosSelecionados, setProdutosSelecionados] = useState<
    ProdutoAgenda[]
  >([]);
  const [vendedor, setVendedor] = useState<{
    NOME_VEND: string;
    COD_VEND: number;
  } | null>(null);

  const handleSave = () => {
    if (
      !cliente ||
      !tipoServicoSelecionado ||
      produtosSelecionados.length === 0 ||
      !vendedor
    ) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const ajustaParaHorarioLocal = (data: Date) => {
      const offset = data.getTimezoneOffset() * 60000;
      return new Date(data.getTime() - offset).toISOString().slice(0, -1);
    };

    const calculaDataPrevisao = (
      dataAgendamento: Date,
      duracao: number
    ): string => {
      const dataPrevisao = new Date(
        dataAgendamento.getTime() + duracao * 60 * 60 * 1000
      );
      dataPrevisao.setHours(dataPrevisao.getHours() - 3);
      return dataPrevisao.toISOString();
    };

    const jsonData = {
      orcamento: {
        COD_FILIAL: 1,
        EST_FILIAL: '1',
        CLI_ORCA: cliente.COD_CLI,
        ENDERECO_CONT: cliente.ENDERE_CLI,
        BAIRRO_CONT: cliente.BAIRRO_CLI,
        CEP_CONT: cliente.CEP_CLI,
        CLI_FILIAL: '1',
        CLIENTE: cliente.nome,
        PET_ID: cliente.PET_ID,
        NOME_ANIMAL: cliente.pet,
        CODVEND: vendedor.COD_VEND,
        VEND_FILIAL: '1',
        DATA_ORCA: new Date().toISOString().split('T')[0],
        VALOR: produtosSelecionados.reduce(
          (acc, produto) => acc + (produto.PRECO || 0),
          0
        ),
        DADOS: 'Detalhes do orçamento Gerado pelo Navegador',
        STATUS: '2',
        HORA: horario.toLocaleTimeString('pt-BR'),
        SITUACAO: 'RECEBIDO',
        VAL_PRODUTOS: produtosSelecionados.reduce(
          (acc, produto) => acc + (produto.PRECO || 0),
          0
        ),
        SUB_TOTAL: produtosSelecionados.reduce(
          (acc, produto) => acc + (produto.PRECO || 0),
          0
        ),
        DESC_TOTAL_UNIT: '0',
        PROFISSIONAL: vendedor.NOME_VEND,
        TIPO_SERVICO: tipoServicoSelecionado.descricao,
        DATA_AGENDAMENTO: ajustaParaHorarioLocal(horario),
        RACA: cliente.PET_RACA,
        DATA_PREVISAO: calculaDataPrevisao(
          horario,
          tipoServicoSelecionado.duracao
        ),
        DATA_PEDIDO: new Date().toISOString().split('T')[0],
        DATA_ENTREGA: calculaDataPrevisao(
          horario,
          tipoServicoSelecionado.duracao
        )
      },
      produtos: produtosSelecionados.map((produto) => ({
        COD_FILIAL: 1,
        FILIAL_ORCA: 1,
        EST_FILIAL: 1,
        FK_ID_DADOSPRO: produto.FK_ID_DADOSPRO,
        FK_COD_FILIAL: 1,
        COD_PROD: produto.COD_PRO,
        VALORLIQ: produto.PRECO || 0,
        DESCONTO: 0,
        DESC_UNITARIO: 0,
        DESC_RAT_UNITARIO: 0,
        QTD: produto.quantidade || 1,
        CUSTO: '0',
        STATUS_VENDIDO: 1,
        VALOR_FRETE: 0
      }))
    };

    console.log('JSON gerado:', JSON.stringify(jsonData, null, 2));

    fetch('http://localhost:5070/agenda-insert', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(jsonData)
    })
      .then((response) => response.json())
      .then((data) => {
        console.log('Sucesso:', data);
        alert('Agendamento salvo com sucesso!');
        window.location.reload(); // Recarrega a página inteira
        onClose();
      })
      .catch((error) => {
        console.error('Erro:', error);
        alert('Erro ao salvar agendamento. Tente novamente.');
      });
  };

  const handleTipoServicoSelect = (tipoServico: {
    descricao: string;
    duracao: string;
  }) => {
    console.log('Tipo de serviço selecionado:', tipoServico);
    setTipoServicoSelecionado({
      descricao: tipoServico.descricao,
      duracao: parseFloat(tipoServico.duracao)
    });
  };

  const handleClientSelect = (selectedClient: any) => {
    setCliente({
      nome: selectedClient.NOME_CLI,
      pet: selectedClient.NOME_PET,
      COD_CLI: selectedClient.COD_CLI,
      PET_ID: selectedClient.PET_ID,
      PET_RACA: selectedClient.PET_RACA,
      ENDERE_CLI: selectedClient.ENDERE_CLI,
      BAIRRO_CLI: selectedClient.BAIRRO_CLI,
      CEP_CLI: selectedClient.CEP_CLI
    });
    setShowClientesAgenda(false);
  };

  const produtosParaImpressao = produtosSelecionados.map((produto) => ({
    COD_PRO: produto.COD_PRO,
    desc_pro: produto.DESC_PRO || 'Sem descrição', // Use a propriedade correta
    PRECO: produto.PRECO,
    quantidade: produto.quantidade
  }));

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8
          }}
        >
          <CloseIcon />
        </IconButton>
        <h2>Preencher Orçamento</h2>
        <p>Horário Selecionado: {horario.toLocaleString()}</p>
        <div className="section-container">
          <div className="section-title">Clientes</div>
          {!showClientesAgenda && cliente ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: '10px'
              }}
            >
              <TextField
                label="Nome do Cliente"
                value={cliente.nome}
                variant="outlined"
                fullWidth
                InputProps={{
                  readOnly: true
                }}
                style={{ marginRight: '10px' }}
              />
              <TextField
                label="Nome do Pet"
                value={cliente.pet}
                variant="outlined"
                fullWidth
                InputProps={{
                  readOnly: true
                }}
                style={{ marginRight: '10px' }}
              />
              <IconButton
                onClick={() => setShowClientesAgenda(true)}
                color="primary"
              >
                <SearchIcon />
              </IconButton>
            </div>
          ) : (
            showClientesAgenda && (
              <ClientesAgenda
                onClientSelect={handleClientSelect}
                onCancel={() => setShowClientesAgenda(false)}
              />
            )
          )}
        </div>
        <div className="section-container">
          <div className="section-title">Tipo de Serviço</div>
          <TiposServico onSelect={handleTipoServicoSelect} />
        </div>
        <div className="section-container">
          <div className="section-title">Produtos</div>
          <ProdutosAgenda
            onAddProduct={(product) =>
              setProdutosSelecionados((prev) => [...prev, product])
            }
            onUpdateProduct={(product) => {
              setProdutosSelecionados((prev) =>
                prev.map((p) => (p.COD_PRO === product.COD_PRO ? product : p))
              );
            }}
            onRemoveProduct={(productId) => {
              setProdutosSelecionados((prev) =>
                prev.filter((p) => p.COD_PRO !== productId)
              );
            }}
            onSelect={setProdutosSelecionados}
            produtos={produtosSelecionados} // Passando a lista de produtos selecionados
          />
        </div>
        <div className="section-container">
          <div className="section-title">Vendedor</div>
          {vendedor ? (
            <TextField
              label="Nome do Vendedor"
              value={vendedor.NOME_VEND}
              variant="outlined"
              fullWidth
              InputProps={{
                readOnly: true
              }}
              style={{ marginBottom: '10px' }}
            />
          ) : (
            <VendedorSelector onSelect={setVendedor} />
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
        <Button variant="contained" color="primary" onClick={handleSave}>
          Salvar
        </Button>
        <Button variant="contained" color="secondary" onClick={onClose}>
          Cancelar
        </Button>
        <ImprimirAgendamento
          cliente={cliente}
          tipoServicoSelecionado={tipoServicoSelecionado}
          produtosSelecionados={produtosParaImpressao} // Use os produtos mapeados
          vendedor={vendedor}
          horario={horario}
        />
        </div>
      </div>
    </div>
  );
};

export default FormularioAgenda;