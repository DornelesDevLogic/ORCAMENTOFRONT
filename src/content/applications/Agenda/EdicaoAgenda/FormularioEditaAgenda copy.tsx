import React, { useState, useEffect } from 'react';
import ClientesAgenda from '../ClientesAgenda';
import TiposServico from '../TiposServico';
import VendedorSelector from '../VendedorAgenda';
import EditaProdutosAgenda from './EditaProdutosAgenda';
import { Button, TextField, Dialog } from '@mui/material';
import { Produto } from '../types';
import { ProdutoAgenda } from '../ProdutosAgenda';

interface FormularioEditaAgendaProps {
  idOrca: number;
  codFilial?: number;
  onClose: () => void;
}

const FormularioEditaAgenda: React.FC<FormularioEditaAgendaProps> = ({ idOrca, codFilial = 1, onClose }) => {
  const [evento, setEvento] = useState<any>({
    cliente: '',
    pet: '',
    tipoServico: '',  // Inicializa com uma string vazia
    vendedor: '',
    dataInicio: '',
    dataFim: '',
  });

  const [produtos, setProdutos] = useState<ProdutoAgenda[]>([]);
  const [modalClienteAberto, setModalClienteAberto] = useState(false);
  const [modalServicoAberto, setModalServicoAberto] = useState(false);
  const [modalVendedorAberto, setModalVendedorAberto] = useState(false);

  useEffect(() => {
    // Faz a requisição para obter os dados da agenda
    fetch(`http://10.1.4.194:5070/get-agenda/${idOrca}?codFilial=${codFilial}`)
      .then((response) => response.json())
      .then((data) => {
        console.log('Dados recebidos:', data);

        setEvento({
          cliente: data.orcamento.CLIENTE,
          pet: data.orcamento.NOME_ANIMAL,
          tipoServico: data.orcamento.TIPO_SERVICO || '',  // Se não houver valor, usa uma string vazia
          vendedor: data.orcamento.NOME_VEND,
          dataInicio: data.orcamento.DATA_AGENDAMENTO,
          dataFim: data.orcamento.DATA_ENTREGA,
        });

        console.log('Tipo de Serviço recebido da API:', data.orcamento.TIPO_SERVICO); // Log para verificar o valor do tipo de serviço

        if (Array.isArray(data.produtos)) {
          setProdutos(data.produtos.map((produto) => convertToProdutoAgenda(produto)));
        }
      })
      .catch((error) => {
        console.error('Erro ao buscar dados:', error);
      });
  }, [idOrca, codFilial]);

  // Função para converter os dados do produto para o formato esperado
  const convertToProdutoAgenda = (produto: Produto): ProdutoAgenda => ({
    COD_PRO: Number(produto.COD_PROD),
    FK_ID_DADOSPRO: Number(produto.COD_PROD),
    DESC_PRO: produto.DESCPRO || 'Sem descrição',
    PRECO: Number(produto.VALORLIQ),
    ESTOQUE: 0,
    quantidade: Number(produto.QTD),
    desconto: 0,
  });

  // Função para atualizar os produtos no estado
  const handleUpdateProdutos = (produtosAtualizados: ProdutoAgenda[]) => {
    setProdutos(produtosAtualizados);
  };

  // Função para lidar com a seleção de cliente
  const handleClienteSelecionado = (clienteSelecionado: any) => {
    console.log('Cliente Selecionado:', clienteSelecionado);

    setEvento((prev) => ({
      ...prev,
      cliente: clienteSelecionado.NOME_CLI,
      pet: clienteSelecionado.NOME_PET || 'Sem pet cadastrado',
    }));

    setModalClienteAberto(false);
  };

  // Função para lidar com a seleção de vendedor
  const handleVendedorSelecionado = (vendedorSelecionado: any) => {
    console.log('Vendedor Selecionado:', vendedorSelecionado);

    setEvento((prev) => ({
      ...prev,
      vendedor: vendedorSelecionado.NOME_VEND, // Atualiza o nome do vendedor
    }));
    setModalVendedorAberto(false); // Fecha o modal de vendedor
  };

  // Função para lidar com a seleção de tipo de serviço
  const handleServicoSelecionado = (servicoSelecionado: any) => {
    console.log('Tipo de Serviço Selecionado:', servicoSelecionado); // Log para verificar o valor do tipo de serviço selecionado
  
    // Verificar se o campo descricao existe e é válido
    if (servicoSelecionado && servicoSelecionado.descricao) {
      setEvento((prev) => ({
        ...prev,
        tipoServico: servicoSelecionado.descricao, // Atualiza o tipo de serviço selecionado
      }));
      console.log('Tipo de Serviço Atualizado no estado:', servicoSelecionado.DESCRICAO); // Log para verificar o estado atualizado
    } else {
      console.log('Tipo de Serviço não selecionado corretamente. Descrição:', servicoSelecionado.DESCRICAO); // Log de erro
    }
  
    setModalServicoAberto(false); // Fecha o modal de tipo de serviço
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="buttons-container">
          <Button variant="contained" color="primary">
            Salvar
          </Button>
          <Button variant="contained" color="secondary" onClick={onClose}>
            Cancelar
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

        <TextField label="Data Início" value={evento.dataInicio} variant="outlined" fullWidth style={{ marginBottom: '10px' }} />
        <TextField label="Data Fim" value={evento.dataFim} variant="outlined" fullWidth style={{ marginBottom: '10px' }} />

        <EditaProdutosAgenda produtos={produtos} onUpdate={handleUpdateProdutos} />

        {/* Campo de Seleção de Vendedor */}
        <Button variant="outlined" color="primary" onClick={() => setModalVendedorAberto(true)} style={{ marginBottom: '10px', marginTop: '10px' }}>
          Alterar Vendedor
        </Button>

        <TextField
          label="Vendedor"
          value={evento.vendedor}  // Exibe o nome do vendedor
          variant="outlined"
          fullWidth
          style={{ marginBottom: '10px' }}
          InputProps={{
            readOnly: true,  // O campo é somente leitura, pois o vendedor é alterado via o selector
          }}
        />

        <div className="form-content">
          {/* O restante do conteúdo ficará rolando */}
        </div>
      </div>

      {/* Modal para alterar o cliente */}
      <Dialog open={modalClienteAberto} onClose={() => setModalClienteAberto(false)} fullWidth maxWidth="sm">
        <ClientesAgenda onClientSelect={handleClienteSelecionado} onCancel={() => setModalClienteAberto(false)} />
      </Dialog>

      {/* Modal para alterar o tipo de serviço */}
      <Dialog open={modalServicoAberto} onClose={() => setModalServicoAberto(false)} fullWidth maxWidth="sm">
        <TiposServico onSelect={handleServicoSelecionado} />
      </Dialog>

      {/* Modal para alterar o vendedor */}
      <Dialog open={modalVendedorAberto} onClose={() => setModalVendedorAberto(false)} fullWidth maxWidth="sm">
        <VendedorSelector onSelect={handleVendedorSelecionado} />
      </Dialog>
    </div>
  );
};

export default FormularioEditaAgenda;
