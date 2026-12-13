import React from 'react';
import { AppBar as MUIAppBar } from '@mui/material';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import { clearSession } from '../../auth/session';
import { GlobalStore } from '../../store/store';

export default function AppBar() {
    const session = GlobalStore.useState(s => s.session)
    const navigate = useNavigate()

    const signOut = () => {
        clearSession()
        navigate('/login', { replace: true })
    }

    const openNavDrawer = () => {
        GlobalStore.update(state => {
            state.isDrawerOpen = true
        })
    }
    return (
        <Box sx={{ flexGrow: 1 }}>
            <MUIAppBar position="static">
                <Toolbar>
                    <IconButton
                        size="large"
                        edge="start"
                        color="inherit"
                        aria-label="menu"
                        sx={{ mr: 2 }}
                        onClick={openNavDrawer}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                        Age Tracker
                    </Typography>
                    {session && (
                        <>
                            <Typography variant="body2" sx={{ mr: 2 }}>
                                {session.username} · CAN {session.can}
                            </Typography>
                            <Button color="inherit" onClick={signOut}>Sign out</Button>
                        </>
                    )}
                </Toolbar>
            </MUIAppBar>
        </Box>
    );
}
