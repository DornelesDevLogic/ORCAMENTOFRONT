import React, { useState, useEffect } from 'react';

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

interface EditarOrcamentoProps {
  orcamento: Orcamento;
  onCancel: () => void;
  onSave: (orcamento: Orcamento) => void;
}

const EditarOrcamento: React.FC<EditarOrcamentoProps> = ({ orcamento, onCancel, onSave }) => {
  const [orcamentoEditado, setOrcamentoEditado] = useState<Orcamento>(orcamento);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setOrcamentoEditado({
      ...orcamentoEditado,
      [name]: value,
    });
  };

  const handleItemChange = (index: number, key: string, value: string | number) => {
    const novosItens = [...orcamentoEditado.ITENS];
    novosItens[index] = { ...novosItens[index], [key]: value };
    setOrcamentoEditado({ ...orcamentoEditado, ITENS: novosItens });
  };

  const handleSave = () => {
    onSave(orcamentoEditado); // Passa o orçamento atualizado de volta para o componente pai
  };

  return (
    <div>
      <h2>Editar Orçamento</h2>

      <label>Cliente:</label>
      <input
        type="text"
        name="CLIENTE"
        value={orcamentoEditado.CLIENTE}
        onChange={handleInputChange}
      />

      <label>Valor Total:</label>
      <input
        type="number"
        name="VALOR"
        value={orcamentoEditado.VALOR}
        onChange={handleInputChange}
      />

      <h3>Itens</h3>
      {orcamentoEditado.ITENS.map((item, index) => (
        <div key={item.ID_ITEM}>
          <input
            type="text"
            value={item.DESCRICAO}
            onChange={(e) => handleItemChange(index, 'DESCRICAO', e.target.value)}
          />
          <input
            type="number"
            value={item.QUANTIDADE}
            onChange={(e) => handleItemChange(index, 'QUANTIDADE', Number(e.target.value))}
          />
          <input
            type="number"
            value={item.VALOR}
            onChange={(e) => handleItemChange(index, 'VALOR', Number(e.target.value))}
          />
        </div>
      ))}

      <button onClick={handleSave}>Salvar</button>
      <button onClick={onCancel}>Cancelar</button>
    </div>
  );
};

export default EditarOrcamento;
