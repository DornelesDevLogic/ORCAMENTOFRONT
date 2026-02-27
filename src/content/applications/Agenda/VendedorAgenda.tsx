import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { TextField, Dialog, DialogActions, DialogContent, DialogTitle, List, ListItem, ListItemText, Button } from '@mui/material';

const VendedorSelector = ({ onSelect }) => {
  const [open, setOpen] = useState(false);
  const [vendedores, setVendedores] = useState([]);
  const [selectedVendedor, setSelectedVendedor] = useState('');

  useEffect(() => {
    if (open) {
      axios.get('http://10.1.4.194:5070/vendedores')
        .then(response => {
          console.log('Dados recebidos:', response.data); // Adicione este console.log
          setVendedores(response.data);
        })
        .catch(error => {
          console.error('Erro ao buscar vendedores:', error);
        });
    }
  }, [open]);

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSelect = (vendedor) => {
    console.log('Vendedor selecionado:', vendedor); // Adicione este console.log
    onSelect(vendedor);
    setSelectedVendedor(vendedor.NOME_VEND);
    handleClose();
  };

  return (
    <div>
      <TextField
        style={{ marginLeft: '10px' }}
        label="Selecionar Vendedor"
        variant="outlined"
        value={selectedVendedor}
        onClick={handleOpen}
        InputProps={{ readOnly: true }} // Corrigindo aqui
      />
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Selecione um Vendedor</DialogTitle>
        <DialogContent>
          <List>
            {vendedores.map((vendedor) => (
              <ListItem button key={vendedor.COD_VEND} onClick={() => handleSelect(vendedor)}>
                <ListItemText primary={vendedor.NOME_VEND} />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="primary">Cancelar</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default VendedorSelector;
