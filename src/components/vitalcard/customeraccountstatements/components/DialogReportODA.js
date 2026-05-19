import * as React from 'react';

import {
    Box,
    Dialog, DialogActions,
    DialogContent,
    DialogTitle, Grid, TextField as TextFieldUi,
} from '@material-ui/core';
import {
    useNotify,
    useTranslate,
} from 'react-admin';
import { useEffect, useState } from 'react';

import CircularProgress from '@material-ui/core/CircularProgress';
import Button from '@material-ui/core/Button';
import { makeStyles } from '@material-ui/styles';
import moment from 'moment';
import CloseIcon from '@material-ui/icons/Close';
import IconButton from '@material-ui/core/IconButton';
import simpleGet from '../../../../services/simpleGet';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import simplePost from '../../../../services/simplePost';
import {
    VITAL_CARD_IN_ECL_GENERAR_EXCEL_ODA, VITAL_CARD_IN_ECL_GENERAR_ODA,
    VITAL_CARD_IN_ECL_INICIAR_PROCESO, VITAL_CARD_PRC_IN_DC1_FARMACIAS, VITAL_CARD_RECAPS_PROCCES_RE,
} from '../../../../api-router/api-router';
import PDFViewerBASE64 from '../../../shared/PDFViewer/PDFViewerBASE64';
import { setFiles, setJsonResponse } from '../../../websocket-client/WebSocketClientSlice';

