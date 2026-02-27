import { Helmet } from 'react-helmet-async';
import { Container, Grid } from '@mui/material';

import Footer from 'src/components/Footer';
import PageTitleWrapper from 'src/components/PageTitleWrapper';
import ClientesAgenda from 'src/content/applications/Agenda/ClientesAgenda';

function ApplicationsClientes() {
  const handleClientSelect = () => {
    // Seleção tratada internamente pelo componente.
  };

  const handleCancel = () => {
    // Mantém a tela de clientes aberta.
  };

  return (
    <>
      <Helmet>
        <title>Clientes</title>
      </Helmet>
      <PageTitleWrapper />
      <Container maxWidth="lg">
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <ClientesAgenda
              onClientSelect={handleClientSelect}
              onCancel={handleCancel}
            />
          </Grid>
        </Grid>
      </Container>
      <Footer />
    </>
  );
}

export default ApplicationsClientes;
