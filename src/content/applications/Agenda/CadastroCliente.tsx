import React, { useState } from 'react';
import { TextField, Button, Grid, Typography, Select, MenuItem, InputLabel, FormControl } from '@mui/material';
import InputMask from 'react-input-mask';

interface CadastroClienteProps {
  onBack?: () => void;
  onSaveSuccess?: (client: any) => void;
}

const CadastroCliente: React.FC<CadastroClienteProps> = ({ onBack, onSaveSuccess }) => {
  const [nomeCli, setNomeCli] = useState('');
  const [endereCli, setEndereCli] = useState('');
  const [bairroCli, setBairroCli] = useState('');
  const [cidadeCli, setCidadeCli] = useState('');
  const [ufCli, setUfCli] = useState('');
  const [pessoa, setPessoa] = useState('F');
  const [cgcCli, setCgcCli] = useState('');
  const [email, setEmail] = useState('');
  const [cepCli, setCepCli] = useState('');
  const [complemento_ender_cli, setComplemento_ender_cli] = useState('');
  const [nro_endereco_cli, setNro_endereco_cli] = useState('');
  const [celular, setCelular] = useState('');
  const [fone2Cli, setFone2Cli] = useState('');
  const [cgcCliError, setCgcCliError] = useState(false);

  // Animal state
  const [nomePet, setNomePet] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [sexo, setSexo] = useState('M');
  const [castrado, setCastrado] = useState('S');
  const [obs, setObs] = useState('');
  const [racaId, setRacaId] = useState('1');
  const [especieId, setEspecieId] = useState('2');
  const [cor, setCor] = useState('');
  const [peso, setPeso] = useState('');

  const formatPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, ''); // Remove non-digits
    const match = cleaned.match(/^(\d{2})(\d{1})(\d{4})(\d{4})$/); // (XX)X XXXX-XXXX
    const match2 = cleaned.match(/^(\d{2})(\d{4})(\d{4})$/); // (XX)XXXX-XXXX

    if (match) {
      return `(${match[1]})${match[2]} ${match[3]}-${match[4]}`;
    }
    if (match2) {
      return `(${match2[1]})${match2[2]}-${match2[3]}`;
    }
    return value;
  };

  const handleCepBlur = async () => {
    const cep = cepCli.replace(/\D/g, ''); // Remove non-digits
    if (cep.length === 8) {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();
        if (!data.erro) {
          setEndereCli(data.logradouro.toUpperCase());
          setBairroCli(data.bairro.toUpperCase());
          setCidadeCli(data.localidade.toUpperCase());
          setUfCli(data.uf.toUpperCase());
          setComplemento_ender_cli(data.complemento.toUpperCase());
        } else {
          alert('CEP não encontrado.');
        }
      } catch (error) {
        console.error('Erro ao buscar CEP:', error);
        alert('Erro ao buscar CEP. Verifique sua conexão.');
      }
    }
  };

  const handleCadastro = async () => {
    const animalData = {
      NOME: nomePet,
      DATANASCIMENTO: dataNascimento ? new Date(dataNascimento).toISOString() : null,
      SEXO: sexo,
      CASTRADO: castrado,
      OBS: obs,
      PET_FK_ID_RACA: Number(racaId),
      PET_FK_IDESPECIE: Number(especieId),
      COR: cor,
      PESO: Number(peso),
    };

    const clientData = {
      NOME_CLI: nomeCli,
      ENDERE_CLI: endereCli,
      BAIRRO_CLI: bairroCli,
      CIDADE_CLI: cidadeCli,
      UF_CLI: ufCli,
      PESSOA: pessoa,
      CGC_CLI: cgcCli.replace(/\D/g, ''),
      EMAIL: email,
      CEP_CLI: cepCli,
      complemento_ender_cli: complemento_ender_cli,
      NRO_ENDERECO_CLI: nro_endereco_cli,
      CELULAR: celular,
      FONE2_CLI: fone2Cli,
      animal: animalData,
    };

    try {
      const response = await fetch('http://10.1.4.194:5070/clientes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(clientData),
      });

      if (response.ok) {
        const newClientInfo = await response.json();
        alert('Cliente e pet cadastrados com sucesso!');
        setCgcCliError(false); // Reset error on success

        if (onSaveSuccess && newClientInfo.cod_cli) {
          const { animal, ...clientFields } = clientData;
          const clientWithPet = {
            ...clientFields,
            COD_CLI: newClientInfo.cod_cli,
            PET_ID: newClientInfo.pet_id,
            NOME_PET: nomePet,
            PET_RACA: '', // Raça e espécie não estão disponíveis sem a busca
            PET_NOME_ESPECIE: '',
          };
          onSaveSuccess(clientWithPet);
        } else {
          if (onBack) onBack();
        }
      } else if (response.status === 409) {
        alert('CPF já cadastrado!');
        setCgcCliError(true); // Set error on 409
      }
      else {
        const errorData = await response.json();
        alert(`Erro ao cadastrar: ${errorData.message || 'Erro desconhecido'}`);
        setCgcCliError(false); // Reset error for other errors
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('Erro de conexão ao tentar cadastrar cliente e pet.');
    }
  };

  const cpfMask = "999.999.999-99";
  const cnpjMask = "99.999.999/9999-99";

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Cadastro de Cliente e Pet
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Typography variant="h6">Dados do Cliente</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Nome do Cliente" value={nomeCli} onChange={(e) => setNomeCli(e.target.value.toUpperCase())} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField fullWidth label="CEP" value={cepCli} onChange={(e) => setCepCli(e.target.value.toUpperCase())} onBlur={handleCepBlur} />
        </Grid>
       
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Endereço" value={endereCli} onChange={(e) => setEndereCli(e.target.value.toUpperCase())} />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField fullWidth label="Numero" value={nro_endereco_cli} onChange={(e) => setNro_endereco_cli(e.target.value.toUpperCase())} />
        </Grid>
         <Grid item xs={12} sm={3}>
          <TextField fullWidth label="Complemento" value={complemento_ender_cli} onChange={(e) => setComplemento_ender_cli(e.target.value.toUpperCase())} />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField fullWidth label="Bairro" value={bairroCli} onChange={(e) => setBairroCli(e.target.value.toUpperCase())} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Cidade" value={cidadeCli} onChange={(e) => setCidadeCli(e.target.value.toUpperCase())} />
        </Grid>
        <Grid item xs={12} sm={2}>
          <TextField fullWidth label="UF" value={ufCli} onChange={(e) => setUfCli(e.target.value.toUpperCase())} />
        </Grid>
          <Grid item xs={12} sm={2}>
          <FormControl fullWidth>
            <InputLabel>Pessoa</InputLabel>
            <Select value={pessoa} label="Pessoa" onChange={(e) => { setPessoa(e.target.value); setCgcCli(''); }}>
              <MenuItem value="F">Física</MenuItem>
              <MenuItem value="J">Jurídica</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        
        <Grid item xs={12} sm={4}>
          <InputMask
            mask={pessoa === 'F' ? cpfMask : cnpjMask}
            value={cgcCli}
            onChange={(e) => {
              setCgcCli(e.target.value);
              setCgcCliError(false); // Reset error when value changes
            }}
          >
            {(inputProps: any) => (
              <TextField
                {...inputProps}
                fullWidth
                label="CPF/CNPJ"
                error={cgcCliError}
                helperText={cgcCliError ? "CPF já cadastrado!" : ""}
              />
            )}
          </InputMask>
        </Grid>
         <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField
            fullWidth
            label="Celular"
            value={celular}
            onChange={(e) => setCelular(formatPhoneNumber(e.target.value))}
          />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField
            fullWidth
            label="Telefone 2"
            value={fone2Cli}
            onChange={(e) => setFone2Cli(formatPhoneNumber(e.target.value))}
          />
        </Grid>
      

        <Grid item xs={12}>
          <Typography variant="h6">Dados do Pet</Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Nome do Pet" value={nomePet} onChange={(e) => setNomePet(e.target.value.toUpperCase())} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Data de Nascimento" type="date" InputLabelProps={{ shrink: true }} value={dataNascimento} onChange={(e) => setDataNascimento(e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth>
            <InputLabel>Sexo</InputLabel>
            <Select value={sexo} label="Sexo" onChange={(e) => setSexo(e.target.value)}>
              <MenuItem value="M">Macho</MenuItem>
              <MenuItem value="F">Fêmea</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={3}>
          <FormControl fullWidth>
            <InputLabel>Castrado</InputLabel>
            <Select value={castrado} label="Castrado" onChange={(e) => setCastrado(e.target.value)}>
              <MenuItem value="S">Sim</MenuItem>
              <MenuItem value="N">Não</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label="Observação" value={obs} onChange={(e) => setObs(e.target.value.toUpperCase())} />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField fullWidth label="ID Raça" value={racaId} onChange={(e) => setRacaId(e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField fullWidth label="ID Espécie" value={especieId} onChange={(e) => setEspecieId(e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField fullWidth label="Cor" value={cor} onChange={(e) => setCor(e.target.value.toUpperCase())} />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField fullWidth label="Peso (kg)" type="number" value={peso} onChange={(e) => setPeso(e.target.value)} />
        </Grid>

        <Grid item xs={12}>
          <Button variant="contained" color="primary" onClick={handleCadastro} style={{ marginRight: '10px' }}>
            Cadastrar
          </Button>
          {onBack && (
            <Button variant="outlined" color="secondary" onClick={onBack}>
              Voltar
            </Button>
          )}
        </Grid>
      </Grid>
    </div>
  );
};

export default CadastroCliente;