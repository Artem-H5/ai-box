import React from 'react';

import ChatActionsMenu from '../ChatActionsMenu/ChatActionsMenu';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import { styled } from '@mui/material';
import { useTheme } from '@mui/material/styles';

type Props = {
  open: boolean;
  handleDrawerClose: () => void;
  chats: { id: string; chatName: string }[];
  setCurrentChatId: (id: string | null) => void;
  currentChatId: string | null;
  loadChats: (userId: string) => void;
  setMessages: React.Dispatch<
    React.SetStateAction<{ id: string; role: string; content: string }[]>
  >;
  setTone: (tone: string) => void;
};

const drawerWidth = 240;

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
  justifyContent: 'flex-end',
}));

const ChatDrawer: React.FC<Props> = ({
  open,
  handleDrawerClose,
  chats,
  setCurrentChatId,
  currentChatId,
  loadChats,
  setMessages,
  setTone,
}) => {
  const theme = useTheme();

  return (
    <Drawer
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: 'var(--background)',
        },
      }}
      variant='persistent'
      anchor='left'
      open={open}
    >
      <DrawerHeader>
        <IconButton
          onClick={handleDrawerClose}
          sx={{ color: 'rgba(255,255,255,0.87)' }}
        >
          {theme.direction === 'ltr' ? (
            <ChevronLeftIcon />
          ) : (
            <ChevronRightIcon />
          )}
        </IconButton>
      </DrawerHeader>
      <Divider />
      <List>
        {chats.map((el) => (
          <ListItem
            component='a'
            href='#'
            key={el.id}
            onClick={() => setCurrentChatId(el.id)}
            sx={{
              backgroundColor:
                el.id === currentChatId
                  ? theme.palette.action.selected
                  : 'transparent',
            }}
          >
            <ListItemText
              primary={el.chatName}
              slotProps={{
                primary: {
                  sx: {
                    color: 'rgba(255,255,255,0.87)',
                    fontSize: '14px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  },
                },
              }}
            />
            <div onClick={(e) => e.stopPropagation()}>
              <ChatActionsMenu
                chatId={el.id}
                chatName={el.chatName}
                currentChatId={currentChatId}
                setCurrentChatId={setCurrentChatId}
                loadChats={loadChats}
                setMessages={setMessages}
                setTone={setTone}
              />
            </div>
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
};

export default ChatDrawer;
