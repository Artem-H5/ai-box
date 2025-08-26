'use client';
import * as React from 'react';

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

  return (
    <>
      <DialogTitle>{t('sign up')}</DialogTitle>
      <DialogContent>
        <DialogContentText>{t('verify email info')}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeDialog}>{t('ok')}</Button>
      </DialogActions>
    </>
  );
}
