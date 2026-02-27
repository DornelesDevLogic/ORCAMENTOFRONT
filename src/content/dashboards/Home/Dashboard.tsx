import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  CircularProgress,
  Box,
  Avatar,
  useTheme
} from '@mui/material';
import { red, green } from '@mui/material/colors';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import { format, startOfMonth } from 'date-fns';
import Chart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';

interface CouponData {
  TOTAL_CUPONS: number;
  VALOR_TOTAL_VENDAS: number;
  TICKET_MEDIO: number;
}

interface CashFlowData {
  contas_a_pagar: number;
  contas_a_receber: number;
}

interface TopSoldItem {
  PRODUTO: string;
  QTD_VENDIDA: number;
  FATURAMENTO_BRUTO: number;
  LUCRO_BRUTO: number;
  PRECO_MEDIO_VENDA: number;
  CUSTO_TOTAL: number;
  MARGEM_LUCRO_PERCENTUAL: number;
}

const Dashboard = () => {
  const theme = useTheme();
  const [dailyCouponData, setDailyCouponData] = useState<CouponData | null>(null);
  const [monthlyCouponData, setMonthlyCouponData] = useState<CouponData | null>(null);
  const [cashFlowData, setCashFlowData] = useState<CashFlowData | null>(null);
  const [topSoldItems, setTopSoldItems] = useState<TopSoldItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const today = new Date();
        const todayStr = format(today, 'yyyy-MM-dd');
        const monthStartStr = format(startOfMonth(today), 'yyyy-MM-dd');

        const [dailyCouponResponse, monthlyCouponResponse, cashFlowResponse, topSoldItemsResponse] = await Promise.all([
          fetch(`http://10.1.4.194:5070/api/cupons/total?startDate=${todayStr}&endDate=${todayStr}`),
          fetch(`http://10.1.4.194:5070/api/cupons/total?startDate=${monthStartStr}&endDate=${todayStr}`),
          fetch(`http://10.1.4.194:5070/api/fluxo-caixa-dia?date=${todayStr}`),
          fetch(`http://10.1.4.194:5070/api/top-10-sold-items?startDate=2025-06-01&endDate=2025-09-30`)
        ]);

        if (!dailyCouponResponse.ok || !monthlyCouponResponse.ok || !cashFlowResponse.ok || !topSoldItemsResponse.ok) {
          throw new Error('Erro ao buscar os dados');
        }

        const dailyCouponResult = await dailyCouponResponse.json();
        const monthlyCouponResult = await monthlyCouponResponse.json();
        const cashFlowResult = await cashFlowResponse.json();
        const topSoldItemsResult = await topSoldItemsResponse.json();

        setDailyCouponData(dailyCouponResult);
        setMonthlyCouponData(monthlyCouponResult);
        setCashFlowData(cashFlowResult);
        setTopSoldItems(topSoldItemsResult);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Chart Data
  const chartCategories = topSoldItems.map(item => item.PRODUTO);

  // Pie Chart for Quantity Sold
  const seriesQtySold = topSoldItems.map(item => item.QTD_VENDIDA);
  const optionsQtySold: ApexOptions = {
    chart: {
      type: 'pie',
      height: 350,
      toolbar: {
        show: false,
      },
    },
    labels: chartCategories,
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
          legend: {
            position: 'bottom',
          },
        },
      },
    ],
    tooltip: {
      y: {
        formatter: function (val: number) {
          return val.toLocaleString('pt-BR') + ' unidades';
        },
      },
    },
    theme: {
      mode: theme.palette.mode,
    },
  };

  // Pie Chart for Gross Revenue
  const seriesGrossRevenue = topSoldItems.map(item => item.FATURAMENTO_BRUTO);
  const optionsGrossRevenue: ApexOptions = {
    chart: {
      type: 'pie',
      height: 350,
      toolbar: {
        show: false,
      },
    },
    labels: chartCategories,
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
          legend: {
            position: 'bottom',
          },
        },
      },
    ],
    tooltip: {
      y: {
        formatter: function (val: number) {
          return "R$ " + val.toLocaleString('pt-BR');
        },
      },
    },
    theme: {
      mode: theme.palette.mode,
    },
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography color="error" align="center">
        {error}
      </Typography>
    );
  }

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h4" component="h1" gutterBottom>
          Vendas do Dia
        </Typography>
      </Grid>
      <Grid item xs={12} sm={4}>
        <Card>
          <CardContent>
            <Typography variant="h5" component="div">
              Total de Cupons
            </Typography>
            <Typography variant="h3" component="p">
              {dailyCouponData?.TOTAL_CUPONS.toLocaleString('pt-BR')}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={4}>
        <Card>
          <CardContent>
            <Typography variant="h5" component="div">
              Valor Total de Vendas
            </Typography>
            <Typography variant="h3" component="p">
              {dailyCouponData?.VALOR_TOTAL_VENDAS.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={4}>
        <Card>
          <CardContent>
            <Typography variant="h5" component="div">
              Ticket Médio
            </Typography>
            <Typography variant="h3" component="p">
              {dailyCouponData?.TICKET_MEDIO.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Typography variant="h4" component="h1" gutterBottom>
          Vendas do Mês
        </Typography>
      </Grid>
      <Grid item xs={12} sm={4}>
        <Card>
          <CardContent>
            <Typography variant="h5" component="div">
              Total de Cupons
            </Typography>
            <Typography variant="h3" component="p">
              {monthlyCouponData?.TOTAL_CUPONS.toLocaleString('pt-BR')}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={4}>
        <Card>
          <CardContent>
            <Typography variant="h5" component="div">
              Valor Total de Vendas
            </Typography>
            <Typography variant="h3" component="p">
              {monthlyCouponData?.VALOR_TOTAL_VENDAS.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={4}>
        <Card>
          <CardContent>
            <Typography variant="h5" component="div">
              Ticket Médio
            </Typography>
            <Typography variant="h3" component="p">
              {monthlyCouponData?.TICKET_MEDIO.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6}>
        <Card sx={{ bgcolor: red[50] }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Avatar sx={{ bgcolor: red[500], mr: 2 }}>
                <ArrowDownwardIcon />
              </Avatar>
              <div>
                <Typography variant="h5" component="div">
                  Contas a Pagar (Hoje)
                </Typography>
                <Typography variant="h3" component="p" sx={{ color: red[500] }}>
                  {cashFlowData?.contas_a_pagar.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </Typography>
              </div>
            </Box>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} sm={6}>
        <Card sx={{ bgcolor: green[50] }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Avatar sx={{ bgcolor: green[500], mr: 2 }}>
                <ArrowUpwardIcon />
              </Avatar>
              <div>
                <Typography variant="h5" component="div">
                  Contas a Receber (Hoje)
                </Typography>
                <Typography variant="h3" component="p" sx={{ color: green[500] }}>
                  {cashFlowData?.contas_a_receber.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </Typography>
              </div>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Top 10 Sold Items Charts */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h4" component="h1" gutterBottom>
              Top 10 Itens por Quantidade Vendida
            </Typography>
            <Chart options={optionsQtySold} series={seriesQtySold} type="pie" height={350} />
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h4" component="h1" gutterBottom>
              Top 10 Itens por Faturamento Bruto
            </Typography>
            <Chart options={optionsGrossRevenue} series={seriesGrossRevenue} type="pie" height={350} />
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default Dashboard;
