import React from 'react';
import { v4 as uuidv4 } from 'uuid';

import { TextField, InputAdornment, MenuItem } from '@mui/material';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';

import IconButton from '@mui/material/IconButton';
import SendIcon from '@mui/icons-material/Send';
import { RingLoader } from 'react-spinners';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/app/contexts/AuthContext';
import { db } from '@/firebase/config';
import {
  MemoryFact,
  normalizeStoredMemory,
  normalizeApiExtractedFacts,
  toMemoryFacts,
  dedupeNewFacts,
  pickEvictionCandidate,
} from '@/app/lib/memory';
import {
  doc,
  collection,
  addDoc,
  updateDoc,
  serverTimestamp,
  setDoc,
  arrayUnion,
  getDoc,
  arrayRemove,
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
  const { t } = useTranslation('common');

  const loadUserMemory = async (userId: string): Promise<MemoryFact[]> => {
    try {
      const userDocRef = doc(db, 'chats', userId);
      const userDoc = await getDoc(userDocRef);
      const docData = userDoc.exists()
        ? (userDoc.data() as Record<string, unknown>)
        : undefined;
      const memoryUnknown =
        docData && 'memory' in docData
          ? (docData.memory as unknown)
          : undefined;
      return normalizeStoredMemory(memoryUnknown);
    } catch (e) {
      console.error('Error loading memory:', e);
      return [] as MemoryFact[];
    }
  };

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
          contactAi(newMessages, chatRef.id, tone, authContext.user.uid);
        } else {
          await updateChatStyle(authContext.user.uid, currentChatId, tone);
          saveMessage(authContext.user.uid, currentChatId, newMessage);
          contactAi(newMessages, currentChatId, tone, authContext.user.uid);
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
    tone?: string,
    userId?: string
  ) => {
    try {
      setIsLoading(true);

      let payloadMessages = messagesArr;
      if (authContext?.user) {
        const facts = await loadUserMemory(authContext.user.uid);
        if (facts.length > 0) {
          const memorySystemMsgs = facts.map((fact) => ({
            id: uuidv4(),
            role: 'system',
            content: `Remember: ${fact.text}`,
          }));
          payloadMessages = [...memorySystemMsgs, ...payloadMessages];
        }
      }
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          tone,
          analyzeMemory: true,
          userId,
        }),
      });
      const data: unknown = await res.json();
      console.log('Data: ', data);
      let content = '';
      if (data && typeof data === 'object' && 'content' in data) {
        const maybeContent = (data as { content?: unknown }).content;
        if (typeof maybeContent === 'string') {
          content = maybeContent;
        }
      }
      const assistantMsg = {
        id: uuidv4(),
        role: 'assistant',
        content,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      if (authContext?.user && chatId) {
        await saveMessage(authContext.user.uid, chatId, assistantMsg);

        try {
          let extractedFactsUnknown: unknown = undefined;
          if (data && typeof data === 'object' && 'extractedFacts' in data) {
            extractedFactsUnknown = (data as { extractedFacts?: unknown })
              .extractedFacts;
          }
          const normalizedExtracted = normalizeApiExtractedFacts(
            extractedFactsUnknown
          );
          if (normalizedExtracted.length > 0) {
            const now = Date.now();
            const newFacts: MemoryFact[] = toMemoryFacts(
              normalizedExtracted,
              now
            );

            if (newFacts.length > 0) {
              const MAX_MEMORY_ITEMS = 10;

              const existing = await loadUserMemory(authContext.user.uid);
              console.log('Existing: ', existing);
              if (existing.length < MAX_MEMORY_ITEMS) {
                const toAdd = dedupeNewFacts(existing, newFacts);
                if (toAdd.length > 0) {
                  const userDocRef = doc(db, 'chats', authContext.user.uid);
                  await setDoc(
                    userDocRef,
                    { memory: arrayUnion(...toAdd) },
                    { merge: true }
                  );
                }
              } else {
                console.log('Max memory items reached');
                const userDocRef = doc(db, 'chats', authContext.user.uid);
                const userDoc = await getDoc(userDocRef);
                const userDocData = userDoc.data() as
                  | Record<string, unknown>
                  | undefined;
                const currentMemoryUnknown =
                  userDocData && 'memory' in userDocData
                    ? (userDocData.memory as unknown)
                    : undefined;
                const existingAll = normalizeStoredMemory(currentMemoryUnknown);
                const toDelete = pickEvictionCandidate(existingAll);

                if (toDelete) {
                  await updateDoc(userDocRef, {
                    memory: arrayRemove(toDelete),
                  });

                  const toAdd = dedupeNewFacts(existing, newFacts);

                  if (toAdd.length > 0) {
                    await updateDoc(userDocRef, {
                      memory: arrayUnion(...toAdd),
                    });
                  }
                } else {
                  console.log('Cannot delete message wih high importance');
                }
              }
            }
          }
        } catch (e) {
          console.error('Error saving memory:', e);
        }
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
      const safeMessage = {
        ...message,
        content: typeof message.content === 'string' ? message.content : '',
      };
      await addDoc(
        collection(db, 'chats', userId, 'userChats', chatId, 'messages'),
        {
          ...safeMessage,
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
      placeholder={t('ask me')}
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
                  <MenuItem value={'Default'}>⚙️ {t('default')}</MenuItem>
                  <MenuItem value={'Code Assistant'}>
                    💻 {t('code assistant')}
                  </MenuItem>
                  <MenuItem value={'Creative'}>🎨 {t('creative')}</MenuItem>
                  <MenuItem value={'Concise'}>✂️ {t('concise')}</MenuItem>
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
