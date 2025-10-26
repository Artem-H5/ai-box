import * as React from 'react';

import { useDialog } from '@/app/contexts/DialogContext';
import { db } from '@/firebase/config';
import { collection, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { useAuth } from '@/app/contexts/AuthContext';

import { MenuItem, Menu, Divider, IconButton } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import { useTranslation } from 'react-i18next';

type Props = {
  chatId: string | null;
  chatName: string;
  currentChatId: string | null;
  setCurrentChatId: (id: string | null) => void;
  loadChats: (userId: string) => void;
  setMessages: React.Dispatch<
    React.SetStateAction<{ id: string; role: string; content: string }[]>
  >;
  setTone: (tone: string) => void;
};

const ChatActionsMenu: React.FC<Props> = ({
  chatId,
  chatName,
  currentChatId,
  setCurrentChatId,
  loadChats,
  setMessages,
  setTone,
}) => {
  const authContext = useAuth();
  const userId = authContext?.user?.uid;
  const { openDialog } = useDialog();
  const { t } = useTranslation('common');

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleDeleteChat = async (userId: string, chatId: string) => {
    const messagesRef = collection(
      db,
      'chats',
      userId,
      'userChats',
      chatId,
      'messages'
    );
    const messagesSnap = await getDocs(messagesRef);

    const deletions = messagesSnap.docs.map((msgDoc) => deleteDoc(msgDoc.ref));
    Promise.all(deletions);

    if (userId && chatId) {
      await deleteDoc(doc(db, 'chats', userId, 'userChats', chatId));
      console.log('a chat has been deleted');
      if (chatId === currentChatId) {
        setCurrentChatId(null);
        setMessages([]);
        setTone('Default');
      }
      loadChats(userId);
    }
  };

  return (
    <div>
      <IconButton
        aria-label='more'
        id='menu-button'
        aria-controls={open ? 'menu' : undefined}
        aria-expanded={open ? 'true' : undefined}
        aria-haspopup='true'
        onClick={handleClick}
        sx={{
          color: 'rgba(255,255,255,0.87)',
        }}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
        <MenuItem onClick={handleClose} disableRipple>
          <EditIcon />
          {t('edit')}
        </MenuItem>
        <MenuItem onClick={handleClose} disableRipple>
          <FileCopyIcon />
          {t('duplicate')}
        </MenuItem>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem
          onClick={() => {
            openDialog({
              type: 'deleteChat',
              chatName,
              onConfirm: async () => {
                if (userId && chatId) {
                  await handleDeleteChat(userId, chatId);
                }
              },
            });
            handleClose();
          }}
          disableRipple
          sx={{ color: 'error.main' }}
        >
          <DeleteIcon />
          {t('delete')}
        </MenuItem>
      </Menu>
    </div>
  );
};

export default ChatActionsMenu;
