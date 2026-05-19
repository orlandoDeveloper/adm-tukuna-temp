import * as React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import {
    Button,
    Card, CardContent, FormControl, Grid, InputLabel, MenuItem, Select, TextField as TextFieldUi,
} from '@material-ui/core';
import { useEffect, useState } from 'react';
import {
    Datagrid, ListContextProvider, Pagination, useTranslate, TextField, useNotify, DateField, LinearProgress,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import CircularProgress from '@material-ui/core/CircularProgress';
import { useDispatch, useSelector } from 'react-redux';
import Checkbox from '@material-ui/core/Checkbox';
import simpleGet from '../../../services/simpleGet';
import {
    VITAL_CARD_IN_ECL_CLIENT_GROUP,
    VITAL_CARD_IN_ECL_FACTURAS, VITAL_CARD_IN_ECL_GENERAR_EXCEL,
    VITAL_CARD_IN_ECL_STATUS_ACCOUNT,
} from '../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import DialogReportODA from './components/DialogReportODA';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import OutlinedDiv from '../../shared/outines/OutlinedDiv';

const useStyles = makeStyles((theme) => ({
    root: {
        flex: 1,
    },
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
        fontSize: '12px',
    },
    tableCell: {
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
    },
    circularProgress: {
        marginLeft: '5px',
    },
}));

