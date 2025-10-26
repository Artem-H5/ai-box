'use client';
import * as React from 'react';

import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';

import { useDialog } from '@/app/contexts/DialogContext';
import { useTranslation } from 'react-i18next';

export default function DeleteChat() {
  const { closeDialog, content } = useDialog();
  const { t } = useTranslation('common');
  if (
    !content ||
    typeof content === 'string' ||
    content.type !== 'deleteChat'
  ) {
    return null;
  }

  return (
    <>
      <DialogContent sx={{ py: 3 }}>
        <DialogContentText sx={{ fontSize: 18, textAlign: 'center', mb: 2 }}>
          {t('delete chat confirm question', { chat: content.chatName })}
        </DialogContentText>
        <DialogContentText
          fontWeight='bold'
          sx={{
            fontSize: 16,
            textAlign: 'center',
            fontWeight: 500,
            color: 'text.secondary',
          }}
        >
          {t('delete chat warning')}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
        <Button onClick={closeDialog}>{t('cancel')}</Button>
        <Button
          type='submit'
          color='error'
          onClick={() => {
            content.onConfirm();
            closeDialog();
            console.log('deletechat ', content);
          }}
        >
          {t('delete')}
        </Button>
      </DialogActions>
    </>
  );
}
