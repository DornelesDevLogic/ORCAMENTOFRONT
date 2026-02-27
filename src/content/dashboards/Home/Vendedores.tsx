import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, List, ListItem, ListItemText } from '@mui/material';

const VendedorSelector = ({ onSelect }) => {
  const [open, setOpen] = useState(false);
  const [vendedores, setVendedores] = useState([]);

  useEffect(() => {
    if (open) {
      axios.get('http://10.1.4.194:5070/vendedores')
        .then(response => {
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
    onSelect(vendedor);
    handleClose();
  };

  return (
    <div>
      <Button style={{ marginLeft: '10px' }} variant="contained" color="primary" onClick={handleOpen} >
        Selecionar Vendedor
      </Button>
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle >Selecione um Vendedor</DialogTitle>
        <DialogContent>
          <List>
            {vendedores.map((vendedor) => (
              <ListItem button key={vendedor.cod_vend} onClick={() => handleSelect(vendedor)}>
                <ListItemText primary={vendedor.nome_vend} />
                
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="primary">
            Cancelar
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default VendedorSelector;
