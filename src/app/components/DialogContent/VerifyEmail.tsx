'use client';
import * as React from 'react';

import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

import { useDialog } from '@/app/contexts/DialogContext';

export default function FormDialog() {
  const { closeDialog } = useDialog();

  return (
    <>
      <DialogTitle>Sign Up</DialogTitle>
      <DialogContent>
        <DialogContentText>
          We’ve sent a confirmation email. Please check your inbox and follow
          the link to verify your account.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeDialog}>OK</Button>
        {/* <Button type='submit'>Sign Up</Button> */}
      </DialogActions>
    </>
  );
}
