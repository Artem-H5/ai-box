'use client';
import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { login as loginUser } from '@/firebase/auth';

import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

import { useDialog } from '@/app/contexts/DialogContext';
import { Typography } from '@mui/material';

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
      .max(16, 'Password must be at most 16 characters'),
  })
  .required();
type FormData = yup.InferType<typeof schema>;

export default function FormDialog() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const { closeDialog, openDialog } = useDialog();

  const onSubmit = async (data: { email: string; password: string }) => {
    try {
      await loginUser(data.email, data.password);
      closeDialog();
    } catch (error) {
      console.log('Login error: ', error);
    }
  };
  return (
    <>
      <DialogTitle>Log In</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <DialogContentText>
            To log in to your account, please enter your email address and
            password.
          </DialogContentText>
          <TextField
            autoFocus
            margin='dense'
            id='email'
            label='Email Address'
            fullWidth
            variant='standard'
            {...register('email')}
            error={!!errors.email}
            helperText={errors.email?.message}
          />
          <TextField
            margin='dense'
            id='password'
            label='Password'
            fullWidth
            variant='standard'
            {...register('password')}
            error={!!errors.password}
            helperText={errors.password?.message}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Cancel</Button>
          <Button type='submit'>Log In</Button>
        </DialogActions>
        <Typography variant='body1' mt={1} mb={2} pl={3}>
          Do not have an account?
          <Button
            variant='text'
            onClick={() => openDialog('register')}
            sx={{ textTransform: 'none', padding: 0 }}
          >
            Sign Up
          </Button>
        </Typography>
      </form>
    </>
  );
}
