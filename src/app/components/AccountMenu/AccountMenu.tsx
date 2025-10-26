import React, { useEffect } from 'react';
import { useAuth } from '@/app/contexts/AuthContext';
import { useDialog } from '@/app/contexts/DialogContext';
import { useTranslation } from 'react-i18next';

import {
  Box,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import { Logout, DeleteForever } from '@mui/icons-material';
import LanguageIcon from '@mui/icons-material/Language';

import { MaterialUISwitch } from './style';
import { detectLanguageByGeolocation } from '@/app/lib/geo';

export default function AccountMenu() {
  const { t, i18n } = useTranslation('common');
  const initialLang = (i18n.resolvedLanguage ||
    i18n.language ||
    'en') as string;
  const [lang, setLang] = React.useState<string>(initialLang);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const { openDialog } = useDialog();
  const authContext = useAuth();
  const user = authContext?.user;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('app.lang');
      if (saved && saved !== i18n.language) {
        setLang(saved);
        i18n.changeLanguage(saved);
      } else if (!saved) {
        const detectByGeo = async () => {
          const next = await detectLanguageByGeolocation();
          if (next && next !== i18n.language) {
            setLang(next);
            i18n.changeLanguage(next);
          }
        };
        detectByGeo();
      }
    }

    const handleChanged = (lng: string) => {
      const next = lng || 'en';
      setLang(next);
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('app.lang', next);
        }
      } catch {}
    };

    i18n.on('languageChanged', handleChanged);
    if (typeof i18n.language === 'string') setLang(i18n.language);
    return () => {
      i18n.off('languageChanged', handleChanged);
    };
  }, [i18n]);

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'center' }}>
        <Tooltip title={t('account settings')}>
          <IconButton
            onClick={handleClick}
            size='small'
            sx={{ ml: 2 }}
            aria-controls={open ? 'account-menu' : undefined}
            aria-haspopup='true'
            aria-expanded={open ? 'true' : undefined}
          >
            <Avatar sx={{ width: 32, height: 32 }}>
              {user?.email?.charAt(0).toUpperCase()}
            </Avatar>
          </IconButton>
        </Tooltip>
      </Box>
      <Menu
        anchorEl={anchorEl}
        id='account-menu'
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              overflow: 'visible',
              filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
              mt: 1.5,
              '& .MuiAvatar-root': {
                width: 32,
                height: 32,
                ml: -0.5,
                mr: 1,
              },
              '&::before': {
                content: '""',
                display: 'block',
                position: 'absolute',
                top: 0,
                right: 14,
                width: 10,
                height: 10,
                bgcolor: 'background.paper',
                transform: 'translateY(-50%) rotate(45deg)',
                zIndex: 0,
              },
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Typography variant='body1' color='grey' m={1}>
          {user?.email}
        </Typography>
        <MenuItem disableRipple>
          <ListItemIcon>
            <LanguageIcon fontSize='small' />
          </ListItemIcon>
          {t('language')}: EN / UK
          <MaterialUISwitch
            checked={lang === 'uk'}
            onChange={(_e, checked) => {
              const next = checked ? 'uk' : 'en';
              setLang(next);
              i18n.changeLanguage(next);
            }}
            sx={{ ml: 'auto', my: 0, transform: 'scale(0.9)' }}
          />
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            handleClose();
            openDialog('signOutConfirm');
          }}
        >
          <ListItemIcon>
            <Logout fontSize='small' />
          </ListItemIcon>
          {t('logout')}
        </MenuItem>
        <Divider />
        <MenuItem
          sx={{ color: 'red' }}
          onClick={() => {
            handleClose();
            openDialog('deleteConfirm');
          }}
        >
          <ListItemIcon>
            <DeleteForever fontSize='small' sx={{ color: 'red' }} />
          </ListItemIcon>
          {t('delete account')}
        </MenuItem>
      </Menu>
    </>
  );
}
