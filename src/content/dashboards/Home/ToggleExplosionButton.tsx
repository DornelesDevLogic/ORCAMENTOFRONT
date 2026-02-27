import React, { useState, useEffect, useRef } from 'react';
import { Switch, FormControlLabel, Box, styled, keyframes } from '@mui/material';

const IOSSwitch = styled(Switch)(({ theme }) => ({
  width: 42,
  height: 26,
  padding: 0,
  '& .MuiSwitch-switchBase': {
    padding: 0,
    margin: 2,
    transitionDuration: '300ms',
    '&.Mui-checked': {
      transform: 'translateX(16px)',
      color: '#fff',
      '& + .MuiSwitch-track': {
        backgroundColor: theme.palette.mode === 'dark' ? '#2ECA45' : '#65C466',
        opacity: 1,
        border: 0,
      },
      '&.Mui-disabled + .MuiSwitch-track': {
        opacity: 0.5,
      },
    },
    '&.Mui-focusVisible .MuiSwitch-thumb': {
      color: '#33cf4d',
      border: '6px solid #fff',
    },
    '&.Mui-disabled .MuiSwitch-thumb': {
      color:
        theme.palette.mode === 'light'
          ? theme.palette.grey[100]
          : theme.palette.grey[600],
    },
    '&.Mui-disabled + .MuiSwitch-track': {
      opacity: theme.palette.mode === 'light' ? 0.7 : 0.3,
    },
  },
  '& .MuiSwitch-thumb': {
    boxSizing: 'border-box',
    width: 22,
    height: 22,
  },
  '& .MuiSwitch-track': {
    borderRadius: 26 / 2,
    backgroundColor: theme.palette.mode === 'light' ? '#E9E9EA' : '#39393D',
    opacity: 1,
    transition: theme.transitions.create(['background-color'], {
      duration: 500,
    }),
  },
}));

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

const explosionAnimation = keyframes`
  0% {
    transform: translate(0, 0) rotate(0deg) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(var(--x), var(--y)) rotate(var(--rot)) scale(var(--scale));
    opacity: 0;
  }
`;

const convergenceAnimation = keyframes`
  0% {
    transform: translate(var(--x-start), var(--y-start)) rotate(var(--rot-start)) scale(var(--scale-start));
    opacity: 1;
  }
  100% {
    transform: translate(calc(50vw - 50%) , calc(50vh - 50%)) rotate(720deg) scale(0);
    opacity: 0;
  }
`;

const ExplosionContainer = styled(Box)(({ theme }) => ({
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  backgroundColor: 'black',
  zIndex: 9999,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  color: 'white',
  fontSize: '2rem',
  overflow: 'hidden',
  animation: `${fadeIn} 1s ease-out forwards`, // Fade in the black background (increased duration)
}));

const Character = styled('span')<{ delay: number; x: number; y: number; rot: number; scale: number; xStart?: number; yStart?: number; rotStart?: number; scaleStart?: number; }>(({ delay, x, y, rot, scale, xStart, yStart, rotStart, scaleStart }) => ({
  position: 'absolute',
  whiteSpace: 'pre',
  lineHeight: 1,
  '--x': `${x}vw`,
  '--y': `${y}vh`,
  '--rot': `${rot}deg`,
  '--scale': scale,
  '--x-start': `${xStart}vw`,
  '--y-start': `${yStart}vh`,
  '--rot-start': `${rotStart}deg`,
  '--scale-start': scaleStart,
}));

interface ToggleExplosionButtonProps {
  isExploding: boolean;
  setIsExploding: (exploding: boolean) => void;
}

const ToggleExplosionButton: React.FC<ToggleExplosionButtonProps> = ({ isExploding, setIsExploding }) => {
  const [characters, setCharacters] = useState<{
    char: string;
    delay: number;
    x: number;
    y: number;
    rot: number;
    scale: number;
    xStart: number;
    yStart: number;
    rotStart: number;
    scaleStart: number;
    animation: string;
  }[]>([]);
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked;
    setIsExploding(checked);
    if (checked) {
      triggerCharacterAnimation();
    } else {
      resetCharacterAnimation();
    }
  };

  const triggerCharacterAnimation = () => {
    // Capture visible text from the body, excluding script and style tags
    const bodyContent = Array.from(document.body.childNodes)
      .map(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          return node.textContent;
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as HTMLElement;
          if (element.tagName !== 'SCRIPT' && element.tagName !== 'STYLE') {
            return element.innerText;
          }
        }
        return '';
      })
      .join(' ');

    const chars = bodyContent.split('').filter(char => char.trim() !== '');

    const animatedChars = chars.map((char, index) => ({
      char,
      delay: Math.random() * 1.5, // Increased delay variation
      x: (Math.random() - 0.5) * 600, // Increased explosion range
      y: (Math.random() - 0.5) * 600,
      rot: Math.random() * 1440 - 720, // Increased rotation range
      scale: Math.random() * 3 + 0.5, // Increased scale variation
      xStart: (Math.random() - 0.5) * 600, // Random start for convergence
      yStart: (Math.random() - 0.5) * 600,
      rotStart: Math.random() * 1440 - 720,
      scaleStart: Math.random() * 3 + 0.5,
      animation: `${explosionAnimation} 2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards ${Math.random() * 1.5}s`, // Initial explosion animation with bounce
    }));
    setCharacters(animatedChars);

    // Clear any existing timeout
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }

    // Start convergence after explosion
    animationTimeoutRef.current = setTimeout(() => {
      setCharacters(prevChars =>
        prevChars.map(c => ({
          ...c,
          animation: `${convergenceAnimation} 3s ease-in forwards`,
        }))
      );
      // After convergence, reset everything
      animationTimeoutRef.current = setTimeout(() => {
        resetCharacterAnimation();
      }, 3000); // Duration of convergence animation
    }, 2000); // Duration of explosion animation (slightly less than char animation to allow for full explosion before convergence)
  };

  const resetCharacterAnimation = () => {
    setCharacters([]);
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, []);

  return (
    <Box>
      <FormControlLabel
        control={<IOSSwitch sx={{ m: 1 }} checked={isExploding} onChange={handleChange} />}
        label="Nao apertar aqui "
      />
      {isExploding && (
        <ExplosionContainer>
          {characters.map((charData, index) => (
            <Character
              key={index}
              delay={charData.delay}
              x={charData.x}
              y={charData.y}
              rot={charData.rot}
              scale={charData.scale}
              xStart={charData.xStart}
              yStart={charData.yStart}
              rotStart={charData.rotStart}
              scaleStart={charData.scaleStart}
              style={{
                animation: charData.animation,
              }}
            >
              {charData.char}
            </Character>
          ))}
        </ExplosionContainer>
      )}
    </Box>
  );
};

export default ToggleExplosionButton;
