import React, { useState, useEffect } from 'react';
import ClientesAgenda from '../ClientesAgenda';
import TiposServico from '../TiposServico';
import VendedorSelector from '../VendedorAgenda';
import EditaProdutosAgenda from './EditaProdutosAgenda';
import { Button, TextField, Dialog } from '@mui/material';
import { Produto } from '../types';
import { ProdutoAgenda } from '../ProdutosAgenda';
import '../CSS/FormularioEditaAgenda.css';

interface Evento {
  idOrca?: number;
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
  totalvalue?: number;
}

interface FormularioEditaAgendaProps {
  idOrca: number;
  codFilial?: number;
  onClose: () => void;
}

const validarDatas = (dataInicio: string, dataFim: string): boolean => {
  if (dataInicio && dataFim) {
    const inicio = new Date(dataInicio);
    const fim = new Date(dataFim);
    return inicio <= fim;
  }
  return true; // Se uma das datas estiver vazia, não há erro
};

const FormularioEditaAgenda: React.FC<FormularioEditaAgendaProps> = ({
  idOrca,
  codFilial = 1,
  onClose
}) => {
  const [evento, setEvento] = useState<Evento>({
    cliente: '',
    pet: '',
    tipoServico: '',
    vendedor: '',
    dataInicio: '',
    dataFim: ''
  });

  const [produtos, setProdutos] = useState<ProdutoAgenda[]>([]);
  const [modalClienteAberto, setModalClienteAberto] = useState(false);
  const [modalServicoAberto, setModalServicoAberto] = useState(false);
  const [modalVendedorAberto, setModalVendedorAberto] = useState(false);
  const [erroData, setErroData] = useState<string | null>(null);

  useEffect(() => {
    fetch(`http://10.1.4.194:5070/get-agenda/${idOrca}?codFilial=${codFilial}`)
      .then((response) => response.json())
      .then((data) => {
        // Formata as datas para o formato esperado pelo input datetime-local
        const dataInicioFormatada = formatarDataParaInput(
          data.orcamento.DATA_PREVISAO
        );
        const dataFimFormatada = formatarDataParaInput(
          data.orcamento.DATA_ENTREGA
        );

        setEvento({
          idOrca: data.orcamento.ID_ORCA,
          cliente: data.orcamento.CLIENTE,
          ENDERECO_CONT: data.orcamento.ENDERECO_CONT,
          bairro: data.orcamento.BAIRRO_CONT,
          cep: data.orcamento.CEP_CONT,
          pet_id: data.orcamento.PET_ID,
          pet: data.orcamento.NOME_ANIMAL,
          tipoServico: data.orcamento.TIPO_SERVICO || '',
          CODVEND: data.orcamento.CODVEND,
          vendedor: data.orcamento.NOME_VEND,
          dataInicio: dataInicioFormatada, // Data formatada
          dataFim: dataFimFormatada, // Data formatada
          cli_orca: data.orcamento.CLI_ORCA
        });

        if (Array.isArray(data.produtos)) {
          setProdutos(
            data.produtos.map((produto) => convertToProdutoAgenda(produto))
          );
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
    desconto: 0
  });

  const formatarDataParaInput = (dataString: string) => {
    if (!dataString) return '';

    // Dividir a string recebida do backend "DD/MM/YYYY HH:mm:ss"
    const [dataParte, horaParte] = dataString.split(' ');
    const [dia, mes, ano] = dataParte.split('/');
    const [horas, minutos] = horaParte.split(':');

    return `${ano}-${mes}-${dia}T${horas}:${minutos}`;
  };

  const formatarDataParaBanco = (dataInput: string) => {
    if (!dataInput) return '';
    const [dataParte, horaParte] = dataInput.split('T');
    const [ano, mes, dia] = dataParte.split('-');
    const [horas, minutos] = horaParte.split(':');

    return `${dia}.${mes}.${ano} ${horas}:${minutos}`;
  };

  const handleUpdateProdutos = (produtosAtualizados: ProdutoAgenda[]) => {
    setProdutos(produtosAtualizados);
    console.log(
      'Produtos atualizados no FormularioEditaAgenda:',
      produtosAtualizados
    );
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
      petraca: clienteSelecionado.PET_RACA || 'Sem raça cadastrada'
    }));
    console.log('LOG do Cliente selecionado:', clienteSelecionado);
    setModalClienteAberto(false);
  };

  const handleVendedorSelecionado = (vendedorSelecionado: any) => {
    setEvento((prev) => ({
      ...prev,
      vendedor: vendedorSelecionado.NOME_VEND,
      CODVEND: vendedorSelecionado.COD_VEND
    }));
    setModalVendedorAberto(false);
  };

  const handleServicoSelecionado = (servicoSelecionado: any) => {
    if (servicoSelecionado && servicoSelecionado.descricao) {
      setEvento((prev) => ({
        ...prev,
        tipoServico: servicoSelecionado.descricao
      }));
    }
    setModalServicoAberto(false);
  };

  // Função para atualizar a data de início
  const handleDataInicioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const novaDataInicio = e.target.value;
    setEvento((prev) => ({
      ...prev,
      dataInicio: novaDataInicio
    }));

    if (!validarDatas(novaDataInicio, evento.dataFim)) {
      setErroData('A data inicial não pode ser maior que a data final.');
    } else {
      setErroData(null);
    }
  };

  // Função para atualizar a data de fim
  const handleDataFimChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const novaDataFim = e.target.value;
    setEvento((prev) => ({
      ...prev,
      dataFim: novaDataFim
    }));

    if (!validarDatas(evento.dataInicio, novaDataFim)) {
      setErroData('A data final não pode ser menor que a data inicial.');
    } else {
      setErroData(null);
    }
  };

  const gerarJsonParaEnvio = () => {
    const {
      ENDERECO_CONT,
      bairro,
      cep,
      cli_orca,
      cliente,
      pet,
      pet_id,
      CODVEND,
      tipoServico,
      vendedor,
      dataInicio,
      dataFim,
      petraca,
      totalvalue
    } = evento;

    return {
      orcamento: {
        COD_FILIAL: 1,
        EST_FILIAL: 1,
        CLI_ORCA: cli_orca,
        CLI_FILIAL: 1,
        CLIENTE: cliente,
        PET_ID: pet_id,
        NOME_ANIMAL: pet,
        ENDERECO_CONT: ENDERECO_CONT,
        BAIRRO_CONT: bairro,
        CEP_CONT: cep,
        CODVEND: CODVEND,
        VEND_FILIAL: 1,
        STATUS: '2',
        VALOR_TOTAL: totalvalue || 0,
        
        TIPO_SERVICO: tipoServico,
        RACA: petraca,
        
        DATA_ENTREGA: formatarDataParaBanco(evento.dataFim),
        DATA_ORCA: formatarDataParaBanco(evento.dataInicio),
        DATA_AGENDAMENTO: formatarDataParaBanco(evento.dataInicio),
        DATA_PREVISAO: formatarDataParaBanco(evento.dataInicio),
       
      },
      produtos: produtos.map((produto) => ({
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
  };

  const enviarDadosParaBackend = () => {
    if (!validarDatas(evento.dataInicio, evento.dataFim)) {
      setErroData('A data inicial não pode ser maior que a data final.');
      return;
    }
  
    fetch(`http://10.1.4.194:5070/agenda-Update/${idOrca}?codFilial=${codFilial}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(gerarJsonParaEnvio())
    })
      .then((response) => response.json())
      .then((data) => {
        console.log('Dados enviados com sucesso:', data);
        alert('Agenda atualizada com sucesso');
        window.location.reload(); // Recarrega a página
      })
      .catch((error) => {
        console.error('Erro ao enviar dados:', error);
        alert('Erro ao atualizar agenda');
      });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="buttons-container">
          <Button
            variant="contained"
            color="primary"
            onClick={enviarDadosParaBackend}
          >
            Salvar
          </Button>
          <Button variant="contained" color="secondary" onClick={onClose}>
            Voltar
          </Button>
        </div>

        <h2>Editar Agenda Nº: {idOrca} </h2>

        <div className="formulario">
          <div className="grupo-campos">
            <div className="campo">
              <label htmlFor="data-inicio">Data de Início:</label>
              <input
                type="datetime-local"
                id="data-inicio"
                value={evento.dataInicio} // Já está formatado no useEffect
                onChange={handleDataInicioChange}
              />
            </div>

            <div className="campo">
              <label htmlFor="data-fim">Data de Fim:</label>
              <input
                type="datetime-local"
                id="data-fim"
                value={evento.dataFim} // Já está formatado no useEffect
                onChange={handleDataFimChange}
              />
            </div>
            {erroData && (
              <p style={{ color: 'red', marginTop: '5px' }}>{erroData}</p>
            )}
          </div>
        </div>
        <br></br>
        <Button
          variant="outlined"
          color="primary"
          onClick={() => setModalClienteAberto(true)}
        >
          Alterar Cliente
        </Button>

        <div>
          <br />
          <TextField
            label="Cliente"
            value={evento.cliente}
            variant="outlined"
            fullWidth
            style={{ marginBottom: '10px' }}
          />
          <TextField
            label="Pet"
            value={evento.pet}
            variant="outlined"
            fullWidth
            style={{ marginBottom: '10px' }}
          />
        </div>

        <Button
          variant="outlined"
          color="primary"
          onClick={() => setModalServicoAberto(true)}
        >
          Alterar Tipo de Serviço
        </Button>

        <TextField
          label="Tipo de Serviço"
          value={evento.tipoServico}
          variant="outlined"
          fullWidth
          style={{ marginBottom: '10px', marginTop: '10px' }}
        />

        {/* Campos para editar data de início e fim */}

        <EditaProdutosAgenda
          produtos={produtos}
          onUpdate={handleUpdateProdutos}
        />

        <Button
          variant="outlined"
          color="primary"
          onClick={() => setModalVendedorAberto(true)}
          style={{ marginBottom: '10px', marginTop: '10px' }}
        >
          Alterar Vendedor
        </Button>

        <TextField
          label="Vendedor"
          value={evento.vendedor}
          variant="outlined"
          fullWidth
          style={{ marginBottom: '10px' }}
          InputProps={{
            readOnly: true
          }}
        />
      </div>

      <Dialog
        open={modalClienteAberto}
        onClose={() => setModalClienteAberto(false)}
        fullWidth
        maxWidth="sm"
      >
        <ClientesAgenda
          onClientSelect={handleClienteSelecionado}
          onCancel={() => setModalClienteAberto(false)}
        />
      </Dialog>

      <Dialog
        open={modalServicoAberto}
        onClose={() => setModalServicoAberto(false)}
        fullWidth
        maxWidth="sm"
      >
        <TiposServico onSelect={handleServicoSelecionado} />
      </Dialog>

      <Dialog
        open={modalVendedorAberto}
        onClose={() => setModalVendedorAberto(false)}
        fullWidth
        maxWidth="sm"
      >
        <VendedorSelector onSelect={handleVendedorSelecionado} />
      </Dialog>
    </div>
  );
};

export default FormularioEditaAgenda;
