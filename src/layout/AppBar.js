import React, { forwardRef, useEffect, useState } from 'react';
import {
    AppBar, UserMenu, MenuItemLink, useTranslate,
} from 'react-admin';
import Typography from '@material-ui/core/Typography';
import SettingsIcon from '@material-ui/icons/Settings';
import { makeStyles } from '@material-ui/core/styles';
import { useSelector } from 'react-redux';
import moment from 'moment';
import asyncProcess from '../components/vitalcard/async-process';

const useStyles = makeStyles({
    title: {
        flex: 1,
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
    },
    spacer: {
        flex: 1,
    },
});

const rolePages = localStorage.getItem('menu') ? localStorage.getItem('menu').split(',') : [];
const checkHasPermissions = (pages) => !rolePages.some((item) => pages.includes(item));

// eslint-disable-next-line react/display-name
const ConfigurationMenu = forwardRef((props, ref) => {
    const translate = useTranslate();
    const rolePages = localStorage.getItem('menu') ? localStorage.getItem('menu').split(',') : [];
    const checkHasPermissions = (pages) => !rolePages.some((item) => pages.includes(item));

    return <>
        <MenuItemLink
            ref={ref}
            to="/configuration"
            primaryText={translate('pos.configuration')}
            leftIcon={<SettingsIcon />}
            onClick={props.onClick}
        />
        <MenuItemLink
            ref={ref}
            to="/asyncProcess"
            primaryText={translate('pos.asyncProcess')}
            leftIcon={<asyncProcess.icon/>}
            onClick={props.onClick}
        />
    </>;
});

const CustomUserMenu = (props) => (
    <UserMenu {...props}>
        <ConfigurationMenu />
    </UserMenu>
);

const CustomAppBar = (props) => {
    const classes = useStyles();
    const nameDataBase = useSelector((state) => state.dataBaseSelected.selectDataBase);
    const esquema = localStorage.getItem('esquema');
    const sucursal = localStorage.getItem('sucursal');

    const [dateTime, setDateTime] = useState(`${moment().format('DD/MM/YYYY')}  ${new Date().toLocaleTimeString()}`);

    setInterval(() => setDateTime(`${moment().format('DD/MM/YYYY')}  ${new Date().toLocaleTimeString()}`), 1000);

    return (
        <AppBar {...props} userMenu={<CustomUserMenu />}>
            <Typography
                variant="h6"
                color="inherit"
                className={classes.title}
                style={{ fontWeight: 'bold', fontSize: '0.9rem' }}
                id="react-admin-title"
            />
            <Typography id="react-admin-title" variant="h6" style={{ textAlign: 'right', fontSize: '0.75rem' }}>BASE: {localStorage.getItem('database')}  &nbsp; FECHA: { dateTime }  &nbsp;{sucursal ? `SUCURSAL: ${sucursal}` : ''} </Typography> &nbsp;
            {/* <span className={classes.spacer} /> */}
        </AppBar>
    );
};

export default CustomAppBar;
