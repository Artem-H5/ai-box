'use client';
import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { register as registerUser } from '@/firebase/auth';

import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

import { useDialog } from '@/app/contexts/DialogContext';
import { useTranslation } from 'react-i18next';

const schema = yup
  .object({
    email: yup
      .string()
      .required('Email is required')
      .email('Enter a valid email'),
    password: yup
      .string()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters')
      .max(16, 'Password must be at most 16 characters')
      .matches(
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9]).{8,}$/,
        'Password must contain only Latin letters, at least one uppercase letter, and one digit'
      ),
  })
  .required();
type FormData = yup.InferType<typeof schema>;

export default function FormDialog() {
  const { openDialog, closeDialog } = useDialog();
  const { t } = useTranslation('common');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: { email: string; password: string }) => {
    try {
      await registerUser(data.email, data.password);
      openDialog('verifyEmail');
    } catch (error) {
      console.log('Register error: ', error);
    }
  };
  return (
    <>
      <DialogTitle>{t('sign up')}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <DialogContentText>{t('register instructions')}</DialogContentText>
          <TextField
            autoFocus
            margin='dense'
            id='email'
            label={t('email address')}
            fullWidth
            variant='standard'
            {...register('email')}
            error={!!errors.email}
            helperText={errors.email?.message}
          />
          <TextField
            margin='dense'
            id='password'
            label={t('password')}
            fullWidth
            variant='standard'
            {...register('password')}
            error={!!errors.password}
            helperText={errors.password?.message}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>{t('cancel')}</Button>
          <Button type='submit'>{t('sign up')}</Button>
        </DialogActions>
      </form>
    </>
  );
}
