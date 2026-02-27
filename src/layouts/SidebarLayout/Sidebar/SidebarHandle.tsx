import { useContext } from 'react';
import { Tooltip, IconButton, styled } from '@mui/material';
import MenuTwoToneIcon from '@mui/icons-material/MenuTwoTone';
import { SidebarContext } from 'src/contexts/SidebarContext';

const SidebarHandleWrapper = styled(IconButton)(({ theme }) => `
  position: fixed;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  background: ${theme.colors.primary.main};
  color: ${theme.palette.primary.contrastText};
  border-radius: 0 5px 5px 0;
  padding: 8px 2px;
  z-index: 10;

  &:hover {
    background: ${theme.colors.primary.dark};
  }
`);

function SidebarHandle() {
  const { sidebarToggle, toggleSidebar } = useContext(SidebarContext);

  return (
    <SidebarHandleWrapper onClick={toggleSidebar}>
      <Tooltip arrow title="Abrir Menu">
        <MenuTwoToneIcon fontSize="small" />
      </Tooltip>
    </SidebarHandleWrapper>
  );
}

export default SidebarHandle;
