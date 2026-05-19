/**
 * Created by Patricio Martinez on 23/7/2021
 * TODO controlar bloqueo de botones para descarga
 */

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Button, Card, CardContent, Dialog, DialogActions, Grid,
} from '@material-ui/core';
import {
    fetchEnd, SimpleForm, useNotify, useTranslate,
} from 'react-admin';
import uuid from 'react-uuid';
import CircularProgress from '@material-ui/core/CircularProgress';
import ViewComfyIcon from '@material-ui/icons/ViewComfy';
import moment from 'moment';
import validator from 'validator';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import OutlinedDiv from '../../shared/outines/OutlinedDiv';
import PharmaciesList from './PharmaciesList';
import SelectArea from './SelectArea';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import ButtonsData from './ButtonsData';
import GetDate from '../../../tools/getDate';
import { setFiles, setIsWaitingResponse, setJsonResponse } from '../../websocket-client/WebSocketClientSlice';
import PDFViewerBASE64 from '../../shared/PDFViewer/PDFViewerBASE64';
import { VITAL_CARD_PRC_IN_RDP_REMISIONES_FARMACIAS_REPORT } from '../../../api-router/api-router';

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

const Main = () => {
    const dispatch = useDispatch();
    const notify = useNotify();
    const empresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const sucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const websocketFiles = useSelector((state) => state.webSocket.files);
    const translate = useTranslate();
    const classes = useStyles();
    const user = JSON.parse(localStorage.getItem('user'));
    const userUuid = localStorage.getItem('uuid');
    const [tipoDespotio, setTipoDespotio] = useState(-1);
    const [cuentaId, setCuentaId] = useState(-1);
    const [cuentaNro, setCuentaNro] = useState('');
    const [startAt, setStartAt] = useState('');
    const [endAt, setEndAt] = useState('');
    const [waitingFile, setWaitingFile] = useState('');
    const [isWaitingFile, setIsWaitingFile] = useState(false);
    const [isValidSelection, setIsValidSelection] = useState(false);
    const [fechaVenta, setDechaVenta] = useState(true);
    const [pharmacies, setPharmacies] = useState([]);

    const [isLoadingButtonDepositos, setIsLoadingButtonDepositos] = useState(false);
    const [isLoadingButtonRemision, setIsLoadingButtonRemision] = useState(false);

    const [openModal, setOpenModal] = useState(false);
    const [loadingA, setLoadingA] = useState(false);
    const [loadingB, setLoadingB] = useState(false);
    const [linkCustom, setLinkCustom] = useState('');
    const [requestBodyCustom, setRequestBodyCustom] = useState({});

    const closeModal = () => { setOpenModal(false); };

    const [modalPdf, setModalPdf] = useState(false);
    const [name, setName] = useState('');
    const [file, setFile] = useState('');

    const printFileExcel = () => {
        setLoadingB(true);
        fetch(`${linkCustom}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                menuOption: 'in_rdp',
                accept: '*/* ',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(requestBodyCustom),
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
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
                closeModal();
                setLoadingB(false);
            });
    };
    const printFilePDF = () => {
        if (requestBodyCustom.farmacias) {
            const farmacias = requestBodyCustom?.farmacias.map((item) => item.id);
            requestBodyCustom.farmacias = farmacias.join(',');
        }
        delete requestBodyCustom.sucursal;
        delete requestBodyCustom.fileId;
        delete requestBodyCustom.uuid;
        setLoadingA(true);
        fetch(`${VITAL_CARD_PRC_IN_RDP_REMISIONES_FARMACIAS_REPORT}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                menuOption: 'in_rdp',
                accept: '*/* ',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(requestBodyCustom),
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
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
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                closeModal();
                setLoadingA(false);
            });
    };

    const [date, setDate] = useState(
        `${new Date().getDate()}/${new Date().getMonth() + 1}/${new Date().getFullYear()}`,
    );

    useEffect(() => {
        const include = websocketFiles.includes(waitingFile);
        setIsWaitingFile(include);
    }, [websocketFiles]);

    useEffect(() => {
        setIsValidSelection(false);
        if (!cuentaId || cuentaId === -1) {
            return;
        }
        if (!tipoDespotio || tipoDespotio === -1) {
            return;
        }

        if (GetDate.validateDateRange(startAt, endAt, false, true)) {
            setIsValidSelection(true);
        }
    }, [endAt, startAt, cuentaId, cuentaNro, tipoDespotio]);

    const onSelectBusinessAndSucursal = () => {
        dispatch(setShowModalEmpreSucur(false));
    };

    const validateDate = (value) => {
        if (!validator.isDate(value)) {
            notify('Fecha invalida', 'error');
        }
    };

    const getExcel = (link, grupo, addPharmacies, hasDialog) => {
        validateDate(startAt);
        const dateS = moment(startAt, 'YYYY-MM-DD').year();
        const dateF = moment(endAt, 'YYYY-MM-DD').year();
        if (dateS > moment().year() || dateF > moment().year()) {
            notify('Rango de fechas incorrecto', 'info');
            return;
        }
        controlButton(grupo, true);
        const fileId = uuid();
        const requestBody = {
            empresa,
            sucursal,
            tipoDeposito: tipoDespotio !== -1 ? tipoDespotio : null,
            cuenta: cuentaId !== -1 ? cuentaId : null,
            cuentaNro,
            tipoFecha: fechaVenta ? 'S' : 'N',
            desde: startAt,
            hasta: endAt,
            fileId,
            uuid: userUuid,
        };
        if (addPharmacies) {
            requestBody.farmacias = pharmacies;
        }

        if (hasDialog) {
            console.log('abrir un dialog');
            controlButton(grupo, false);
            fetchEnd();
            setLinkCustom(link);
            setRequestBodyCustom(requestBody);
            setOpenModal(true);
        } else {
            fetch(`${link}`, {
                headers: {
                    authorization: `Bearer ${user.token}`,
                    menuOption: 'in_rdp',
                    accept: '*/* ',
                    'Content-Type': 'application/json;charset=UTF-8',
                },
                method: 'POST',
                body: JSON.stringify(requestBody),
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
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
                    controlButton(grupo, false);
                    fetchEnd();
                });
        }
    };

    function controlButton(grupo, status) {
        if (grupo === 'DEPOSITOS') setIsLoadingButtonDepositos(status);
        if (grupo === 'REMISION') setIsLoadingButtonRemision(status);
    }
    const componentCallback = (callback) => {
        // eslint-disable-next-line no-debugger
        debugger;
        setStartAt(callback.startAt);
        setEndAt(callback.endAt);
        setTipoDespotio(callback.tipoDespotio);
        setCuentaNro(callback.cuentaNro);
        setCuentaId(callback.cuentaId);
        setDechaVenta(callback.fechaVenta);
    };

    const callbackPharmaciesComponent = (pharmaciesCallback) => {
        setPharmacies(pharmaciesCallback);
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return (
        <>
            <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal}/>
            {
                sucursal && empresa
                    ? <>
                        <Card>
                            <CardContent>
                                <Grid container={true} spacing={2}>
                                    <Grid item={true} md={6} xs={6} sm={12}>
                                        <PharmaciesList
                                            empresaId={empresa}
                                            sucursalId={sucursal}
                                            callbackComponent={callbackPharmaciesComponent}/>
                                    </Grid>
                                    <Grid item={true} md={6} xs={6} sm={12}>
                                        <OutlinedDiv>
                                            <Card>
                                                <CardContent>
                                                    <SimpleForm toolbar={null}>
                                                        <SelectArea seleccion={{
                                                            empresa,
                                                            sucursal,
                                                        }} componentCallback={componentCallback}
                                                        />
                                                    </SimpleForm>
                                                </CardContent>
                                            </Card>
                                        </OutlinedDiv>
                                        <br/>
                                        <br/>
                                        <OutlinedDiv label={translate('in_rdp.deposito')}>
                                            <Grid container={true} spacing={2}>
                                                {
                                                    ButtonsData.botonesDeDeposito.map((item) => <Grid key={item.link} item md={6} sm={6} xs={12} >
                                                        <Button
                                                            fullWidth
                                                            variant="contained"
                                                            color="primary"
                                                            startIcon={isLoadingButtonDepositos ? <CircularProgress size={'20px'}/> : <ViewComfyIcon />}
                                                            disabled={(item.requierePharmacies && !pharmacies.length)
                                                            || isLoadingButtonDepositos}
                                                            onClick={() => {
                                                                getExcel(item.link, item.grupo, item.requierePharmacies, item.hasDialog);
                                                            }}
                                                        >
                                                            {translate(item.nombre)}
                                                        </Button>
                                                    </Grid>)
                                                }
                                            </Grid>
                                        </OutlinedDiv>
                                        <br/>
                                        <br/>
                                        <OutlinedDiv label={translate('in_rdp.remisionesdeposito')}>
                                            <Grid container={true} spacing={2}>
                                                {
                                                    ButtonsData.botonesDeRemisiones.map((item) => <Grid key={item.link} item md={6} sm={6} xs={12} >
                                                        <Button
                                                            fullWidth
                                                            variant="contained"
                                                            color="primary"
                                                            startIcon={isLoadingButtonRemision ? <CircularProgress size={'20px'}/> : <ViewComfyIcon />}
                                                            disabled={(item.requierePharmacies && !pharmacies.length)
                                                            || isLoadingButtonRemision}
                                                            onClick={() => {
                                                                getExcel(item.link, item.grupo, item.requierePharmacies, item.hasDialog);
                                                            }}
                                                        >
                                                            {translate(item.nombre)}
                                                        </Button>
                                                    </Grid>)
                                                }
                                            </Grid>
                                        </OutlinedDiv>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </>
                    : null
            }

            <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
                <DialogTitle onClose={closeModal}>!!! ATENCION !!!</DialogTitle>
                <DialogContent dividers>
                    Genera archivo ...
                </DialogContent>
                <DialogActions>
                    <Button variant="contained" color="primary" disabled={loadingA} onClick={printFilePDF} fullWidth> { loadingA ? <CircularProgress className={classes.circularProgress} color="inherit" /> : 'PDF' }</Button>
                    <Button variant="contained" color="primary" disabled={loadingB} onClick={printFileExcel} fullWidth> { loadingB ? <CircularProgress className={classes.circularProgress} color="inherit" /> : 'EXCEL' }</Button>
                </DialogActions>
            </Dialog>

            <PDFViewerBASE64 title={name} openModal={modalPdf} filePdfs={file} handleClose={() => setModalPdf(false)}/>

        </>
    );
};

export default Main;