const useStyles = makeStyles((theme) => ({
    circularProgress: {
        marginLeft: '5px',
    },
}));
const DialogReportODA = ({
    openModal, closeModal, estadoCuenta, empresa, sucursal, grupoCliente, onSuccess,
}) => {
    const translate = useTranslate();
    const notify = useNotify();
    const classes = useStyles();
    const user = JSON.parse(localStorage.getItem('user'));
    const [isLoadingButtonA, setIsLoadingButtonA] = useState(false);
    const [isLoadingButtonB, setIsLoadingButtonB] = useState(false);
    const [desde, setDesde] = useState(moment().format('YYYY-MM-DD'));
    const [hasta, setHasta] = useState(moment().format('YYYY-MM-DD'));
    const [farmacia, setFarmacia] = useState('');
    const [modalReport, setModalReport] = useState(false);
    const [titleReport, setTitleReport] = useState('');
    const [fileReport, setFileReport] = useState('');

    const [isValidateDate, setIsValidateDate] = useState(false);
    const [state, setState] = useState({
        name: null,
        dateError: null,
    });

    useEffect(() => {
        setFarmacia('');
        setDesde(moment().format('YYYY-MM-DD'));
        setHasta(moment().format('YYYY-MM-DD'));
        setIsLoadingButtonA(false);
        setIsLoadingButtonB(false);
    }, [openModal]);

    const generarExcel = () => {
        setIsLoadingButtonB(true);
        const params = new URLSearchParams({
            cliente: estadoCuenta.codigo,
            empresa,
            sucursal,
            farmacias: farmacia || null,
            fechaDesde: desde,
            fechaHasta: hasta,
        });

        if (!farmacia) {
            const r = window.confirm(translate('inecl.messages.todasFarmacias'));
            if (r === true) {
                const r1 = window.confirm(translate('inecl.messages.reporteExcel'));
                if (r1 === true) {
                    simpleGet(`${VITAL_CARD_IN_ECL_GENERAR_EXCEL_ODA}?${params.toString()}`).then((response) => {
                        if (response.alert.level === levelErrors.INFO) {
                            const key = response.alert.message;
                            const message = translate(`inecl.messages.${key}`);
                            const base64F = response.file.content;
                            const link = document.createElement('a');
                            link.download = `${response.file.name}.${response.file.extension}`;
                            link.href = `data:application/vnd.ms-excel;base64,${base64F}`;
                            link.charset = 'ISO-8859-1';
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                            notify(message, notifyLevel[response.alert.level]);
                        } else {
                            const key = response.alert.message;
                            const message = translate(`inecl.messages.${key}`);
                            notify(message, notifyLevel[response.alert.level]);
                        }
                        setIsLoadingButtonB(false);
                    }).catch(() => {
                        notify('inecl.messages.error', notifyLevel[levelErrors.ERROR]);
                        setIsLoadingButtonB(false);
                    }).finally(() => {
                        onSuccess();
                    });
                } else {
                    fetch(`${VITAL_CARD_IN_ECL_GENERAR_ODA}?cliente=${estadoCuenta.codigo}&empresa=${empresa}&farmacias=${farmacia || null}&fechaDesde=${desde}&fechaHasta=${hasta}`, {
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
                                setTitleReport(json.file.name);
                                setFileReport(json.file.content);
                                setModalReport(true);
                            } else {
                                const key = json.alert.message;
                                const message = translate(`inecl.messages.${key}`);
                                notify(message, notifyLevel[json.alert.level]);
                            }
                            setIsLoadingButtonB(false);
                        })
                        .catch((error) => {
                            notify('Error inesperado en el servidor', notifyLevel.ERROR);
                        })
                        .finally(() => {
                            setIsLoadingButtonB(false);
                            onSuccess();
                        });
                }
            } else {
                setIsLoadingButtonB(false);
            }
        } else {
            const re = /^[0-9,]+[0-9]$/;
            if (farmacia.length > 1 && !re.test(farmacia)) {
                alert('El formato del campo farmacia no es correcto. Ej: 1,2,3');
                setIsLoadingButtonB(false);
                return;
            }
            const r1 = window.confirm(translate('inecl.messages.reporteExcel'));
            if (r1 === true) {
                simpleGet(`${VITAL_CARD_IN_ECL_GENERAR_EXCEL_ODA}?${params.toString()}`).then((response) => {
                    if (response.alert.level === levelErrors.INFO) {
                        const key = response.alert.message;
                        const message = translate(`inecl.messages.${key}`);
                        const base64F = response.file.content;
                        const link = document.createElement('a');
                        link.download = `${response.file.name}.${response.file.extension}`;
                        link.href = `data:application/vnd.ms-excel;base64,${base64F}`;
                        link.charset = 'ISO-8859-1';
                        document.body.appendChild(link);
                        link.click();
                        link.remove();
                        notify(message, notifyLevel[response.alert.level]);
                    } else {
                        const key = response.alert.message;
                        const message = translate(`inecl.messages.${key}`);
                        notify(message, notifyLevel[response.alert.level]);
                    }
                    setIsLoadingButtonB(false);
                }).catch(() => {
                    notify('inecl.messages.error', notifyLevel[levelErrors.ERROR]);
                    setIsLoadingButtonB(false);
                }).finally(() => { onSuccess(); });
            } else {
                fetch(`${VITAL_CARD_IN_ECL_GENERAR_ODA}?cliente=${estadoCuenta.codigo}&empresa=${empresa}&farmacias=${farmacia || null}&fechaDesde=${desde}&fechaHasta=${hasta}`, {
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
                            setTitleReport(json.file.name);
                            setFileReport(json.file.content);
                            setModalReport(true);
                        } else {
                            const key = json.alert.message;
                            const message = translate(`inecl.messages.${key}`);
                            notify(message, notifyLevel[json.alert.level]);
                        }
                        setIsLoadingButtonB(false);
                    })
                    .catch((error) => {
                        notify('Error inesperado en el servidor', notifyLevel.ERROR);
                    })
                    .finally(() => {
                        setIsLoadingButtonB(false);
                        onSuccess();
                    });
            }
        }
    };

    const iniciarProceso = () => {
        setIsLoadingButtonA(true);
        const requestBody = {};
        requestBody.estadoCuenta = estadoCuenta;
        requestBody.grupoClientes = grupoCliente;
        requestBody.empresa = empresa;
        requestBody.sucursal = sucursal;
        if (farmacia) {
            const re = /^[0-9,]+[0-9]$/;
            if (farmacia.length > 1 && !re.test(farmacia)) {
                alert('El formato del campo farmacia no es correcto. Ej: 1,2,3');
                setIsLoadingButtonA(false);
                return;
            }
            requestBody.farmacias = farmacia;
        }
        requestBody.fechaDesde = desde;
        requestBody.fechaHasta = hasta;

        fetch(`${VITAL_CARD_IN_ECL_INICIAR_PROCESO}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
                'Accept-Encoding': 'gzip, deflate',
            },
            method: 'POST',
            body: JSON.stringify(requestBody),
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.alert.level === levelErrors.INFO) {
                    setTitleReport(json.file.name);
                    setFileReport(json.file.content);
                    setModalReport(true);
                } else {
                    const key = json.alert.message;
                    const message = translate(`inecl.messages.${key}`);
                    notify(message, notifyLevel[json.alert.level]);
                }
                setIsLoadingButtonA(true);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoadingButtonA(false);
                onSuccess();
            });
    };

    return <>
        <Dialog open={openModal} maxWidth={'sm'} fullWidth>
            <DialogTitle id="id">
                <Box display="flex" alignItems="center">
                    <Box flexGrow={1} >{translate('inecl.fields.fechasReporte')}</Box>
                    <Box>
                        <IconButton onClick={closeModal}>
                            <CloseIcon />
                        </IconButton>
                    </Box>
                </Box>
            </DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={6} xs={6}>
                        <TextFieldUi id="a" type="date"
                            defaultValue={moment().format('YYYY-MM-DD')}
                            inputProps={{
                                max: hasta,
                            }}
                            label={translate('inecl.fields.desde')}
                            fullWidth
                            value={desde}
                            onChange={(e) => {
                                if (moment(e.target.value).isValid()) {
                                    setDesde(e.target.value);
                                    // setFechaInicio(e.target.value);
                                    setState({ dateError: null });
                                    setIsValidateDate(false);
                                } else {
                                    setIsValidateDate(true);
                                    setState({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                }
                            }}
                            InputLabelProps={{ shrink: true }}
                            {...{ ...(state.dateError ? state.dateError : {}) }}
                        />
                    </Grid>
                    <Grid item md={6} xs={6}>
                        <TextFieldUi id="a" type="date"
                            defaultValue={moment().format('YYYY-MM-DD')}
                            inputProps={{
                                max: moment().format('YYYY-MM-DD'),
                                min: desde,
                            }}
                            label={translate('inecl.fields.hasta')}
                            fullWidth
                            value={hasta}
                            onChange={(e) => setHasta(e.target.value)}
                            InputLabelProps={{ shrink: true }}/>
                    </Grid>
                    <Grid item md={12} xs={12}>
                        <TextFieldUi id="a" label={translate('inecl.fields.farmacia')} fullWidth placeholder={translate('inecl.fields.placeHolderFarmacia')}
                            value={farmacia} onChange={(e) => {
                                console.log(e.target.value);
                                const re = /^[0-9,]*$/;
                                if (e.target.value === '' || re.test(e.target.value)) {
                                    setFarmacia(e.target.value);
                                }
                            }} InputLabelProps={{ shrink: true }}/>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={iniciarProceso}
                    disabled={isLoadingButtonA}
                    fullWidth>
                    {translate('inecl.actions.inicarProceso')}
                    { isLoadingButtonA ? <CircularProgress className={classes.circularProgress} color="inherit" size={20} /> : null }
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={generarExcel}
                    disabled={isLoadingButtonB}
                    fullWidth>
                    {translate('inecl.actions.reporteXOda')}
                    { isLoadingButtonB ? <CircularProgress className={classes.circularProgress} color="inherit" size={20} /> : null }
                </Button>
            </DialogActions>
        </Dialog>
        <PDFViewerBASE64 openModal={modalReport} handleClose={() => setModalReport(false)} title={titleReport} filePdfs={fileReport} />
    </>;
};

export default DialogReportODA;
