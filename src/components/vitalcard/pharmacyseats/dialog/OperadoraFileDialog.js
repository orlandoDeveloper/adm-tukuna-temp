import * as React from 'react';

import {
    Button, CircularProgress, Dialog, DialogActions, Grid,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import { useState, useEffect } from 'react';
import { useNotify, useTranslate } from 'react-admin';
import { useDispatch, useSelector } from 'react-redux';
import uuid from 'react-uuid';
import { VITAL_CARD_PRC_IN_BN_IMPRIMIR } from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';
import { setFiles, setJsonResponse } from '../../../websocket-client/WebSocketClientSlice';

const styles = (theme) => ({
    root: {
        margin: 0,
        padding: theme.spacing(2),
    },
    closeButton: {
        position: 'absolute',
        right: theme.spacing(1),
        top: theme.spacing(1),
        color: theme.palette.grey[500],
    },
});

const DialogTitle = withStyles(styles)((props) => {
    const {
        children, classes, onClose, ...other
    } = props;
    return (
        <MuiDialogTitle disableTypography className={classes.root} {...other}>
            <Typography variant="h6">{children}</Typography>
            {onClose ? (
                <IconButton aria-label="close" className={classes.closeButton} onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            ) : null}
        </MuiDialogTitle>
    );
});

const DialogContent = withStyles((theme) => ({
    root: {
        padding: theme.spacing(2),
    },
}))(MuiDialogContent);

const useStyles = makeStyles((theme) => ({
}));

const DialogOperadoraFile = ({
    openModal, closeModal, empresa, sucursal, proveedor, farmacias, desde, hasta, todaf, todas, resumido,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();
    const websocketFiles = useSelector((state) => state.webSocket.files);

    const [loadingA, setLoadingA] = useState(false);
    const [loadingB, setLoadingB] = useState(false);

    const [nombreProveedor, setNombreProveedor] = useState('');
    const empresaSANAOKI = '8,11';
    // eslint-disable-next-line camelcase
    const sucursalSANAOKI_320 = '3,20';
    // eslint-disable-next-line camelcase
    const sucursalSANAOKI_221 = '2,21';
    useEffect(() => {
        // Proveedor 2 = MOVISTAR
        // Proveedor 5 = TUENTI
        // Proveedor 1 = CNT
        // Proveedor 3 = CLARO
        if (proveedor === 1) {
            setNombreProveedor('CNT');
        }
        if (proveedor === 2) {
            setNombreProveedor('MOVISTAR');
        }
        if (proveedor === 3) {
            setNombreProveedor('CLARO');
        }
        if (proveedor === 5) {
            setNombreProveedor('TUENTI');
        }
        if (proveedor === 9999) {
            setNombreProveedor('MOVISTAR-TUENTI');
        }
    }, [openModal]);

    const printFile = (filter, aux) => {
        const fileId = uuid();
        if (aux !== 0) {
            filter.auxAlegroArchivo = aux;
        }

        const params = new URLSearchParams(filter);
        fetch(`${VITAL_CARD_PRC_IN_BN_IMPRIMIR}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                if (json.file !== null && json.id !== null) {
                    dispatch(setJsonResponse(json));
                } else {
                    notify(translate(`websocket.${json.alert.message}`), notifyLevel.INFO);
                    dispatch(setFiles([...websocketFiles, fileId]));
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingA(false);
                setLoadingB(false);
                closeModal();
            });
    };

    const printFilePlano = () => {
        const filter = {};
        filter.empresa = empresa === 1 ? empresa.toString().concat(',', empresaSANAOKI) : empresa;
        filter.sucursal = sucursal;
        /* switch (sucursal) {
        case 4: filter.sucursal = empresa === 1 ? sucursal.toString().concat(',', sucursalSANAOKI_320) : sucursal; break;
        case 7: filter.sucursal = empresa === 1 ? sucursal.toString().concat(',', sucursalSANAOKI_221) : sucursal; break;
        default: filter.sucursal = sucursal.toString();
        } */
        filter.proveedor = proveedor;
        filter.farmacias = farmacias.join(',');
        filter.fechaDesde = desde;
        filter.fechaHasta = hasta;
        filter.todaf = todaf ? 'S' : 'N';
        filter.todas = todas ? 'S' : 'N';
        filter.resumido = resumido ? 'S' : 'N';

        filter.generaArchivo = 'S';
        filter.fechaContable = 'N';
        filter.htmlOExcel = 'PLANO';
        filter.alegroPlanoOExcel = 'PLANO';
        filter.claroPlanoOExcel = 'PLANO';

        setLoadingA(true);

        if (proveedor === 1) {
            printFile(filter, 1);
            printFile(filter, 2);
            printFile(filter, 3);
            printFile(filter, 4);
        } else {
            printFile(filter, 0);
        }
    };

    const printFileExcel = () => {
        const filter = {};
        filter.empresa = empresa === 1 ? empresa.toString().concat(',', empresaSANAOKI) : empresa;
        switch (sucursal) {
        case 4: filter.sucursal = empresa === 1 ? sucursal.toString().concat(',', sucursalSANAOKI_320) : sucursal; break;
        case 7: filter.sucursal = empresa === 1 ? sucursal.toString().concat(',', sucursalSANAOKI_221) : sucursal; break;
        default: filter.sucursal = sucursal.toString();
        }
        filter.proveedor = proveedor;
        filter.farmacias = farmacias.join(',');
        filter.fechaDesde = desde;
        filter.fechaHasta = hasta;
        filter.todaf = todaf ? 'S' : 'N';
        filter.todas = todas ? 'S' : 'N';
        filter.resumido = resumido ? 'S' : 'N';

        filter.generaArchivo = 'S';
        filter.fechaContable = 'N';
        filter.htmlOExcel = 'EXCEL';
        filter.alegroPlanoOExcel = 'EXCEL';
        filter.claroPlanoOExcel = 'EXCEL';

        setLoadingB(true);

        printFile(filter, 0);
    };

    return <>
        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>!!! ATENCION !!!</DialogTitle>
            <DialogContent dividers>
                { `Tipo de reporte para ${nombreProveedor}...` }
            </DialogContent>
            <DialogActions>
                <Button variant="contained" color="primary" disabled={loadingA} onClick={printFilePlano} fullWidth> { loadingA ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('inbn.actions.plano') }</Button>
                <Button variant="contained" color="primary" disabled={loadingB} onClick={printFileExcel} fullWidth> { loadingB ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('inbn.actions.excel') }</Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogOperadoraFile;
