import { Helmet } from 'react-helmet-async';
//import PageHeader from './PageHeader';
import PageTitleWrapper from 'src/components/PageTitleWrapper';
import { Grid, Container } from '@mui/material';
import Footer from 'src/components/Footer';
import Calendario from './Calendario';


import RecentOrders from './RecentOrders';


function ApplicationsTransactions() {
  return (
    <>
      <Helmet>
        <title>Agenda</title>
      </Helmet>
      <PageTitleWrapper>
         {/* COMENTÁRIO JSX */}
      </PageTitleWrapper>
      <Container maxWidth="lg">
        <Grid
          container
          direction="row"
          justifyContent="center"
          alignItems="stretch"
          spacing={3}
        >
          <Grid item xs={12}>
            <RecentOrders />
            <Calendario />
          </Grid>
        </Grid>
      </Container>
      <Footer />
    </>
  );
}

export default ApplicationsTransactions;
