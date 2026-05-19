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
import { VITAL_CARD_PRC_IN_BN_IMPRIMIR } from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import { setFiles, setJsonResponse } from '../../../websocket-client/WebSocketClientSlice';
import PDFViewerBASE64 from '../../../shared/PDFViewer/PDFViewerBASE64';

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

const DialogDateFile = ({
    openModal, closeModal, empresa, sucursal, proveedor, farmacias, desde, hasta, todaf, todas, resumido,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();

    const [loadingA, setLoadingA] = useState(false);
    const [loadingB, setLoadingB] = useState(false);

    const [modalPdf, setModalPdf] = useState(false);
    const [name, setName] = useState('');
    const [file, setFile] = useState('');
    const empresaSANAOKI = '8,11';
    // eslint-disable-next-line camelcase
    const sucursalSANAOKI_320 = '3,20';
    // eslint-disable-next-line camelcase
    const sucursalSANAOKI_221 = '2,21';
    const dispatch = useDispatch();
    const websocketFiles = useSelector((state) => state.webSocket.files);

    const printFile = (params) => {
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
                if (json.alert.level === levelErrors.INFO) {
                    setName(json.file.name);
                    setFile(json.file.content);
                    setModalPdf(true);
                } else {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                }
            })
            .catch(() => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingA(false);
                setLoadingB(false);
                closeModal();
            });
    };

    const printFileDownload = (params) => {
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

    const printFileContable = () => {
        const filter = {};
        filter.empresa = empresa === 1 ? empresa.toString().concat(',', empresaSANAOKI) : empresa;
        switch (sucursal) {
        case 4: filter.sucursal = empresa === 1 ? sucursal.toString().concat(',', sucursalSANAOKI_320) : sucursal; break;
        case 7: filter.sucursal = empresa === 1 ? sucursal.toString().concat(',', sucursalSANAOKI_221) : sucursal; break;
        default: filter.sucursal = sucursal.toString();
        }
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
        filter.fechaContable = 'S';
        filter.htmlOExcel = 'HTML';
        filter.alegroPlanoOExcel = 'PLANO';
        filter.claroPlanoOExcel = 'PLANO';

        setLoadingA(true);

        if (farmacias.length >= 1) {
            farmacias.forEach((element) => {
                filter.farmacias = element;
                const params = new URLSearchParams(filter);
                printFileDownload(params);
            });
        } else {
            const params = new URLSearchParams(filter);
            printFile(params);
        }
    };

    const printFileSistema = () => {
        const filter = {};
        filter.empresa = empresa === 1 ? empresa.toString().concat(',', empresaOKI) : empresa;
        switch (sucursal) {
        case 4: filter.sucursal = empresa === 1 ? sucursal.toString().concat(',', sucursalOKI_20) : sucursal; break;
        case 7: filter.sucursal = empresa === 1 ? sucursal.toString().concat(',', sucursalOKI_21) : sucursal; break;
        default: filter.sucursal = sucursal.toString();
        }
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
        filter.alegroPlanoOExcel = 'PLANO';
        filter.claroPlanoOExcel = 'PLANO';

        setLoadingB(true);
        if (farmacias.length >= 1) {
            farmacias.forEach((element) => {
                filter.farmacias = element;
                const params = new URLSearchParams(filter);
                printFileDownload(params);
            });
        } else {
            const params = new URLSearchParams(filter);
            printFile(params);
        }
    };

    return <>
        <PDFViewerBASE64 title={name} openModal={modalPdf} filePdfs={file} handleClose={() => setModalPdf(false)}/>
        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>!!! ATENCION !!!</DialogTitle>
            <DialogContent dividers>
                ¿Imprime en ORDEN de fecha contable o de fecha del sistema? ….
            </DialogContent>
            <DialogActions>
                <Button variant="contained" color="primary" disabled={loadingA} onClick={printFileContable} fullWidth> { loadingA ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('inbn.actions.contable') }</Button>
                <Button variant="contained" color="primary" disabled={loadingB} onClick={printFileSistema} fullWidth> { loadingB ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('inbn.actions.sistema') }</Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogDateFile;
