import React, { useEffect } from 'react';

import { Stack, Typography } from '@mui/material';
import MarkdownMessage from '../ReactMarkdown/ReactMarkdown';

export type Message = {
  id: string;
  role: string;
  content: string;
};

type ChatMessagesProps = {
  messages: Message[];
  isLoading: boolean;
  messagesContainerRef: React.RefObject<HTMLDivElement | null>;
  lastUserMsgRef: React.RefObject<HTMLDivElement | null>;
};

const ChatMessages: React.FC<ChatMessagesProps> = ({
  messages,
  isLoading,
  messagesContainerRef,
  lastUserMsgRef,
}) => {
  //styles
  useEffect(() => {
    console.log('ChatMessages rendered');
  });
  const commonStyles = {
    color: '#ededed',
    mb: 3,
    borderRadius: '12px',
    whiteSpace: 'pre-line',
    width: 'fit-content',
    display: 'block',
    wordBreak: 'break-word',
    overflowWrap: 'break-word',
  };

  const getStyles = (role: string) => ({
    ...commonStyles,
    alignSelf: role === 'user' ? 'flex-end' : 'flex-start',
    background: role === 'user' ? '#3a3f4b' : '#23272f',
    px: role === 'user' ? 2 : 0,
    py: role === 'user' ? 1 : 0,
  });
  return (
    <Stack
      direction='column'
      m={2}
      sx={{
        maxHeight: '80vh',
        overflow: 'auto',
        width: '100%',
      }}
      ref={messagesContainerRef}
    >
      {messages.map((msg) => {
        // Якщо це останнє повідомлення користувача — додаємо ref
        const isLastUserMsg =
          msg.role === 'user' &&
          messages
            .slice()
            .reverse()
            .find((m) => m.role === 'user') === msg;
        return (
          <Typography
            key={msg.id}
            component='div'
            ref={isLastUserMsg ? lastUserMsgRef : null}
            sx={getStyles(msg.role)}
          >
            <MarkdownMessage content={msg.content} />
          </Typography>
        );
      })}
      {isLoading && (
        <Typography
          sx={{
            color: '#b0b0b0',
            fontStyle: 'italic',
            mb: 3,
            width: 'fit-content',
            display: 'block',
            alignSelf: 'flex-start',
            background: '#23272f',
            borderRadius: '12px',
            px: 2,
            py: 1,
          }}
        >
          Генерую відповідь..
        </Typography>
      )}
    </Stack>
  );
};

export default React.memo(ChatMessages);
