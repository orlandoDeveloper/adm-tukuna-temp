import * as React from 'react';
import {
    Button,
    Card, CardContent, CircularProgress, Grid, TextField as TextFieldUi,
} from '@material-ui/core';
import Autocomplete from '@material-ui/lab/Autocomplete';
import { makeStyles } from '@material-ui/core/styles';
import { useEffect, useState } from 'react';
import {
    Datagrid, ListContextProvider, Pagination, useTranslate, TextField, useNotify, Loading,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import uuid from 'react-uuid';
import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';
import simpleGet from '../../../services/simpleGet';
import paramsExtension from '../../../tools/paramsExtension';
import {
    VITAL_CARD_PRC_EXPORT_REPORT,
    VITAL_CARD_PRC_INCXCP_CLIENTES, VITAL_CARD_PRC_INCXCP_EXPORTAR_PENDIENTES,
    VITAL_CARD_PRC_INCXCP_GRUPO_CLIENTES, VITAL_CARD_PRC_INCXCP_PLANES_PAGO, VITAL_CARD_PRC_INCXCP_REGISTRAR_PAGOS,
    VITAL_CARD_PRC_INCXCP_TIPO_FACTURA,
} from '../../../api-router/api-router';
import OutlinedDiv from '../../shared/outines/OutlinedDiv';
import DialogPaymentRegister from './components/DialogPaymentRegister';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import { setFiles, setJsonResponse } from '../../websocket-client/WebSocketClientSlice';
import DialogPlanesCredito from './components/DialogPlanesCredito';
import DialogConsultar from './components/DialogConsultar';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: 10,
        backgroundColor: theme.palette.background.paper,
    },
}));

