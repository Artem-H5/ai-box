'use client';
import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import AccountMenu from '../AccountMenu/AccountMenu';
import ChatMessages from '../ChatMessages/ChatMessages';

import { Stack, Box, TextField, Divider } from '@mui/material';
import { styled, useTheme } from '@mui/material/styles';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

import { useDialog } from '@/app/contexts/DialogContext';
import { useAuth } from '@/app/contexts/AuthContext';
import { db } from '@/firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

import { LoginButton } from './style';

const drawerWidth = 240;

const Main = styled('main', {
  shouldForwardProp: (prop) => prop !== 'open',
})<{ open?: boolean }>(({ theme, open }) => ({
  flexGrow: 1,
  transition: theme.transitions.create('margin', {
    easing: open
      ? theme.transitions.easing.easeOut
      : theme.transitions.easing.sharp,
    duration: open
      ? theme.transitions.duration.enteringScreen
      : theme.transitions.duration.leavingScreen,
  }),
  marginLeft: open ? `${drawerWidth}px` : 0,
}));

const ChatApp = () => {
  useEffect(() => {
    console.log('ChatApp rendered');
  });

  const theme = useTheme();
  const [open, setOpen] = React.useState(false);

  const authContext = useAuth();
  const isAuth = authContext?.user;

  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<
    { id: string; role: string; content: string }[]
  >([]);
  // const [mounted, setMounted] = useState(false);

  const { openDialog } = useDialog();

  // if (!mounted) return null;

  const handleSend = () => {
    if (inputValue.trim()) {
      const newMessage = { id: uuidv4(), role: 'user', content: inputValue };
      const newMessages = [...messages, newMessage];
      setMessages(newMessages);
      if (authContext?.user) {
        saveMessage(authContext.user.uid, newMessage); // Зберігаємо в Firestore тільки якщо залогінений
      }
      setInputValue('');
    }
  };

  // const handleSend = () => {
  //   if (inputValue.trim()) {
  //     const newMessage = { id: uuidv4(), role: 'user', content: inputValue };
  //     setMessages((prev) => {
  //       const updated = [...prev, newMessage];
  //       contactAi(updated); // передаємо актуальний масив
  //       return updated;
  //     });
  //     if (authContext?.user) {
  //       saveMessage(authContext.user.uid, newMessage);
  //     }
  //     setInputValue('');
  //   }
  // };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      console.log('Enter');
      e.preventDefault();
      handleSend();
    }
  };

  // Додаємо повідомлення
  const saveMessage = async (
    userId: string,
    message: { id: string; role: string; content: string }
  ) => {
    try {
      await addDoc(collection(db, 'chats', userId, 'messages'), {
        ...message,
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      console.error('Error saving message:', e);
    }
  };

  const handleDrawerOpen = () => setOpen(true);
  const handleDrawerClose = () => setOpen(false);

  return (
    <Box sx={{ display: 'flex' }}>
      {/* Drawer */}
      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
          },
        }}
        variant='persistent'
        anchor='left'
        open={open}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', p: 1 }}>
          <IconButton onClick={handleDrawerClose}>
            <ChevronLeftIcon />
          </IconButton>
        </Box>
        <Divider />
        {/* Drawer content here */}
        <List>{/* ... */}</List>
      </Drawer>

      <Main open={open}>
        <Stack
          direction='row'
          spacing={2}
          sx={{
            height: '100vh',
            justifyContent: 'center',
            alignItems: 'end',
            position: 'relative',
          }}
        >
          {/* Drawer open button */}
          <IconButton
            color='inherit'
            aria-label='open drawer'
            onClick={handleDrawerOpen}
            edge='start'
            sx={{
              position: 'absolute',
              top: 16,
              left: 16,
              ...(open && { display: 'none' }),
            }}
          >
            <MenuIcon />
          </IconButton>

          <Box
            // className='blurred-window'
            sx={{
              width: '50%',
              maxWidth: '50%',
              '& .MuiTextField-root': {
                m: 1,
                mb: 5,
                width: '100%',
              },
            }}
          >
            <ChatMessages messages={messages} />
            <TextField
              sx={{
                width: '100%',
                backgroundColor: '#30343c',
                borderRadius: '16px',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '16px',
                },
                '& .MuiInputBase-input': {
                  color: '#ededed', // колір тексту
                },
              }}
              id='outlined-multiline-flexible'
              name='chat-message'
              multiline
              maxRows={4}
              placeholder='Ask me'
              value={inputValue}
              onChange={(e) => {
                console.log('Value: ', e.target.value);
                setInputValue(e.target.value);
              }}
              onKeyDown={handleKeyDown}
            />
          </Box>
          <Stack
            direction='row'
            spacing={2}
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
            }}
          >
            {!isAuth ? (
              <>
                <LoginButton
                  variant='outlined'
                  onClick={() => openDialog('login')}
                >
                  Sign In
                </LoginButton>
                <Divider orientation='vertical' variant='middle' flexItem />
              </>
            ) : (
              <AccountMenu />
            )}
          </Stack>
        </Stack>
      </Main>
    </Box>
  );
};

export default ChatApp;
