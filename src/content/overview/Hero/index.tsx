import { Box, Button, Container, Grid, Typography, TextField, Card, CardContent } from '@mui/material';
import { useRef, useState } from 'react';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Particles from "react-tsparticles";

import { loadFull } from "tsparticles";

const TypographyH1 = styled(Typography)(
  ({ theme }) => `
    font-size: ${theme.typography.pxToRem(30)}; // Fonte menor
`
);
const LabelWrapper = styled(Box)(
  ({ theme }) => `
    background-color: ${theme.colors.success.main};
    color: ${theme.palette.success.contrastText};
    font-weight: bold;
    border-radius: 30px;
    text-transform: uppercase;
    display: inline-block;
    font-size: ${theme.typography.pxToRem(10)};
    padding: ${theme.spacing(0.3)} ${theme.spacing(1)};
    margin-bottom: ${theme.spacing(1)};
`
);

function Hero() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [nome, setNome] = useState('');
  const navigate = useNavigate();
  const passwordRef = useRef(null);

  const handleLogin = () => {
    axios
      .post('http://10.1.4.194:5070/login', { numero: username, senha: password })
      .then((response) => {
        const data = response.data;
        setNome(data.nome || '');
        setMessage(data.message);

        if (data.success) {
          navigate('/dashboards/Home');
        }
      })
      .catch((error) => {
        setMessage('Erro ao fazer login');
        console.error('Erro:', error);
      });
  };

  const particlesInit = async (engine) => {
    await loadFull(engine);
  };

  return (
    <>
      <Particles
        id="tsparticles"
        init={particlesInit}
        options={{
          "fullScreen": {
            "enable": true,
            "zIndex": 0
          },
          "background": {
            "color": "#002060"
          },
          "particles": {
            "number": {
              "value": 355,
              "density": {
                "enable": true,
                "value_area": 789.1476416322727
              }
            },
            "color": {
              "value": "#ffffff"
            },
            "shape": {
              "type": "circle",
              "stroke": {
                "width": 0,
                "color": "#000000"
              },
              "polygon": {
                "nb_sides": 5
              }
            },
            "opacity": {
              "value": 0.48927153781200905,
              "random": false,
              "anim": {
                "enable": true,
                "speed": 0.2,
                "opacity_min": 0,
                "sync": false
              }
            },
            "size": {
              "value": 2,
              "random": true,
              "anim": {
                "enable": true,
                "speed": 2,
                "size_min": 0,
                "sync": false
              }
            },
            "line_linked": {
              "enable": false,
              "distance": 150,
              "color": "#ffffff",
              "opacity": 0.4,
              "width": 1
            },
            "move": {
              "enable": true,
              "speed": 0.2,
              "direction": "none",
              "random": true,
              "straight": false,
              "out_mode": "out",
              "bounce": false,
              "attract": {
                "enable": false,
                "rotateX": 600,
                "rotateY": 1200
              }
            }
          },
          "interactivity": {
            "detect_on": "canvas",
            "events": {
              "onhover": {
                "enable": true,
                "mode": "bubble"
              },
              "onclick": {
                "enable": true,
                "mode": "push"
              },
              "resize": true
            },
            "modes": {
              "grab": {
                "distance": 400,
                "line_linked": {
                  "opacity": 1
                }
              },
              "bubble": {
                "distance": 83.91608391608392,
                "size": 1,
                "duration": 3,
                "opacity": 1,
                "speed": 3
              },
              "repulse": {
                "distance": 200,
                "duration": 0.4
              },
              "push": {
                "particles_nb": 4
              },
              "remove": {
                "particles_nb": 2
              }
            }
          },
          "retina_detect": true
        }}
      />
      <Container
        maxWidth="sm"
        sx={{
          textAlign: 'center',
          padding: '0px',
          zIndex: 1,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh', // Ensure container takes full viewport height
        }}
      >
        <Grid container justifyContent="center" alignItems="center">
          <Grid item xs={12} sx={{ marginTop: '-30vh' }}> {/* Added negative margin-top */}
            <Card
              sx={{
                borderRadius: '15px',
                boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.2)', // Sombra
                padding: '20px',
                border: '1px solid #708090', // Linha na borda
                backgroundColor: 'rgba(255, 255, 255, 0.9)' // Cor de fundo com transparência
              }}
            >
              <CardContent>
                <LabelWrapper color="success">Version 1.0</LabelWrapper>
                <TypographyH1 sx={{ mb: 2 }} variant="h1">
                  LOGICBOX
                </TypographyH1>
                <Typography variant="h5" sx={{ mb: 2 }}>
                  {nome}
                </Typography>

                <TextField
                  fullWidth
                  label="Usuário"
                  variant="outlined"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if(passwordRef.current) {
                        (passwordRef.current as HTMLInputElement).focus();
                      }
                    }
                  }}
                  sx={{ mb: 2, '& .MuiInputBase-root': { height: '60px', fontSize: '1.2rem' } }}
                />

                <TextField
                  fullWidth
                  label="Senha"
                  variant="outlined"
                  type="password"
                  value={password}
                  inputRef={passwordRef}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleLogin();
                    }
                  }}
                  sx={{ mb: 2, '& .MuiInputBase-root': { height: '60px', fontSize: '1.2rem' } }}
                />

                <Button size="large" variant="contained" fullWidth onClick={handleLogin}>
                  Login
                </Button>

                {message && (
                  <Typography variant="body2" sx={{ mt: 2, fontSize: '1rem', color: 'red' }}>
                    {message}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

export default Hero;