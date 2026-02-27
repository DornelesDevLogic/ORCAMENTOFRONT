import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, List, ListItem, ListItemText } from '@mui/material';

export interface Vendedor {
  cod_vend: number;
  nome_vend: string;
  EMPRESA: number;
}

interface VendedorSelectorProps {
  onSelect: (vendedor: Vendedor) => void;
}

const VendedorSelector: React.FC<VendedorSelectorProps> = ({ onSelect }) => {
  const [open, setOpen] = useState(false);
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);

  useEffect(() => {
    if (open) {
      axios.get('http://10.1.4.194:5070/vendedores')
        .then(response => {
          const mappedVendedores = response.data.map((vendedor: any) => ({
            cod_vend: vendedor.COD_VEND,
            nome_vend: vendedor.NOME_VEND,
            EMPRESA: vendedor.EMPRESA,
          }));
          setVendedores(mappedVendedores);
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

  const handleSelect = (vendedor: Vendedor) => {
    onSelect(vendedor);
    handleClose();
  };

  return (
    <div>
      <Button style={{ marginLeft: '10px' }} variant="contained" color="primary" onClick={handleOpen}>
        Selecionar Vendedor
      </Button>
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Selecione um Vendedor</DialogTitle>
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
          <Button onClick={handleClose} variant="contained" color="primary"> 
            
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default VendedorSelector;
