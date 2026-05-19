import React, { useEffect, useRef, useState } from 'react';
import { makeStyles, withStyles, ThemeProvider as MuiThemeProvider } from '@material-ui/core/styles';
import { useDispatch, useSelector } from 'react-redux';
import {
    Button,
    Card,
    CardContent,
    Dialog,
    DialogActions, DialogContent,
    FormControl,
    Grid,
    TextField, FormControlLabel,
    Checkbox,
} from '@material-ui/core';
import {
    DateField,
    Title,
    useNotify,
    useTranslate,
} from 'react-admin';

import CallToActionIcon from '@material-ui/icons/CallToAction';
import SaveAltIcon from '@material-ui/icons/SaveAlt';
import MuiDialogTitle from '@material-ui/core/DialogTitle';

import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import WorkOffIcon from '@material-ui/icons/WorkOff';
import EventSeatIcon from '@material-ui/icons/EventSeat';
import CircularProgress from '@material-ui/core/CircularProgress';
import Typography from '@material-ui/core/Typography';
import InputMask from 'react-input-mask';
import moment from 'moment';
import DialogBusinessSelects from './DialogBusinessSelects';
import DuePaymentsList from './DuePaymentsList';

import {
    VITAL_CARD_PAYMENTS_DUE, VITAL_CARD_PAYMENTS_INVOICE,
    VITAL_CARD_SELECT_PAGOS, VITAL_CARD_REPORT_PAGOS,
    VITAL_CARD_SEAT_DETAILS, VITAL_CARD_INVOICE_SRI,
    VITAL_CARD_INVOICE_DOCUMENT,
} from '../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../configuration/commons';

import OutlinedDiv from './OutlinedDiv';
import DueSeatList from './DueSeatList';
import DialogDocumentInvoice from './dialogs/DialogDocumentInvoice';
// import businessSlice from '../../shared/business/slices/BusinessSlice';

const stylesDialog = (theme) => ({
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

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
        backgroundColor: theme.palette.background.paper,
    },
    input: {
        // background: 'rgb(232, 241, 250)',
        // backgroundColor: 'rgb(232, 241, 250)',
    },
    closeButton: {
        position: 'absolute',
        right: theme.spacing(1),
        top: theme.spacing(2),
        color: theme.palette.grey[500],
    },
    margin: {
        margin: theme.spacing(0.5),
    },
}));

moment.locale('es');

