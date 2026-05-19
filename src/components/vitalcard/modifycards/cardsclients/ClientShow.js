import * as React from 'react';
import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/styles';
import {
    Button,
    Card,
    CardActions,
    CardContent,
    createTheme,
    Dialog, DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Divider,
    Grid,
    TextField,
    useTheme,
} from '@material-ui/core';
import {
    fetchEnd,
    Title, useNotify, useRecordContext,
    useRedirect,
    useTranslate,
} from 'react-admin';
import { useDispatch, useSelector } from 'react-redux';
import CircularProgress from '@material-ui/core/CircularProgress';
import CheckIcon from '@material-ui/icons/Check';
import CreateIcon from '@material-ui/icons/Create';
import PlaceIcon from '@material-ui/icons/Place';
import NoSimIcon from '@material-ui/icons/NoSim';
import InputIcon from '@material-ui/icons/Input';
import HowToVoteIcon from '@material-ui/icons/HowToVote';
import HelpIcon from '@material-ui/icons/Help';
import Typography from '@material-ui/core/Typography';
import ClearIcon from '@material-ui/icons/Clear';
import {
    VITAL_CARD_SEARCH_API,
    VITAL_CARD_MODIFY_TANU_DETAIL_CLIENT_TARGET,
    VITAL_CARD_PRC_MODIFICACIONES, VITAL_CARD_MODIFY_TANU_UPDATE_TARGET_CANCEL,
} from '../../../../api-router/api-router';
import OutlinedDiv from '../../../commons/outlinediv/OutlinedDiv';
import ModificacionesProcess from './ModificacionesProcess';
import ModalConfirmAnulacion from '../dialogs/ModalConfirmAnulacion';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import DialogCausalesAnulacionList from '../dialogs/DialogCausalesAnulacionList';
import ModalConfirmCancelacion from '../dialogs/ModalConfirmCancelacion';
import ModalConfirmPerdida from '../dialogs/ModalConfirmPerdida';
import DialogLugarEntregaList from '../dialogs/DialogLugarEntregaList';
import ModalEditarCupo from '../dialogs/ModalEditarCupo';
import simpleGet from '../../../../services/simpleGet';
import paramsExtension from '../../../../tools/paramsExtension';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '10px',
    },
    textField: {
        width: '100%',
    },
    resize: {
        fontSize: '0.5rem',
    },
    labelAsterisk: {
        color: 'red',
    },
}));
const formLabelsTheme = createTheme({
    overrides: {
        MuiFormLabel: {
            asterisk: {
                color: '#db3131',
                '&$error': {
                    color: '#db3131',
                },
            },
        },
    },
});

