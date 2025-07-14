'use client';
import React, { useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import Register from '@/app/components/DialogContent/Register';
import VerifyEmail from '@/app/components/DialogContent/VerifyEmail';
import Login from '@/app/components/DialogContent/Login';
import DeleteAccountConfirm from '@/app/components/DialogContent/DeleteAccountConfirm';
import SignOutConfirm from '@/app/components/DialogContent/SignOutConfirm';
import DeleteChat from '@/app/components/DialogContent/DeleteChat';
import { reload } from 'firebase/auth';

import { useDialog } from '@/app/contexts/DialogContext';
import { useAuth } from '@/app/contexts/AuthContext';

export default function CustomDialog() {
  const { open, closeDialog, openDialog, content } = useDialog();

  const auth = useAuth();

  useEffect(() => {
    if (open && content === 'verifyEmail' && auth?.user) {
      const interval = setInterval(async () => {
        if (auth.user) {
          await reload(auth.user);
          console.log('emailVerified status: ', auth.user.emailVerified);
          if (auth.user.emailVerified) {
            openDialog('login');
          }
        }
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [content, auth?.user, open, openDialog]);

  return (
    <Dialog open={open} onClose={closeDialog}>
      {typeof content === 'string' && content === 'register' && <Register />}
      {typeof content === 'string' && content === 'verifyEmail' && (
        <VerifyEmail />
      )}
      {typeof content === 'string' && content === 'login' && <Login />}
      {typeof content === 'string' && content === 'deleteConfirm' && (
        <DeleteAccountConfirm />
      )}
      {typeof content === 'string' && content === 'signOutConfirm' && (
        <SignOutConfirm />
      )}

      {typeof content === 'object' && content?.type === 'deleteChat' && (
        <DeleteChat />
      )}
    </Dialog>
  );
}