const CxcPayments = (props) => {
    const classes = useStyles();
    const translate = useTranslate();
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const history = useHistory();
    const dispatch = useDispatch();

    // Datos para paginar y buscar clientes
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(5);
    const [total, setTotal] = useState(0);
    const [nombre, setNombre] = useState('');

    // Controles para abrir y cerrar modales
    const [modalRegistroPagos, setModalRegistroPagos] = useState(false);

    // Listas de datos para consultas
    const [tipoFacturaList, setTipoFacturaList] = useState([]);
    const [grupoClienteList, setGrupoClienteList] = useState([]);
    const [clienteList, setClienteList] = useState([]);

    // Variables
    const [tipoFactura, setTipoFactura] = useState(null);
    const [grupoCliente, setGrupoCliente] = useState(null);
    const [client, setClient] = useState({});
    const [documentos, setDocumentos] = useState({});
    const [selectedClientId, setSelectedClientId] = useState([]);
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    const [loadingRegistrarPago, setLoadingRegistrarPago] = useState(false);
    const [loadingExportarPendientes, setLoadingExportarPendientes] = useState(false);
    const [loadingExportarGeneral, setLoadingExportarGeneral] = useState(false);
    const websocketFiles = useSelector((state) => state.webSocket.files);
    const uuidUser = localStorage.getItem('uuid');

    const [modalPlanesCredito, setModalPlanesCredito] = useState(false);
    const [planesCreditoList, setPlanesCreditoList] = useState([]);
    const [planCredito, setPlanCredito] = useState({});

    const [clientPlanC, setClientPlanC] = useState({});

    const [modalConsultar, setModalConsultar] = useState(false);

    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (grupoCliente) {
            getClientes(grupoCliente.id);
        }
    }, [page, perPage, nombre]);

    // Funciones
    const getTipoFarmacias = () => {
        const param = { empresa: idEmpresa, sucursal: idSucursal };
        simpleGet(paramsExtension(VITAL_CARD_PRC_INCXCP_TIPO_FACTURA, param)).then((response) => {
            if (response.tiposFacturas) {
                setTipoFacturaList(response.tiposFacturas);
                dispatch(setShowModalEmpreSucur(false));
            }
        });
    };

    const getGrupoClientes = (tf) => {
        simpleGet(`${VITAL_CARD_PRC_INCXCP_GRUPO_CLIENTES}/?tipoFactura=${tf}`).then((response) => {
            if (response.gruposClientes) {
                setGrupoClienteList(response.gruposClientes);
            }
        });
    };

    const getClientes = (gc) => {
        setIsLoading(true);
        const filterString = JSON.stringify({ grupoCliente: gc, nombre });
        const params = new URLSearchParams({
            filter: filterString,
            page: nombre !== '' ? 0 : page - 1,
            size: perPage,
        });

        fetch(`${VITAL_CARD_PRC_INCXCP_CLIENTES}?${params.toString()}`, {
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
                setClienteList(json.clientes);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    const handleEmployeeClick = () => {
        if (!tipoFactura) {
            notify('Seleccione el tipo de factura');
            return;
        }
        if (!grupoCliente) {
            notify('Seleccione el grupo de cliente');
            return;
        }
        if (selectedClientId?.length === 0) {
            notify('Seleccione un cliente');
            return;
        }

        const request = {};
        request.empresa = idEmpresa;
        request.sucursal = idSucursal;
        request.cliente = client.id;
        request.tipoFactura = tipoFactura.id;
        request.grupoCliente = grupoCliente.id;
        request.puntoVenta = tipoFactura.puntoVenta;
        if (client.clientesPlanC) {
            request.clientesPlanC = client.clientesPlanC;
        }

        const params = new URLSearchParams(request);

        setLoadingRegistrarPago(true);
        simpleGet(`${VITAL_CARD_PRC_INCXCP_REGISTRAR_PAGOS}?${params.toString()}`).then((response) => {
            if (response.excepcion.nivel === levelErrors.INFO) {
                setDocumentos(response.documentos);
                setModalRegistroPagos(true);
            } else {
                const key = response.excepcion.id;
                const message = translate(`${key}`);
                notify(message, notifyLevel[response.excepcion.level]);
            }
        }).catch(() => notify('Ocurrio un error inesperado', notifyLevel.ERROR)).finally(() => setLoadingRegistrarPago(false));
    };

    const onToggleItemTable = (id, event) => {
        const isClientSelected = selectedClientId.findIndex((client) => client === id) !== -1;
        if (isClientSelected) {
            const client = selectedClientId.filter((client) => client !== id);
            setSelectedClientId(client);
        } else {
            setSelectedClientId([id]);
            const index = clienteList.findIndex((client) => client.id === id);
            setClient(clienteList[index]);
        }
    };

    const exportarPendientes = () => {
        const fileId = uuid();
        const params = new URLSearchParams({
            empresa: idEmpresa,
            uuid: uuidUser,
            fileId,
        });
        setLoadingExportarPendientes(true);
        fetch(`${VITAL_CARD_PRC_INCXCP_EXPORTAR_PENDIENTES}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}`, menuOption: 'incxcp' },
            method: 'GET',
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
                setLoadingExportarPendientes(false);
            });
    };

    const exportarGeneral = () => {
        setLoadingExportarGeneral(true);
        const id = 0;
        const type = 3;
        const url = `${VITAL_CARD_PRC_EXPORT_REPORT}`;
        fetch(url, {
            headers: {
                authorization: `Bearer ${user.token}`,
                accept: '*/* ',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify({
                id,
                type,
            }),
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.text();
            })
            .then((base64Response) => {
                const blob = base64ToBlob(base64Response, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `${`Reporte general pendientes${new Date().toString()}`}  .xlsx`;
                link.click();
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            });
    };

    function base64ToBlob(base64, type = 'application/octet-stream') {
        const binStr = atob(base64);
        const len = binStr.length;
        const arr = new Uint8Array(len);
        // eslint-disable-next-line no-plusplus
        for (let i = 0; i < len; i++) {
            arr[i] = binStr.charCodeAt(i);
        }
        setLoadingExportarGeneral(false);
        return new Blob([arr], { type });
    }
    const PlanesCreditoField = ({ record = {}, source }) => <>
        <label>{record?.clientesPlanCDescripcion}  </label>
    </>;

    const PlanesCreditoButton = ({ record = {}, source }) => {
        const theRecord = { ...record };

        function f() {
            const params = new URLSearchParams({
                codigoCliente: theRecord[source],
            });
            fetch(`${VITAL_CARD_PRC_INCXCP_PLANES_PAGO}?${params.toString()}`, {
                headers: { authorization: `Bearer ${user.token}`, menuOption: 'incxcp' },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    if (json.planesCredito.length) {
                        setPlanesCreditoList(json.planesCredito);
                        setModalPlanesCredito(true);
                        setClientPlanC(clienteList.filter((element) => element.id === theRecord[source]));
                    } else {
                        notify('No aplica planes de crédito', notifyLevel.INFO);
                    }
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                    setLoadingExportarPendientes(false);
                });
        }

        const isClientSelected = selectedClientId.findIndex((client) => client === theRecord[source]) !== -1;
        let disabled = true;
        if (isClientSelected) {
            disabled = false;
        } else {
            disabled = true;
        }

        return <>
            <Button disabled={disabled} onClick={f} variant="contained" size="small"><ArrowDownwardIcon/></Button>
        </>;
    };

    const checkasd = () => {
        const index = clienteList.findIndex((data) => data.id === client.id);
        clienteList[index].clientesPlanCDescripcion = planCredito.descripcion;
        clienteList[index].clientesPlanC = planCredito.id;
        setModalPlanesCredito(false);
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return <>
        <DialogBranchCompany onLoadFarmacys={getTipoFarmacias} />
        <Card className={classes.root}>
            <CardContent>
                <OutlinedDiv>
                    <Grid container spacing={2}>
                        <Grid item md={6} xs={6}>
                            <Autocomplete
                                id="combo-box-tipo-factura"
                                value={tipoFactura}
                                options={tipoFacturaList}
                                variant="filled"
                                onChange={(event, newValue) => {
                                    setTipoFactura(newValue);
                                    if (newValue && newValue.id) {
                                        getGrupoClientes(newValue.id);
                                        setGrupoCliente(null);
                                        setClienteList([]);
                                        setSelectedClientId([]);
                                    } else {
                                        setGrupoClienteList([]);
                                        setClienteList([]);
                                        setGrupoCliente(null);
                                        setSelectedClientId([]);
                                    }
                                }}
                                getOptionLabel={(option) => `${option.id} - ${option.descripcion}`}
                                renderInput={(params) => <TextFieldUi {...params} label={translate('incxcp.fields.tipoFactura')} size="small" />}
                            />
                        </Grid>
                        <Grid item md={6} xs={6}>
                            <Autocomplete
                                id="combo-box-grupo-cliente"
                                value={grupoCliente}
                                options={grupoClienteList}
                                onChange={(event, newValue) => {
                                    setGrupoCliente(newValue);
                                    if (newValue && newValue.id) {
                                        getClientes(newValue.id);
                                        setSelectedClientId([]);
                                    } else {
                                        setClienteList([]);
                                        setSelectedClientId([]);
                                    }
                                }}
                                getOptionLabel={(option) => `${option.descripcion} - ${option.codigoContable}`}
                                renderInput={(params) => <TextFieldUi {...params} label={translate('incxcp.fields.grupoCliente')} size="small" />}
                            />

                        </Grid>
                    </Grid>
                </OutlinedDiv>

                <div style={{ marginTop: 20 }}>
                    <OutlinedDiv label={'Clientes'}>
                        <Grid container spacing={2}>
                            <Grid item md={12} xs={12}>
                                <TextFieldUi id="a" label="Nombre" size="small" variant="filled"
                                    value ={nombre} onChange={(e) => setNombre(e.target.value)}/>
                            </Grid>
                            <Grid item md={12} xs={12}>
                                {isLoading ? <Loading className={classes.loading}/>
                                    : <ListContextProvider value={{
                                        data: keyBy(clienteList, 'id'),
                                        ids: clienteList.map(({ id }) => id),
                                        currentSort: { field: 'id', order: 'DESC' },
                                        basePath: '/',
                                        selectedIds: selectedClientId,
                                    }}>
                                        <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                            <TextField source="nombreBanco" label={translate('incxcp.fields.client')} />
                                            <PlanesCreditoField label={translate('incxcp.fields.planCredito')}/>
                                            <PlanesCreditoButton source="id" label={''}/>
                                            <TextField source="tercero" label={translate('incxcp.fields.tercero')} />
                                        </Datagrid>
                                        <Pagination
                                            page={page}
                                            perPage={perPage}
                                            setPage={setPage}
                                            setPerPage={setPerPage}
                                            total={total}
                                        />
                                    </ListContextProvider >}
                            </Grid>
                        </Grid>
                    </OutlinedDiv>
                </div>
                <div style={{ marginTop: 20 }}>
                    <Grid container spacing={2}>
                        <Grid item md={2}>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleEmployeeClick}
                                disabled={loadingRegistrarPago}
                                fullWidth>{ loadingRegistrarPago
                                    ? <CircularProgress
                                        size={25}
                                        className={classes.circularProgress}
                                        color="inherit" /> : translate('incxcp.actions.registerPayment') }
                            </Button>
                        </Grid>
                        <Grid item md={2}>
                            <Button variant="contained" onClick={() => setModalConsultar(true)} fullWidth>{translate('incxcp.actions.searchReprint')}</Button>
                        </Grid>
                        <Grid item md={2}>
                            <Button variant="contained" onClick={() => { history.push('/payments'); }} fullWidth>{translate('incxcp.actions.uploadFileVTC')}</Button>
                        </Grid>
                        <Grid item md={2}>
                            <Button variant="contained" color="primary" disabled={tipoFactura?.id !== '09'} onClick={exportarPendientes} fullWidth>{ loadingExportarPendientes ? <CircularProgress size={25} className={classes.circularProgress} color="inherit" /> : translate('incxcp.actions.exportPending') }</Button>
                        </Grid>
                        <Grid item md={3}>
                            <Button variant="contained" color="primary" disabled={tipoFactura?.id !== '09'} onClick={exportarGeneral} fullWidth>{ loadingExportarGeneral ? <CircularProgress size={25} className={classes.circularProgress} color="inherit" /> : translate('incxcp.actions.exportGeneral') }</Button>
                        </Grid>
                    </Grid>
                </div>
            </CardContent>
        </Card>

        <DialogPaymentRegister
            openModal={modalRegistroPagos}
            closeModal={() => setModalRegistroPagos(false)}
            client={client}
            documents={documentos}
            setDocument={setDocumentos}
            empresa={idEmpresa}
            suc={idSucursal}
            tipoFactura={tipoFactura}
            grupoCliente={grupoCliente}
        />

        <DialogPlanesCredito
            openModal={modalPlanesCredito}
            closeModal={() => setModalPlanesCredito(false)}
            dataList={planesCreditoList}
            selected={planCredito}
            setSelected={setPlanCredito}
            onSelected={checkasd}/>

        <DialogConsultar
            openModal={modalConsultar}
            closeModal={() => setModalConsultar(false)}
            client={client}
            grupoCliente={grupoCliente}
            tipoFactura={tipoFactura}
            idSucursal={idSucursal}
            idEmpresa={idEmpresa}
            selectedClientId={selectedClientId}/>
    </>;
};

export default CxcPayments;
