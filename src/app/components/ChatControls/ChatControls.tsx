import React from 'react';
import { v4 as uuidv4 } from 'uuid';

import { TextField, InputAdornment, MenuItem } from '@mui/material';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';

import IconButton from '@mui/material/IconButton';
import SendIcon from '@mui/icons-material/Send';
import { RingLoader } from 'react-spinners';

import { useAuth } from '@/app/contexts/AuthContext';
import { db } from '@/firebase/config';
import {
  doc,
  collection,
  addDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';

type Props = {
  inputValue: string;
  setInputValue: (inputValue: string) => void;
  messages: { id: string; role: string; content: string }[];
  setMessages: React.Dispatch<
    React.SetStateAction<{ id: string; role: string; content: string }[]>
  >;
  setChats: React.Dispatch<
    React.SetStateAction<{ id: string; chatName: string }[]>
  >;
  currentChatId: string | null;
  setCurrentChatId: (currentChatId: string | null) => void;
  tone: string;
  setTone: (tone: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
};

const ChatControls: React.FC<Props> = ({
  messages,
  setMessages,
  setChats,
  inputValue,
  setInputValue,
  currentChatId,
  setCurrentChatId,
  tone,
  setTone,
  isLoading,
  setIsLoading,
}) => {
  const authContext = useAuth();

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

  return (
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
                  onChange={(e: SelectChangeEvent) => setTone(e.target.value)}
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
                <RingLoader color='rgba(0, 255, 200, 0.6)' size={40} />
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
  );
};

export default ChatControls;
