import * as React from 'react';
import {
    Datagrid,
    ListContextProvider, Loading, TextField,
    useNotify, useTranslate,
} from 'react-admin';
import {
    Card,
    CardContent,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Button,
    TextField as TextFieldUi,
    Checkbox,
    FormControlLabel,

} from '@material-ui/core';
import { makeStyles } from '@material-ui/styles';

import { useDispatch, useSelector } from 'react-redux';
import keyBy from 'lodash/keyBy';
import { useState, useEffect } from 'react';
import Tooltip from '@material-ui/core/Tooltip';
import { Pagination as PaginationUI } from '@material-ui/lab';
import Autocomplete from '@material-ui/lab/Autocomplete';
import moment from 'moment';
import {
    VITAL_CARD_PRC_IN_CI_ACTIVO_RAZON, VITAL_CARD_PRC_IN_CI_CLASIFICACION_ABF_LIST,
    VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS,
    VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS_MAS,
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_FARMACIAS,
    VITAL_CARD_PRC_IN_CI_ESTADOS_CUENTA,
    VITAL_CARD_PRC_IN_CI_VALIDA_PLAN_PAGO,
} from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';
import DialogClienteActivoFarmacias from './dialog/clientefarmacia/clienteActivoFarmaciasDialog';
import DialogPlanesPago from './dialog/planespago/PlanesPagoDialog';
import DialogGrupos from './dialog/grupos/DefinicionGruposDialog';
import DialogParamPagos from './dialog/parampagos/ParamPagosDialog';
import DescuentoClientes from './dialog/descuentoclientes/DescuentoClientes';
import TarjetaCredito from './dialog/tarjetas/TarjetaCredito';
import Copagos from './dialog/copagos/Copagos';
import FormatoReport from './dialog/formato/Formato';
import NuevoMain from './main/nuevoCliente';
import EditarMain from './main/EditarCliente';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';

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