const ClientShow = (props) => {
    const classes = useStyles();
    const translate = useTranslate();
    const dispatch = useDispatch();
    const theme = useTheme();
    const ident = useSelector((state) => state.returnParamShow.identificacionR);
    const searchType = useSelector((state) => state.returnParamShow.type);
    const notify = useNotify();
    const redirect = useRedirect();
    const numeroTarjeta = props.id;
    const user = JSON.parse(localStorage.getItem('user'));
    const [tarjetaDetalle, setTarjetaDetalle] = useState({
        nombreProducto: '',
        nombreC: '',
        tarjetaPrincipal: '',
        nombreCc: '',
        estadoTarjeta: '',
        nomEstadoTarjeta: '',
        ordenP: '',
        numeroRadicacion: '',
        corte: '',
        fechaEmision: '',
        fechaCaducidad: '',
        fechaCaducidadPlastico: '',
        fechaActualizacion: '',
        fechaAnulacion: '',
        fechaPerdida: '',
        fechaCancelacion: '',
        cupo: '',
        saldoCupo: '',
        nombreTarjeta: '',
        namebanco: '',
        debitoAutomatico: '',
        ntipocuenta: '',
        numeroCuenta: '',
        productoDiners: '',
        segmento: '',
        numeroImp: '',
        lugarEntrega: '',
        nombreE: '',
        recepcion: '',
        telefono: '',
        direccionEnvio: '',
    });
    const [data, setData] = useState([]);
    const [isLoadingStatus, setIsLoadingStatus] = useState(false);
    const [open, setOpen] = React.useState(false);

    const [dataClienteTarjeta, setDataClienteTarjeta] = useState([]);

    const [isEnableEdit, setIsEnableEdit] = useState(true);

    const [confirmModalA, setConfirmModalA] = useState(false);
    const [confirmModalC, setConfirmModalC] = useState(false);
    const [confirmModalP, setConfirmModalP] = useState(false);
    const [confirmModalM, setConfirmModalM] = useState(false);
    const [requiredCausalAnulacion, setRequiredCausalAnulacion] = useState({
        codigo: '',
        descripcion: '',
    });
    const [cupo, setCupo] = useState();
    const [observacion, setObservacion] = useState(null);
    const [valueSaldo, setValueSaldo] = useState(0.00);

    const [isDisabledSearchCausal, setIsDisabledSearchCausal] = useState(false);
    const [isDisabledSearchPlace, setIsDisabledSearchPlace] = useState(false);
    const [isFormInvalid, setIsFormInvalid] = useState(false);

    const [dataCabecera, setDataCabecera] = useState([]);
    const [dataMain, setDataMain] = useState([]);
    useEffect(() => {
        const param = { };
        simpleGet(paramsExtension(`${VITAL_CARD_SEARCH_API}/${props.id}`, param)).then((response) => {
            setDataMain(response.tarjeta);
            setDataCabecera(response.tarjeta.tarjeta);
        }).catch(() => notify('Ocurrio un error inesperado', notifyLevel.ERROR));

        getDataDetailClientTarget();
        getData();
        getPrcModificaciones();
        getDataCausales();
    }, []);

    function getDataDetailClientTarget() {
        fetch(`${VITAL_CARD_MODIFY_TANU_DETAIL_CLIENT_TARGET}?p_numero_tarjeta=${props.id}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({
                body,
            }) => {
                const json = JSON.parse(body);
                setValueSaldo(json.dataClientTarget[0].saldoCuenta);
                console.log('Daaa', json.dataClientTarget[0].saldoCuenta);
                setDataClienteTarjeta(json);
            }).finally(() => {
                dispatch(fetchEnd());
            });
    }

    const [dataAuxiliar, setDataAuxiliar] = useState([]);

    function getData() {
        fetch(`${VITAL_CARD_MODIFY_TANU_DETAIL_CLIENT_TARGET}?p_numero_tarjeta=${numeroTarjeta}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                // setTotal(response.headers.get('size'));
                // setLoading(false);
                return response.json();
            })
            .then((json) => {
                console.log(json.dataClientTarget[0].tarjetas);
                setTarjetaDetalle(json.dataClientTarget[0].tarjetas);
                // setTotal(json.length);
                // setDataEmployes(json.empleados);
            })
            .finally(() => {
                dispatch(fetchEnd());
            });
    }

    function getPrcModificaciones() {
        fetch(`${VITAL_CARD_PRC_MODIFICACIONES}?numeroTarjeta=${numeroTarjeta}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({
                body,
            }) => {
                const json = JSON.parse(body);
                if (json.modificaciones) {
                    setData(json.modificaciones);
                }
            });
    }

    function getDataCausales() {

    }

    const verEstados = () => {
        redirect(`/clients/${props.id}/show/1`);
    };

    const isModifyField = () => {
        setIsEnableEdit(false);
    };

    const anulacionCard = () => {
        setConfirmModalA(true);
    };

    const cancelacionCard = () => {
        setConfirmModalC(true);
    };

    const perdidaCard = () => {
        setConfirmModalP(true);
    };

    const modifyCard = () => {
        setConfirmModalM(true);
    };

    const resultUpdated = (callback) => {
        setOpen(callback);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const cancelarTarjetaDeuda = () => {
        setIsLoadingStatus(true);
        const requestBody = {
            tarjetag: dataClienteTarjeta.dataClientTarget[0],
        };
        fetch(`${VITAL_CARD_MODIFY_TANU_UPDATE_TARGET_CANCEL}`, {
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
                } else {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                // setLoading(false);
                setIsLoadingStatus(false);
                setOpen(false);
                getDataDetailClientTarget();
            });
    };

    return <>
        <Card>
            <Title title={`Cliente: ${ident} - Tarjeta #${props.id}`} />
        </Card>
        <Card>
            <CardContent sx={{ p: 2 }}>
                <Grid container spacing={2}>
                    <Grid item xs={12} md={3}>
                        <TextField value={dataMain.numeroUnico} variant={'filled'}
                            className={classes.textField}
                            size="small"
                            label={translate('tanuvc.labels.nunic')}
                            InputProps={{ readOnly: true }}
                            InputLabelProps={{ shrink: true }}/>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <TextField value={dataCabecera.id} variant={'filled'}
                            className={classes.textField}
                            size="small"
                            label={translate('tanuvc.labels.target')}
                            InputProps={{ readOnly: true }}
                            InputLabelProps={{ shrink: true }}/>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <TextField value={dataCabecera.identificacion} variant={'filled'}
                            className={classes.textField}
                            size="small"
                            label={translate('tanuvc.labels.identification')}
                            InputProps={{ readOnly: true }}
                            InputLabelProps={{ shrink: true }}/>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <TextField value={dataCabecera.primerApellido} variant={'filled'}
                            className={classes.textField}
                            size="small"
                            label={translate('tanuvc.labels.firtslastNameName')}
                            InputProps={{ readOnly: true }}
                            InputLabelProps={{ shrink: true }}/>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <TextField value={dataCabecera.segundoApellido} variant={'filled'}
                            className={classes.textField}
                            size="small"
                            label={translate('tanuvc.labels.lastName')}
                            InputProps={{ readOnly: true }}
                            InputLabelProps={{ shrink: true }}/>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <TextField value={dataCabecera.primerNombre} variant={'filled'}
                            className={classes.textField}
                            size="small"
                            label={translate('tanuvc.labels.firtname')}
                            InputProps={{ readOnly: true }}
                            InputLabelProps={{ shrink: true }}/>
                    </Grid>
                    <Grid item xs={12} md={2}>
                        <TextField value={dataMain.clienteDesde} variant={'filled'}
                            className={classes.textField}
                            size="small"
                            label={translate('tanuvc.labels.fromclient')}
                            InputProps={{ readOnly: true }}
                            InputLabelProps={{ shrink: true }}/>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
        <Divider
            sx={{
                opacity: 1,
                borderColor: theme.palette.primary.light,
            }}
        />
        <br/>
        <Card>
            <CardContent>
                <CardContent>
                    <Grid container spacing={2}>
                        <Grid item xs={6}>
                            <TextField value={tarjetaDetalle.descripcionGeneral} variant={'filled'} className={classes.textField} size="small" label={translate('process.fields.nombreCc')}
                                InputProps={{ readOnly: true }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={6}>
                        </Grid>
                        <Grid item xs={6}>
                            <TextField value={tarjetaDetalle.nombreProducto} variant={'filled'} className={classes.textField} size="small" label={translate('process.fields.nombreProducto')}
                                InputProps={{
                                    readOnly: true,

                                }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={6}>
                            <TextField value={tarjetaDetalle.nombreC} variant={'filled'} className={classes.textField} size="small" label={translate('process.fields.nombreC')}
                                InputProps={{
                                    readOnly: true,

                                }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>

                        <Grid item xs={2}>
                            <TextField value={tarjetaDetalle.estadoTarjeta} variant={'filled'} className={classes.textField} label={translate('process.fields.estadoTarjeta')} size="small"
                                InputProps={{ readOnly: true }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.nomEstadoTarjeta} variant={'filled'} className={classes.textField} label={translate('process.fields.nomEstadoTarjeta')} size="small"
                                InputProps={{ readOnly: true }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={1}>
                            <TextField value={tarjetaDetalle.causalAnulacion} variant={'filled'} className={classes.textField}
                                label='Causal' size="small"
                                InputProps={{ readOnly: true }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={1}>
                            <DialogCausalesAnulacionList disabled={isDisabledSearchCausal}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.lcmcNombre} variant={'filled'} className={classes.textField} size="small"
                                fullWidth={true}
                                InputProps={{ readOnly: true }}
                                InputLabelProps={{ shrink: true, style: { fontSize: 13 } }}/>
                        </Grid>
                        <Grid item xs={2}>
                            <TextField value={tarjetaDetalle.fechaEmision} type='date' variant={'filled'} fullWidth={true}
                                className={classes.textField} label={translate('process.fields.fechaEmision')} size="small"
                                InputProps={{ readOnly: true }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>

                        <Grid item xs={4}>
                            <TextField value={tarjetaDetalle.fechaCaducidad} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaCaducidad')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={4}>
                            <TextField value={tarjetaDetalle.fechaPerdida} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaPerdida')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>

                        <Grid item xs={4}>
                            <TextField value={tarjetaDetalle.fechaCaducidadPlastico} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaCaducidadPlastico')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>

                        <Grid item xs={4}>
                            <TextField value={tarjetaDetalle.fechaActualizacion} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaActualizacion')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={4}>
                            <TextField value={tarjetaDetalle.fechaAnulacion} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaAnulacion')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={4}>
                            <TextField value={tarjetaDetalle.fechaCancelacion} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaCancelacion')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>

                        <Grid item xs={4}>
                            <TextField value={tarjetaDetalle.cupoold} variant={'filled'}
                                className={classes.textField} label="Cupo Anterior" size="small"
                                disabled={isEnableEdit}
                                onChange={(e) => {
                                    tarjetaDetalle.cupo = e.target.value;
                                    setCupo(e.target.value);
                                }
                                }
                                // InputProps={{ readOnly: isEnableEdit, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={4}>
                            <TextField value={tarjetaDetalle.cuponew} variant={'filled'}
                                className={classes.textField} label={translate('process.fields.cupo')} size="small"
                                InputProps={{ readOnly: true }}
                                disabled={isEnableEdit}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={4}>
                            <TextField value={tarjetaDetalle.corte} variant={'filled'} className={classes.textField} label={translate('process.fields.corte')} size="small"
                                InputProps={{ readOnly: true }}
                                disabled={isEnableEdit}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>

                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.codLugar} variant={'filled'} className={classes.textField} label="Lugar Entrega" size="small"
                                InputProps={{ readOnly: true }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={1}>
                            <DialogLugarEntregaList disabled={isDisabledSearchPlace}/>
                        </Grid>
                        <Grid item xs={5}>
                            <TextField value={tarjetaDetalle.descLugar} variant={'filled'} className={classes.textField} label="-" size="small"
                                InputProps={{ readOnly: true }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                        </Grid>

                        <Grid item xs={4}>
                            <TextField value={tarjetaDetalle.observa} variant={'filled'} className={classes.textField} label="Observación" size="small"
                                InputProps={{ readOnly: false, style: { fontSize: 13, textTransform: 'uppercase' } }}
                                onChange={(e) => {
                                    setObservacion(e.target.value.toUpperCase());
                                    setIsFormInvalid(false);
                                    // tarjetaDetalle.observa = e.target.value.toUpperCase();
                                }}
                                inputProps={{ readOnly: true, style: { textTransform: 'uppercase' } }}
                                required={true}
                                error={isFormInvalid}
                                helperText={isFormInvalid && 'Campo es requerido'}
                                InputLabelProps={{
                                    shrink: true,
                                    textTransform: 'uppercase',
                                }}/>
                        </Grid>
                        <Grid item xs={4}>
                            <TextField value={tarjetaDetalle.cupodisponible} variant={'filled'}
                                className={classes.textField} label="Saldo Cupo" size="small"
                                disabled={false}
                                inputProps={{ readOnly: true, style: { textTransform: 'uppercase' } }}
                                InputLabelProps={{
                                    shrink: true,
                                }}/>
                        </Grid>
                        <Grid item xs={4}>
                        </Grid>
                    </Grid>
                </CardContent>
                <CardActions>
                    <Button
                        id='btnDiferencias'
                        variant="contained"
                        color="primary"
                        style={{ textTransform: 'none' }}
                        disabled={isLoadingStatus}
                        startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <HowToVoteIcon />}
                        onClick={ () => verEstados() }
                    >
                        Consumo Tarjeta
                    </Button>
                    <Button
                        id="btnDiferenciasFR"
                        variant="contained"
                        color="primary"
                        style={{ textTransform: 'none' }}
                        disabled={isLoadingStatus}
                        startIcon={ isLoadingStatus ? <CircularProgress size={'20px'}/> : <InputIcon />}
                        onClick={anulacionCard}
                    >
                       Anulación de Tarjeta
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        style={{ textTransform: 'none' }}
                        disabled={isLoadingStatus}
                        startIcon={ isLoadingStatus ? <CircularProgress size={'20px'}/> : <NoSimIcon />}
                        onClick={() => cancelacionCard()}

                    >
                        Cancelación de Tarjeta
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        style={{ textTransform: 'none' }}
                        disabled={isLoadingStatus}
                        startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <PlaceIcon />}
                        onClick={() => perdidaCard()}
                    >
                       Pérdida de Tarjeta
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        style={{ textTransform: 'none' }}
                        disabled={isLoadingStatus}
                        startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <CreateIcon />}
                        onClick={() => modifyCard()}
                    >
                        Modificación Cupo
                    </Button>
                </CardActions>
                <br/>
                <br/>
                <OutlinedDiv label={translate('process.title.transaction')}>
                    <Grid container spacing={2}>
                        <Grid item md={12} >
                            <ModificacionesProcess data={data}/>
                        </Grid>
                    </Grid>
                </OutlinedDiv>
            </CardContent>
        </Card>
        <ModalConfirmAnulacion openModal={confirmModalA} closeModal={() => setConfirmModalA(false)} data={dataClienteTarjeta}
            observa={observacion} onRefresh={() => { getData(); getDataDetailClientTarget(); getPrcModificaciones(); }}/>
        <ModalConfirmCancelacion openModal={confirmModalC} closeModal={() => setConfirmModalC(false)} data={dataClienteTarjeta}
            observa={observacion} onRefresh={() => { getData(); getDataDetailClientTarget(); getPrcModificaciones(); }}/>
        <ModalConfirmPerdida openModal={confirmModalP} closeModal={() => setConfirmModalP(false)} data={dataClienteTarjeta}
            observa={observacion} onRefresh={() => { getData(); getDataDetailClientTarget(); getPrcModificaciones(); }}/>
        <ModalEditarCupo openModal={confirmModalM} closeModal={() => setConfirmModalM(false)} data={dataClienteTarjeta}
            observa={observacion} onRefresh={() => { getData(); getDataDetailClientTarget(); getPrcModificaciones(); }}/>
        <Dialog
            open={open}
            onClose={handleClose}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
            maxWidth={'sm'} fullWidth
        >
            <DialogTitle id="alert-dialog-title">{'Mensaje Informativo'}</DialogTitle>
            <DialogContent>
                <DialogContentText id="alert-dialog-description">
                   La tarjeta tiene un saldo pendiente de  &nbsp;&nbsp;
                    { valueSaldo + (tarjetaDetalle.cupoold - tarjetaDetalle.cupodisponible) }
                </DialogContentText>
                <Grid container spacing={2}>
                    <Grid item md={1}>
                        <HelpIcon fontSize="large" color="secondary" />
                    </Grid>
                    <Grid item md={10}>
                        <DialogContentText>
                            <Typography style={{ paddingTop: '5px' }}><b>Esta seguro de Cancelar la Tarjeta ..... </b> </Typography>
                        </DialogContentText>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={cancelarTarjetaDeuda} color="primary" variant={'contained'}
                    disabled={isLoadingStatus}
                    startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <CheckIcon/>}>
                    Si
                </Button>
                <Button onClick={handleClose} color="primary" autoFocus variant={'contained'} startIcon={<ClearIcon/>} >
                    No
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default ClientShow;
