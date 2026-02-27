import React from 'react';

interface Cliente {
  nome: string;
  pet: string;
  ENDERE_CLI: string;
  BAIRRO_CLI: string;
  CEP_CLI: string;
}

interface TipoServico {
  descricao: string;
  duracao: number;
}

interface Produto {
  COD_PRO: number;
  desc_pro: string;
  PRECO: number;
  quantidade: number;
}

interface Vendedor {
  NOME_VEND: string;
}

interface ImprimirAgendamentoProps {
  cliente: Cliente | null;
  tipoServicoSelecionado: TipoServico | null;
  produtosSelecionados: Produto[];
  vendedor: Vendedor | null;
  horario: Date;
}

const ImprimirAgendamento: React.FC<ImprimirAgendamentoProps> = ({
  cliente,
  tipoServicoSelecionado,
  produtosSelecionados,
  vendedor,
  horario,
}) => {
  const handleImprimir = () => {
    if (!cliente || !tipoServicoSelecionado || produtosSelecionados.length === 0 || !vendedor) {
      alert('Por favor, preencha todos os campos obrigatórios antes de imprimir.');
      return;
    }

    const conteudoImpressao = `
     <html>
<head>
  <title>Impressão do Formulário</title>
  <style>
    body { 
      font-family: Arial, sans-serif; 
      font-size: 12px; 
      width: 80mm; 
      margin: 0; 
      padding: 0; 
      color: #333;
    }
    h2 { 
      font-size: 14px; 
      text-align: center; 
      margin: 10px 0; 
      background-color: #f8f8f8;
      padding: 5px;
      border-radius: 4px;
    }
    .section { 
      margin-bottom: 10px; 
    }
    .section-title { 
      font-weight: bold; 
      margin-bottom: 3px; 
      background-color: #f1f1f1;
      padding: 2px;
      border-radius: 3px;
    }
    .section-content { 
      margin-left: 10px; 
    }
    ul { 
      padding-left: 15px; 
      margin: 5px 0; 
    }
    li { 
      margin-bottom: 5px; 
    }
    p { 
      margin: 5px 0; 
    }
    .highlight { 
      color: #007BFF; 
    }
  </style>
</head>
<body>
  <h2>Dados do Agendamento</h2>
  <div class="section">
    <div class="section-title">Cliente</div>
    <div class="section-content">
      <p><strong>Nome:</strong> <span class="highlight">${cliente.nome}</span></p>
      <p><strong>Pet:</strong> <span class="highlight">${cliente.pet}</span></p>
      <p><strong>Endereço:</strong> <span class="highlight">${cliente.ENDERE_CLI}</span></p>
      <p><strong>Bairro:</strong> <span class="highlight">${cliente.BAIRRO_CLI}</span></p>
      <p><strong>CEP:</strong> <span class="highlight">${cliente.CEP_CLI}</span></p>
    </div>
  </div>
  <div class="section">
    <div class="section-title">Serviço</div>
    <div class="section-content">
      <p><strong>Descrição:</strong> <span class="highlight">${tipoServicoSelecionado.descricao}</span></p>
      <p><strong>Duração:</strong> <span class="highlight">${tipoServicoSelecionado.duracao} horas</span></p>
    </div>
  </div>
  <div class="section">
    <div class="section-title">Produtos</div>
    <div class="section-content">
      <ul>
        ${produtosSelecionados
          .map(
            (produto) => `
          <li>
            <strong>Produto:</strong> <span class="highlight">${produto.desc_pro}</span> | 
            <strong>Qtd:</strong> <span class="highlight">${produto.quantidade}</span> | 
            <strong>Preço:</strong> <span class="highlight">R$ ${produto.PRECO.toFixed(2)}</span>
          </li>
        `
          )
          .join('')}
      </ul>
    </div>
  </div>
  <div class="section">
    <div class="section-title">Vendedor</div>
    <div class="section-content">
      <p><strong>Nome:</strong> <span class="highlight">${vendedor.NOME_VEND}</span></p>
    </div>
  </div>
  <div class="section">
    <div class="section-title">Horário</div>
    <div class="section-content">
      <p><strong>Data e Hora:</strong> <span class="highlight">${horario.toLocaleString()}</span></p>
    </div>
  </div>
</body>
</html>

    `;

    const janelaImpressao = window.open('', '', 'width=80mm,height=297mm'); // Define o tamanho da janela
    janelaImpressao?.document.write(conteudoImpressao);
    janelaImpressao?.document.close();
    janelaImpressao?.print();
  };

  return (
    <button onClick={handleImprimir} style={{ marginLeft: '10px' }}>
      Imprimir
    </button>
  );
};

export default ImprimirAgendamento;