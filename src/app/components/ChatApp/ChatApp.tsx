'use client';
import React, { useState, useEffect, useRef } from 'react';
import AccountMenu from '../AccountMenu/AccountMenu';
import ChatMessages from '../ChatMessages/ChatMessages';
import ChatDrawer from '../ChatDrawer/ChatDrawer';
import ChatControls from '../ChatControls/ChatControls';

import { Stack, Box, Divider } from '@mui/material';

import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import AddCommentIcon from '@mui/icons-material/AddComment';

import { useDialog } from '@/app/contexts/DialogContext';
import { useAuth } from '@/app/contexts/AuthContext';
import { db } from '@/firebase/config';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

import { Main, LoginButton } from './style';

const ChatApp = () => {
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const lastUserMsgRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = React.useState(false);

  const authContext = useAuth();
  const isAuth = authContext?.user;

  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<
    { id: string; role: string; content: string }[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  const [chats, setChats] = useState<{ id: string; chatName: string }[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);

  const [tone, setTone] = useState<string>('Default');

  const { openDialog } = useDialog();

  useEffect(() => {
    messagesContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (authContext?.user && currentChatId) {
      loadMessages(authContext.user.uid, currentChatId);
    }
  }, [authContext?.user, currentChatId]);

  useEffect(() => {
    if (lastUserMsgRef.current && messagesContainerRef.current) {
      const top = lastUserMsgRef.current.offsetTop;
      messagesContainerRef.current.scrollTo({
        top: top - 12,
        behavior: 'smooth',
      });
    }
  }, [messages, isLoading]);

  useEffect(() => {
    if (authContext?.user) {
      loadChats(authContext.user.uid);
    }
  }, [authContext?.user]);

  const loadChats = async (userId: string) => {
    const snap = await getDocs(collection(db, 'chats', userId, 'userChats'));
    const loaded = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as { chatName: string }),
    }));
    setChats(loaded);
  };

  const loadMessages = async (userId: string, chatId: string) => {
    const q = query(
      collection(db, 'chats', userId, 'userChats', chatId, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const snapshot = await getDocs(q);

    const loaded = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        role: data.role ?? '',
        content: data.content ?? '',
      };
    });

    const chatDoc = await getDocs(collection(db, 'chats', userId, 'userChats'));
    const chatData = chatDoc.docs.find((doc) => doc.id === chatId)?.data();

    if (chatData?.stylePrompt) {
      setTone(chatData.stylePrompt);
    }

    setMessages(loaded);
  };

  const createChat = async () => {
    setCurrentChatId(null);
    setMessages([]);
    setInputValue('');
    setTone('Default');
  };

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <ChatDrawer
        open={open}
        handleDrawerClose={handleDrawerClose}
        chats={chats}
        currentChatId={currentChatId}
        setCurrentChatId={setCurrentChatId}
        loadChats={loadChats}
        setMessages={setMessages}
        setTone={setTone}
      />
      <Main open={open}>
        <IconButton
          color='primary'
          aria-label='open drawer'
          onClick={handleDrawerOpen}
          sx={{
            position: 'absolute',
            top: 10,
            left: 10,
            zIndex: 1201,
            width: 48,
            height: 48,
            borderRadius: '10%',
            '&:hover': {
              background: '#30343c',
            },
            ...(open && { display: 'none' }),
          }}
        >
          <MenuIcon />
        </IconButton>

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
          <Box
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
            <IconButton
              color='primary'
              aria-label='new chat'
              onClick={() => createChat()}
              sx={{
                position: 'absolute',
                top: 10,
                left: 60,
                zIndex: 1201,
                width: 48,
                height: 48,
                borderRadius: '10%',
                '&:hover': {
                  background: '#30343c',
                },
                ...(open && { left: 10 }),
              }}
            >
              <AddCommentIcon />
            </IconButton>
            <ChatMessages
              messages={messages}
              isLoading={isLoading}
              messagesContainerRef={messagesContainerRef}
              lastUserMsgRef={lastUserMsgRef}
            />
            <Box>
              <ChatControls
                messages={messages}
                setMessages={setMessages}
                setChats={setChats}
                currentChatId={currentChatId}
                setCurrentChatId={setCurrentChatId}
                inputValue={inputValue}
                setInputValue={setInputValue}
                tone={tone}
                setTone={setTone}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
              />
            </Box>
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
