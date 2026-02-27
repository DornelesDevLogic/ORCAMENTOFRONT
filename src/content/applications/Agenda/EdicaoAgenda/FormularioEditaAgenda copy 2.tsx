import React, { useState, useEffect } from 'react';
import ClientesAgenda from '../ClientesAgenda';
import TiposServico from '../TiposServico';
import VendedorSelector from '../VendedorAgenda';
import EditaProdutosAgenda from './EditaProdutosAgenda';
import { Button, TextField, Dialog } from '@mui/material';
import { Produto } from '../types';
import { ProdutoAgenda } from '../ProdutosAgenda';

interface Evento {
  cliente: string;
  pet: string;
  tipoServico: string;
  vendedor: string;
  dataInicio: string;
  dataFim: string;
  cli_orca?: number;
  cep?: string;
  ENDERECO_CONT?: string;
  bairro?: string;
  pet_id?: number;
  petraca?: string;
  CODVEND?: number;
}

interface FormularioEditaAgendaProps {
  idOrca: number;
  codFilial?: number;
  onClose: () => void;
}

const FormularioEditaAgenda: React.FC<FormularioEditaAgendaProps> = ({ idOrca, codFilial = 1, onClose }) => {
  const [evento, setEvento] = useState<Evento>({
    cliente: '',
    pet: '',
    tipoServico: '',
    vendedor: '',
    dataInicio: '',
    dataFim: '',
  });

  const [produtos, setProdutos] = useState<ProdutoAgenda[]>([]);
  const [modalClienteAberto, setModalClienteAberto] = useState(false);
  const [modalServicoAberto, setModalServicoAberto] = useState(false);
  const [modalVendedorAberto, setModalVendedorAberto] = useState(false);

  useEffect(() => {
    fetch(`http://10.1.4.194:5070/get-agenda/${idOrca}?codFilial=${codFilial}`)
      .then((response) => response.json())
      .then((data) => {
        setEvento({
          cliente: data.orcamento.CLIENTE,
          ENDERECO_CONT: data.orcamento.ENDERECO_CONT,
          bairro: data.orcamento.BAIRRO_CONT,
          cep: data.orcamento.CEP_CONT,
          pet_id: data.orcamento.PET_ID,
          pet: data.orcamento.NOME_ANIMAL,
          tipoServico: data.orcamento.TIPO_SERVICO || '',
          CODVEND: data.orcamento.CODVEND,
          vendedor: data.orcamento.NOME_VEND,
          dataInicio: data.orcamento.DATA_PREVISAO,
          dataFim: data.orcamento.DATA_ENTREGA,
          cli_orca: data.orcamento.CLI_ORCA,
        });

        if (Array.isArray(data.produtos)) {
          setProdutos(data.produtos.map((produto) => convertToProdutoAgenda(produto)));
        }
      })
      .catch((error) => {
        console.error('Erro ao buscar dados:', error);
      });
  }, [idOrca, codFilial]);

  const convertToProdutoAgenda = (produto: Produto): ProdutoAgenda => ({
    COD_PRO: Number(produto.COD_PROD),
    FK_ID_DADOSPRO: Number(produto.FK_ID_DADOSPRO),
    DESC_PRO: produto.DESCPRO || 'Sem descrição',
    PRECO: Number(produto.VALORLIQ),
    ESTOQUE: 0,
    quantidade: Number(produto.QTD),
    desconto: 0,
  });

  const handleUpdateProdutos = (produtosAtualizados: ProdutoAgenda[]) => {
    setProdutos(produtosAtualizados); // Atualiza o estado local
    console.log('Produtos atualizados no FormularioEditaAgenda:', produtosAtualizados); // Debug
  };

  const handleClienteSelecionado = (clienteSelecionado: any) => {
    setEvento((prev) => ({
      ...prev,
      cliente: clienteSelecionado.NOME_CLI,
      cli_orca: clienteSelecionado.COD_CLI,
      cep: clienteSelecionado.CEP_CLI || '',
      ENDERECO_CONT: clienteSelecionado.ENDERE_CLI || '',
      bairro: clienteSelecionado.BAIRRO_CLI || '',
      pet_id: clienteSelecionado.PET_ID || 0,
      pet: clienteSelecionado.NOME_PET || 'Sem pet cadastrado',
      petraca: clienteSelecionado.PET_RACA || 'Sem raça cadastrada',
    }));
    console.log('LOG do Cliente selecionado:', clienteSelecionado);
    setModalClienteAberto(false);
  };

  const handleVendedorSelecionado = (vendedorSelecionado: any) => {
    setEvento((prev) => ({
      ...prev,
      vendedor: vendedorSelecionado.NOME_VEND,
      CODVEND: vendedorSelecionado.COD_VEND,
    }));
    setModalVendedorAberto(false);
  };

  const handleServicoSelecionado = (servicoSelecionado: any) => {
    if (servicoSelecionado && servicoSelecionado.descricao) {
      setEvento((prev) => ({
        ...prev,
        tipoServico: servicoSelecionado.descricao,
      }));
    }
    setModalServicoAberto(false);
  };

  const gerarJsonParaEnvio = () => {
    const { ENDERECO_CONT, bairro, cep, cli_orca, cliente, pet, pet_id, CODVEND, tipoServico, vendedor, dataInicio, dataFim, petraca } = evento;

    return {
      orcamento: {
        COD_FILIAL: 1,
        EST_FILIAL: 1,
        CLI_ORCA: cli_orca,
        CLI_FILIAL: 1,
        CLIENTE: cliente,
        ENDERECO_CONT: ENDERECO_CONT,
        BAIRRO_CONT: bairro,
        CEP_CONT: cep,
        CODVEND: CODVEND,
        VEND_FILIAL: 1,
        STATUS: '2',
        NOME_ANIMAL: pet,
        TIPO_SERVICO: tipoServico,
        RACA: petraca,
        DATA_ENTREGA: dataFim,
        DATA_ORCA: dataInicio,
        DATA_AGENDAMENTO: dataInicio,
        DATA_PREVISAO: dataInicio,
        PET_ID: pet_id,
      },
      produtos: produtos.map((produto) => ({
       // id_prodorca:idOrca,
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
        VALOR_FRETE: 0,
      })),
    };
  };

  const enviarDadosParaBackend = () => {
    console.log('Estado atual do evento:', evento); // Debug
    console.log('Produtos no estado:', produtos); // Debug
    const dadosAtualizados = gerarJsonParaEnvio();
    console.log('JSON gerado para envio:', JSON.stringify(dadosAtualizados, null, 2));

    fetch(`http://10.1.4.194:5070/agenda-Update/${idOrca}?codFilial=${codFilial}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dadosAtualizados),
    })
      .then(response => response.json())
      .then(data => {
        console.log('Dados enviados com sucesso:', data);
        alert('Agenda atualizada com sucesso');
      })
      .catch(error => {
        console.error('Erro ao enviar dados:', error);
        alert('Erro ao atualizar agenda');
      });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="buttons-container">
          <Button variant="contained" color="primary" onClick={enviarDadosParaBackend}>
            Salvar
          </Button>
          <Button variant="contained" color="secondary" onClick={onClose}>
            Voltar
          </Button>
        </div>

        <h2>Editar Agenda</h2>

        <Button variant="outlined" color="primary" onClick={() => setModalClienteAberto(true)}>
          Alterar Cliente
        </Button>

        <div>
          <br />
          <TextField label="Cliente" value={evento.cliente} variant="outlined" fullWidth style={{ marginBottom: '10px' }} />
          <TextField label="Pet" value={evento.pet} variant="outlined" fullWidth style={{ marginBottom: '10px' }} />
        </div>

        <Button variant="outlined" color="primary" onClick={() => setModalServicoAberto(true)}>
          Alterar Tipo de Serviço
        </Button>

        <TextField label="Tipo de Serviço" value={evento.tipoServico} variant="outlined" fullWidth style={{ marginBottom: '10px', marginTop: '10px' }} />

        <TextField label="Data Início (Data previsa no banco)" value={evento.dataInicio} variant="outlined" fullWidth style={{ marginBottom: '10px' }} />
        <TextField label="Data Fim (Data entrega no banco)" value={evento.dataFim} variant="outlined" fullWidth style={{ marginBottom: '10px' }} />

        <EditaProdutosAgenda produtos={produtos} onUpdate={handleUpdateProdutos} />

        <Button variant="outlined" color="primary" onClick={() => setModalVendedorAberto(true)} style={{ marginBottom: '10px', marginTop: '10px' }}>
          Alterar Vendedor
        </Button>

        <TextField
          label="Vendedor"
          value={evento.vendedor}
          variant="outlined"
          fullWidth
          style={{ marginBottom: '10px' }}
          InputProps={{
            readOnly: true,
          }}
        />
      </div>

      <Dialog open={modalClienteAberto} onClose={() => setModalClienteAberto(false)} fullWidth maxWidth="sm">
        <ClientesAgenda onClientSelect={handleClienteSelecionado} onCancel={() => setModalClienteAberto(false)} />
      </Dialog>

      <Dialog open={modalServicoAberto} onClose={() => setModalServicoAberto(false)} fullWidth maxWidth="sm">
        <TiposServico onSelect={handleServicoSelecionado} />
      </Dialog>

      <Dialog open={modalVendedorAberto} onClose={() => setModalVendedorAberto(false)} fullWidth maxWidth="sm">
        <VendedorSelector onSelect={handleVendedorSelecionado} />
      </Dialog>
    </div>
  );
};

export default FormularioEditaAgenda;