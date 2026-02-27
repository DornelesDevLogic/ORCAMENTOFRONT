import React, { useState, useEffect } from 'react';
import Dashboard from './Dashboard';
import { Box, keyframes, styled } from '@mui/material';
import ToggleExplosionButton from './ToggleExplosionButton';

const contentDisappearAnimation = keyframes`
  0% {
    transform: translateY(0) rotate(0deg) scale(2);
    opacity: 1;
  }
  20% {
    transform: translateY(5vh) rotate(5deg) scale(4);
    opacity: 0.9;
  }
  100% {
    transform: translateY(100vh) rotate(50deg) scale(4);
    opacity: 0;
  }
`;

const AnimatedContentBox = styled(Box)<{ isexploding: string }>(({ isexploding }) => ({
  transition: 'transform 0.5s ease-out, opacity 0.5s ease-out',
  transformOrigin: 'center center',
  animation: isexploding === 'true' ? `${contentDisappearAnimation} 2.5s ease-in-out forwards` : 'none',
}));

function Home() {
  const [isExploding, setIsExploding] = useState(false);

  useEffect(() => {
    if (isExploding) {
      document.body.style.overflow = 'hidden'; // Prevent scrolling during explosion
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isExploding]);

  return (
    <Box sx={{ ml: '20px' }}>
      <ToggleExplosionButton isExploding={isExploding} setIsExploding={setIsExploding} />
      <AnimatedContentBox isexploding={isExploding.toString()}>
        <Dashboard />
      </AnimatedContentBox>
    </Box>
  );
}

export default Home;