const InCiMain = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();

    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '742px',
    };

    const TextFieldStyle = {
        height: 20,
        padding: '0',
        fontSize: 14,
    };

    const TextFielMultilinedStyle = {
        padding: '0',
        fontSize: 14,
    };

    const [clientesIngresosList, setClientesIngresosList] = useState([]);
    const [selected, setSelected] = useState({});
    const [selectedId, setSelectedId] = useState([]);

    const [razonList, setRazonList] = useState([]);

    const empresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const sucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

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

    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(20);
    const [total, setTotal] = useState(0);
    const [bIdentificacion, setBIdentificacion] = useState('');
    const [bcodigo, setBCodigo] = useState('');
    const [bPersona, setBPersona] = useState('');

    // Variables cliente ingreso
    const [nombreC, setNombreC] = useState('');
    const [codigo, setCodigo] = useState('');
    const [activo, setActivo] = useState(true);
    const [razonInactivo, setRazonInactivo] = useState('');
    const [campo2, setCampo2] = useState('');
    const [cupo, setCupo] = useState('');
    const [requisitoCompra, setRequisitoCompra] = useState('');
    const [facturar, setFacturar] = useState('');
    const [txtEmail, setTxtEmail] = useState('');
    const [campo4, setCampo4] = useState('');
    const [modalidad, setModalidad] = useState('');
    const [formaVenta, setFormaVenta] = useState('');
    const [fechaUltimoCorte, setFechaUltimoCorte] = useState('');
    const [imprimeFactura, setImprimeFactura] = useState(false);
    const [ubicacionDescuento, setUbicacionDescuento] = useState(false);
    const [tieneEmpleados, setTieneEmpleados] = useState(false);
    const [despachaBodegas, setDespachaBodegas] = useState(false);
    const [compra, setCompra] = useState('');
    const [tarjetaCredito, setTarjetaCredito] = useState(false);
    const [cancelaCopago, setCancelaCopago] = useState(false);
    const [receta, setReceta] = useState(false);
    const [imprimeVoucher, setImprimeVoucher] = useState(false);
    const [pideOda, setPideOda] = useState(false);
    const [pideIdent, setPideIdent] = useState(false);
    const [copiasFactura, setCopiasFactura] = useState('');
    const [soloDesc, setSoloDesc] = useState(false);
    const [descripcion, setDescripcion] = useState('');
    const [fecha, setFecha] = useState('');
    const [actConvAbf, setActConvAbf] = useState(false);
    const [abfDesc, setAbfDesc] = useState('');
    const [abf, setAbf] = useState('');

    const [clasificacionAbf, setClasificacionAbf] = useState(null);
    const [clasificacionABFList, setClasificacionABFList] = useState([]);

    const [leyendaAbf, setLeyendaAbf] = useState('');
    const [mensajeAbf, setMensajeAbf] = useState('');
    const [rebate, setRebate] = useState('');
    const [contacto, setContacto] = useState('');
    const [condiciones, setCondiciones] = useState('');

    const [campo7, setCampo7] = useState(0);
    const [campo5, setCampo5] = useState('N');
    const [farmaciasList, setFarmaciasList] = useState([]);
    const [campo0, setCampo0] = useState(null);
    const [nFarmacia, setNFarmacia] = useState('');

    const [campo4MI, setCampo4MI] = useState(false);
    const [costoDomicilio, setCostoDomicilio] = useState(0);
    const [campo8, setCampo8] = useState(null);
    const [campo1, setCampo1] = useState('0');

    const [loading, setLoading] = useState(false);
    const [loadingList, setLoadingList] = useState(false);
    const [loadingClienteMas, setLoadingClienteMas] = useState(false);
    const [loadingEstadoCuenta, setLoadingEstadoCuenta] = useState(false);

    const [activaEstadoCuenta, setActivaEstadoCuenta] = useState(false);
    const [emiteEstadoCuenta, setEmiteEstadoCuenta] = useState(false);

    // Modales de funcionalidad
    const [dialogClienteActivoFarmacias, setDialogClienteActivoFarmacias] = useState(false);
    const [dialogPlanesPago, setDialogPlanesPago] = useState(false);
    const [dialogGrupos, setDialogGrupos] = useState(false);
    const [dialogParamPagos, setDialogParamPagos] = useState(false);
    const [dialogDescuentoClientes, setDialogDescuentoClientes] = useState(false);
    const [dialogCopagos, setDialogCopagos] = useState(false);
    const [dialogFormato, setDialogFormato] = useState(false);
    const [dialogNuevo, setDialogNuevo] = useState(false);
    const [dialogEditar, setDialogEditar] = useState(false);
    const [dialogTarjetas, setDialogTarjetas] = useState(false);

    // Persmisos
    const [permisoPlanPagos, setPermisoPlanPagos] = useState(false);

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((element) => element === id) !== -1;
        if (!isSelected) {
            setSelectedId([id]);
            const index = clientesIngresosList.findIndex((element) => element.id === id);
            setSelected(clientesIngresosList[index]);
            completeFields(clientesIngresosList[index]);
        }
    };

    const getFarmaciasList = () => {
        const param = { sucursal };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_FARMACIAS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setFarmaciasList(json.farmaciasCliente);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const onInit = () => {
        const filter = {};
        filter.empresa = empresa;
        if (bIdentificacion) {
            filter.identificacion = bIdentificacion;
        }
        if (bcodigo) {
            filter.codigo = bcodigo;
        }
        if (bPersona) {
            filter.nombreC = bPersona;
        }

        const filterString = JSON.stringify(filter);

        const params = new URLSearchParams({
            filter: filterString,
            page: page - 1,
            size: perPage,
        });
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                setTotal(response.headers.get('size'));
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setClientesIngresosList(json.clientesIngresos);
                if (json.length > 0) {
                    setSelectedId([json.clientesIngresos[0].id]);
                    const index = json.clientesIngresos.findIndex((element) => element.id === json.clientesIngresos[0].id);
                    setSelected(json.clientesIngresos[index]);
                    completeFields(json.clientesIngresos[index]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
                dispatch(setShowModalEmpreSucur(false));
            });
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

    const completeFields = (element) => {
        if (!element) {
            setClasificacionAbf('');
            setRazonInactivo('');
            setNombreC('');
            setCodigo('');
            setActivo(true);
            setCampo2('');
            setCupo('');
            setRequisitoCompra('');
            setFacturar('');
            setTxtEmail('');
            setCampo4('');
            setModalidad('');
            setFormaVenta('');
            setFechaUltimoCorte('');
            setImprimeFactura(false);
            setUbicacionDescuento(false);
            setTieneEmpleados(false);
            setDespachaBodegas(false);
            setCompra('');
            setTarjetaCredito(false);
            setCancelaCopago(false);
            setReceta(false);
            setImprimeVoucher(false);
            setPideOda(false);
            setPideIdent(false);
            setCopiasFactura('');
            setSoloDesc(false);
            setDescripcion('');
            setFecha('');
            setActConvAbf(false);
            setAbfDesc('');
            setAbf('');
            setLeyendaAbf(false);
            setMensajeAbf('');
            setRebate('');
            setContacto('');
            setCondiciones('');
            return;
        }
        setClasificacionAbf('');
        setRazonInactivo('');
        setNombreC(element.nombreC ? element.nombreC : '');
        setCodigo(element.codigo ? element.codigo : '');
        setActivo(element.activo === 'S');
        const codigo = element.activo === 'N' ? 1 : 0;
        const descripcion = razonList.find((x) => x.codigo === codigo)?.descripcion;
        setRazonInactivo(descripcion);
        setCampo2(element.campo2 ? element.campo2 : '');
        setCupo(element.cupo);
        setRequisitoCompra(element.requisitoCompra ? element.requisitoCompra : '');

        if (element.facturar === 'S') {
            setFacturar('Semanalmente');
        } else if (element.facturar === 'Q') {
            setFacturar('Quincenalmente');
        } else if (element.facturar === 'M') {
            setFacturar('Mensualmente');
        }

        setTxtEmail(element.txtMail ? element.txtMail : '');
        setCampo4(element.campo4 ? element.campo4 : '');

        if (element.modalidad === 'F') {
            setModalidad('Descuento fijo');
        } else if (element.modalidad === 'T') {
            setModalidad('Descuento por monto de consumo');
        }

        if (element.formaVenta === 'F') {
            setFormaVenta('Fybeca');
        } else if (element.formaVenta === 'N') {
            setFormaVenta('Sin descuento');
        } else if (element.formaVenta === 'D') {
            setFormaVenta('Descuento al PVP');
        }

        setFechaUltimoCorte(element.fechaUltimoCorte ? moment(element.fechaUltimoCorte).format('DD/MM/YYYY') : '');
        setImprimeFactura(element.imprimeFactura === 'S');
        setUbicacionDescuento(element.ubicacionDescuento === 'S');
        setTieneEmpleados(element.tieneEmpleados === 'S');
        setDespachaBodegas(element.despachaBodega === 'S');

        if (element.compra === 'T') {
            setCompra('Todo');
        } else if (element.compra === 'M') {
            setCompra('Solo Medicinas');
        } else if (element.compra === 'N') {
            setCompra('Solo NO Medicinas');
        }

        setTarjetaCredito(element.tarjetaCredito === 'S');
        setCancelaCopago(element.cancelaCopago === 'S');
        setReceta(element.receta === 'S');
        setImprimeVoucher(element.imprimeVucher === 'S');
        setPideOda(element.pideOda === 'S');
        setPideIdent(element.pideIdent === 'S');
        setCopiasFactura(element.copiasFactura ? element.copiasFactura : '');
        setSoloDesc(element.soloDesc === 'S');
        setDescripcion(element.descripcion ? element.descripcion : '');
        setFecha(element.fecha);
        setActConvAbf(element.actConvAbf === 'S');
        // setAbfDesc(element.);
        setLeyendaAbf(element.leyendaAbf === 'S');
        setRebate(element.rebate);
        setContacto(element.contacto);
        setMensajeAbf(element.mensajeAbf ? element.mensajeAbf : '');
        setCondiciones(element.condiciones ? element.condiciones : '');

        clasificacionABFList.forEach((x) => {
            console.log(`${x.codigo} ${x.descripcion} ${parseInt(x.codigo, 10) === parseInt(element.clasificacionAbf, 10)}`);
            if (parseInt(x.codigo, 10) === parseInt(element.clasificacionAbf, 10)) {
                setClasificacionAbf(x.descripcion);
            }
        });
    };

    const onClienteIngresosMas = () => {
        setLoadingClienteMas(true);
        const param = { codigoCliente: selected?.codigo };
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
                    if (json.clientesIngrMas.campo7 === '0') {
                        setCampo7('SI');
                    } else if (json.clientesIngrMas.campo7 === '1') {
                        setCampo7('NO');
                    }
                    if (json.clientesIngrMas.campo5 === 'S') {
                        setCampo5('SI');
                    } else if (json.clientesIngrMas.campo5 === 'N') {
                        setCampo5('NO');
                    }
                    setCampo0(json.clientesIngrMas.campo0 ? json.clientesIngrMas.campo0 : '');
                    setNFarmacia(farmaciasList.find((x) => x.id === json.clientesIngrMas.campo0)?.nombre);
                    setCampo4MI(json.clientesIngrMas.campo4 === 'S');
                    setCostoDomicilio(json.clientesIngrMas.costoDomicilio);
                    setCampo8(json.clientesIngrMas.campo8 ? json.clientesIngrMas.campo8 : '');
                    if (json.clientesIngrMas.campo1 === 0) {
                        setCampo1('NINGUNA');
                    } else if (json.clientesIngrMas.campo1 === 1) {
                        setCampo1('RECETA MEDICA');
                    } else if (json.clientesIngrMas.campo1 === 2) {
                        setCampo1('PIDE IDENTIFICACÓN');
                    }
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingClienteMas(false);
            });
    };

    const onEstadosCuenta = () => {
        setLoadingEstadoCuenta(true);
        const param = { codigoCliente: selected?.codigo };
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
                    if (json.estadosCuenta.activaEstadoCuenta === 'S') {
                        setActivaEstadoCuenta('SI');
                    } else if (json.estadosCuenta.activaEstadoCuenta === 'N') {
                        setActivaEstadoCuenta('NO');
                    }
                    if (json.estadosCuenta.emiteEstadoCuenta === 'S') {
                        setEmiteEstadoCuenta('Semanalmente');
                    } else if (json.estadosCuenta.emiteEstadoCuenta === 'Q') {
                        setEmiteEstadoCuenta('Quincenalmente');
                    } else if (json.estadosCuenta.emiteEstadoCuenta === 'M') {
                        setEmiteEstadoCuenta('Mensualmente');
                    }
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingEstadoCuenta(false);
            });
    };

    const canOpenPlanes = () => {
        const param = {
            empresa, sucursal, codigoCliente: selected?.codigo, tarjetaCredito: selected?.tarjetaCredito,
        };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_PRC_IN_CI_VALIDA_PLAN_PAGO}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'POST',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                setPermisoPlanPagos(json.tienePermiso && json.tienePermiso.trim() === 'S');
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    useEffect(() => {
        if (selected.codigo) {
            onClienteIngresosMas();
            onEstadosCuenta();
            completeFields(selected);
            canOpenPlanes();
        }
    }, [selected]);

    const onInit2 = () => {
        const filter = {};
        filter.empresa = empresa;
        if (bIdentificacion) {
            filter.identificacion = bIdentificacion;
            if (page !== 0) {
                setPage(1);
            }
        }
        if (bcodigo) {
            filter.codigo = bcodigo;
            if (page !== 0) {
                setPage(1);
            }
        }
        if (bPersona) {
            filter.nombreC = bPersona;
            if (page !== 0) {
                setPage(1);
            }
        }

        const filterString = JSON.stringify(filter);

        const params = new URLSearchParams({
            filter: filterString,
            page: page - 1,
            size: perPage,
        });
        setLoadingList(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                setTotal(response.headers.get('size'));
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setClientesIngresosList(json.clientesIngresos);

                if (json.length > 0) {
                    setSelectedId([json.clientesIngresos[0].id]);
                    const index = json.clientesIngresos.findIndex((element) => element.id === json.clientesIngresos[0].id);
                    setSelected(json.clientesIngresos[index]);
                    completeFields(json.clientesIngresos[index]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingList(false);
            });
    };

    useEffect(() => {
        if (empresa) {
            onInit2();
        }
    }, [page, perPage]);

    const pages = () => {
        const totalPages = total / perPage;
        return Math.round(totalPages);
    };

    const handleChange = (e, p) => {
        setPage(p);
    };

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

    return <>
        <DialogBranchCompany onLoadFarmacys={() => {
            getClasificacionABF();
            getFarmaciasList();
            getRazon();
            onInit();
            dispatch(setShowModalEmpreSucur(false));
        }} />

        {loading ? <Loading/> : <div>
            <Grid container spacing={2}>
                <Grid item md={3} xs={3}>
                    <Grid container spacing={2}>
                        <Grid item md={12} xs={12}>
                            <Card className={classes.root}>
                                <CardContent>
                                    <div style={divListStyles}>
                                        {loadingList ? <Loading/> : <div>
                                            <div style={ clientesIngresosList.length > 0
                                                ? {
                                                    flex: '1 1 auto',
                                                    overflowX: 'hidden',
                                                    height: '725px',
                                                } : null}>
                                                <ListContextProvider value={{
                                                    data: keyBy(clientesIngresosList, 'id'),
                                                    ids: clientesIngresosList.map(({ id }) => id),
                                                    currentSort: { field: 'id', order: 'DESC' },
                                                    basePath: '/employees',
                                                    selectedIds: selectedId,
                                                }}>
                                                    <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                                        <TextField source="lpsaIdentificacion" label={translate('inci.fields.indetificacion')}/>
                                                    </Datagrid>

                                                </ListContextProvider >

                                                <div className={classes.root}>
                                                    <PaginationUI
                                                        count={pages()}
                                                        size="small"
                                                        page={page}
                                                        variant="outlined"
                                                        shape="round"
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                            </div>
                                        </div>}
                                    </div>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                    <Grid container spacing={2}>
                        <Grid item md={12} xs={12}>
                            <Card className={classes.root}>
                                <CardContent>
                                    <Grid container spacing={2}>
                                        <Grid item md={12}>
                                            <TextFieldUi
                                                label={translate('inci.fields.buscarXPersona')}
                                                value={bPersona}
                                                onChange={(e) => setBPersona(e.target.value)}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={12}>
                                            <TextFieldUi
                                                label={translate('inci.fields.buscarXIdentificacion')}
                                                value={bIdentificacion}
                                                onChange={(e) => setBIdentificacion(e.target.value)}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={12}>
                                            <TextFieldUi
                                                label={translate('inci.fields.buscarXCodigo')}
                                                value={bcodigo}
                                                onChange={(e) => setBCodigo(e.target.value)}
                                                size={'small'}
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
                                                onClick={() => onInit2()}
                                                fullWidth>
                                                { translate('inci.actions.search')}
                                            </Button>
                                        </Grid>
                                        <Grid item md={4}>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                size={'small'}
                                                style={{ fontSize: '11px' }}
                                                onClick={() => setDialogNuevo(true)}
                                                fullWidth>
                                                { translate('inci.actions.add')}
                                            </Button>
                                        </Grid>
                                        <Grid item md={4}>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                size={'small'}
                                                style={{ fontSize: '11px' }}
                                                onClick={() => setDialogEditar(true)}
                                                fullWidth>
                                                { translate('inci.actions.edit')}
                                            </Button>
                                        </Grid>
                                    </Grid>

                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Grid>
                <Grid item md={9} xs={9}>

                    <Grid container spacing={2}>
                        <Grid item md={12}>
                            <Card className={classes.root}>
                                <CardContent>
                                    <Grid container spacing={2}>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.cliente')}
                                                value={nombreC}
                                                size={'small'}
                                                fullWidth
                                                disabled
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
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
                                                    control={<Checkbox size={'small'} checked={activo} name="complete" />}
                                                    label={translate('inci.fields.activo')}
                                                /></Tooltip>
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.razon')}
                                                value={razonInactivo}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.desactpor')}
                                                value={campo2}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.cupoMax')}
                                                value={cupo}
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
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.facturar')}
                                                value={facturar}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.email')}
                                                value={txtEmail}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.persona')}
                                                value={campo4}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.modalidad')}
                                                value={modalidad}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.ventaEnFarmacia')}
                                                value={formaVenta}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.ultimoCorte')}
                                                value={fechaUltimoCorte}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={imprimeFactura} name="complete" />}
                                                label={translate('inci.fields.imprimeFactura')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={ubicacionDescuento} name="complete" />}
                                                label={translate('inci.fields.descuentoOficinas')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={tieneEmpleados} name="complete" />}
                                                label={translate('inci.fields.tieneEmpleados')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={despachaBodegas} name="complete" />}
                                                label={translate('inci.fields.despachaBodega')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.puedeComprar')}
                                                value={compra}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={tarjetaCredito} name="complete" />}
                                                label={translate('inci.fields.esTarjetaCredito')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={cancelaCopago} name="complete" />}
                                                label={translate('inci.fields.cancelaCopago')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={receta} disabled={compra === 'T'} name="complete" />}
                                                label={translate('inci.fields.pideReceta')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={imprimeVoucher} name="complete" />}
                                                label={translate('inci.fields.imprimeVoucher')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={pideOda} disabled={!cancelaCopago} name="complete" />}
                                                label={translate('inci.fields.pideOda')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={pideIdent} name="complete" />}
                                                label={translate('inci.fields.pideIdentificacion')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.nCopiasFacturas')}
                                                value={copiasFactura}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={soloDesc} name="complete" />}
                                                label={translate('inci.fields.soloDescuen')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.paramPlazoPagos')}
                                                value={descripcion}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.fechaCreacion')}
                                                value={fecha}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={actConvAbf} name="complete" />}
                                                label={translate('inci.fields.activaConvenioABF')}
                                            />
                                        </Grid>
                                        <Grid item md={6}>
                                            <TextFieldUi
                                                label={translate('inci.fields.ClasificacionABF')}
                                                value={clasificacionAbf}
                                                size={'small'}
                                                fullWidth
                                                inputProps={{ style: TextFieldStyle }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        {/*  <Grid item md={3}>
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
                                    </Grid>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item md={12}>
                            <Card className={classes.root}>
                                <CardContent>
                                    <Grid container spacing={2}>
                                        <Grid item md={4}>
                                            <FormControlLabel classes={{ label: classes.label }}
                                                control={<Checkbox size={'small'} checked={leyendaAbf} name="complete" />}
                                                label={translate('inci.fields.leyendaABF')}
                                            />
                                        </Grid>
                                        <Grid item md={4}>
                                            <TextFieldUi
                                                label={translate('inci.fields.rebate')}
                                                value={rebate}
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
                        </Grid>
                    </Grid>
                </Grid>

                <Grid item md={12} xs={12}>
                    <Card className={classes.root}>
                        <CardContent>
                            <Grid container spacing={2}>
                                {/* <Grid item md={2}> */}
                                {/*    <Button */}
                                {/*        variant="contained" */}
                                {/*        color="primary" */}
                                {/*        size={'small'} */}
                                {/*        style={{ fontSize: '11px' }} */}
                                {/*        onClick={() => { }} */}
                                {/*        fullWidth> */}
                                {/*        { loading1 ? <CircularProgress className={classes.circularProgress} color="inherit" size={15} /> : translate('inci.actions.filtratConveniosABF')} */}
                                {/*    </Button> */}
                                {/* </Grid> */}
                                {/* <Grid item md={2}> */}
                                {/*    <Button */}
                                {/*        variant="contained" */}
                                {/*        color="primary" */}
                                {/*        size={'small'} */}
                                {/*        style={{ fontSize: '11px' }} */}
                                {/*        onClick={() => { }} */}
                                {/*        fullWidth> */}
                                {/*        { loading2 ? <CircularProgress className={classes.circularProgress} color="inherit" size={15} /> : translate('inci.actions.pasarDatosFR')} */}
                                {/*    </Button> */}
                                {/* </Grid> */}
                                <Grid item md={2}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size={'small'}
                                        style={{ fontSize: '11px' }}
                                        onClick={() => setDialogTarjetas(true)}
                                        fullWidth>
                                        {translate('inci.actions.tarjetas')}
                                    </Button>
                                </Grid>
                                <Grid item md={2}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size={'small'}
                                        style={{ fontSize: '11px' }}
                                        disabled={!cancelaCopago}
                                        onClick={() => setDialogCopagos(true)}
                                        fullWidth>
                                        { translate('inci.actions.copagos')}
                                    </Button>
                                </Grid>
                                <Grid item md={2}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size={'small'}
                                        style={{ fontSize: '11px' }}
                                        onClick={() => setDialogClienteActivoFarmacias(true)}
                                        fullWidth>
                                        { translate('inci.actions.defFarmacias')}
                                    </Button>
                                </Grid>
                                <Grid item md={2}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size={'small'}
                                        style={{ fontSize: '11px' }}
                                        onClick={() => setDialogFormato(true)}
                                        fullWidth>
                                        { translate('inci.actions.formato')}
                                    </Button>
                                </Grid>
                                <Grid item md={2}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size={'small'}
                                        style={{ fontSize: '11px' }}
                                        disabled={!permisoPlanPagos}
                                        onClick={() => setDialogPlanesPago(true)}
                                        fullWidth>
                                        { translate('inci.actions.planesPago')}
                                    </Button>
                                </Grid>
                                <Grid item md={2}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size={'small'}
                                        style={{ fontSize: '11px' }}
                                        onClick={() => setDialogDescuentoClientes(true)}
                                        fullWidth>
                                        { translate('inci.actions.dctoClientes')}
                                    </Button>
                                </Grid>
                                {/*  <Grid item md={2}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size={'small'}
                                        style={{ fontSize: '11px' }}
                                        onClick={() => { }}
                                        fullWidth>
                                        { translate('inci.actions.empleados')}
                                    </Button>
                                </Grid> */}
                                <Grid item md={2}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size={'small'}
                                        style={{ fontSize: '11px' }}
                                        onClick={() => setDialogGrupos(true)}
                                        fullWidth>
                                        { translate('inci.actions.grupos')}
                                    </Button>
                                </Grid>
                                <Grid item md={2}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size={'small'}
                                        style={{ fontSize: '11px' }}
                                        onClick={() => setDialogParamPagos(true)}
                                        fullWidth>
                                        { translate('inci.actions.paramPago')}
                                    </Button>
                                </Grid>
                                {/* <Grid item md={2}> */}
                                {/*    <Button */}
                                {/*        variant="contained" */}
                                {/*        color="primary" */}
                                {/*        size={'small'} */}
                                {/*        style={{ fontSize: '11px' }} */}
                                {/*        onClick={() => { }} */}
                                {/*        fullWidth> */}
                                {/*        { loading12 ? <CircularProgress className={classes.circularProgress} color="inherit" size={15} /> : translate('inci.actions.gruposMasivos')} */}
                                {/*    </Button> */}
                                {/* </Grid> */}
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item md={12} xs={12}>
                    <Card className={classes.root}>
                        <CardContent>
                            <Grid container spacing={2}>

                                <Grid item md={12}>
                                    <Card className={classes.root}>
                                        <CardContent>
                                            {loadingEstadoCuenta ? <Loading/> : <div>
                                                <Grid container spacing={2}>

                                                    <Grid item md={6}>
                                                        <TextFieldUi
                                                            label={translate('inci.fields.estadosCuentaActivar')}
                                                            value={activaEstadoCuenta}
                                                            size={'small'}
                                                            fullWidth
                                                            inputProps={{ style: TextFieldStyle }}
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    </Grid>
                                                    <Grid item md={6}>
                                                        <TextFieldUi
                                                            label={translate('inci.fields.estadosCuenta')}
                                                            value={emiteEstadoCuenta}
                                                            size={'small'}
                                                            fullWidth
                                                            inputProps={{ style: TextFieldStyle }}
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    </Grid>
                                                </Grid>
                                            </div>}
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item md={6}>
                                    <Card className={classes.root}>
                                        <CardContent>
                                            {loadingClienteMas ? <Loading/> : <div>
                                                <Grid container spacing={2}>
                                                    <Grid item md={12}>
                                                        {translate('inci.fields.detalleConvenio')}
                                                    </Grid>
                                                    <Grid item md={6}>
                                                        <TextFieldUi
                                                            label={translate('inci.fields.existeConvenio')}
                                                            value={campo7}
                                                            size={'small'}
                                                            fullWidth
                                                            inputProps={{ style: TextFieldStyle }}
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    </Grid>
                                                    <Grid item md={6}>
                                                        <TextFieldUi
                                                            label={translate('inci.fields.esConvenioPiloto')}
                                                            value={campo5}
                                                            size={'small'}
                                                            fullWidth
                                                            inputProps={{ style: TextFieldStyle }}
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    </Grid>
                                                    <Grid item md={12}>
                                                        <Grid container spacing={2}>
                                                            <Grid item md={4}>
                                                                <TextFieldUi
                                                                    label={translate('inci.fields.entregaPlastivo')}
                                                                    value={campo0}
                                                                    size={'small'}
                                                                    fullWidth
                                                                    inputProps={{ style: TextFieldStyle }}
                                                                    InputLabelProps={{ shrink: true }}
                                                                />
                                                            </Grid>
                                                            <Grid item md={8}>
                                                                <TextFieldUi
                                                                    label={translate('inci.fields.entregaPlastivo')}
                                                                    value={nFarmacia}
                                                                    disabled
                                                                    size={'small'}
                                                                    fullWidth
                                                                    inputProps={{ style: TextFieldStyle }}
                                                                    InputLabelProps={{ shrink: true }}
                                                                />
                                                            </Grid>
                                                        </Grid>
                                                    </Grid>
                                                </Grid>
                                            </div>}
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item md={6}>
                                    <Card className={classes.root}>
                                        <CardContent>
                                            {loadingClienteMas ? <Loading/> : <div>
                                                <Grid container spacing={2}>
                                                    <Grid item md={12}>
                                                        {translate('inci.fields.otrosDatos')}
                                                    </Grid>
                                                    <Grid item md={6}>
                                                        <FormControlLabel classes={{ label: classes.label }} checked={campo4MI}
                                                            control={<Checkbox size={'small'} name="complete" />}
                                                            label={translate('inci.fields.generaFactura')}
                                                        />
                                                    </Grid>
                                                    <Grid item md={6}>
                                                        <TextFieldUi
                                                            label={translate('inci.fields.costoDomicilio')}
                                                            value={costoDomicilio}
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
                                                            size={'small'}
                                                            fullWidth
                                                            inputProps={{ style: TextFieldStyle }}
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    </Grid>
                                                    <Grid item md={6}>
                                                        <TextFieldUi
                                                            label={translate('inci.fields.ingresaReceta')}
                                                            value={campo1}
                                                            size={'small'}
                                                            fullWidth
                                                            inputProps={{ style: TextFieldStyle }}
                                                            InputLabelProps={{ shrink: true }}
                                                        />
                                                    </Grid>
                                                </Grid>
                                            </div>}
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

        </div>}

        <DialogClienteActivoFarmacias openModal={dialogClienteActivoFarmacias}
            closeModal={() => setDialogClienteActivoFarmacias(false)}
            codigoCliente={selected?.codigo} sucursal={sucursal} />

        <DialogPlanesPago openModal={dialogPlanesPago} closeModal={() => setDialogPlanesPago(false)}
            codigoCliente={selected?.codigo} sucursal={sucursal}/>

        <DialogGrupos openModal={dialogGrupos} closeModal={() => setDialogGrupos(false)}
            codigoCliente={selected?.codigo}/>

        <DialogParamPagos openModal={dialogParamPagos} closeModal={() => setDialogParamPagos(false)}
            codigoCliente={selected?.codigo}/>

        <DescuentoClientes openModal={dialogDescuentoClientes} closeModal={() => setDialogDescuentoClientes(false)}
            codigoCliente={selected?.codigo}
            modalidadCliente={selected?.modalidad}/>

        <TarjetaCredito
            openModal={dialogTarjetas}
            closeModal={() => setDialogTarjetas(false)}
            codigoCliente={selected?.codigo}
        />

        <Copagos openModal={dialogCopagos} closeModal={() => setDialogCopagos(false)}
            codigoCliente={selected?.codigo} />

        <NuevoMain openModal={dialogNuevo} closeModal={() => setDialogNuevo(false)} empresa={empresa} sucursal={sucursal} onRefresh={() => onInit()}/>

        <EditarMain openModal={dialogEditar}
            closeModal={() => setDialogEditar(false)}
            empresa={empresa}
            sucursal={sucursal} farmaciasList={farmaciasList}
            obj={selected} onRefresh={() => onInit2()}/>

        <FormatoReport openModal={dialogFormato} closeModal={() => setDialogFormato(false)} empresa={empresa}/>
    </>;
};
export default InCiMain;