const InEclMain = (props) => {
    const classes = useStyles();
    const translate = useTranslate();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));
    const dispatch = useDispatch();

    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    // Variables de ingreso
    const [client, setClient] = useState('');

    // Listas de datos
    const [options, setOptions] = useState([]);
    const [statusAccountList, setStatusAccountList] = useState([]);
    const [facturasList, setFacturasList] = useState([]);

    // Datos para paginar y buscar
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(5);
    const [total, setTotal] = useState(0);
    const [nombre, setNombre] = useState('');

    const [pageFC, setPageFC] = useState(1);
    const [perPageFC, setPerPageFC] = useState(5);
    const [totalFC, setTotalFC] = useState(0);
    const [documento, setDocumento] = useState('');

    // Controles para abrir y cerrar modales
    const [modalReportOda, setModalReportOda] = useState(false);

    const [selectedId, setSelectedId] = useState([]);
    const [factura, setFactura] = useState({});
    const [isLoadingButton, setIsLoadingButton] = useState(false);
    const [isLoadingButtonODA, setIsLoadingButtonODA] = useState(false);

    const [selectedEstadoCuentaId, setSelectedEstadoCuentaId] = useState([]);
    const [estadoCuenta, setEstadoCuenta] = useState({});

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (client) {
            getEstadoCuentaList();
        }
    }, [client, page, perPage, nombre]);

    useEffect(() => {
        getFacturasPorCobrar();
    }, [documento, estadoCuenta, pageFC, perPageFC]);

    const getFacturasPorCobrar = () => {
        if (estadoCuenta.id) {
            const filterString = JSON.stringify({
                empresa: estadoCuenta.empresa,
                sucursal: idSucursal,
                grupoClientes: client,
                cliente: estadoCuenta.codigo,
                documento: documento || null,
            });
            const params = new URLSearchParams({
                filter: filterString,
                page: documento !== '' ? 0 : pageFC - 1,
                size: perPageFC,
            });
            setLoading(true);
            fetch(`${VITAL_CARD_IN_ECL_FACTURAS}?${params.toString()}`, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => {
                    setTotalFC(response.headers.get('size'));
                    return response.json();
                })
                .then((data) => {
                    setTotalFC(data.length);
                    setFacturasList(data.facturasXCobrar);
                }).catch(() => notify('Error inesperado en el servidor', notifyLevel.ERROR))
                .finally(() => setLoading(false));
        }
    };

    const getClientList = () => {
        setStatusAccountList([]);
        simpleGet(`${VITAL_CARD_IN_ECL_CLIENT_GROUP}`).then((result) => {
            if (result.gruposClientes?.length) {
                setOptions(result.gruposClientes);
            }
            dispatch(setShowModalEmpreSucur(false));
        }).catch((e) => {
            console.error(e);
        });
    };

    const getEstadoCuentaList = () => {
        const filterString = JSON.stringify({ grupoClientes: client, nombre });
        const params = new URLSearchParams({
            filter: filterString,
            page: nombre ? 0 : page - 1,
            size: perPage,
            sort: JSON.stringify(['nombreBanco', 'DESC']),
        });
        fetch(`${VITAL_CARD_IN_ECL_STATUS_ACCOUNT}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                setTotal(response.headers.get('size'));
                return response.json();
            })
            .then((data) => {
                setTotal(data.length);
                setStatusAccountList(data.estadosCuenta);
            });
    };

    const onToggleItemTable = (id, event) => {
        const isSelected = selectedEstadoCuentaId.findIndex((fc) => fc === id) !== -1;
        if (isSelected) {
            const fc = selectedEstadoCuentaId.filter((client) => client !== id);
            setSelectedEstadoCuentaId(fc);
        } else {
            setSelectedEstadoCuentaId([id]);
            const index = statusAccountList.findIndex((client) => client.id === id);
            setEstadoCuenta(statusAccountList[index]);
        }
        setPageFC(1);
    };

    const onToggleItemTableFac = (id, event) => {
        const isSelected = selectedId.findIndex((fc) => fc === id) !== -1;
        if (isSelected) {
            const fc = selectedId.filter((client) => client !== id);
            setSelectedId(fc);
        } else {
            setSelectedId([id]);
            const index = facturasList.findIndex((client) => client.id === id);
            setFactura(facturasList[index]);
        }
    };

    const generarExcel = () => {
        setIsLoadingButton(true);
        const request = {};
        request.empresa = idEmpresa;
        request.sucursal = idSucursal;

        if (estadoCuenta.codigo) {
            request.cliente = estadoCuenta.codigo;
        }
        if (estadoCuenta.nombreBanco) {
            request.nomCliente = estadoCuenta.nombreBanco;
        }
        if (factura.desde) {
            request.fechaDesde = factura.desde;
        }
        if (factura.hasta) {
            request.fechaHasta = factura.hasta;
        }

        const params = new URLSearchParams(request);
        simpleGet(`${VITAL_CARD_IN_ECL_GENERAR_EXCEL}?${params.toString()}`).then((response) => {
            console.log(response);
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
            setIsLoadingButton(false);
        }).catch(() => {
            setIsLoadingButton(false);
            notify(translate('inecl.messages.error'), notifyLevel[levelErrors.ERROR]);
        });
    };

    function renderOptions() {
        return options.map((dt, i) => (
            <MenuItem
                label="Seleccione"
                value={dt.codigo}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    const BooleanCheckActivo = ({ record = {}, source }) => <Checkbox disabled={true} checked={ record?.activo === 'S' } color="primary"/>;
    const BooleanCheckHasEmployees = ({ record = {}, source }) => <Checkbox disabled={true} checked={ record?.tieneEmpleados === 'S' } color="primary"/>;

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return <>
        <DialogBranchCompany onLoadFarmacys={getClientList} />
        <Card className={classes.root}>
            <CardContent>
                <OutlinedDiv>
                    <Grid container spacing={2}>
                        <Grid item md={6} xs={6}>
                            <FormControl size="small" fullWidth>
                                <InputLabel htmlFor="client">{translate('inecl.fields.selectGrupoClientes')}</InputLabel>
                                <Select
                                    labelId="client"
                                    id="client"
                                    variant="filled"
                                    value={client}
                                    required
                                    onChange={(event) => setClient(event.target.value)}>
                                    {renderOptions()}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item md={6} xs={6}>
                            <TextFieldUi id="a" label={translate('inecl.fields.buscarPorNombreBanco')} variant="filled" size="small" fullWidth InputLabelProps={{ shrink: true }}
                                value ={nombre} onChange={(e) => setNombre(e.target.value)}/>
                        </Grid>
                        <Grid item md={12} xs={12}>
                            <ListContextProvider value={{
                                data: keyBy(statusAccountList, 'id'),
                                ids: statusAccountList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/inecl',
                                selectedIds: selectedEstadoCuentaId,
                            }}>
                                <Datagrid rowClick={onToggleItemTable} hasBulkActions={true}>
                                    <TextField source="nombreBanco" label={translate('inecl.fields.cliente')}/>
                                    <DateField source="fechaUltimoCorte" label={translate('inecl.fields.fechaUCorte')} options={{ timeZone: 'UTC' }}/>
                                    <BooleanCheckActivo source="activo" label={translate('inecl.fields.activo')}/>
                                    <BooleanCheckHasEmployees source="tieneEmpleados" label={translate('inecl.fields.empl')}/>
                                </Datagrid>
                                <Pagination
                                    page={page}
                                    perPage={perPage}
                                    setPage={setPage}
                                    total={total}
                                    setPerPage={setPerPage}
                                />
                            </ListContextProvider >
                        </Grid>
                    </Grid>
                </OutlinedDiv>
                <br/>
                <br/>
                <OutlinedDiv>
                    <Grid container spacing={2}>
                        <Grid item md={6}>
                            <Button
                                variant="contained"
                                color="primary"
                                size={'small'}
                                disabled={selectedEstadoCuentaId.length === 0}
                                onClick={generarExcel}
                                fullWidth>
                                {translate('inecl.actions.generarExcel')}
                                { isLoadingButton ? <CircularProgress className={classes.circularProgress} color="inherit" size={20} /> : null }
                            </Button>
                        </Grid>
                        <Grid item md={6}>
                            <Button
                                variant="contained"
                                color="primary"
                                size={'small'}
                                disabled={selectedEstadoCuentaId.length === 0}
                                onClick={() => {
                                    if (estadoCuenta.id) {
                                        setModalReportOda(true);
                                    } else {
                                        notify(translate('inecl.actions.generarExcel'), notifyLevel.INFO);
                                    }
                                }}
                                fullWidth>
                                {translate('inecl.actions.reportControlOda')}
                                { isLoadingButtonODA ? <CircularProgress className={classes.circularProgress} color="inherit" size={20} /> : null }
                            </Button>
                        </Grid>
                    </Grid>
                </OutlinedDiv>
                <br/>
                <br/>
                <OutlinedDiv label={'Facturas por Cobrar'}>
                    <Grid container spacing={2}>
                        <Grid item md={12} xs={12}>
                            <TextFieldUi id="a" label={translate('inecl.fields.documento')} variant="filled" size="small" InputLabelProps={{ shrink: true }}
                                value ={documento} onChange={(e) => setDocumento(e.target.value)}/>
                        </Grid>
                        <Grid item md={12}>
                            {
                                loading ? <LinearProgress/>
                                    : <ListContextProvider value={{
                                        data: keyBy(facturasList, 'id'),
                                        ids: facturasList.map(({ id }) => id),
                                        currentSort: { field: 'documento', order: 'DESC' },
                                        basePath: '/inecl',
                                        selectedIds: selectedId,
                                    }}>
                                        <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTableFac}>
                                            <TextField source="documento" label={translate('inecl.fields.documento')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell}/>
                                            <DateField source="fechaDeRegistro" label={translate('inecl.fields.emision')}
                                                options={{ timeZone: 'UTC' }} headerClassName={classes.tableHeader} cellClassName={classes.tableCell}/>
                                            <TextField source="venta" label={translate('inecl.fields.porCobrar')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell}/>
                                            <DateField source="desde" label={translate('inecl.fields.desde')}
                                                options={{ timeZone: 'UTC' }} headerClassName={classes.tableHeader} cellClassName={classes.tableCell}/>
                                            <DateField source="hasta" label={translate('inecl.fields.hasta')}
                                                options={{ timeZone: 'UTC' }} headerClassName={classes.tableHeader} cellClassName={classes.tableCell}/>
                                            <TextField source="venta" label={translate('inecl.fields.valorTotal')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell}/>
                                            <TextField source="descuento" label={translate('inecl.fields.descuento')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell}/>
                                            <TextField source="sucNombre" label={translate('inecl.fields.sucursal')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell}/>
                                            <TextField source="tipoCosto" label={translate('inecl.fields.tipoCosto')} headerClassName={classes.tableHeader} cellClassName={classes.tableCell}/>
                                            <TextField source="tdoDescripcion" label={translate('inecl.fields.detalle')} headerClassName={classes.tableHeader}/>
                                        </Datagrid>
                                        <Pagination
                                            page={pageFC}
                                            perPage={perPageFC}
                                            setPage={setPageFC}
                                            total={totalFC}
                                            setPerPage={setPerPageFC}
                                        />
                                    </ListContextProvider>
                            }
                        </Grid>
                    </Grid>
                </OutlinedDiv>

                <DialogReportODA
                    openModal={modalReportOda}
                    closeModal={() => setModalReportOda(false)}
                    estadoCuenta={estadoCuenta}
                    empresa={idEmpresa}
                    sucursal={idSucursal}
                    grupoCliente={client}
                    onSuccess={getFacturasPorCobrar}/>

            </CardContent>
        </Card>
    </>;
};
export default InEclMain;