const AccountsReceivableShow = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
    const notify = useNotify();
    const classes = useStyles();
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(0);
    const [docInternoPago, setDocInternoPago] = useState(0);
    const [isDialogPagos, setIsDialogPagos] = useState(false);
    const [isDialogConsultas, setIsDialogConsultas] = useState(false);
    const [isDialogAsientos, setIsDialogAsientos] = useState(false);
    const [numeroCuenta, setNumeroCuenta] = useState('');

    const nombreEmpresa = useSelector((state) => state.dialogBusiness.razonSocialEmpresa);
    const empresaId = useSelector((state) => state.dialogBusiness.empresaId);

    // const [numeroFactura, setNumeroFactura] = useState('');
    const [pagos, setPagos] = useState([]);
    const [cutoasVencimiento, setCutoasVencimiento] = useState([]);
    const [asientos, setAsientos] = useState([]);
    const [dataFactureInvoice, setDataFactureInvoice] = useState([]);

    // const [dateInit, setDateInit] = useState('2002-02-01');
    // const [dateEnd, setDateEnd] = useState('2002-06-01');
    const [dateInit, setDateInit] = useState(moment().format('YYYY-MM-DD'));
    const [dateEnd, setDateEnd] = useState(moment().format('YYYY-MM-DD'));
    // const maxDate = moment().format('YYYY-MM-DD');

    const [numeroDocumento, setNumeroDocumento] = useState(undefined);
    const [invoiceNumber, setInvoiceNumber] = useState('');

    const [isSearchInvoiceEnabled, setIsSearchInvoiceEnabled] = useState(false);
    const [isReportPaymentsEnabled, setIsReportPaymentsEnabled] = useState(false);
    const [isLoadingReportPayments, setIsLoadingReportPayments] = useState(false);

    const [isLoadingReportPagos, setIsLoadingReportPagos] = useState(false);
    const [isLoadingReportFacture, setIsLoadingReportFacture] = useState(false);

    const [isDocumentNumber, setIsDocumentNumber] = useState(false);
    const [isInvoiceNumber, setIsInvoiceNumber] = useState(false);

    const [isPagosEnabled, setIsPagosEnabled] = useState(false);

    const [dialogDocumentInvoice, setDialogDocumentInvoice] = useState(false);

    const INVOICE_NUMBER_LENGTH = 15;
    const ACCOUNT_NUMBER_LENGTH = 10;

    const empresaSANAOKI = '8,11';

    const handleGenerateClick = async () => {
        if (dateInit === '' || dateEnd === '') {
            notify('Seleccione el rango de fecha {Desde-Hasta}', notifyLevel.WARN);
            return;
        }
        setIsReportPaymentsEnabled(false);
        setIsLoadingReportPayments(true);
        const empresa = empresaId === 1 ? empresaId.toString().concat(',', empresaSANAOKI) : empresaId;
        // eslint-disable-next-line no-shadow
        const user = JSON.parse(localStorage.getItem('user'));
        await fetch(`${VITAL_CARD_REPORT_PAGOS}?cuenta=${numeroCuenta}&fechaDesde=${dateInit}&fechaHasta=${dateEnd}&empresa= ${empresa} `, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.alert.level === levelErrors.INFO) {
                    const keyError = json.alert.message;
                    const message = translate(`accountsreceivable.${keyError}`);
                    const base64F = json.file.content;
                    const link = document.createElement('a');
                    link.download = `${json.file.name}.${json.file.extension}`;
                    link.href = `data:application/vnd.ms-excel;base64,${base64F}`;
                    link.charset = 'ISO-8859-1';
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                    notify(message, notifyLevel[json.alert.level]);
                    setIsLoadingReportPayments(false);
                    clearNewForm();
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoadingReportPayments(false);
            });
    };

    function clearNewForm() {
        setNumeroCuenta('');
        setDateInit(moment().format('YYYY-MM-DD'));
        setDateEnd(moment().format('YYYY-MM-DD'));
        setIsReportPaymentsEnabled(false);
    }

    const onclikDialogPagos = (event) => {
        callOpenDialoPagos('numDoc');
    };

    const onclickDialogFactura = (event) => {
        let typeCall = '';
        if (isInvoiceNumber === true && isDocumentNumber === true) {
            typeCall = 'numFact';
        } else {
            if (isInvoiceNumber === true) typeCall = 'numFact';
            if (isDocumentNumber === true) typeCall = 'numDoc';
        }
        callOpenDialoFactura(typeCall);
    };

    function callOpenDialoPagos(typeCall) {
        setPagos([]);
        if (typeCall === 'numDoc') {
            setIsLoadingReportPagos(true);
            setIsPagosEnabled(false);
            fetch(`${VITAL_CARD_SELECT_PAGOS}?documento=${numeroDocumento} `, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    if (json.excepcion !== null) {
                        if (json.excepcion.nivel === levelErrors.ERROR) {
                            const keyError = json.excepcion.id;
                            notify(translate('accountsreceivable.incxccd.payments.auxNroPago') + numeroDocumento + translate(`accountsreceivable.${keyError}`), notifyLevel.ERROR);
                            setIsLoadingReportPagos(false);
                            setIsPagosEnabled(true);
                            return;
                        }
                    }
                    if (json.excepcion === null) {
                        setPagos(json.pago);
                        callVencimientosPagos(json.pago.documento);
                        callAsientos(json.pago.asiento);
                    }
                    setLoading(false);
                    setIsDialogPagos(true);
                    setIsLoadingReportPagos(false);
                    setIsPagosEnabled(true);
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                    // setLoading(false);
                });
        }
    }

    function callOpenDialoFactura(typeCall) {
        if (typeCall === 'numDoc') {
            setIsLoadingReportFacture(true);
            setIsSearchInvoiceEnabled(false);
            fetch(`${VITAL_CARD_INVOICE_DOCUMENT}?documento=${numeroDocumento} `, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    if (json.excepcion === null) {
                        setDataFactureInvoice(json.facturas);
                        callVencimientosFactura(json.facturas.documento);
                        callAsientos(json.facturas.asiento);
                        setDialogDocumentInvoice(true);
                        setIsSearchInvoiceEnabled(true);
                        setIsLoadingReportFacture(false);
                        return;
                    }

                    if (json.excepcion.nivel === levelErrors.ERROR) {
                        const keyError = json.excepcion.id;
                        const message = translate(`accountsreceivable.${keyError}`);
                        notify(message, notifyLevel[json.excepcion.nivel]);
                        setIsLoadingReportFacture(false);
                        setIsSearchInvoiceEnabled(true);
                    }
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                });
        }
        if (typeCall === 'numFact') {
            setIsLoadingReportFacture(true);
            setIsSearchInvoiceEnabled(false);
            fetch(`${VITAL_CARD_INVOICE_SRI}?factura=${invoiceNumber} `, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    if (json.excepcion === null) {
                        setDataFactureInvoice(json.facturas);
                        callVencimientosFactura(json.facturas.documento);
                        callAsientos(json.facturas.asiento);
                        setDialogDocumentInvoice(true);
                        setIsSearchInvoiceEnabled(true);
                        setIsLoadingReportFacture(false);
                    } else
                    if (json.excepcion.nivel === levelErrors.ERROR) {
                        const keyError = json.excepcion.id;
                        const message = translate(`accountsreceivable.${keyError}`);
                        notify(message, notifyLevel[json.excepcion.nivel]);
                        setIsLoadingReportFacture(false);
                        setIsSearchInvoiceEnabled(true);
                    }
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                    setIsLoadingReportFacture(false);
                    setIsSearchInvoiceEnabled(true);
                });
        }
    }

    const callVencimientosFactura = async (documento) => {
        if (documento === null) {
            setCutoasVencimiento([]);
            return;
        }
        await fetch(`${VITAL_CARD_PAYMENTS_INVOICE}?documento=${documento} `, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        }).then((response) => response.json())
            .then((json) => {
                setCutoasVencimiento(json.vencimientos);
            });
    };

    const callVencimientosPagos = async (documento) => {
        if (documento === null) {
            setCutoasVencimiento([]);
            return;
        }
        await fetch(`${VITAL_CARD_PAYMENTS_DUE}?documento=${documento} `, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                setCutoasVencimiento(json.vencimientos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                // setLoading(false);
            });
    };

    const callAsientos = async (asiento) => {
        if (asiento === null) {
            setAsientos([]);
            return;
        }
        await fetch(`${VITAL_CARD_SEAT_DETAILS}?asiento=${asiento} `, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                setAsientos(json.asientos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                // setLoading(false);
            });
    };

    const handleClose = () => {
        setIsDialogPagos(false);
    };

    const handleCloseVencimientos = () => {
        setIsDialogConsultas(false);
    };

    const handleCloseAsientos = () => {
        setIsDialogAsientos(false);
    };

    const handleCloseFactureDocuemnt = () => {
        setDialogDocumentInvoice(false);
    };

    const DialogTitle = withStyles(stylesDialog)((props) => {
        const {
            children, classes, onClose, ...other
        } = props;
        return (
            <MuiDialogTitle disableTypography className={classes.root} {...other} style={{ cursor: 'move' }}>
                <Typography variant="h6">{children}</Typography>
                {onClose ? (
                    <IconButton aria-label="close" className={classes.closeButton} onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                ) : null}
            </MuiDialogTitle>
        );
    });

    const handlerChangeInvoiceNumber = (eventF, eventD) => {
        if (eventD !== undefined) {
            let numberD = eventD.target.value;
            numberD = numberD.trim();
            if (numberD !== '' && numberD !== undefined) {
                controlEnableSearch(true, isInvoiceNumber);
                setIsDocumentNumber(true);
                setIsPagosEnabled(true);
                return;
            }
            controlEnableSearch(false, isInvoiceNumber);
            setIsDocumentNumber(false);
            setIsPagosEnabled(false);
            return;
        }

        if (eventF === undefined) { return; }

        let number = eventF.target.value;
        number = number.trim();
        // setInvoiceNumber(eventF.target.value);

        if (number === undefined || number.length < INVOICE_NUMBER_LENGTH) {
            controlEnableSearch(isDocumentNumber, false);
            setIsInvoiceNumber(false);
            return;
        }
        controlEnableSearch(isDocumentNumber, true);
        setIsInvoiceNumber(true);
        // controlEnableSearch(isInvoiceNumber, true);
    };

    const controlEnableSearch = (bolF, bolD) => {
        setIsSearchInvoiceEnabled(bolF || bolD);
    };

    const validateReportPaymentButton = (accountNumber) => {
        const cleanAccountNumber = accountNumber.trim().replace(/\s/g, '');
        const isValidAccountNumber = (cleanAccountNumber.length === ACCOUNT_NUMBER_LENGTH + 2);
        // const isValidDateIni = dateInit !== '';
        // const isValidDateEnd = dateEnd !== '';
        const canEnableButton = isValidAccountNumber; // && isValidDateIni && isValidDateEnd;
        setIsReportPaymentsEnabled(canEnableButton);
    };

    return <>
        <DialogBusinessSelects/>
        <div>
            <Card className={classes.card}>
                <CardContent>
                    <Title title="Consulta Pagos || Documentos"/>
                    <Grid container spacing={3}>
                        <Grid item xs={6} >
                            <OutlinedDiv label='Consulta de Pagos'>
                                <form>
                                    <Grid container >
                                        <Grid item xs={6}>
                                            <Grid container alignItems="flex-start" spacing={3}>
                                                <Grid item xs={12}>
                                                    <MuiThemeProvider>
                                                        <InputMask
                                                            label='Nro. Cuenta'
                                                            mask="99.99999.999"
                                                            value={numeroCuenta}
                                                            fullWidth={true}
                                                            onChange={(event) => {
                                                                setNumeroCuenta(event.target.value);
                                                                validateReportPaymentButton(event.target.value);
                                                            }}
                                                            maskChar=" "
                                                        >
                                                            {() => <TextField label='Nro. Cuenta'/>}
                                                        </InputMask>
                                                    </MuiThemeProvider>
                                                </Grid>
                                                <Grid item xs={12} spacing={16}>
                                                    <TextField
                                                        label={translate('recaps.fields.dateInit')}
                                                        value={dateInit}
                                                        required
                                                        onChange={(event) => setDateInit(event.target.value)}
                                                        type="date"
                                                        className={classes.textField}
                                                        InputLabelProps={{ shrink: true }}
                                                        defaultValue={moment().format('YYYY-MM-DD')}
                                                        inputProps={{
                                                            max: moment().format('YYYY-MM-DD'),
                                                        }}
                                                    />
                                                </Grid>
                                                <Grid item xs={12}>
                                                    <FormControl className={classes.formControl}>
                                                        <TextField
                                                            label={translate('recaps.fields.dateEnd')}
                                                            value={dateEnd}
                                                            required
                                                            onChange={(event) => setDateEnd(event.target.value)}
                                                            type="date"
                                                            className={classes.textField}
                                                            InputLabelProps={{ shrink: true }}
                                                            defaultValue={moment().format('YYYY-MM-DD')}
                                                            inputProps={{
                                                                max: moment().format('YYYY-MM-DD'),
                                                            }}
                                                        />
                                                    </FormControl>
                                                </Grid>
                                                <br/>
                                                <Grid item xs={12}>
                                                    <Button
                                                        variant="contained"
                                                        color="primary"
                                                        size="small"
                                                        style={{ textTransform: 'none' }}
                                                        disabled={!isReportPaymentsEnabled}
                                                        className={classes.button}
                                                        startIcon={<SaveAltIcon />}
                                                        onClick={handleGenerateClick}
                                                    >
                                                        { isLoadingReportPayments ? <CircularProgress size={'24px'}/> : '' } {translate('accountsreceivable.buttons.paymentreport')}
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </Grid>
                                        <Grid item xs={6}></Grid>
                                    </Grid>
                                </form>
                            </OutlinedDiv>
                        </Grid>
                        <Grid item xs={6}>
                            <OutlinedDiv label='Consulta Documentos'>
                                <Grid container spacing={3}>
                                    <Grid item xs={12} sm={6}>
                                        <form>
                                            <Grid container spacing={3}>
                                                <Grid item xs={12}>
                                                    <TextField label="Doc. Interno /Pagos" source="documento" fullWidth type="number"
                                                        inputProps={{
                                                            min: 1,
                                                        }}
                                                        onChange={(event) => {
                                                            setNumeroDocumento(event.target.value);
                                                            handlerChangeInvoiceNumber(undefined, event);
                                                        }} />
                                                </Grid>
                                                <Grid item xs={12}>
                                                    <Button
                                                        variant="contained"
                                                        color="primary"
                                                        size="small"
                                                        style={{ textTransform: 'none' }}
                                                        className={classes.button}
                                                        startIcon={<CallToActionIcon />}
                                                        onClick={onclikDialogPagos}
                                                        fullWidth
                                                        disabled={!isPagosEnabled}
                                                    >
                                                        { isLoadingReportPagos ? <CircularProgress size={'24px'}/> : translate('accountsreceivable.actions.payment')}
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </form>
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <form noValidate>
                                            <Grid container spacing={3}>
                                                <Grid item xs={12}>
                                                    <MuiThemeProvider>
                                                        <InputMask
                                                            label="Nro. Factura"
                                                            mask="999-999-999999999"
                                                            value={invoiceNumber}
                                                            maskChar=" "
                                                            onChange={(event) => {
                                                                setInvoiceNumber(event.target.value);
                                                                handlerChangeInvoiceNumber(event, undefined);
                                                            }}
                                                        >
                                                            {() => <TextField label="Nro. Factura" fullWidth/>}
                                                        </InputMask>
                                                    </MuiThemeProvider>
                                                </Grid>
                                                <Grid item xs={12}>
                                                    <Button
                                                        variant="contained"
                                                        color="primary"
                                                        size="small"
                                                        style={{ textTransform: 'none' }}
                                                        disabled={!isSearchInvoiceEnabled}
                                                        className={classes.button}
                                                        startIcon={<CallToActionIcon />}
                                                        onClick={onclickDialogFactura}
                                                        fullWidth
                                                    >
                                                        { isLoadingReportFacture ? <CircularProgress size={'24px'}/> : translate('accountsreceivable.actions.selected')}
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </form>
                                    </Grid>
                                </Grid>
                            </OutlinedDiv>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </div>

        <Dialog dividers open={isDialogPagos} onClose={handleClose} aria-labelledby="simple-dialog-title" onBackdropClick="false"
            maxWidth="md">
            <DialogTitle onClose={handleClose} >Consultas de Pagos</DialogTitle>
            <DialogContent dividers>
                <OutlinedDiv label='Datos'>
                    <form className={classes.root} noValidate >
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <TextField label="Empresa" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={nombreEmpresa} onChange={(e) => {
                                        e.target.value = nombreEmpresa;
                                    }} />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField id="pagos.clienten" label="Sucursal" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.sucNombre} onChange={(e) => {
                                        e.target.value = pagos.sucNombre;
                                    }} />
                            </Grid>
                            <Grid item xs={3}>
                                <TextField id="pagos.clienten" label="Documento" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                        className: classes.input,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.documento} onChange={(e) => {
                                        e.target.value = pagos.documento;
                                    }} />
                            </Grid>
                            <Grid item xs={3}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="large"
                                    style={{ textTransform: 'none' }}
                                    className={classes.margin}
                                    startIcon={<WorkOffIcon/>}
                                    onClick={ () => { setIsDialogConsultas(true); }}
                                >
                                    {translate('accountsreceivable.labels.maturities')}
                                </Button>
                            </Grid>
                            <Grid item xs={3}>
                                <TextField id="pagos.clienten" label="Fecha" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                        className: classes.input,
                                    }}
                                    type ="date"
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.fecha} onChange={(e) => {
                                        e.target.value = pagos.fecha;
                                    }} />
                            </Grid>
                            <Grid item xs={3}>
                                <TextField id="pagos.clienten" label="Fecha Registro" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                        className: classes.input,
                                    }}
                                    type ="date"
                                    variant="filled"
                                    className={classes.root}
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.fechaRegistro} onChange={(e) => {
                                        e.target.value = pagos.fechaRegistro;
                                    }} />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField id="pagos.clienten" label="Cliente" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.clienten} onChange={(e) => {
                                        e.target.value = pagos.clienten;
                                    }} />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField id="pagos.clienten" label="Usuario" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.usuario} onChange={(e) => {
                                        e.target.value = pagos.usuario;
                                    }} />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField id="pagos.clienten" label="TipoFactura" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.tfaDescripcion} onChange={(e) => {
                                        e.target.value = pagos.tfaDescripcion;
                                    }} />
                            </Grid>
                            <Grid item xs={3} alignItems="center">
                                <FormControlLabel
                                    control={<Checkbox checked={pagos.contabiliza === 'S'} name="pagos.contabiliza" />}
                                    label="Contabiliza"
                                />
                            </Grid>
                            <Grid item xs={3}>
                                <TextField id="pagos.clienten" label="Asiento" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.asiento} onChange={(e) => {
                                        e.target.value = pagos.asiento;
                                    }} />
                            </Grid>
                            <Grid item xs={2}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="large"
                                    style={{ textTransform: 'none' }}
                                    className={classes.margin}
                                    startIcon={<EventSeatIcon/>}
                                    onClick={ () => { setIsDialogAsientos(true); }}
                                >
                                    {translate('accountsreceivable.labels.seat')}
                                </Button>
                            </Grid>
                            <Grid item xs={6}>
                                <TextField id="pagos.valorRecibido" label="ValorRecibido" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.valorRecibido} onChange={(e) => {
                                        e.target.value = pagos.valorRecibido;
                                    }} />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField id="pagos.valor" label="Valor" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.valor} onChange={(e) => {
                                        e.target.value = pagos.valor;
                                    }} />
                            </Grid>
                            <Grid item xs={6}>
                                <FormControlLabel
                                    control={<Checkbox checked={pagos.retencionFuente === 'S'} name="pagos.retencionFuente" />}
                                    label="Retencion Fuente"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField id="pagos.valorRetencion" label="Valor" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.valorRetencion} onChange={(e) => {
                                        e.target.value = pagos.valorRetencion;
                                    }} />
                            </Grid>
                            <Grid item xs={4}>
                                <FormControlLabel
                                    control={<Checkbox checked={pagos.notaCredito === 'S'} name="pagos.notaCredito" />}
                                    label="Nota Credito"
                                />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField id="pagos.numeroNc" label="Numero Nc" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.numeroNc} onChange={(e) => {
                                        e.target.value = pagos.numeroNc;
                                    }} />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField id="pagos.valorNc" label="Valor Nc" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.valorNc} onChange={(e) => {
                                        e.target.value = pagos.valorNc;
                                    }} />
                            </Grid>
                            <Grid item xs={6}>
                                <FormControlLabel
                                    control={<Checkbox checked={pagos.retencionIva === 'S'} name="pagos.retencionIva" />}
                                    label="Retencion IVA"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField id="pagos.valorRetencionIva" label="Valor Retencion Iva" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.valorRetencionIva} onChange={(e) => {
                                        e.target.value = pagos.valorRetencionIva;
                                    }} />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField id="pagos.descripcionPago" label="Descripcion Pago" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    multiline={true}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={pagos.descripcionPago} onChange={(e) => {
                                        e.target.value = pagos.descripcionPago;
                                    }} />
                            </Grid>
                        </Grid>
                    </form>
                </OutlinedDiv>
            </DialogContent>
            <DialogActions>

            </DialogActions>
        </Dialog>

        <DialogDocumentInvoice stateDialog={dialogDocumentInvoice} dataFactureDocument={dataFactureInvoice} razonSocial={nombreEmpresa}
            cutoasVencimiento={cutoasVencimiento} asientos={asientos}
            handleClose={handleCloseFactureDocuemnt}
        />

        {/* Consulta de vencimientos */}
        <Dialog open={isDialogConsultas} fullWidth={true} onClose={handleCloseVencimientos} aria-labelledby="draggable-dialog-title"
            maxWidth="md">
            <DialogTitle onClose={handleCloseVencimientos} style={{ cursor: 'move' }} id="draggable-dialog-title">Consultas Vencimientos</DialogTitle>
            <DialogContent dividers>
                <DuePaymentsList {...props} data={cutoasVencimiento}/>
            </DialogContent>
        </Dialog>

        {/* Consulta de asientos */}
        <Dialog open={isDialogAsientos} fullWidth={true} onClose={handleCloseAsientos}
            maxWidth="md">
            <DialogTitle onClose={handleCloseAsientos}>Consultas Asientos</DialogTitle>
            <DialogContent dividers>
                <DueSeatList {...props} data={asientos}/>
            </DialogContent>
        </Dialog>
    </>;
};
export default AccountsReceivableShow;
