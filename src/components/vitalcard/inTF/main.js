import * as React from 'react';
import {
    Datagrid, ListContextProvider, Loading, TextField, useNotify, useTranslate,
} from 'react-admin';
import {
    Button,
    Card,
    CardContent, CircularProgress,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    TextField as TextFieldUi,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/styles';
import keyBy from 'lodash/keyBy';
import { useEffect, useState } from 'react';
import Checkbox from '@material-ui/core/Checkbox';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import { useDispatch, useSelector } from 'react-redux';
import IconButton from '@material-ui/core/IconButton';
import GetAppIcon from '@material-ui/icons/GetApp';
import EmpleadosDialog from './dialog/EmpleadosDialog';
import PlanCuentasDialog from './dialog/PlanCuentasDialog';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import {
    VITAL_CARD_PRC_IN_TF_DESCRIPCION_CUENTA,
    VITAL_CARD_PRC_IN_TF_DETALLE_TIPO_FACTURA,
    VITAL_CARD_PRC_IN_TF_FACTURA_GRUPO, VITAL_CARD_PRC_IN_TF_PERMITE_EDITAR,
    VITAL_CARD_PRC_IN_TF_TIPO_FACTURA,
    VITAL_CARD_PRC_IN_TF_TIPO_FACTURA_UPDATE,
    VITAL_CARD_PRC_IN_TF_TIPO_PAGO, VITAL_CARD_PRC_IN_TF_UPDATE_FACTURA_GRUPO,
    VITAL_CARD_PRC_IN_TF_USUARIOS_FACTURA,
    VITAL_CARD_PRC_IN_TF_USUARIOS_FACTURA_UPDATE,
} from '../../../api-router/api-router';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import PuntoVentaDialog from './dialog/PuntoVentaDialog';

const useStyles = makeStyles((theme) => ({
    formControl: {
        minWidth: 120,
        width: '100%',
        fontSize: 12,
    },
}));

const InTF = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();

    // General - Esquema y Sucursal
    const empresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const sucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    // Bloque 1 - Tipos de facturas
    const [tiposFacturaList, setTipoFacturaList] = useState([]);
    const [tiposFacturaSelected, setTipoFacturaSelected] = useState([]);
    const [tiposFacturaSelectedID, setTipoFacturaSelectedID] = useState([]);
    const [loadingTiposFactura, setLoadingTiposFactura] = useState(false);

    const onToggleItemTiposFactura = (id) => {
        const isSelected = tiposFacturaSelectedID.findIndex((element) => element === id) !== -1;
        if (isSelected) {
            const fc = tiposFacturaSelectedID.filter((element) => element !== id);
            setTipoFacturaSelectedID(fc);
        } else {
            setTipoFacturaSelectedID([id]);
            const index = tiposFacturaList.findIndex((element) => element.id === id);
            setTipoFacturaSelected(tiposFacturaList[index]);
        }
    };

    const getTipoFacturas = () => {
        const request = {};
        request.empresa = empresa;
        request.sucursal = sucursal;

        const params = new URLSearchParams(request);
        setLoadingTiposFactura(true);
        fetch(`${VITAL_CARD_PRC_IN_TF_TIPO_FACTURA}?${params.toString()}`, {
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
                setTipoFacturaList(json.tiposFactura);
                if (json.tiposFactura && json.tiposFactura.length > 0) {
                    setTipoFacturaSelectedID([json.tiposFactura[0].id]);
                    const index = json.tiposFactura.findIndex((element) => element.id === json.tiposFactura[0].id);
                    setTipoFacturaSelected(json.tiposFactura[index]);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            . finally(() => {
                dispatch(setShowModalEmpreSucur(false));
                setLoadingTiposFactura(false);
            });
    };

    useEffect(() => {
        if (tiposFacturaSelected.codigo) {
            getDetalleTipoFactura();
            getFacturaGrupo();
            getUsuariosFactura();
        }
    }, [tiposFacturaSelected]);

    // Bloque 1 - Detalle tipos de factura
    const [detalleTipoFactura, setDetalleTipoFactura] = useState(null);
    const [seContabiliza, setSeContabiliza] = useState(false);
    const [fechaContabilizacion, setFechaContabilizacion] = useState(null);
    const [saldoMensual, setSaldoMensual] = useState(null);
    const [puntoVenta, setPuntoVenta] = useState(null);
    const [duenio, setDuenio] = useState(null);
    const [tipoPagoList, setTipoPagoList] = useState([]);
    const [tipoPago, setTipoPago] = useState(null);
    const [loadingDetalleTiposFactura, setLoadingDetalleTiposFactura] = useState(false);
    const [loadingSave, setLoadingSave] = useState(false);

    function renderTipoPagoList() {
        return tipoPagoList.map((dt, i) => (
            <MenuItem value={dt.codigo} key={i} name={dt.descripcion}>{dt.descripcion}</MenuItem>
        ));
    }

    const getDetalleTipoFactura = () => {
        const request = {};
        request.empresa = empresa;
        request.sucursal = sucursal;
        request.codigoFactura = tiposFacturaSelected.codigo;

        const params = new URLSearchParams(request);
        setLoadingDetalleTiposFactura(true);
        fetch(`${VITAL_CARD_PRC_IN_TF_DETALLE_TIPO_FACTURA}?${params.toString()}`, {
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
                if (json.detalleFacturaSucursal) {
                    setSeContabiliza(json.detalleFacturaSucursal.seContabiliza === 'S');
                    setFechaContabilizacion(json.detalleFacturaSucursal.fechaContabilizacion);
                    setSaldoMensual(json.detalleFacturaSucursal.saldoMensual);
                    setPuntoVenta(json.detalleFacturaSucursal.puntoVenta);
                    setDuenio(json.detalleFacturaSucursal.duenio);
                    setTipoPago(json.detalleFacturaSucursal.tipoPago);
                    setDetalleTipoFactura(json.detalleFacturaSucursal);
                } else {
                    setSeContabiliza(false);
                    setFechaContabilizacion(null);
                    setSaldoMensual(null);
                    setPuntoVenta(null);
                    setDuenio(null);
                    setTipoPago(null);
                    setDetalleTipoFactura(null);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            . finally(() => {
                setLoadingDetalleTiposFactura(false);
            });
    };

    const getTipoPago = () => {
        fetch(`${VITAL_CARD_PRC_IN_TF_TIPO_PAGO}`, {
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
                setTipoPagoList(json.tiposPago);
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            . finally(() => {
                setLoadingDetalleTiposFactura(false);
            });
    };

    const guardarTipoFatura = () => {
        const requestBody = {};
        requestBody.empresa = empresa;
        requestBody.sucursal = sucursal;

        const tipoFactura = {};
        tipoFactura.id = detalleTipoFactura.id;
        tipoFactura.descripcion = detalleTipoFactura.descripcion;
        tipoFactura.sucursal = detalleTipoFactura.sucursal;
        tipoFactura.tipoPago = tipoPago;
        tipoFactura.duenio = duenio;
        tipoFactura.terceroCredito = detalleTipoFactura.terceroCredito;
        tipoFactura.credito = detalleTipoFactura.credito;
        tipoFactura.terceroDebito = detalleTipoFactura.terceroDebito;
        tipoFactura.debito = detalleTipoFactura.debito;
        tipoFactura.fechaContabilizacion = fechaContabilizacion;
        tipoFactura.saldoMensual = saldoMensual;
        tipoFactura.puntoVenta = puntoVenta;
        tipoFactura.grupo = detalleTipoFactura.grupo;
        tipoFactura.fechaRegistro = detalleTipoFactura.fechaRegistro;
        tipoFactura.seContabiliza = seContabiliza ? 'S' : 'N';
        tipoFactura.empresa = detalleTipoFactura.empresa;

        let facturaGrupo = {};
        facturaGrupo = facturaGrupoSelected;
        facturaGrupo.codigoContable = codigoContable;
        facturaGrupo.codigoContablePago = codigoContablePago;
        facturaGrupo.codigoContableFactura = codigoContableFactura;

        tipoFactura.facturaGrupo = facturaGrupo;
        requestBody.tipoFactura = tipoFactura;

        setLoadingSave(true);
        fetch(`${VITAL_CARD_PRC_IN_TF_TIPO_FACTURA_UPDATE}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(requestBody),
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                } else {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            . finally(() => {
                setLoadingSave(false);
            });
    };

    const handleSeContabiliza = () => {
        const request = {};
        request.sucursal = sucursal;

        const params = new URLSearchParams(request);
        fetch(`${VITAL_CARD_PRC_IN_TF_PERMITE_EDITAR}?${params.toString()}`, {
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
                if (json.excepcion.nivel === levelErrors.INFO) {
                    setSeContabiliza(!seContabiliza);
                } else {
                    notify(json.excepcion.mensaje, notifyLevel.ERROR);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            });
    };

    const handleFechaContabilizacion = (e) => {
        const request = {};
        request.sucursal = sucursal;

        const params = new URLSearchParams(request);
        fetch(`${VITAL_CARD_PRC_IN_TF_PERMITE_EDITAR}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            // eslint-disable-next-line consistent-return
            .then((json) => {
                if (json.excepcion.nivel === levelErrors.INFO) {
                    console.log(e);
                    setFechaContabilizacion(e);
                } else {
                    notify(json.excepcion.mensaje, notifyLevel.ERROR);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            });
    };

    const handleTipoPago = (e) => {
        const request = {};
        request.sucursal = sucursal;

        const params = new URLSearchParams(request);
        fetch(`${VITAL_CARD_PRC_IN_TF_PERMITE_EDITAR}?${params.toString()}`, {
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
                if (json.excepcion.nivel === levelErrors.INFO) {
                    setTipoPago(e);
                } else {
                    notify(json.excepcion.mensaje, notifyLevel.ERROR);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            });
    };

    // Bloque 2 - Factura grupo
    const [facturaGrupoList, setFacturaGrupoList] = useState([]);
    const [facturaGrupoSelected, setFacturaGrupoSelected] = useState([]);
    const [facturaGrupoSelectedID, setFacturaGrupoSelectedID] = useState([]);
    const [loadingFacturaGrupo, setLoadingFacturaGrupo] = useState(false);
    const [modalPuntoVenta, setModalPuntoVenta] = useState(false);

    const onToggleItemFacturaGrupo = (id) => {
        const isSelected = facturaGrupoSelectedID.findIndex((element) => element === id) !== -1;
        if (isSelected) {
            const fc = facturaGrupoSelectedID.filter((element) => element !== id);
            setFacturaGrupoSelectedID(fc);
        } else {
            setFacturaGrupoSelectedID([id]);
            const index = facturaGrupoList.findIndex((element) => element.id === id);
            setFacturaGrupoSelected(facturaGrupoList[index]);
        }
    };

    useEffect(() => {
        setLGceDescripcion(null);
        setCodigoContable(null);
        setNCodigo(null);
        setCodigoContablePago(null);
        setNCodigoP(null);
        setCodigoContableFactura(null);
        setNCodigoF(null);
        if (facturaGrupoSelected.grupo) {
            // Set datos principales
            // setCuentaC(json.facturasGrupo[0]);
            // setNPlan(json.facturasGrupo[0]);
            setLGceDescripcion(facturaGrupoSelected.descripcion);
            setCodigoContable(facturaGrupoSelected.codigoContable);
            setNCodigo(facturaGrupoSelected.ncodigo);
            setCodigoContablePago(facturaGrupoSelected.codigoContablePago);
            setNCodigoP(facturaGrupoSelected.ncodigop);
            setCodigoContableFactura(facturaGrupoSelected.codigoContableFactura);
            setNCodigoF(facturaGrupoSelected.ncodigof);
        }
    }, [facturaGrupoSelected]);

    // Bloque 2 - Detalle factura grupo datos de codigos contables
    const [lGceDescripcion, setLGceDescripcion] = useState(null);
    const [codigoContable, setCodigoContable] = useState(null);
    const [nCodigo, setNCodigo] = useState(null);
    const [codigoContablePago, setCodigoContablePago] = useState(null);
    const [nCodigoP, setNCodigoP] = useState(null);
    const [codigoContableFactura, setCodigoContableFactura] = useState(null);
    const [nCodigoF, setNCodigoF] = useState(null);
    const [modalPlanCuenta, setModalPlanCuenta] = useState(false);
    const [planCuenta, setPlanCuenta] = useState(null);
    const [loadingSaveFG, setLoadingSaveFG] = useState(false);

    const getFacturaGrupo = () => {
        const request = {};
        request.empresa = empresa;
        request.codigoFactura = tiposFacturaSelected.codigo;

        const params = new URLSearchParams(request);
        setLoadingFacturaGrupo(true);
        fetch(`${VITAL_CARD_PRC_IN_TF_FACTURA_GRUPO}?${params.toString()}`, {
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
                setFacturaGrupoList(json.facturasGrupo);
                setLGceDescripcion(null);
                setCodigoContable(null);
                setNCodigo(null);
                setCodigoContablePago(null);
                setNCodigoP(null);
                setCodigoContableFactura(null);
                setNCodigoF(null);
                if (json.facturasGrupo && json.facturasGrupo.length > 0) {
                    setFacturaGrupoSelectedID([json.facturasGrupo[0].id]);
                    const index = json.facturasGrupo.findIndex((element) => element.id === json.facturasGrupo[0].id);
                    setFacturaGrupoSelected(json.facturasGrupo[index]);
                    // Set datos principales
                    // setCuentaC(json.facturasGrupo[0]);
                    // setNPlan(json.facturasGrupo[0]);
                    setLGceDescripcion(json.facturasGrupo[0].descripcion);
                    setCodigoContable(json.facturasGrupo[0].codigoContable);
                    setNCodigo(json.facturasGrupo[0].ncodigo);
                    setCodigoContablePago(json.facturasGrupo[0].codigoContablePago);
                    setNCodigoP(json.facturasGrupo[0].ncodigop);
                    setCodigoContableFactura(json.facturasGrupo[0].codigoContableFactura);
                    setNCodigoF(json.facturasGrupo[0].ncodigof);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            . finally(() => {
                setLoadingFacturaGrupo(false);
            });
    };

    useEffect(() => {
        const request = {};
        request.cuenta = codigoContable;

        const params = new URLSearchParams(request);
        fetch(`${VITAL_CARD_PRC_IN_TF_DESCRIPCION_CUENTA}?${params.toString()}`, {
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
                if (json && json.descripcion) {
                    setNCodigo(json.descripcion);
                } else {
                    setNCodigo(null);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            });
    }, [codigoContable]);

    useEffect(() => {
        const request = {};
        request.cuenta = codigoContablePago;

        const params = new URLSearchParams(request);
        fetch(`${VITAL_CARD_PRC_IN_TF_DESCRIPCION_CUENTA}?${params.toString()}`, {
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
                if (json && json.descripcion) {
                    setNCodigoP(json.descripcion);
                } else {
                    setNCodigoP(null);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            });
    }, [codigoContablePago]);

    useEffect(() => {
        const request = {};
        request.cuenta = codigoContableFactura;

        const params = new URLSearchParams(request);
        fetch(`${VITAL_CARD_PRC_IN_TF_DESCRIPCION_CUENTA}?${params.toString()}`, {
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
                if (json && json.descripcion) {
                    setNCodigoF(json.descripcion);
                } else {
                    setNCodigoF(null);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            });
    }, [codigoContableFactura]);

    const guardarFaturaGrupo = () => {
        const requestBody = {};
        requestBody.empresa = empresa;

        const facturaGrupo = {};

        facturaGrupo.grupo = facturaGrupoSelected.grupo;
        facturaGrupo.tipoFactura = facturaGrupoSelected.tipoFactura;
        facturaGrupo.codigoContable = codigoContable;
        facturaGrupo.codigoContablePago = codigoContablePago;
        facturaGrupo.codigoContableFactura = codigoContableFactura;
        facturaGrupo.ccostoPago = facturaGrupoSelected.ccostoPago;
        facturaGrupo.ccostoFactura = facturaGrupoSelected.ccostoFactura;
        facturaGrupo.empresa = facturaGrupoSelected.empresa;
        facturaGrupo.descripcion = facturaGrupoSelected.descripcion;
        facturaGrupo.ncodigo = facturaGrupoSelected.ncodigo;
        facturaGrupo.ncodigop = facturaGrupoSelected.ncodigop;
        facturaGrupo.ncodigof = facturaGrupoSelected.ncodigof;

        requestBody.facturaGrupo = facturaGrupo;

        setLoadingSaveFG(true);
        fetch(`${VITAL_CARD_PRC_IN_TF_UPDATE_FACTURA_GRUPO}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(requestBody),
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                } else {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            . finally(() => {
                setLoadingSaveFG(false);
            });
    };

    // Bloque 3 - Duenios agregar nuevos usuarios, activar o desactivar.
    const [dueniosList, setDueniosList] = useState([]);
    const [loadingDuenios, setLoadingDuenios] = useState(false);
    const [modalEmpleados, setModalEmpleados] = useState(false);
    const [empleado, setEmpleado] = useState(null);
    const [loadingCheckMarca, setLoadingCheckMarca] = useState(false);

    const getUsuariosFactura = () => {
        const request = {};
        request.empresa = empresa;
        request.sucursal = sucursal;
        request.codigoFactura = tiposFacturaSelected.codigo;

        const params = new URLSearchParams(request);
        setLoadingDuenios(true);
        fetch(`${VITAL_CARD_PRC_IN_TF_USUARIOS_FACTURA}?${params.toString()}`, {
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
                if (json.usuariosFacturas && json.usuariosFacturas.lenght > 0) {
                    setDueniosList(json.usuariosFacturas);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            . finally(() => {
                setLoadingDuenios(false);
            });
    };

    const BooleanCheck = ({ record = {}, source }) => {
        const theRecord = { ...record };
        if (record[source] === 'S') {
            theRecord[source] = true;
        } else {
            theRecord[source] = false;
        }
        function f() {
            theRecord[source] = !theRecord[source];
            if (record.activo === 'S') {
                record.activo = 'N';
            } else {
                record.activo = 'S';
            }

            const requestBody = {};
            requestBody.empresa = empresa;
            requestBody.sucursal = sucursal;
            requestBody.usuarioFacturas = record;

            setLoadingCheckMarca(true);
            fetch(`${VITAL_CARD_PRC_IN_TF_USUARIOS_FACTURA_UPDATE}`, {
                headers: {
                    authorization: `Bearer ${user.token}`,
                    Accept: 'application/json, text/plain',
                    'Content-Type': 'application/json;charset=UTF-8',
                },
                method: 'POST',
                body: JSON.stringify(requestBody),
            })
                .then((response) => {
                    if (!response.ok) {
                        throw Error(response.statusText);
                    }
                    return response.json();
                })
                .then((json) => {
                    if (json.excepcion.nivel === levelErrors.INFO) {
                        const key = json.excepcion.id;
                        const message = translate(`${key}`);
                        notify(message, notifyLevel[json.excepcion.nivel]);
                        getUsuariosFactura();
                    } else {
                        const key = json.excepcion.id;
                        const message = translate(`${key}`);
                        notify(message, notifyLevel[json.excepcion.nivel]);
                    }
                })
                .catch((error) => {
                    console.log(error);
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                . finally(() => {
                    setLoadingCheckMarca(false);
                });
        }
        return <>
            { loadingCheckMarca
                ? <CircularProgress className={classes.circularProgress} color="inherit" /> : <Checkbox checked={ record.activo === 'S' } onClick={f} color="primary"/>}
        </>;
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return <>
        {/* General */}
        <DialogBranchCompany onLoadFarmacys={() => {
            getTipoFacturas();
            getTipoPago();
        }} />

        {/* Bloque 1 */}
        <Card className={classes.root}>
            <CardContent>
                <Grid container spacing={2}>
                    {/* Tipos de factura */}
                    <Grid item md={5} >
                        <div style={ tiposFacturaList.length > 0
                            ? {
                                flex: '1 1 auto',
                                overflowY: 'scroll',
                                overflowX: 'hidden',
                                height: '215px',
                            } : null}>
                            {
                                loadingTiposFactura ? <Loading/> : <ListContextProvider className={classes.list} value={{
                                    data: keyBy(tiposFacturaList, 'id'),
                                    ids: tiposFacturaList.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/',
                                    selectedIds: tiposFacturaSelectedID,
                                }}>
                                    <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTiposFactura}>
                                        <TextField source="codigo" label={translate('intf.fields.codigo')}/>
                                        <TextField source="descripcion" label={translate('intf.fields.lTflDescripcion')}/>
                                    </Datagrid>
                                </ListContextProvider>}
                        </div>
                    </Grid>
                    {/* Detalle de tipos de factura */}
                    <Grid item md={7} >
                        {
                            loadingDetalleTiposFactura ? <Loading/>
                                : <Grid container spacing={2}>
                                    <Grid item md={6} >
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={seContabiliza}
                                                    color="primary"
                                                    size="small"
                                                    onChange={() => {
                                                        handleSeContabiliza();
                                                    }}
                                                />
                                            }
                                            label={translate('intf.fields.seContabiliza')}
                                        />
                                    </Grid>
                                    <Grid item md={6} >
                                        <TextFieldUi
                                            label={translate('intf.fields.fechaContabilizacion')}
                                            value={fechaContabilizacion}
                                            onChange={ (e) => handleFechaContabilizacion(e.target.value)}
                                            size="small"
                                            InputLabelProps={{ shrink: true }}
                                            fullWidth
                                            type="date"/>
                                    </Grid>
                                    <Grid item md={6} >
                                        <TextFieldUi
                                            label={translate('intf.fields.saldoMensual')}
                                            value={saldoMensual}
                                            onChange={ (e) => setSaldoMensual(e.target.value)}
                                            size="small"
                                            InputLabelProps={{ shrink: true }}
                                            fullWidth
                                            type="date"/>
                                    </Grid>
                                    <Grid item md={6} >
                                        <Grid container>
                                            <Grid item md={10} >
                                                <TextFieldUi
                                                    label={translate('intf.fields.puntoVenta')}
                                                    value={puntoVenta}
                                                    InputLabelProps={{ shrink: true }}
                                                    size="small"
                                                    fullWidth/>
                                            </Grid>
                                            <Grid item md={2}>
                                                <IconButton onClick={() => setModalPuntoVenta(true)}>
                                                    <GetAppIcon/>
                                                </IconButton>
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                    <Grid item md={6} >
                                        <TextFieldUi
                                            label={translate('intf.fields.duenio')}
                                            value={duenio}
                                            onChange={ (e) => setDuenio(e.target.value)}
                                            InputLabelProps={{ shrink: true }}
                                            size="small"
                                            fullWidth/>
                                    </Grid>
                                    <Grid item md={6} >
                                        <FormControl className={classes.formControl} size="small">
                                            <InputLabel htmlFor="sc">{translate('intf.fields.tipoPago')}</InputLabel>
                                            <Select
                                                labelId= "Input label"
                                                id= "sc"
                                                value={tipoPago}
                                                onChange={(e) => handleTipoPago(e.target.value)}>
                                                <MenuItem value={null}>Seleccione</MenuItem>
                                                {renderTipoPagoList()}
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                    <Grid item md={12} >
                                        <Button variant="contained" size={'small'} color="primary" onClick={guardarTipoFatura}> { loadingSave ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('intf.actions.save') }</Button>
                                    </Grid>
                                </Grid>}
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
        <br/>
        {/* Bloque 2 */}
        <Card className={classes.root}>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item md={4} >
                        <div style={ facturaGrupoList.length > 0
                            ? {
                                flex: '1 1 auto',
                                overflowY: 'scroll',
                                overflowX: 'hidden',
                                height: '205px',
                            } : null}>
                            {
                                loadingFacturaGrupo ? <Loading/> : <ListContextProvider className={classes.list} value={{
                                    data: keyBy(facturaGrupoList, 'id'),
                                    ids: facturaGrupoList.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/',
                                    selectedIds: facturaGrupoSelectedID,
                                }}>
                                    <Datagrid hasBulkActions={true} onToggleItem={onToggleItemFacturaGrupo}>
                                        <TextField source="grupo" label={translate('intf.fields.grupo')}/>
                                    </Datagrid>
                                </ListContextProvider>}
                        </div>

                    </Grid>
                    <Grid item md={8} >
                        <Grid container spacing={2}>
                            <Grid item md={6} >
                                <Grid container>
                                    <Grid item md={10} >
                                        <TextFieldUi
                                            label={translate('intf.fields.cuentaC')}
                                            value={planCuenta?.codigo}
                                            InputLabelProps={{ shrink: true }}
                                            size="small"
                                            fullWidth/>
                                    </Grid>
                                    <Grid item md={2}>
                                        <IconButton onClick={() => setModalPlanCuenta(true)}>
                                            <GetAppIcon/>
                                        </IconButton>
                                    </Grid>
                                </Grid>

                            </Grid>
                            <Grid item md={6} >
                                <TextFieldUi
                                    label={translate('intf.fields.nPlan')}
                                    value={planCuenta?.descripcion}
                                    disabled={true}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    fullWidth/>
                            </Grid>
                            <Grid item md={12} >
                                <TextFieldUi
                                    label={translate('intf.fields.lGceDescripcion')}
                                    value={lGceDescripcion}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    fullWidth/>
                            </Grid>
                            <Grid item md={6} >
                                <TextFieldUi
                                    label={translate('intf.fields.codigoContable')}
                                    value={codigoContable}
                                    onChange={ (e) => setCodigoContable(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    fullWidth/>
                            </Grid>
                            <Grid item md={6} >
                                <TextFieldUi
                                    label={translate('intf.fields.nCodigo')}
                                    value={nCodigo}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    fullWidth/>
                            </Grid>
                            <Grid item md={6} >
                                <TextFieldUi
                                    label={translate('intf.fields.codigoContablePago')}
                                    value={codigoContablePago}
                                    onChange={ (e) => setCodigoContablePago(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    fullWidth/>
                            </Grid>
                            <Grid item md={6} >
                                <TextFieldUi
                                    label={translate('intf.fields.nCodigoP')}
                                    value={nCodigoP}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    fullWidth/>
                            </Grid>
                            <Grid item md={6} >
                                <TextFieldUi
                                    label={translate('intf.fields.codigoContableFactura')}
                                    value={codigoContableFactura}
                                    onChange={ (e) => setCodigoContableFactura(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    fullWidth/>
                            </Grid>
                            <Grid item md={6} >
                                <TextFieldUi
                                    label={translate('intf.fields.nPlan')}
                                    value={nCodigoF}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    fullWidth/>
                            </Grid>
                            <Grid item md={12} >
                                <Button variant="contained" size={'small'} color="primary" onClick={guardarFaturaGrupo}> { loadingSaveFG ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('intf.actions.save') }</Button>
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>

            </CardContent>
        </Card>
        <br/>
        {/* Bloque 3 */}
        <Card className={classes.root}>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item md={12} >
                        <Button type="button" color='primary' variant="contained" onClick={() => setModalEmpleados(true)}>{translate('intf.actions.agregar')}</Button>
                    </Grid>
                    <Grid item md={12} >
                        <div style={ dueniosList.length > 0
                            ? {
                                flex: '1 1 auto',
                                overflowY: 'scroll',
                                overflowX: 'hidden',
                                height: '205px',
                            } : null}>
                            {
                                loadingDuenios ? <Loading/> : <ListContextProvider className={classes.list} value={{
                                    data: keyBy(dueniosList, 'id'),
                                    ids: dueniosList.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/',
                                    selectedIds: [],
                                }}>
                                    <Datagrid>
                                        <TextField source="empleado" label={translate('intf.fields.empleado')}/>
                                        <TextField source="nombreEmpleado" label={translate('intf.fields.nombreE')}/>
                                        <BooleanCheck source="activo" label={translate('intf.fields.activo')}/>
                                    </Datagrid>
                                </ListContextProvider>}
                        </div>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>

        {/* Modales */}
        <EmpleadosDialog
            openModal={modalEmpleados}
            closeModal={() => setModalEmpleados(false)}
            onSuccess={() => getUsuariosFactura()}
            empresa={empresa}
            sucursal={sucursal}
            tipoFactura={tiposFacturaSelected.codigo}/>

        <PlanCuentasDialog
            openModal={modalPlanCuenta}
            closeModal={() => setModalPlanCuenta(false)}
            setObject={(value) => setPlanCuenta(value)}/>

        <PuntoVentaDialog
            openModal={modalPuntoVenta}
            closeModal={() => setModalPuntoVenta(false)}
            setObject={(value) => setPuntoVenta(value.punto)}
            empresa={empresa}
            pv={puntoVenta}/>
    </>;
};
export default InTF;
