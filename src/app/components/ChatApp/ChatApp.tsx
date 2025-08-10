'use client';
import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import AccountMenu from '../AccountMenu/AccountMenu';
import ChatMessages from '../ChatMessages/ChatMessages';
import ChatDrawer from '../ChatDrawer/ChatDrawer';

import {
  Stack,
  Box,
  TextField,
  Divider,
  InputAdornment,
  MenuItem,
} from '@mui/material';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';

import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import AddCommentIcon from '@mui/icons-material/AddComment';
import SendIcon from '@mui/icons-material/Send';
import { RingLoader } from 'react-spinners';

import { useDialog } from '@/app/contexts/DialogContext';
import { useAuth } from '@/app/contexts/AuthContext';
import { db } from '@/firebase/config';
import {
  doc,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore';

import { Main, LoginButton } from './style';

const ChatApp = () => {
  // useEffect(() => {
  //   console.log('ChatApp rendered');
  // });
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

  const handleSend = async () => {
    if (inputValue.trim()) {
      const newMessage = { id: uuidv4(), role: 'user', content: inputValue };
      const newMessages = [...messages, newMessage];
      setMessages(newMessages);
      if (authContext?.user) {
        if (!currentChatId) {
          const chatName = await generateTitle(newMessage);

          const chatRef = await addDoc(
            collection(db, 'chats', authContext.user.uid, 'userChats'),
            { chatName, stylePrompt: tone, createdAt: serverTimestamp() }
          );

          setCurrentChatId(chatRef.id);
          setChats((prev) => [...prev, { id: chatRef.id, chatName }]);

          await saveMessage(authContext.user.uid, chatRef.id, newMessage);
          contactAi(newMessages, chatRef.id, tone);
        } else {
          await updateChatStyle(authContext.user.uid, currentChatId, tone);
          saveMessage(authContext.user.uid, currentChatId, newMessage);
          contactAi(newMessages, currentChatId, tone);
        }

        console.log('Saving to Firestore:', authContext.user.uid, newMessage);
      } else {
        contactAi(newMessages);
      }
      setInputValue('');
    }
  };

  const updateChatStyle = async (
    userId: string,
    chatId: string,
    newTone: string
  ) => {
    const chatDocRef = doc(db, 'chats', userId, 'userChats', chatId);
    await updateDoc(chatDocRef, { stylePrompt: newTone });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const contactAi = async (
    messagesArr: { id: string; role: string; content: string }[],
    chatId?: string,
    tone?: string
  ) => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messagesArr, tone }),
      });
      const data = await res.json();
      const assistantMsg = {
        id: uuidv4(),
        role: 'assistant',
        content: data.content,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      if (authContext?.user && chatId) {
        await saveMessage(authContext.user.uid, chatId, assistantMsg);
      }
    } catch (error) {
      console.log('Open AI error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateTitle = async (message: {
    id: string;
    role: string;
    content: string;
  }) => {
    console.log('Message: ', message);
    try {
      const res = await fetch('/api/chat-title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [message] }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error('Error response:', text);
        throw new Error('Failed to generate title');
      }

      const data = await res.json();
      console.log(' chat name:', data.content);

      return data.content;
    } catch (error) {
      console.log('Creating chat name error:', error);
      return 'New chat';
    }
  };

  const saveMessage = async (
    userId: string,
    chatId: string | null,
    message: { id: string; role: string; content: string }
  ) => {
    try {
      if (!chatId) {
        setMessages([]);
        return;
      }
      await addDoc(
        collection(db, 'chats', userId, 'userChats', chatId, 'messages'),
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
              <TextField
                sx={{
                  width: '100%',
                  backgroundColor: '#30343c',
                  borderRadius: '16px',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '16px',
                  },
                  '& .MuiInputBase-input': {
                    color: '#ededed',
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
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position='end'>
                        <FormControl
                          sx={{
                            m: 1,
                            minWidth: 120,
                            textAlign: 'right',
                          }}
                        >
                          <Select
                            defaultValue={'Default'}
                            value={tone}
                            onChange={(e: SelectChangeEvent) =>
                              setTone(e.target.value)
                            }
                            displayEmpty
                            sx={{
                              height: 36,
                              borderRadius: '16px',
                              '& .MuiOutlinedInput-notchedOutline': {
                                border: 'none',
                              },
                              color: '#ededed',
                              backgroundColor: '#30343cff',
                              '&:hover': {
                                backgroundColor: '#3a3f47',
                              },
                              '& .MuiSelect-icon': {
                                color: '#ededed',
                              },
                            }}
                            MenuProps={{
                              PaperProps: {
                                sx: {
                                  backgroundColor: '#2c2f36',
                                  color: '#ededed',
                                  borderRadius: '12px',
                                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                },
                              },
                            }}
                          >
                            <MenuItem value={'Default'}>⚙️ Default</MenuItem>
                            <MenuItem value={'Code Assistant'}>
                              💻 Code Assistant
                            </MenuItem>
                            <MenuItem value={'Creative'}>🎨 Creative</MenuItem>
                            <MenuItem value={'Concise'}>✂️ Concise</MenuItem>
                          </Select>
                        </FormControl>
                        {isLoading ? (
                          <RingLoader
                            color='rgba(0, 255, 200, 0.6)'
                            size={40}
                          />
                        ) : (
                          <IconButton
                            color='primary'
                            onClick={handleSend}
                            disabled={!inputValue.trim()}
                          >
                            <SendIcon />
                          </IconButton>
                        )}
                      </InputAdornment>
                    ),
                  },
                }}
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
