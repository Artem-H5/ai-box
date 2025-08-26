'use client';
import * as React from 'react';
import { signOut } from 'firebase/auth';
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

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      closeDialog();
      console.log('signOut successful');
    } catch (error) {
      console.error('signOut error: ', error);
    }
  };

  return (
    <>
      <DialogTitle
        sx={{ fontWeight: 'bold', fontSize: 22, textAlign: 'center' }}
      >
        {t('sign out')}
      </DialogTitle>
      <DialogContent sx={{ py: 3 }}>
        <DialogContentText sx={{ fontSize: 18, textAlign: 'center', mb: 2 }}>
          {t('sign out confirm question')}
        </DialogContentText>
        <DialogContentText
          sx={{
            fontSize: 16,
            textAlign: 'center',
            fontWeight: 500,
          }}
        >
          {t('sign out info re-login')}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
        <Button onClick={closeDialog} variant='outlined'>
          {t('cancel')}
        </Button>
        <Button
          type='submit'
          color='primary'
          variant='contained'
          onClick={handleSignOut}
        >
          {t('sign out')}
        </Button>
      </DialogActions>
    </>
  );
}
