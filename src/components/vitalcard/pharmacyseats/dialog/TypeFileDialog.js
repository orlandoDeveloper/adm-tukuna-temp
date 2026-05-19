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
import { useState } from 'react';
import { useNotify, useTranslate } from 'react-admin';
import { useDispatch, useSelector } from 'react-redux';
import uuid from 'react-uuid';
import { VITAL_CARD_PRC_IN_BN_IMPRIMIR } from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';
import { setFiles, setJsonResponse } from '../../../websocket-client/WebSocketClientSlice';
import DialogOperadoraFile from './OperadoraFileDialog';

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

const DialogTypeFile = ({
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

    const [operadoraFileModal, setOperadoraFileModal] = useState(false);
    const empresaSANAOKI = '8,11';
    // eslint-disable-next-line camelcase
    const sucursalSANAOKI_320 = '3,20';
    // eslint-disable-next-line camelcase
    const sucursalSANAOKI_221 = '2,21';

    const printFileExcel = () => {
        const fileId = uuid();
        const filter = {};
        filter.empresa = empresa === 1 ? empresa.toString().concat(',', empresaSANAOKI) : empresa;
        switch (sucursal) {
        case 4: filter.sucursal = empresa === 1 ? sucursal.toString().concat(',', sucursalSANAOKI_320) : sucursal; break;
        case 7: filter.sucursal = empresa === 1 ? sucursal.toString().concat(',', sucursalSANAOKI_221) : sucursal; break;
        default: filter.sucursal = sucursal.toString();
        }
        // filter.empresa = empresa;
        // filter.sucursal = sucursal;
        filter.proveedor = proveedor;
        if (farmacias.length) {
            filter.farmacias = farmacias.join(',');
        }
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

        // Proveedor 2 = MOVISTAR
        // Proveedor 5 = TUENTI
        if (proveedor === 1 || proveedor === 3 || proveedor === 2 || proveedor === 5 || proveedor === 9999) {
            setOperadoraFileModal(true);
            closeModal();
            return;
        }

        const params = new URLSearchParams(filter);

        setLoadingA(true);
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
                closeModal();
            });
    };

    /* const printFileHTML = () => {
        const fileId = uuid();
        const filter = {};

        filter.empresa = empresa;
        filter.sucursal = sucursal;
        filter.proveedor = proveedor;
        if (farmacias.length) {
            filter.farmacias = farmacias.join(',');
        }
        filter.fechaDesde = desde;
        filter.fechaHasta = hasta;
        filter.todaf = todaf ? 'S' : 'N';
        filter.todas = todas ? 'S' : 'N';
        filter.resumido = resumido ? 'S' : 'N';

        filter.generaArchivo = 'N';
        filter.fechaContable = 'N';
        filter.htmlOExcel = 'HTML';
        filter.alegroPlanoOExcel = 'HTML';
        filter.claroPlanoOExcel = 'HTML';

        const params = new URLSearchParams(filter);

        setLoadingB(true);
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
                setLoadingB(false);
                closeModal();
            });
    }; */

    return <>
        <DialogOperadoraFile openModal={operadoraFileModal} closeModal={() => setOperadoraFileModal(false)}
            empresa={empresa}
            sucursal={sucursal}
            desde={desde}
            hasta={hasta}
            farmacias={farmacias}
            proveedor={proveedor}
            resumido={resumido}
            todaf={todaf}
            todas={todas}/>

        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>!!! ATENCION !!!</DialogTitle>
            <DialogContent dividers>
                Genera archivo ...
            </DialogContent>
            <DialogActions>
                {/* <Button variant="contained" disabled={loadingB} onClick={printFileHTML} fullWidth> { loadingB ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('inbn.actions.html') }</Button> */}
                <Button variant="contained" color="primary" disabled={loadingA} onClick={printFileExcel} fullWidth> { loadingA ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('inbn.actions.excelplano') }</Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogTypeFile;
