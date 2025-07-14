'use client';
import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import AccountMenu from '../AccountMenu/AccountMenu';
import ChatMessages from '../ChatMessages/ChatMessages';
import ChatDrawer from '../ChatDrawer/ChatDrawer';

import { Stack, Box, TextField, Divider } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import AddCommentIcon from '@mui/icons-material/AddComment';

import { useDialog } from '@/app/contexts/DialogContext';
import { useAuth } from '@/app/contexts/AuthContext';
import { db } from '@/firebase/config';
import {
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore';

import { Main, LoginButton } from './style';

const ChatApp = () => {
  useEffect(() => {
    console.log('ChatApp rendered');
  });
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
  // const [mounted, setMounted] = useState(false);

  const [chats, setChats] = useState<{ id: string; chatName: string }[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);

  const { openDialog } = useDialog();

  useEffect(() => {
    // setMounted(true);
    messagesContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (authContext?.user && currentChatId) {
      loadMessages(authContext.user.uid, currentChatId);
    }
  }, [authContext?.user, currentChatId]);

  useEffect(() => {
    // Знайти останнє повідомлення користувача і прокрутити до нього
    if (lastUserMsgRef.current && messagesContainerRef.current) {
      const top = lastUserMsgRef.current.offsetTop;
      messagesContainerRef.current.scrollTo({
        top: top - 12, // 12px відступ зверху (можна змінити)
        behavior: 'smooth',
      });
    }
  }, [messages, isLoading]);

  useEffect(() => {
    if (authContext?.user) {
      loadChats(authContext.user.uid);
    }
  }, [authContext?.user]);

  // if (!mounted) return null;

  const handleSend = () => {
    if (inputValue.trim()) {
      const newMessage = { id: uuidv4(), role: 'user', content: inputValue };
      const newMessages = [...messages, newMessage];
      setMessages(newMessages);
      if (authContext?.user) {
        console.log('Saving to Firestore:', authContext.user.uid, newMessage);
        saveMessage(authContext.user.uid, newMessage); // Зберігаємо в Firestore тільки якщо залогінений
      }
      contactAi(newMessages);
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
      e.preventDefault();
      handleSend();
    }
  };

  const contactAi = async (
    messagesArr: { id: string; role: string; content: string }[]
  ) => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messagesArr }),
      });
      const data = await res.json();
      const assistantMsg = {
        id: uuidv4(),
        role: 'assistant',
        content: data.content,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      if (authContext?.user) {
        await saveMessage(authContext.user.uid, assistantMsg);
      }
    } catch (error) {
      console.log('Open AI error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Додаємо повідомлення
  const saveMessage = async (
    userId: string,
    message: { id: string; role: string; content: string }
  ) => {
    try {
      if (!currentChatId) {
        // Якщо чат не вибрано, не завантажуємо повідомлення і очищаємо стан
        setMessages([]);
        return;
      }
      await addDoc(
        collection(db, 'chats', userId, 'userChats', currentChatId, 'messages'),
        {
          ...message,
          createdAt: serverTimestamp(),
        }
      );
    } catch (e) {
      console.error('Error saving message:', e);
    }
  };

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

    console.log('Loaded messages from Firestore:', loaded);
    setMessages(loaded);
  };

  const createChat = async (chatName = 'Новий чат') => {
    if (!authContext?.user) return;
    const chatRef = await addDoc(
      collection(db, 'chats', authContext.user.uid, 'userChats'),
      { chatName, createdAt: serverTimestamp() }
    );
    const newChat = { id: chatRef.id, chatName };
    setChats((prev) => [...prev, newChat]);
    setCurrentChatId(chatRef.id);
    setMessages([]); // порожнє вікно
    setInputValue('');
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
            // background: '#23272f',
            // boxShadow: 2,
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
            <IconButton
              color='primary'
              aria-label='new chat'
              onClick={() => createChat()}
              sx={{
                position: 'absolute',
                top: 10,
                left: 60,
                zIndex: 1201,
                // background: '#23272f',
                // boxShadow: 2,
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
              onChange={(e) => setInputValue(e.target.value)}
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
