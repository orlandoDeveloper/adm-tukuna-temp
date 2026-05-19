import * as React from 'react';

import {
    Button, Card, CardContent, Checkbox,
    CircularProgress,
    Dialog,
    DialogActions,
    FormControl, FormControlLabel,
    Grid,
    InputLabel,
    MenuItem,
    Select, TextField as TextFieldUI,
    TextField as TextFieldUi,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import {
    composeValidators, Datagrid, ListContextProvider, TextField, useNotify, useRefresh, useTranslate, SimpleForm, SelectInput, TextInput,
} from 'react-admin';
import { useEffect, useState } from 'react';
import Autocomplete from '@material-ui/lab/Autocomplete';
import moment from 'moment';
import {
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS,
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_FARMACIAS,
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_GRUPO_CLIENTES,
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_INSERT_IND,
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_UPDATE_IND, VITAL_CARD_PRC_IN_CI_PLAN_CREDITO_ADI,
    VITAL_CARD_PRC_IN_CI_PLAN_CREDITO_INSERT,
    VITAL_CARD_PRC_IN_CI_PLAN_CREDITO_UPDATE,
} from '../../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../../configuration/commons';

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
    formControl: {
        width: '100%',
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    select: {
        height: '19px',
        fontSize: 14,
    },
    label: {
        fontSize: '14px',
    },
    title: {
        fontSize: 12,
    },
}));

