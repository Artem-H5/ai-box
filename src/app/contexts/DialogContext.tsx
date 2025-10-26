'use client';
import { createContext, useContext, useState } from 'react';

type DialogContentType =
  | 'logout'
  | 'login'
  | 'register'
  | 'verifyEmail'
  | 'signOutConfirm'
  | 'deleteConfirm'
  | { type: 'deleteChat'; chatName: string; onConfirm: () => void }
  | null;

type DialogContextType = {
  open: boolean;
  content: DialogContentType;
  openDialog: (content: DialogContentType) => void;
  closeDialog: () => void;
};

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export const DialogProvider = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState<DialogContentType>(null);

  const openDialog = (content: DialogContentType) => {
    setContent(content);
    setOpen(true);
  };

  const closeDialog = () => {
    setOpen(false);
    setContent(null);
  };

  return (
    <DialogContext.Provider value={{ open, content, openDialog, closeDialog }}>
      {children}
    </DialogContext.Provider>
  );
};

export const useDialog = () => {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error('useDialog must be used within DialogProvider');
  return ctx;
};
