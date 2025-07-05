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

export default function FormDialog() {
  const { closeDialog } = useDialog();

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
        Sign Out
      </DialogTitle>
      <DialogContent sx={{ py: 3 }}>
        <DialogContentText sx={{ fontSize: 18, textAlign: 'center', mb: 2 }}>
          Do you really want to sign out?
        </DialogContentText>
        <DialogContentText
          sx={{
            fontSize: 16,
            textAlign: 'center',
            fontWeight: 500,
          }}
        >
          You’ll need to sign in again to access your account.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
        <Button onClick={closeDialog} variant='outlined'>
          Cancel
        </Button>
        <Button
          type='submit'
          color='primary'
          variant='contained'
          onClick={handleSignOut}
        >
          Sign Out
        </Button>
      </DialogActions>
    </>
  );
}
