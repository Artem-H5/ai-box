'use client';
import * as React from 'react';
import { deleteUser } from 'firebase/auth';
import { auth } from '@/firebase/auth';

import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

import { useDialog } from '@/app/contexts/DialogContext';
import { useTranslation } from 'react-i18next';

export default function FormDialog() {
  const { closeDialog } = useDialog();
  const { t } = useTranslation('common');

  const authUser = auth.currentUser;

  const handleDeleteAccount = async () => {
    try {
      if (authUser) {
        await deleteUser(authUser);
        closeDialog();
        console.log('Your account has been deleted');
      } else {
        console.error('No authenticated user to delete.');
      }
    } catch (error) {
      console.error('Cannot delete your account. Try again later', error);
    }
  };

  return (
    <>
      <DialogTitle
        sx={{ fontWeight: 'bold', fontSize: 22, textAlign: 'center' }}
      >
        {t('delete account')}
      </DialogTitle>
      <DialogContent sx={{ py: 3 }}>
        <DialogContentText sx={{ fontSize: 18, textAlign: 'center', mb: 2 }}>
          {t('delete account confirm question')}
        </DialogContentText>
        <DialogContentText
          fontWeight='bold'
          sx={{
            fontSize: 16,
            textAlign: 'center',
            fontWeight: 500,
            color: 'error.main',
          }}
        >
          {t('delete account warning permanent')}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
        <Button onClick={closeDialog}>{t('cancel')}</Button>
        <Button type='submit' color='error' onClick={handleDeleteAccount}>
          {t('delete account')}
        </Button>
      </DialogActions>
    </>
  );
}
