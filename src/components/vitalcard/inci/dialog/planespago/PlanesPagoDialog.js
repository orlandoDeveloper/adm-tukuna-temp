import * as React from 'react';

import {
    Button, ButtonGroup, Card, CardContent, Checkbox,
    CircularProgress,
    Dialog,
    DialogActions,
    FormControl, FormControlLabel,
    Grid,
    InputLabel,
    MenuItem,
    Select, TextField as TextFieldUI,
    TextField as TextFieldUi, Tooltip,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import {
    composeValidators,
    Datagrid, FileField, FileInput,
    ListContextProvider,
    Loading,
    SimpleForm,
    TextField,
    useNotify,
    useRefresh,
    useTranslate,
} from 'react-admin';
import { useEffect, useState } from 'react';
import keyBy from 'lodash/keyBy';
import EditIcon from '@material-ui/icons/Edit';
import {
    VITAL_CARD_PRC_IN_ARCH_VALIDATE, VITAL_CARD_PRC_IN_CI_ARCHIVO_BINES,
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_UPDATE_IND,
    VITAL_CARD_PRC_IN_CI_DESCUENTOS_PLAN, VITAL_CARD_PRC_IN_CI_PLAN_CREDITO_ADI,
    VITAL_CARD_PRC_IN_CI_PLANES_CREDITO, VITAL_CARD_PRC_IN_CI_PREFIJOS, VITAL_CARD_PRC_IN_CI_PREFIJOS_UPDATE,
    VITAL_CARD_PRC_IN_CI_TARJETAS_CREDITO,
    VITAL_CARD_PRC_IN_CI_TARJETAS_CREDITO_EMISOR,
} from '../../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../../configuration/commons';
import NuevoPlanCredito from './NuevoPlanCredito';
import NuevoComision from './NuevoComision';
import EditarComision from './EditaComision';
import NuevoPrefijo from './NuevoPrefijo';
import EditarPlanCredito from './EditarPlanCredito';
import {
    FileExtensions, FileStatus, ResponseStatus, SendStatus,
} from '../../../payments/ComponentStates';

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

function getBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
    });
}

