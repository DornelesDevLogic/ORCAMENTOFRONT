import React, { useEffect, useState } from 'react';
import { TextField, MenuItem } from '@mui/material';

interface TipoServico {
  ID: number;
  COD_FILIAL: number;
  DESCRICAO: string;
  DURACAO: string;
  tempo_duracao: string;
}



interface TiposServicoProps {
  onSelect: (tipoServico: { descricao: string; duracao: string; tempoDuracao: string }) => void; // Função chamada ao selecionar um tipo de serviço
  selectedValue?: string; // Tornar 'selectedValue' opcional
}

const TiposServico: React.FC<TiposServicoProps> = ({ selectedValue, onSelect }) => {
  const [tiposServico, setTiposServico] = useState<TipoServico[]>([]);
  const [tipoSelecionado, setTipoSelecionado] = useState(selectedValue);  // Inicializa com o selectedValue

  useEffect(() => {
    fetch('http://localhost:5070/api/tipos-servico')
      .then(response => response.json())
      .then(data => setTiposServico(data))
      .catch(error => console.error('Erro ao buscar tipos de serviço:', error));
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const descricao = event.target.value;
    const tipoServico = tiposServico.find((tipo) => tipo.DESCRICAO === descricao);
    if (tipoServico) {
      setTipoSelecionado(descricao);
      onSelect({ 
        descricao: tipoServico.DESCRICAO, 
        duracao: tipoServico.tempo_duracao,
        tempoDuracao: tipoServico.tempo_duracao });
    }
  };

  return (
    <TextField
      select
      label="Tipo de Serviço"
      value={tipoSelecionado}
      onChange={handleChange}
      variant="outlined"
      margin="normal"
      style={{ width: '47%' }}
    >
      {tiposServico.map((tipo) => (
        <MenuItem key={tipo.ID} value={tipo.DESCRICAO}>
          {tipo.DESCRICAO}
        </MenuItem>
      ))}
    </TextField>
  );
};

export default TiposServico;