const EditaPlanCredito = ({
    openModal, closeModal, codigoTarjeta, planAnterior, onRefresh, sucursal,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const TextFieldStyle = {
        height: 20,
        padding: '0',
        fontSize: 14,
    };

    const opciones = [
        { id: 0, name: 'Corriente' },
        { id: 1, name: 'Con Interés' },
        { id: 4, name: 'Sin Interés' },
    ];

    const [cadenaF, setCadenaF] = useState(null);
    const [cadenaS, setCadenaS] = useState(null);
    const [cadenaO, setCadenaO] = useState(null);
    const [cadenaFR, setCadenaFR] = useState(null);
    const [tipoCuenta, setTipoCuenta] = React.useState(null);
    const [emisorBancario, setEmisorBancario] = React.useState(null);
    const [codigoPlan, setCodigoPlan] = useState(null);
    const [descripcion, setDescripcion] = useState(null);
    const [interes, setInteres] = useState(null);
    const [interesAnterior, setInteresAnterior] = useState(null);
    const [cuotas, setCuotas] = useState(null);
    const [formatoRecap, setFormatoRecap] = useState(null);
    const [tipoCredito, setTipoCredito] = useState(null);
    const [detalle, setDetalle] = useState(null);
    const [estableC, setEstableC] = useState(null);
    const [autManual, setAutManual] = useState(null);
    const [establecimiento, setEstablecimiento] = useState(null);
    const [limitePiso, setLimitePiso] = useState(null);
    const [groupCode, setGroupCode] = useState(null);
    const [franquicia, setFranquicia] = useState(null);
    const [bancos, setBancos] = useState(null);
    const [vigenciaInteres, setVigenciaInteres] = useState(moment().format('YYYY-MM-DD'));
    const [cuotasTarjetaHabientes, setCuotasTarjetaHabientes] = useState(null);
    const [extencion, setExtencion] = useState(null);
    const [sigla, setSigla] = useState(null);
    const [track2, setTrack2] = useState(null);
    const [track3, setTrack3] = useState(null);
    const [cvv, setCvv] = useState(null);
    const [sinComision, setSinComision] = useState(null);
    const [activoPlanesPago, setActivoPlanesPago] = useState(null);

    const [planCreditoAdi, setPlanCreditoAdi] = useState({});

    useEffect(() => {
        if (openModal) {
            completeFields(planAnterior);
            getPlanCreditoAdicional(planAnterior);
        }
    }, [openModal]);

    const completeFields = (element) => {
        setCadenaF(element.cadenaFyb === 'S');
        setCadenaS(element.cadenaSana === 'S');
        setCadenaO(element.cadenaOki === 'S');
        setCadenaFR(element.cadenaFr === 'S');
        setDescripcion(element.descripcion);
        setCodigoPlan(element.codigo);
        setInteres(element.interes);
        setInteresAnterior(element.interesAnterior);
        setCuotas(element.cuotas);
        setFormatoRecap(element.formatoRecap);
        setTipoCredito(element.tipoCredito);
        setDetalle(element.detalle);
        setLimitePiso(element.limitePiso);
        setVigenciaInteres(element.vigenciaInteres);
        setCuotasTarjetaHabientes(element.cuotasTarjetahabiente);
        setExtencion(element.extension);
        setSigla(element.sigla);
        setActivoPlanesPago(element.activo);

        setEstableC(element.establec);
        setAutManual(element.autManual === 'S');
        setEstablecimiento(element.establecimiento);
        setTipoCuenta(element.tipoCuenta);
        setEmisorBancario(element.emisor);
        // setGroupCode(element.nombreC);
        // setFranquicia(element.nombreC);
        // setBancos(element.nombreC);
        setTrack2(element.track2 === 'S');
        setTrack3(element.track3 === 1);
        setCvv(element.cvv === 'S');
        setSinComision(element.sinComision);
    };

    const getPlanCreditoAdicional = (codigoPlan) => {
        const param = { planCredito: codigoPlan.codigo, sucursal };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_PRC_IN_CI_PLAN_CREDITO_ADI}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.planCreditoAdi) {
                    setPlanCreditoAdi(json.planCreditoAdi);
                    setGroupCode(json.planCreditoAdi.groupcode);
                    setFranquicia(json.planCreditoAdi.franquicia);
                    setBancos(json.planCreditoAdi.bancos);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const onSave = () => {
        const planCredito = planAnterior;
        planCredito.descripcion = descripcion;
        planCredito.tarjetaCredito = codigoTarjeta;
        planCredito.interes = interes;
        planCredito.formatoRecap = formatoRecap;
        planCredito.extension = extencion;
        planCredito.tipoCredito = tipoCredito;
        planCredito.cuotasTarjetahabiente = cuotasTarjetaHabientes;
        planCredito.vigenciaInteres = vigenciaInteres;
        planCredito.interesAnterior = interesAnterior;
        planCredito.limitePiso = limitePiso;
        planCredito.activo = 'S';
        planCredito.sigla = sigla;
        planCredito.establecimiento = establecimiento;
        planCredito.detalle = detalle;
        planCredito.tipoCuenta = tipoCuenta;
        planCredito.emisor = emisorBancario;
        planCredito.establec = estableC;
        planCredito.autManual = autManual ? 'S' : 'N';
        planCredito.track2 = track2 ? 'S' : 'N';
        planCredito.track3 = track3 ? 1 : 0;
        planCredito.cvv = cvv ? 'S' : 'N';
        planCredito.sinComision = sinComision ? 'S' : 'N';
        planCredito.cadenaFyb = cadenaF ? 'S' : 'N';
        planCredito.cadenaSana = cadenaS ? 'S' : 'N';
        planCredito.cadenaOki = cadenaO ? 'S' : 'N';
        planCredito.cadenaFr = cadenaFR ? 'S' : 'N';

        const objPlanCreditoAdi = planCreditoAdi;
        objPlanCreditoAdi.groupcode = groupCode;
        objPlanCreditoAdi.franquicia = franquicia;
        objPlanCreditoAdi.bancos = bancos;

        const requestBody = {};
        requestBody.sucursal = sucursal;
        requestBody.planCredito = planCredito;
        requestBody.planCreditoAdi = objPlanCreditoAdi;

        console.log('<--| Obj plan credito :', planCredito);

        if (!estableC) {
            notify('Debe ingresar código de Establecimiento.', notifyLevel.ERROR);
            return;
        }

        setLoading(true);

        fetch(`${VITAL_CARD_PRC_IN_CI_PLAN_CREDITO_UPDATE}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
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
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                    closeModal();
                } else {
                    const key = json.excepcion.mensaje;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                onRefresh();
                setLoading(false);
            });
    };

    return <>
        <Dialog open={openModal} maxWidth={'md'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Definición de planes de pago para tarjetas de crédito - Editar</DialogTitle>
            <DialogContent dividers>
                <Card className={classes.root}>
                    <CardContent>
                        <Grid container spacing={2}>
                            <Grid item md={3}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={cadenaF} onChange={() => setCadenaF(!cadenaF)} name="complete" />}
                                    label={translate('inci.fields.cadenaF')}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={cadenaS} onChange={() => setCadenaS(!cadenaS)} name="complete" />}
                                    label={translate('inci.fields.cadenaS')}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={cadenaO} onChange={() => setCadenaO(!cadenaO)} name="complete" />}
                                    label={translate('inci.fields.cadenaO')}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={cadenaFR} onChange={() => setCadenaFR(!cadenaFR)} name="complete" />}
                                    label={translate('inci.fields.cadenaFR')}
                                />
                            </Grid>
                            <Grid item md={4}>
                                <TextFieldUi
                                    label={translate('inci.fields.descripcion')}
                                    value={descripcion}
                                    onChange={(e) => setDescripcion(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={4}>
                                <TextFieldUi
                                    label={translate('inci.fields.interes')}
                                    value={interes}
                                    onChange={(e) => setInteres(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={4}>
                                <TextFieldUi
                                    label={translate('inci.fields.vigenciaInteres')}
                                    value={vigenciaInteres}
                                    onChange={(e) => setVigenciaInteres(e.target.value)}
                                    size={'small'}
                                    type={'date'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={12}>
                                <TextFieldUi
                                    label={translate('inci.fields.interesAnterior')}
                                    value={interesAnterior}
                                    onChange={(e) => setInteresAnterior(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.cuotas')}
                                    value={cuotas}
                                    onChange={(e) => setCuotas(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.cuotasTarjetaHabientes')}
                                    value={cuotasTarjetaHabientes}
                                    onChange={(e) => setCuotasTarjetaHabientes(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.formatoRecap')}
                                    value={formatoRecap}
                                    onChange={(e) => setFormatoRecap(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.extencion')}
                                    value={extencion}
                                    onChange={(e) => setExtencion(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.tipoCredito')}
                                    value={tipoCredito}
                                    onChange={(e) => setTipoCredito(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.sigla')}
                                    value={sigla}
                                    onChange={(e) => setSigla(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={12}>
                                <TextFieldUi
                                    label={translate('inci.fields.detalle')}
                                    value={detalle}
                                    onChange={(e) => setDetalle(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.estableC')}
                                    value={estableC}
                                    onChange={(e) => setEstableC(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={true} name="complete" />}
                                    label={translate('inci.fields.activo')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={autManual} onChange={() => setAutManual(!autManual)} name="complete" />}
                                    label={translate('inci.fields.autManual')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={track2} onChange={() => setTrack2(!track2)} name="complete" />}
                                    label={translate('inci.fields.track2')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.establecimiento')}
                                    value={establecimiento}
                                    onChange={(e) => setEstablecimiento(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={track3} onChange={() => setTrack3(!track3)} name="complete" />}
                                    label={translate('inci.fields.track3')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.limitePiso')}
                                    value={limitePiso}
                                    onChange={(e) => setLimitePiso(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={cvv} onChange={() => setCvv(!cvv)} name="complete" />}
                                    label={translate('inci.fields.cvv')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.groupCode')}
                                    value={groupCode}
                                    onChange={(e) => setGroupCode(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={sinComision} onChange={() => setSinComision(!sinComision)}name="complete" />}
                                    label={translate('inci.fields.sinComision')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControl fullWidth>
                                    <InputLabel id="tipo-cuenta">Tipo de Cuenta</InputLabel>
                                    <Select
                                        labelId="tipo-cuenta-label"
                                        value={tipoCuenta}
                                        onChange={(e) => setTipoCuenta(e.target.value)}
                                    >
                                        <MenuItem value={0}>Corriente</MenuItem>
                                        <MenuItem value={1}>Con Interés</MenuItem>
                                        <MenuItem value={4}>Sin Interés</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.emisorBancario')}
                                    value={emisorBancario}
                                    onChange={(e) => setEmisorBancario(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={12}>
                                <TextFieldUi
                                    label={translate('inci.fields.franquicia')}
                                    value={franquicia}
                                    onChange={(e) => setFranquicia(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={12}>
                                <TextFieldUi
                                    label={translate('inci.fields.bancos')}
                                    value={bancos}
                                    onChange={(e) => setBancos(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </DialogContent>
            <br/>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size={'large'}
                    disabled={loading}
                    onClick={() => onSave()}
                    fullWidth>
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('inci.actions.save')}
                </Button>
                <Button
                    variant="contained"
                    color="default"
                    disabled={loading}
                    onClick={() => { closeModal(); }}
                    fullWidth>
                    {translate('quotas.fields.cancel')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default EditaPlanCredito;