const DialogPlanesPago = ({
    openModal, closeModal, codigoCliente, sucursal,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();

    const [planCreditoList, setPlanCreditoList] = useState([]);
    const [selectedPlanCredito, setSelectedPlanCredito] = useState({});
    const [selectedPlanCreditoID, setSelectedPlanCreditoID] = useState([]);

    const [comisionList, setComisionList] = useState([]);
    const [selectedComision, setSelectedComision] = useState({});
    const [prefijosList, setPrefijosList] = useState([]);
    const [selectedPrefijo, setSelectedPrefijo] = useState({});

    const [modalPlanCredito, setModalPlanCredito] = useState(false);
    const [modalPlanCreditoEditar, setModalPlanCreditoEditar] = useState(false);
    const [modalComision, setModalComision] = useState(false);
    const [modalPrefijo, setModalPrefijo] = useState(false);
    const [modalEditarComision, setModalEditarComision] = useState(false);
    const [modalEditarPrefijo, setModalEditarPrefijo] = useState(false);

    const [emisoresTarjCredList, setEmisoresTarjCredList] = useState([]);
    const [emisoresTarjCred, setEmisoresTarjCred] = useState(null);

    const [descripcion, setDescripcion] = useState(null);
    const [modulo, setModulo] = useState(null);
    const [longitud, setLongitud] = useState(null);
    const [conexion, setConexion] = useState(null);
    const [caracterBandaMag, setCaracterBandaMag] = useState(null);
    const [activaEnFarmacia, setActivaEnFarmacia] = useState(null);
    const [chequeaDigitoVerificador, setChequeaDigitoVerificador] = useState(null);
    const [codigoTarjeta, setCodigoTarjeta] = useState(null);

    const [codigoPlan, setCodigoPlan] = useState(null);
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
    const [vigenciaInteres, setVigenciaInteres] = useState(null);
    const [cuotasTarjetaHabientes, setCuotasTarjetaHabientes] = useState(null);
    const [extencion, setExtencion] = useState(null);
    const [sigla, setSigla] = useState(null);
    const [track2, setTrack2] = useState(null);
    const [track3, setTrack3] = useState(null);
    const [cvv, setCvv] = useState(null);
    const [sinComision, setSinComision] = useState(null);
    const [activoPlanesPago, setActivoPlanesPago] = useState(null);
    const [cadenaF, setCadenaF] = useState(null);
    const [cadenaS, setCadenaS] = useState(null);
    const [cadenaO, setCadenaO] = useState(null);
    const [cadenaFr, setCadenaFr] = useState(null);
    const [tipoCuenta, setTipoCuenta] = useState(null);
    const [emisor, setEmisor] = useState(null);

    const [loading, setLoading] = useState(false);
    const [loading1, setLoading1] = useState(false);
    const [loading2, setLoading2] = useState(false);
    const [loading3, setLoading3] = useState(false);

    const [fileStatus, setFileStatus] = useState(FileStatus.unSelected);
    const [file, setFile] = useState(null);
    const [serviceState, setServiceState] = useState(SendStatus.noUploading);

    const uno = (event) => {
        setFileStatus(FileStatus.unSelected);
        setFile(event);
        if (event !== null) {
            setFileStatus(FileStatus.selected);
        }
    };

    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '275px',
    };

    const divListStylesPC = {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '500px',
    };

    const TextFieldStyle = {
        height: 20,
        padding: '0',
        fontSize: 14,
    };

    const onToggleItemTable = (id) => {
        const isSelected = selectedPlanCreditoID.findIndex((element) => element === id) !== -1;
        if (!isSelected) {
            setSelectedPlanCreditoID([id]);
            const index = planCreditoList.findIndex((element) => element.id === id);
            setSelectedPlanCredito(planCreditoList[index]);
            completeFields(planCreditoList[index]);
        }
    };

    const getTarjetaCredito = () => {
        const param = { codigoCliente };
        const params = new URLSearchParams(param);
        setLoading3(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_TARJETAS_CREDITO}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setEmisoresTarjCred(json.tarjetaCredito[0].emisor);
                setDescripcion(json.tarjetaCredito[0].descripcion);
                setModulo(json.tarjetaCredito[0].modulo);
                setLongitud(json.tarjetaCredito[0].longitud);
                setConexion(json.tarjetaCredito[0].conexion);
                setCaracterBandaMag(json.tarjetaCredito[0].caracterBandaMag);
                setActivaEnFarmacia(json.tarjetaCredito[0].activa);
                setChequeaDigitoVerificador(json.tarjetaCredito[0].chequeaDigitoVerificador);
                setCodigoTarjeta(json.tarjetaCredito[0].codigo);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading3(false);
            });
    };

    const getEmisorTarjetaCredito = () => {
        const param = { codigoCliente };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_PRC_IN_CI_TARJETAS_CREDITO_EMISOR}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setEmisoresTarjCredList(json.emisoresTarjCred);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setServiceState(SendStatus.noUploading);
            });
    };

    const getPlanesCredito = () => {
        const param = { codigoTarjeta, sucursal };
        const params = new URLSearchParams(param);
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_PLANES_CREDITO}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.planesCredito) {
                    setPlanCreditoList(json.planesCredito);
                    if (json.planesCredito.length > 0) {
                        setSelectedPlanCreditoID([json.planesCredito[0].id]);
                        const index = json.planesCredito.findIndex((element) => element.id === json.planesCredito[0].id);
                        setSelectedPlanCredito(json.planesCredito[index]);
                        completeFields(json.planesCredito[index]);
                    }
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const getPlanCreditoAdicional = () => {
        const param = { planCredito: codigoPlan, sucursal };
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
                    if (json.planCreditoAdi && json.planCreditoAdi.groupcode) {
                        setGroupCode(json.planCreditoAdi.groupcode);
                    } else {
                        setGroupCode('');
                    }
                    if (json.planCreditoAdi && json.planCreditoAdi.franquicia) {
                        setFranquicia(json.planCreditoAdi.franquicia);
                    } else {
                        setFranquicia('');
                    }
                    if (json.planCreditoAdi && json.planCreditoAdi.bancos) {
                        setBancos(json.planCreditoAdi.bancos);
                    } else {
                        setBancos('');
                    }
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const getDescuentosPlan = () => {
        const param = { codigoPlan };
        const params = new URLSearchParams(param);
        setLoading1(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_DESCUENTOS_PLAN}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setComisionList(json.descuentosPlan);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading1(false);
            });
    };

    const getPrefijos = () => {
        const param = { codigoTarjeta };
        const params = new URLSearchParams(param);
        setLoading2(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_PREFIJOS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setPrefijosList(json.prefijos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading2(false);
            });
    };

    const completeFields = (element) => {
        setCodigoPlan(element.codigo ? element.codigo : '');
        setInteres(element.interes ? element.interes : '');
        setCadenaF(element.cadenaFyb === 'S');
        setCadenaS(element.cadenaSana === 'S');
        setCadenaO(element.cadenaOki === 'S');
        setCadenaFr(element.cadenaFr === 'S');
        setVigenciaInteres(element.vigenciaInteres ? element.vigenciaInteres : '');
        setInteresAnterior(element.interesAnterior ? element.interesAnterior : '');
        setCuotas(element.cuotas ? element.cuotas : '');
        setCuotasTarjetaHabientes(element.cuotasTarjetahabiente ? element.cuotasTarjetahabiente : '');
        setFormatoRecap(element.formatoRecap ? element.formatoRecap : '');
        setExtencion(element.extension ? element.extension : '');
        setTipoCredito(element.tipoCredito ? element.tipoCredito : '');
        setSigla(element.sigla ? element.sigla : '');
        setActivoPlanesPago(element.activo ? element.activo : '');
        setLimitePiso(element.limitePiso ? element.limitePiso : '');
        setDetalle(element.detalle ? element.detalle : '');
        setEstableC(element.establec ? element.establec : '');
        setAutManual(element.autManual === 'S');
        setEstablecimiento(element.establecimiento ? element.establecimiento : '');
        setTrack2(element.track2 === 'S');
        setTrack3(element.track3 === 1);
        setCvv(element.cvv === 'S');
        setSinComision(element.sinComision ? element.sinComision : '');
        setTipoCuenta(element.tipoCuenta ?? '');
        setEmisor(element.emisor ? element.emisor : '');
    };

    useEffect(() => {
        if (openModal) {
            getEmisorTarjetaCredito();
            getTarjetaCredito();
            if (codigoTarjeta) {
                getPlanesCredito();
                getPrefijos();
            }
            if (codigoPlan) {
                getPlanCreditoAdicional();
                getDescuentosPlan();
                getPrefijos();
            }
        }
    }, [openModal]);

    useEffect(() => {
        if (codigoTarjeta) {
            getPlanesCredito();
            getPrefijos();
        }
    }, [codigoTarjeta]);

    useEffect(() => {
        if (codigoPlan) {
            getPlanCreditoAdicional();
            getDescuentosPlan();
            getPrefijos();
        }
    }, [codigoPlan]);

    function renderEmisorTarjetaCreditoList() {
        return emisoresTarjCredList.map((dt, i) => (
            <MenuItem
                label={translate('inci.fields.emisor')}
                value={dt.codigo}
                InputLabelProps={{ shrink: true }}
                key={i}
                name={dt.nombre}
            >
                {dt.nombre}
            </MenuItem>
        ));
    }

    const onClick = async () => {
        if (file === null) {
            return;
        }
        setServiceState(SendStatus.uploading);
        const requestBody = {};
        await getBase64(file).then((result) => {
            requestBody.archivo = {
                nombre: file.name.split('.')[0],
                contenido: result.split(',')[1],
            };
        });
        requestBody.codigoTarjeta = codigoTarjeta;
        fetch(`${VITAL_CARD_PRC_IN_CI_ARCHIVO_BINES}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                accept: '*/* ',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(requestBody),
        }).then((response) => {
            if (!response.ok) throw Error(response.statusText);
            return response.json();
        }).then((json) => {
            if (json.excepcion.nivel === levelErrors.INFO) {
                const key = json.excepcion.id;
                const message = translate(`${key}`);
                notify(message, notifyLevel[json.excepcion.level]);
                setFileStatus(FileStatus.validated);
            } else {
                const key = json.excepcion.id;
                const message = translate(`${key}`);
                notify(message, notifyLevel[json.excepcion.level]);
                setFileStatus(FileStatus.errorProcessed);
            }
        })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setServiceState(SendStatus.noUploading);
                getPrefijos();
            });
    };

    const ButtonAccionesComision = ({ record = {}, source }) => {
        function onEdit() {
            setSelectedComision(record);
            setModalEditarComision(true);
        }
        return <>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <ButtonGroup variant="text" size="small" color="primary">
                        <Tooltip title="Editar">
                            <Button startIcon={<EditIcon/>} onClick={onEdit}></Button>
                        </Tooltip>
                    </ButtonGroup>
                </Grid>
            </Grid>
        </>;
    };

    const BooleanCheck = ({ record = {}, source }) => {
        const theRecord = { ...record };

        function f() {
            theRecord[source] = !theRecord[source];
            console.log(record.activo);
            if (record.activo === 'S') {
                record.activo = 'N';
            } else {
                record.activo = 'S';
            }

            const obj = {};
            obj.codigo = record.codigo;
            obj.prefijos = record.prefijos;
            obj.tarjeta = record.tarjeta;
            obj.activo = record.activo;

            const requestBody = {};
            requestBody.prefijo = obj;

            fetch(`${VITAL_CARD_PRC_IN_CI_PREFIJOS_UPDATE}`, {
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
                    getPrefijos();
                });
        }

        return <FormControlLabel classes={{ label: classes.label }}
            control={<Checkbox size={'small'} checked={record.activo === 'S'} onClick={f} name="complete" />}
        />;
    };

    return <>
        <Dialog open={openModal} maxWidth={'lg'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Definición de Planes de Pago para Tarjetas de Crédito </DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12} xs={12}>
                        {loading3 ? <Loading/> : <div>
                            <Card className={classes.root}>
                                <CardContent>
                                    <Grid container spacing={2}>
                                        <Grid item md={3}>
                                            <FormControl className={classes.formControl}>
                                                <InputLabel htmlFor="sc">{translate('inci.fields.emisor')}</InputLabel>
                                                <Select
                                                    className={classes.select}
                                                    labelId="sc"
                                                    id="sc"
                                                    InputLabelProps={{ shrink: true }}
                                                    onChange={(e) => setEmisoresTarjCred(e.target.value)}
                                                    value={emisoresTarjCred} >
                                                    <MenuItem value="">
                                                        <em>Seleccione</em>
                                                    </MenuItem>
                                                    { renderEmisorTarjetaCreditoList()}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item md={3}>
                                            <TextFieldUi
                                                label={translate('inci.fields.descripcion')}
                                                value={descripcion}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={3}>
                                            <TextFieldUi
                                                label={translate('inci.fields.modulo')}
                                                value={modulo}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={3}>
                                            <TextFieldUi
                                                label={translate('inci.fields.longitud')}
                                                value={longitud}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={3}>
                                            <TextFieldUi
                                                label={translate('inci.fields.caracterBandaMag')}
                                                value={caracterBandaMag}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={3}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={conexion === 'S'} name="complete" />}
                                                label={translate('inci.fields.conexion')}
                                            />
                                        </Grid>
                                        <Grid item md={3}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={activaEnFarmacia === 'S'} name="complete" />}
                                                label={translate('inci.fields.activaEnFarmacia')}
                                            />
                                        </Grid>
                                        <Grid item md={3}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={chequeaDigitoVerificador === 'S'} name="complete" />}
                                                label={translate('inci.fields.chequeaDigitoVerificador')}
                                            />
                                        </Grid>

                                    </Grid>
                                </CardContent>
                            </Card>
                        </div>}
                    </Grid>

                    <Grid item md={3} xs={3}>
                        <Grid container spacing={2}>
                            <Grid item md={12} xs={12}>
                                {loading ? <Loading/> : <div>
                                    <Card className={classes.root}>
                                        <CardContent>
                                            <div style={divListStylesPC}>
                                                <div style={ planCreditoList.length > 12
                                                    ? {
                                                        flex: '1 1 auto',
                                                        overflowY: 'scroll',
                                                        overflowX: 'hidden',
                                                        height: '500px',
                                                    } : null}>
                                                    <ListContextProvider value={{
                                                        data: keyBy(planCreditoList, 'id'),
                                                        ids: planCreditoList.map(({ id }) => id),
                                                        currentSort: { field: 'id', order: 'DESC' },
                                                        basePath: '/employees',
                                                        selectedIds: selectedPlanCreditoID,
                                                    }}>
                                                        <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                                            <TextField source="descripcion" label={translate('inci.fields.planCredito')}/>
                                                        </Datagrid>
                                                    </ListContextProvider >
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>}
                            </Grid>
                            <Grid item md={12} xs={12}>
                                <Card className={classes.root}>
                                    <CardContent>
                                        <Grid container spacing={2}>
                                            <Grid item md={6}>
                                                <Button
                                                    variant="contained"
                                                    color="primary"
                                                    size={'small'}
                                                    fullWidth
                                                    style={{ fontSize: '11px' }}
                                                    onClick={() => setModalPlanCredito(true)}>
                                                    {translate('inci.actions.add')}
                                                </Button>
                                            </Grid>
                                            <Grid item md={6}>
                                                <Button
                                                    variant="contained"
                                                    color="primary"
                                                    size={'small'}
                                                    fullWidth
                                                    style={{ fontSize: '11px' }}
                                                    onClick={() => setModalPlanCreditoEditar(true)}>
                                                    {translate('inci.actions.edit')}
                                                </Button>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>

                    </Grid>
                    <Grid item md={9} xs={9}>
                        {loading ? <Loading/> : <div>
                            <Card className={classes.root}>
                                <CardContent>
                                    <Grid container spacing={2}>
                                        <Grid item md={2}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={cadenaF} name="complete" />}
                                                label={translate('inci.fields.cadenaF')}
                                            />
                                        </Grid>
                                        <Grid item md={3}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={cadenaS} name="complete" />}
                                                label={translate('inci.fields.cadenaS')}
                                            />
                                        </Grid>
                                        <Grid item md={3}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={cadenaO} name="complete" />}
                                                label={translate('inci.fields.cadenaO')}
                                            />
                                        </Grid>
                                        <Grid item md={3}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={cadenaFr} name="complete" />}
                                                label={translate('inci.fields.cadenaFR')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.interes')}
                                                value={interes}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.vigenciaInteres')}
                                                value={vigenciaInteres}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={12}>
                                            <TextFieldUi
                                                label={translate('inci.fields.interesAnterior')}
                                                value={interesAnterior}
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
                                                control={<Checkbox size={'small'} checked={autManual} name="complete" />}
                                                label={translate('inci.fields.autManual')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={track2} name="complete" />}
                                                label={translate('inci.fields.track2')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.establecimiento')}
                                                value={establecimiento}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={track3} name="complete" />}
                                                label={translate('inci.fields.track3')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.limitePiso')}
                                                value={limitePiso}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={cvv} name="complete" />}
                                                label={translate('inci.fields.cvv')}
                                            />
                                        </Grid>

                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.groupCode')}
                                                value={groupCode}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={sinComision} name="complete" />}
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
                                            {/* <TextFieldUi
                                                label={translate('inci.fields.tipoCuenta')}
                                                value={tipoCuenta}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            /> */}
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.emisorBancario')}
                                                value={emisor}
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
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                    </Grid>
                                </CardContent>
                            </Card>
                        </div>}
                    </Grid>
                    <Grid item md={12} xs={12}>
                        <Grid container spacing={2}>
                            <Grid item md={6}>
                                {loading1 ? <Loading/> : <div>
                                    <Card className={classes.root}>
                                        <CardContent>
                                            <Grid container spacing={2}>
                                                <Grid item md={12}>
                                                    <div style={ comisionList.length > 0
                                                        ? {
                                                            flex: '1 1 auto',
                                                            overflowY: 'scroll',
                                                            overflowX: 'hidden',
                                                            height: '377px',
                                                        } : null}>
                                                        <ListContextProvider value={{
                                                            data: keyBy(comisionList, 'id'),
                                                            ids: comisionList.map(({ id }) => id),
                                                            currentSort: { field: 'id', order: 'DESC' },
                                                            basePath: '/employees',
                                                            selectedIds: [],
                                                        }}>
                                                            <Datagrid>
                                                                <TextField source="descuento" label={translate('inci.fields.comision')}/>
                                                                <TextField source="fecha" label={translate('inci.fields.vigenciaDesde')}/>
                                                                <ButtonAccionesComision label={translate('inci.fields.acciones')}/>
                                                            </Datagrid>
                                                        </ListContextProvider >
                                                    </div>
                                                </Grid>
                                                <Grid item md={12}>
                                                    <Button
                                                        variant="contained"
                                                        color="primary"
                                                        size={'small'}
                                                        style={{ fontSize: '11px' }}
                                                        onClick={() => setModalComision(true)}>
                                                        {translate('inci.actions.add')}
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </CardContent>
                                    </Card>
                                </div>}
                            </Grid>
                            <Grid item md={6}>
                                {loading2 ? <Loading/> : <div>
                                    <Card className={classes.root}>
                                        <CardContent>
                                            <Grid container spacing={2}>
                                                <Grid item md={12}>
                                                    <div style={ prefijosList.length > 0
                                                        ? {
                                                            flex: '1 1 auto',
                                                            overflowY: 'scroll',
                                                            overflowX: 'hidden',
                                                            height: '200px',
                                                        } : null}>
                                                        <ListContextProvider value={{
                                                            data: keyBy(prefijosList, 'id'),
                                                            ids: prefijosList.map(({ id }) => id),
                                                            currentSort: { field: 'id', order: 'DESC' },
                                                            basePath: '/employees',
                                                            selectedIds: [],
                                                        }}>
                                                            <Datagrid>
                                                                <TextField source="prefijos" label={translate('inci.fields.prefijo')}/>
                                                                <BooleanCheck source="activo" label={translate('inci.fields.activo')}/>
                                                            </Datagrid>
                                                        </ListContextProvider >
                                                    </div>
                                                </Grid>
                                                <Grid item md={12} >
                                                    <SimpleForm
                                                        toolbar={false}
                                                    >
                                                        <FileInput
                                                            source="file"
                                                            label="Cargar de archivo"
                                                            accept={FileExtensions}
                                                            multiple={false}
                                                            onChange={(e) => {
                                                                uno(e);
                                                            }}
                                                        >
                                                            <FileField source="src" title="title" />
                                                        </FileInput>
                                                    </SimpleForm>
                                                </Grid>
                                                <Grid item={6}>
                                                    {
                                                        fileStatus === FileStatus.selected
                                                            ? <Button
                                                                fullWidth={true}
                                                                variant="contained"
                                                                color="primary"
                                                                size={'small'}
                                                                style={{ fontSize: '11px' }}
                                                                onClick={onClick}>
                                                                { translate('inci.actions.load')}
                                                            </Button>
                                                            : null
                                                    }
                                                </Grid>
                                                <Grid item md={6} alignItems="center">
                                                    <Button
                                                        variant="contained"
                                                        color="primary"
                                                        size={'small'}
                                                        style={{ fontSize: '11px' }}
                                                        onClick={() => setModalPrefijo(true)}>
                                                        {translate('inci.actions.add')}
                                                    </Button>
                                                </Grid>

                                            </Grid>

                                        </CardContent>
                                    </Card>
                                </div>}
                            </Grid>
                        </Grid>

                    </Grid>
                </Grid>
            </DialogContent>
        </Dialog>

        <NuevoPlanCredito openModal={modalPlanCredito} closeModal={() => setModalPlanCredito(false)}
            codigoTarjeta={codigoTarjeta} onRefresh={() => getPlanesCredito()} sucursal={sucursal}/>
        <EditarPlanCredito openModal={modalPlanCreditoEditar} closeModal={() => setModalPlanCreditoEditar(false)}
            codigoTarjeta={codigoTarjeta} planAnterior={selectedPlanCredito} onRefresh={() => getPlanesCredito()} sucursal={sucursal}/>
        <NuevoComision openModal={modalComision} closeModal={() => setModalComision(false)}
            planCredito={selectedPlanCredito} onRefresh={() => getDescuentosPlan()}/>
        <EditarComision openModal={modalEditarComision} closeModal={() => setModalEditarComision(false)}
            planCredito={selectedPlanCredito} descuentoPlan={selectedComision} onRefresh={() => getDescuentosPlan()}/>

        <NuevoPrefijo openModal={modalPrefijo} closeModal={() => setModalPrefijo(false)} onRefresh={() => getPrefijos()} tarjeta={codigoTarjeta}/>
    </>;
};

export default DialogPlanesPago;
