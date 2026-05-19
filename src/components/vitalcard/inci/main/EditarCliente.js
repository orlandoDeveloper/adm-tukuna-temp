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
    composeValidators, Datagrid, ListContextProvider, TextField, useNotify, useRefresh, useTranslate,
} from 'react-admin';
import { useEffect, useState } from 'react';
import moment from 'moment';
import Tooltip from '@material-ui/core/Tooltip';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {
    VITAL_CARD_PRC_IN_CI_ACTIVO_RAZON, VITAL_CARD_PRC_IN_CI_CLASIFICACION_ABF_LIST,
    VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS_INSERT,
    VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS_MAS, VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS_UPDATE,
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_FARMACIAS,
    VITAL_CARD_PRC_IN_CI_COPAGO_INSERT, VITAL_CARD_PRC_IN_CI_ESTADOS_CUENTA,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import DialogParamModal from './ParamPagosDialog';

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

const EditarMain = ({
    openModal, closeModal, empresa, sucursal, obj, onRefresh, farmaciasList,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    // Variables cliente ingreso
    const [lpsaIdentificacion, setLpsaIdentificacion] = useState('');
    const [nombreC, setNombreC] = useState('');
    const [codigo, setCodigo] = useState('');
    const [activo, setActivo] = useState(true);
    const [razonInactivo, setRazonInactivo] = useState('');
    const [campo2, setCampo2] = useState('');
    const [cupo, setCupo] = useState('');
    const [requisitoCompra, setRequisitoCompra] = useState('CEDULA DE IDENTIDAD');
    const [facturar, setFacturar] = useState('S');
    const [txtEmail, setTxtEmail] = useState('');
    const [campo4, setCampo4] = useState('');
    const [modalidad, setModalidad] = useState('F');
    const [formaVenta, setFormaVenta] = useState('F');
    const [fechaUltimoCorte, setFechaUltimoCorte] = useState('');
    const [imprimeFactura, setImprimeFactura] = useState(false);
    const [ubicacionDescuento, setUbicacionDescuento] = useState(true);
    const [tieneEmpleados, setTieneEmpleados] = useState(true);
    const [despachaBodegas, setDespachaBodegas] = useState(false);
    const [compra, setCompra] = useState('T');
    const [tarjetaCredito, setTarjetaCredito] = useState(false);
    const [cancelaCopago, setCancelaCopago] = useState(false);
    const [receta, setReceta] = useState(false);
    const [imprimeVoucher, setImprimeVoucher] = useState(true);
    const [pideOda, setPideOda] = useState(true);
    const [pideIdent, setPideIdent] = useState(true);
    const [copiasFactura, setCopiasFactura] = useState(1);
    const [soloDesc, setSoloDesc] = useState(true);
    const [descripcion, setDescripcion] = useState('');
    const [fecha, setFecha] = useState(moment().format('YYYY-MM-DD'));
    const [actConvAbf, setActConvAbf] = useState(false);
    const [abfDesc, setAbfDesc] = useState('');
    const [abf, setAbf] = useState('');

    const [leyendaAbf, setLeyendaAbf] = useState('');
    const [mensajeAbf, setMensajeAbf] = useState('');
    const [rebate, setRebate] = useState('');
    const [contacto, setContacto] = useState('');
    const [condiciones, setCondiciones] = useState('');

    const [activaEstadosCuenta, setActivaEstadosCuenta] = useState('N');
    const [emiteEstadoCuenta, setEmiteEstadoCuenta] = useState('M');

    const [campo7, setCampo7] = useState(0);
    const [campo5, setCampo5] = useState('N');
    const [campo0, setCampo0] = useState(null);
    const [nFarmacia, setNFarmacia] = useState('');

    const [campo4MI, setCampo4MI] = useState(false);
    const [costoDomicilio, setCostoDomicilio] = useState(0);
    const [campo8, setCampo8] = useState(null);
    const [campo1, setCampo1] = useState('0');

    const [objetoClientesMas, setObjetoClientesMas] = useState({});
    const [objetoEstadosCuenta, setObjetoEstadosCuenta] = useState({});

    const [razonList, setRazonList] = useState([]);
    const [descripcionList, setDescripcionList] = useState([]);
    const [abfDescList, setAbfDescList] = useState([]);

    // REQ: AGREGAR CLASIFICACION ABF
    const [clasificacionABFList, setClasificacionABFList] = useState([]);
    const [clasificacionABF, setClasificacionABF] = useState('');

    useEffect(() => {
        if (openModal) {
            getRazon();
            getClasificacionABF();
            onClienteIngresosMas();
            onEstadosCuenta();
            completeFields(obj);
        }
    }, [openModal]);

    const onClienteIngresosMas = () => {
        const param = { codigoCliente: obj?.codigo };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS_MAS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                if (json.clientesIngrMas) {
                    setObjetoClientesMas(json.clientesIngrMas);
                    setCampo7(json.clientesIngrMas.campo7);
                    setCampo5(json.clientesIngrMas.campo5);
                    setCampo0(farmaciasList.find((x) => x.id === json.clientesIngrMas.campo0));
                    setCampo4MI(json.clientesIngrMas.campo4 === 'S');
                    setCostoDomicilio(json.clientesIngrMas.costoDomicilio);
                    setCampo8(json.clientesIngrMas.campo8);
                    setCampo1(json.clientesIngrMas.campo1);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const onEstadosCuenta = () => {
        const param = { codigoCliente: obj?.codigo };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_PRC_IN_CI_ESTADOS_CUENTA}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'POST',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                if (json.estadosCuenta) {
                    setObjetoEstadosCuenta(json.estadosCuenta);
                    setActivaEstadosCuenta(json.estadosCuenta.activaEstadoCuenta);
                    setEmiteEstadoCuenta(json.estadosCuenta.emiteEstadoCuenta);
                }
            })
            .catch((error) => {
                console.log(error);

                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const completeFields = (element) => {
        setNombreC(element.nombreC);
        setCodigo(element.codigo);
        setLpsaIdentificacion(element.lpsaIdentificacion);
        setActivo(element.activo === 'S');
        setRazonInactivo(element.campo3);

        setCampo2(element.campo2);
        setCupo(element.cupo);
        setRequisitoCompra(element.requisitoCompra);
        setFacturar(element.facturar);
        setTxtEmail(element.txtMail);
        setCampo4(element.campo4);
        setModalidad(element.modalidad);
        setFormaVenta(element.formaVenta);
        setFechaUltimoCorte(element.fechaUltimoCorte);
        setImprimeFactura(element.imprimeFactura === 'S');
        setUbicacionDescuento(element.ubicacionDescuento === 'S');
        setTieneEmpleados(element.tieneEmpleados === 'S');
        setDespachaBodegas(element.despachaBodega === 'S');
        setCompra(element.compra);
        setTarjetaCredito(element.tarjetaCredito === 'S');
        setCancelaCopago(element.cancelaCopago === 'S');
        setReceta(element.receta === 'S');
        setImprimeVoucher(element.imprimeVucher === 'S');
        setPideOda(element.pideOda === 'S');
        setPideIdent(element.pideIdent === 'S');
        setCopiasFactura(element.copiasFactura);
        setSoloDesc(element.soloDesc === 'S');
        setDescripcion(element.descripcion);
        setFecha(element.fecha);
        setActConvAbf(element.actConvAbf === 'S');
        // setAbfDesc(element.);
        // setAbf(element.);

        setClasificacionABF(element.clasificacionAbf);

        setLeyendaAbf(element.leyendaAbf);
        setRebate(element.rebate);
        setContacto(element.contacto);
        setMensajeAbf(element.mensajeAbf);
        setCondiciones(element.condiciones);
    };

    useEffect(() => {
        console.log(facturar);
        setFechaUltimoCorte(moment().format('YYYY-MM-DD'));
        if (facturar === 'M') {
            const end = moment().add(-1, 'month').format('YYYY-MM-') + moment().add(-1, 'month').daysInMonth();
            setFechaUltimoCorte(end);
        } else if (facturar === 'Q') {
            const day = moment().format('DD');
            setFechaUltimoCorte(moment().format('YYYY-MM-DD'));
            if (day >= 16) {
                setFechaUltimoCorte(moment().format('YYYY-MM-15'));
            }
        } else {
            const todaysDate = moment();
            const endOfLastMonth = moment().startOf('month').subtract(1, 'week');
            const weekOfMonth = todaysDate.diff(endOfLastMonth, 'weeks');
            if (weekOfMonth > 1) {
                setFechaUltimoCorte(moment().add(-1, 'weeks').endOf('isoweek').format('YYYY-MM-DD'));
            }
        }
    }, [facturar]);

    function renderRazonList() {
        return razonList.map((dt, i) => (
            <MenuItem
                label={translate('inci.fields.razon')}
                value={dt.codigo}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    function renderClasificacionABFList() {
        return clasificacionABFList.map((dt, i) => (
            <MenuItem
                label={translate('inci.fields.razon')}
                value={dt.codigo}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    const TextFieldStyle = {
        height: 20,
        padding: '0',
        fontSize: 14,
    };

    const TextFielMultilinedStyle = {
        padding: '0',
        fontSize: 14,
    };

    const getRazon = () => {
        fetch(`${VITAL_CARD_PRC_IN_CI_ACTIVO_RAZON}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                setRazonList(json.causalesBloqueo);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const getClasificacionABF = () => {
        fetch(`${VITAL_CARD_PRC_IN_CI_CLASIFICACION_ABF_LIST}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                setClasificacionABFList(json.clasificacionAbf);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const onSave = () => {
        const requestBody = {};
        requestBody.empresa = empresa;
        requestBody.sucursal = sucursal;

        if (lpsaIdentificacion === '' || lpsaIdentificacion === null || lpsaIdentificacion === undefined) {
            notify(`Complete el campo ${translate('inci.fields.indetificacion')}`, notifyLevel.ERROR);
            return;
        }

        if (nombreC === '' || nombreC === null || nombreC === undefined) {
            notify(`Complete el campo ${translate('inci.fields.cliente')}`, notifyLevel.ERROR);
            return;
        }

        if (razonInactivo === '' || razonInactivo === null || razonInactivo === undefined) {
            notify(`Complete el campo ${translate('inci.fields.razon')}`, notifyLevel.ERROR);
            return;
        }
        if (campo2 === '' || campo2 === null || campo2 === undefined) {
            notify(`Complete el campo ${translate('inci.fields.desactpor')}`, notifyLevel.ERROR);
            return;
        }
        if (cupo === '' || cupo === null || cupo === undefined) {
            notify(`Complete el campo ${translate('inci.fields.cupoMax')}`, notifyLevel.ERROR);
            return;
        }
        if (requisitoCompra === '' || requisitoCompra === null || requisitoCompra === undefined) {
            notify(`Complete el campo ${translate('inci.fields.requisitoCompra')}`, notifyLevel.ERROR);
            return;
        }
        if (facturar === '' || facturar === null || facturar === undefined) {
            notify(`Complete el campo ${translate('inci.fields.facturar')}`, notifyLevel.ERROR);
            return;
        }
        if (txtEmail === '' || txtEmail === null || txtEmail === undefined) {
            notify(`Complete el campo ${translate('inci.fields.email')}`, notifyLevel.ERROR);
            return;
        }
        if (campo4 === '' || campo4 === null || campo4 === undefined) {
            notify(`Complete el campo ${translate('inci.fields.persona')}`, notifyLevel.ERROR);
            return;
        }
        if (modalidad === '' || modalidad === null || modalidad === undefined) {
            notify(`Complete el campo ${translate('inci.fields.modalidad')}`, notifyLevel.ERROR);
            return;
        }
        if (formaVenta === '' || formaVenta === null || formaVenta === undefined) {
            notify(`Complete el campo ${translate('inci.fields.ventaEnFarmacia')}`, notifyLevel.ERROR);
            return;
        }
        if (fechaUltimoCorte === '' || fechaUltimoCorte === null || fechaUltimoCorte === undefined) {
            notify(`Complete el campo ${translate('inci.fields.ultimoCorte')}`, notifyLevel.ERROR);
            return;
        }

        if (compra === '' || compra === null || compra === undefined) {
            notify(`Complete el campo ${translate('inci.fields.puedeComprar')}`, notifyLevel.ERROR);
            return;
        }
        if (copiasFactura === '' || copiasFactura === null || copiasFactura === undefined) {
            notify(`Complete el campo ${translate('inci.fields.nCopiasFacturas')}`, notifyLevel.ERROR);
            return;
        }
        /* if (descripcion === '' || descripcion === null || descripcion === undefined) {
            notify(`Complete el campo ${translate('inci.fields.paramPlazoPagos')}`, notifyLevel.ERROR);
            return;
        } */

        const clienteIngreso = obj;
        clienteIngreso.grupo = 1;
        clienteIngreso.formaVenta = formaVenta;
        clienteIngreso.tieneEmpleados = tieneEmpleados ? 'S' : 'N';
        clienteIngreso.despachaBodega = despachaBodegas ? 'S' : 'N';
        clienteIngreso.requisitoCompra = requisitoCompra;
        clienteIngreso.facturar = facturar;
        clienteIngreso.ubicacionDescuento = ubicacionDescuento ? 'S' : 'N';
        clienteIngreso.modalidad = modalidad;
        clienteIngreso.tarjetaCredito = tarjetaCredito ? 'S' : 'N';
        clienteIngreso.fecha = obj.fecha;
        clienteIngreso.fechaUltimoCorte = fechaUltimoCorte;
        clienteIngreso.compra = compra;
        clienteIngreso.activo = activo ? 'S' : 'N';
        clienteIngreso.imprimeFactura = imprimeFactura ? 'S' : 'N';
        clienteIngreso.receta = receta ? 'S' : 'N';
        clienteIngreso.porcentajeCopago = 0;
        clienteIngreso.cancelaCopago = cancelaCopago ? 'S' : 'N';
        clienteIngreso.pideOda = pideOda ? 'S' : 'N';
        clienteIngreso.limiteCreditoCopago = 0;
        clienteIngreso.copiasFactura = copiasFactura;
        clienteIngreso.imprimeVucher = imprimeVoucher ? 'S' : 'N';
        clienteIngreso.empresa = empresa;
        // clienteIngreso.codigoUnix = empresa;
        // clienteIngreso.campo1 = empresa;
        clienteIngreso.campo2 = campo2;
        clienteIngreso.campo3 = 0;
        clienteIngreso.campo4 = campo4;
        // clienteIngreso.tipoCancelacion = tipoCancelacion;
        clienteIngreso.clasificacionAbf = clasificacionABF;
        clienteIngreso.nombreC = nombreC;
        clienteIngreso.razonInactivo = razonInactivo;
        clienteIngreso.pideIdent = pideIdent ? 'S' : 'N';
        clienteIngreso.soloDesc = soloDesc ? 'S' : 'N';
        clienteIngreso.leyendaAbf = leyendaAbf ? 'S' : 'N';
        clienteIngreso.mensajeAbf = mensajeAbf;
        clienteIngreso.condiciones = condiciones;
        clienteIngreso.rebate = rebate;
        clienteIngreso.contacto = contacto;
        clienteIngreso.cupo = cupo;
        clienteIngreso.descripcion = descripcion;
        clienteIngreso.actConvAbf = actConvAbf ? 'S' : 'N';
        clienteIngreso.txtMail = txtEmail;
        clienteIngreso.lpsaIdentificacion = lpsaIdentificacion;

        requestBody.clienteIngreso = clienteIngreso;

        if (campo7 === '' || campo7 === null || campo7 === undefined) {
            notify(`Complete el campo ${translate('inci.fields.existeConvenio')}`, notifyLevel.ERROR);
            return;
        }
        if (campo5 === '' || campo5 === null || campo5 === undefined) {
            notify(`Complete el campo ${translate('inci.fields.esConvenioPiloto')}`, notifyLevel.ERROR);
            return;
        }
        if (costoDomicilio === '' || costoDomicilio === null || costoDomicilio === undefined) {
            notify(`Complete el campo ${translate('inci.fields.costoDomicilio')}`, notifyLevel.ERROR);
            return;
        }
        if (campo8 === '' || campo8 === null || campo8 === undefined) {
            notify(`Complete el campo ${translate('inci.fields.cambioEstado')}`, notifyLevel.ERROR);
            return;
        }
        if (campo1 === '' || campo1 === null || campo1 === undefined) {
            notify(`Complete el campo ${translate('inci.fields.ingresaReceta')}`, notifyLevel.ERROR);
            return;
        }

        const clienteIngrMas = objetoClientesMas;
        clienteIngrMas.costoDomicilio = costoDomicilio;
        if (campo0 === '' || campo0 === null || campo0 === undefined) {
            clienteIngrMas.campo0 = 0;
        } else {
            clienteIngrMas.campo0 = campo0?.id;
        } clienteIngrMas.campo1 = campo1;
        clienteIngrMas.campo2 = campo2;
        clienteIngrMas.campo4 = campo4MI ? 'S' : 'N';
        clienteIngrMas.campo5 = campo5;
        clienteIngrMas.campo7 = campo7;
        clienteIngrMas.campo8 = campo8;
        clienteIngrMas.campo9 = moment().format('YYYY-MM-DD');

        requestBody.clienteIngrMas = clienteIngrMas;

        if (activaEstadosCuenta === '' || activaEstadosCuenta === null || activaEstadosCuenta === undefined) {
            notify(`Complete el campo ${translate('inci.fields.estadosCuentaActivar')}`, notifyLevel.ERROR);
            return;
        }
        if (emiteEstadoCuenta === '' || emiteEstadoCuenta === null || emiteEstadoCuenta === undefined) {
            notify(`Complete el campo ${translate('inci.fields.estadosCuenta')}`, notifyLevel.ERROR);
            return;
        }

        const estadoCuenta = objetoEstadosCuenta;
        estadoCuenta.activaEstadoCuenta = activaEstadosCuenta;
        estadoCuenta.emiteEstadoCuenta = emiteEstadoCuenta;

        requestBody.estadoCuenta = estadoCuenta;

        if (clienteIngreso.leyendaAbf === 'S' && (clienteIngreso.mensajeAbf === '' || clienteIngreso.mensajeAbf === null || clienteIngreso.mensajeAbf === undefined)) {
            notify('Campo Leyenda en estado ACTIVO, por favor ingrese el mensaje, ó desactive campo Leyenda ABF.', notifyLevel.ERROR);
            return;
        }

        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS_UPDATE}`, {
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
                    notify(message, notifyLevel[json.excepcion.nivel]);
                    closeModal();
                } else {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor al guardar', notifyLevel.ERROR);
            })
            .finally(() => {
                onRefresh();
                setLoading(false);
            });
    };

    const [parametrosModal, setParametrosModal] = useState(false);

    return <>
        <Dialog open={openModal} maxWidth={'lg'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Editar</DialogTitle>
            <DialogContent dividers>

                <Card className={classes.root}>
                    <CardContent>
                        <Grid container spacing={2}>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('inci.fields.identificacion')}
                                    value={lpsaIdentificacion}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid> <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.cliente')}
                                    value={nombreC}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('inci.fields.codigo')}
                                    value={codigo}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <Tooltip title="Indica si el cliente puede o no consumir en farmacia.">
                                    <FormControlLabel classes={{ label: classes.label }}
                                        control={<Checkbox size={'small'} checked={activo} onClick={(e) => {
                                            setActivo(!activo);
                                            if (activo === false) {
                                                setRazonInactivo(0);
                                            }
                                        }} name="complete" />}
                                        label={translate('inci.fields.activo')}
                                    /></Tooltip>
                            </Grid>
                            <Grid item md={6}>
                                <FormControl className={classes.formControl}>
                                    <InputLabel htmlFor="sc">{translate('inci.fields.razon')}</InputLabel>
                                    <Select
                                        className={classes.select}
                                        labelId="sc"
                                        id="sc"
                                        onChange={(e) => setRazonInactivo(e.target.value)}
                                        value={razonInactivo} >
                                        <MenuItem value="">
                                            <em>Seleccione</em>
                                        </MenuItem>
                                        { renderRazonList()}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.desactpor')}
                                    value={campo2}
                                    size={'small'}
                                    onChange={(e) => setCampo2(e.target.value)}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.cupoMax')}
                                    value={cupo}
                                    onChange={(e) => setCupo(e.target.value)}
                                    size={'small'}
                                    type={'number'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={12}>
                                <TextFieldUi
                                    label={translate('inci.fields.requisitoCompra')}
                                    value={requisitoCompra}
                                    size={'small'}
                                    onChange={(e) => setRequisitoCompra(e.target.value)}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControl className={classes.formControl}>
                                    <InputLabel htmlFor="sc">{translate('inci.fields.facturar')}</InputLabel>
                                    <Select
                                        className={classes.select}
                                        labelId="sc"
                                        id="sc"
                                        onChange={(e) => setFacturar(e.target.value)}
                                        value={facturar} >
                                        <MenuItem value="">
                                            <em>Seleccione</em>
                                        </MenuItem>
                                        <MenuItem value={'S'}>Semanalmente</MenuItem>
                                        <MenuItem value={'Q'}>Quincenalmente</MenuItem>
                                        <MenuItem value={'M'}>Mensualmente</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.email')}
                                    value={txtEmail}
                                    size={'small'}
                                    fullWidth
                                    onChange={(e) => setTxtEmail(e.target.value.toLowerCase())}
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.persona')}
                                    value={campo4}
                                    size={'small'}
                                    type={'number'}
                                    onChange={(e) => setCampo4(e.target.value)}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControl className={classes.formControl}>
                                    <InputLabel htmlFor="sc">{translate('inci.fields.modalidad')}</InputLabel>
                                    <Select
                                        className={classes.select}
                                        labelId="sc"
                                        id="sc"
                                        onChange={(e) => setModalidad(e.target.value)}
                                        value={modalidad} >
                                        <MenuItem value="">
                                            <em>Seleccione</em>
                                        </MenuItem>
                                        <MenuItem value={'F'}>Descuento fijo </MenuItem>
                                        <MenuItem value={'T'}>Descuento por monto de consumo</MenuItem>
                                    </Select>
                                </FormControl>

                            </Grid>
                            <Grid item md={6}>
                                <FormControl className={classes.formControl}>
                                    <InputLabel htmlFor="sc">{translate('inci.fields.ventaEnFarmacia')}</InputLabel>
                                    <Select
                                        className={classes.select}
                                        labelId="sc"
                                        id="sc"
                                        onChange={(e) => setFormaVenta(e.target.value)}
                                        value={formaVenta} >
                                        <MenuItem value="">
                                            <em>Seleccione</em>
                                        </MenuItem>
                                        <MenuItem value={'F'}>Fybeca</MenuItem>
                                        <MenuItem value={'N'}>Sin descuento</MenuItem>
                                        <MenuItem value={'D'}>Descuento al PVP</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.ultimoCorte')}
                                    value={fechaUltimoCorte}
                                    size={'small'}
                                    type={'date'}
                                    onChange={(e) => setFechaUltimoCorte(e.target.value)}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={imprimeFactura} onClick={() => setImprimeFactura(!imprimeFactura)} name="complete" />}
                                    label={translate('inci.fields.imprimeFactura')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={ubicacionDescuento} onClick={() => setUbicacionDescuento(!ubicacionDescuento)} name="complete" />}
                                    label={translate('inci.fields.descuentoOficinas')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={tieneEmpleados} onClick={() => setTieneEmpleados(!tieneEmpleados)} name="complete" />}
                                    label={translate('inci.fields.tieneEmpleados')}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={despachaBodegas}onClick={() => setDespachaBodegas(!despachaBodegas)} name="complete" />}
                                    label={translate('inci.fields.despachaBodega')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControl className={classes.formControl}>
                                    <InputLabel htmlFor="sc">{translate('inci.fields.puedeComprar')}</InputLabel>
                                    <Select
                                        className={classes.select}
                                        labelId="sc"
                                        id="sc"
                                        onChange={(e) => setCompra(e.target.value)}
                                        value={compra} >
                                        <MenuItem value="">
                                            <em>Seleccione</em>
                                        </MenuItem>
                                        <MenuItem value={'T'}>Todo</MenuItem>
                                        <MenuItem value={'M'}>Solo Medicinas</MenuItem>
                                        <MenuItem value={'N'}>Solo NO Medicinas</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={tarjetaCredito} onClick={() => {
                                        if (!tieneEmpleados) {
                                            setTarjetaCredito(!tarjetaCredito);
                                        } else {
                                            notify('Las tarjetas de crédito no pueden tener empleados', notifyLevel.ERROR);
                                        }
                                    }} name="complete" />}
                                    label={translate('inci.fields.esTarjetaCredito')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={cancelaCopago} onClick={() => {
                                        if (cancelaCopago) {
                                            setPideOda(false);
                                        }
                                        setCancelaCopago(!cancelaCopago);
                                    }} name="complete" />}
                                    label={translate('inci.fields.cancelaCopago')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={receta} disabled={compra === 'T'} onClick={() => setReceta(!receta)} name="complete" />}
                                    label={translate('inci.fields.pideReceta')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={imprimeVoucher} onClick={() => setImprimeVoucher(!imprimeVoucher)} name="complete" />}
                                    label={translate('inci.fields.imprimeVoucher')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={pideOda} disabled={!cancelaCopago} onClick={() => setPideOda(!pideOda)} name="complete" />}
                                    label={translate('inci.fields.pideOda')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={pideIdent} onClick={() => setPideIdent(!pideIdent)} name="complete" />}
                                    label={translate('inci.fields.pideIdentificacion')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.nCopiasFacturas')}
                                    value={copiasFactura}
                                    size={'small'}
                                    onChange={(e) => setCopiasFactura(e.target.value)}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={soloDesc} onClick={() => setSoloDesc(!soloDesc)} name="complete" />}
                                    label={translate('inci.fields.soloDescuen')}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <Grid container spacing={2}>
                                    <Grid item md={8}>
                                        <TextFieldUi
                                            label={translate('inci.fields.paramPlazoPagos')}
                                            value={descripcion}
                                            size={'small'}
                                            disabled
                                            onChange={(e) => setDescripcion(e.target.value)}
                                            fullWidth
                                            inputProps={{ style: TextFieldStyle }}
                                            InputLabelProps={{ shrink: true }}
                                        />
                                    </Grid>
                                    <Grid item md={4}>
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            size={'small'}
                                            style={{ fontSize: '11px' }}
                                            onClick={() => setParametrosModal(true)}
                                            fullWidth>
                                            { '+'}
                                        </Button>
                                    </Grid>
                                </Grid>
                            </Grid>
                            <Grid item md={4}>
                                <TextFieldUi
                                    label={translate('inci.fields.fechaCreacion')}
                                    size={'small'}
                                    value={fecha}
                                    disabled
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={4}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={actConvAbf} onClick={() => setActConvAbf(!actConvAbf)} name="complete" />}
                                    label={translate('inci.fields.activaConvenioABF')}
                                />
                            </Grid>
                            <Grid item md={4}>
                                <FormControl className={classes.formControl}>
                                    <InputLabel htmlFor="sc">{translate('inci.fields.ClasificacionABF')}</InputLabel>
                                    <Select
                                        className={classes.select}
                                        labelId="sc"
                                        id="sc"
                                        onChange={(e) => setClasificacionABF(e.target.value)}
                                        value={clasificacionABF} >
                                        <MenuItem value="">
                                            <em>Seleccione</em>
                                        </MenuItem>
                                        { renderClasificacionABFList()}
                                    </Select>
                                </FormControl>
                            </Grid>
                            {/*  <Grid item md={3}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={actConvAbf} onClick={() => setActConvAbf(!actConvAbf)} name="complete" />}
                                    label={translate('inci.fields.activaConvenioABF')}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('inci.fields.ClasificacionABF')}
                                    value={abfDesc}
                                    onChange={(e) => setAbfDesc(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('inci.fields.abf')}
                                    value={abf}
                                    onChange={(e) => setAbf(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid> */}

                            {/* <Grid item md={4}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={leyendaAbf} onClick={() => setLeyendaAbf(!leyendaAbf)} name="complete" />}
                                    label={translate('inci.fields.leyendaABF')}
                                />
                            </Grid>
                            <Grid item md={4}>
                                <TextFieldUi
                                    label={translate('inci.fields.rebate')}
                                    value={rebate}
                                    onChange={(e) => setRebate(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={4}>
                                <TextFieldUi
                                    label={translate('inci.fields.contacto')}
                                    value={contacto}
                                    onChange={(e) => setContacto(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.smsABF')}
                                    value={mensajeAbf}
                                    onChange={(e) => setMensajeAbf(e.target.value)}
                                    size={'small'}
                                    multiline
                                    rows={3}
                                    variant="outlined"
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.condiciones')}
                                    value={condiciones}
                                    onChange={(e) => setCondiciones(e.target.value)}
                                    size={'small'}
                                    multiline
                                    rows={3}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    variant="outlined"
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid> */}
                        </Grid>
                    </CardContent>
                </Card>
                <br/>
                <Card className={classes.root}>
                    <CardContent>
                        <Grid container spacing={2}>
                            <Grid item md={4}>
                                <FormControlLabel classes={{ label: classes.label }}
                                    control={<Checkbox size={'small'} checked={leyendaAbf} onClick={() => setLeyendaAbf(!leyendaAbf)} name="complete" />}
                                    label={translate('inci.fields.leyendaABF')}
                                />
                            </Grid>
                            <Grid item md={4}>
                                <TextFieldUi
                                    label={translate('inci.fields.rebate')}
                                    value={rebate}
                                    onChange={(e) => setRebate(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={4}>
                                <TextFieldUi
                                    label={translate('inci.fields.contacto')}
                                    value={contacto}
                                    onChange={(e) => setContacto(e.target.value)}
                                    size={'small'}
                                    fullWidth
                                    inputProps={{ style: TextFieldStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.smsABF')}
                                    value={mensajeAbf}
                                    onChange={(e) => setMensajeAbf(e.target.value)}
                                    size={'small'}
                                    multiline
                                    rows={4}
                                    variant="outlined"
                                    fullWidth
                                    inputProps={{ style: TextFielMultilinedStyle }}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('inci.fields.condiciones')}
                                    value={condiciones}
                                    onChange={(e) => setCondiciones(e.target.value)}
                                    size={'small'}
                                    multiline
                                    rows={4}
                                    fullWidth
                                    inputProps={{ style: TextFielMultilinedStyle }}
                                    variant="outlined"
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
                <br/>
                <Card className={classes.root}>
                    <CardContent>
                        <Grid container spacing={2}>
                            <Grid item md={12}>
                                <Card className={classes.root}>
                                    <CardContent>
                                        <Grid container spacing={2}>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel htmlFor="sc">{translate('inci.fields.estadosCuentaActivar')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        id="sc"
                                                        onChange={(e) => setActivaEstadosCuenta(e.target.value)}
                                                        value={activaEstadosCuenta} >
                                                        <MenuItem value="">
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        <MenuItem value={'S'}>SI</MenuItem>
                                                        <MenuItem value={'N'}>NO</MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel htmlFor="sc">{translate('inci.fields.estadosCuenta')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        id="sc"
                                                        onChange={(e) => setEmiteEstadoCuenta(e.target.value)}
                                                        value={emiteEstadoCuenta} >
                                                        <MenuItem value="">
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        <MenuItem value={'S'}>Semanalmente</MenuItem>
                                                        <MenuItem value={'Q'}>Quincenalmente</MenuItem>
                                                        <MenuItem value={'M'}>Mensualmente</MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item md={6}>
                                <Card className={classes.root}>
                                    <CardContent>
                                        <Grid container spacing={2}>
                                            <Grid item md={12}>
                                                {translate('inci.fields.detalleConvenio')}
                                            </Grid>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel htmlFor="sc">{translate('inci.fields.existeConvenio')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        id="sc"
                                                        onChange={(e) => {
                                                            setCampo7(e.target.value);
                                                            setCostoDomicilio(0);
                                                            setCampo8(moment().format('YYYY-MM-DD'));
                                                            setCampo1(0);
                                                        }}
                                                        value={campo7} >
                                                        <MenuItem value="">
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        <MenuItem value={'0'}>SI</MenuItem>
                                                        <MenuItem value={'1'}>NO</MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel htmlFor="sc">{translate('inci.fields.esConvenioPiloto')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        id="sc"
                                                        onChange={(e) => setCampo5(e.target.value)}
                                                        value={campo5} >
                                                        <MenuItem value="">
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        <MenuItem value={'S'}>SI</MenuItem>
                                                        <MenuItem value={'N'}>NO</MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item md={12}>
                                                <Autocomplete
                                                    id="combo-box-tipo-factura"
                                                    value={campo0}
                                                    options={farmaciasList}
                                                    variant="filled"
                                                    onChange={(event, newValue) => {
                                                        setCampo0(newValue);
                                                    }}
                                                    getOptionLabel={(option) => `${option.nombre}`}
                                                    renderInput={(params) => <TextFieldUi {...params} label={translate('inci.fields.entregaPlastivo')} size="small" />}/>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item md={6}>
                                <Card className={classes.root}>
                                    <CardContent>
                                        <Grid container spacing={2}>
                                            <Grid item md={12}>
                                                {translate('inci.fields.otrosDatos')}
                                            </Grid>
                                            <Grid item md={6}>
                                                <FormControlLabel classes={{ label: classes.label }}
                                                    control={<Checkbox size={'small'} checked={campo4MI} onClick={() => setCampo4MI(!campo4MI)} name="complete" />}
                                                    label={translate('inci.fields.generaFactura')}
                                                />
                                            </Grid>
                                            <Grid item md={6}>
                                                <TextFieldUi
                                                    label={translate('inci.fields.costoDomicilio')}
                                                    value={costoDomicilio}
                                                    onChange={(e) => setCostoDomicilio(e.target.value)}
                                                    size={'small'}
                                                    fullWidth
                                                    inputProps={{ style: TextFieldStyle }}
                                                    InputLabelProps={{ shrink: true }}
                                                />
                                            </Grid>
                                            <Grid item md={6}>
                                                <TextFieldUi
                                                    label={translate('inci.fields.cambioEstado')}
                                                    value={campo8}
                                                    disabled
                                                    size={'small'}
                                                    fullWidth
                                                    inputProps={{ style: TextFieldStyle }}
                                                    InputLabelProps={{ shrink: true }}
                                                />
                                            </Grid>
                                            <Grid item md={6}>
                                                <FormControl className={classes.formControl}>
                                                    <InputLabel htmlFor="sc">{translate('inci.fields.ingresaReceta')}</InputLabel>
                                                    <Select
                                                        className={classes.select}
                                                        labelId="sc"
                                                        id="sc"
                                                        onChange={(e) => setCampo1(e.target.value)}
                                                        value={campo1} >
                                                        <MenuItem value="">
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        <MenuItem value={'0'}>NINGUNA</MenuItem>
                                                        <MenuItem value={'1'}>RECETA MEDICA</MenuItem>
                                                        <MenuItem value={'2'}>PIDE IDENTIFICACION</MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>

            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size={'small'}
                    disabled={loading}
                    onClick={() => onSave()}
                    fullWidth>
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('inci.actions.save')}
                </Button>
                <Button
                    variant="contained"
                    color="default"
                    size={'small'}
                    onClick={() => { closeModal(); }}
                    fullWidth>
                    {translate('quotas.fields.cancel')}
                </Button>
            </DialogActions>
        </Dialog>

        <DialogParamModal openModal={parametrosModal}
            closeModal={() => setParametrosModal(false)}
            updateSelected={(e) => setDescripcion(e)}/>
    </>;
};

export default EditarMain;
