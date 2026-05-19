import * as React from 'react';
import {
    Datagrid, DateField, ListContextProvider, Loading, NumberField, Pagination, TextField, useNotify, useTranslate,
} from 'react-admin';
import {
    Button,
    Card,
    CardContent, CircularProgress,
    FilledInput,
    FormControl,
    Grid,
    InputAdornment,
    InputLabel,
    MenuItem,
    Select,
    TextField as TextFieldUi, withStyles,
} from '@material-ui/core';
import SearchIcon from '@material-ui/icons/Search';
import keyBy from 'lodash/keyBy';
import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import moment from 'moment';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';

import Paper from '@material-ui/core/Paper';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import { useDispatch, useSelector } from 'react-redux';
import { notifyLevel } from '../../../configuration/commons';
import {
    VITAL_CARD_PRC_IN_BN_CONSULTAR,
    VITAL_CARD_PRC_IN_BN_PHARMACYLIST,
    VITAL_CARD_PRC_IN_BN_POVIDERLIST,
} from '../../../api-router/api-router';
import DialogPrintFile from './dialog/PrintFileDialog';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';

const useStyles = makeStyles((theme) => ({
    formControl: {
        margin: theme.spacing(1),
        minWidth: 120,
        width: '100%',
    },
    list: {
        height: '185px',
        overflow: 'auto',
    },
    table: {
        minWidth: 650,
        fontSize: 9,
    },
    tableCell: {
        maxWidth: 300,
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
    },
    titletab: {
        fontWeight: 'bold',
    },
}));

const PharmacyseatsList = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();

    const [farmaciaList, setFarmaciaList] = useState([]);
    const [criteria, setCriteria] = useState('');
    const [selectedId, setSelectedId] = useState([]);

    const [proveedorList, setProveedorList] = useState([]);
    const [proveedor, setProveedor] = useState(null);

    const [desde, setDesde] = useState(moment().format('YYYY-MM-DD'));
    const [hasta, setHasta] = useState(moment().format('YYYY-MM-DD'));

    const [loading, setLoading] = useState(false);
    const [loadingConsultaA, setLoadingConsultaA] = useState(false);

    const [resumido, setResumido] = useState(true);
    const [todas, setTodas] = useState(false);
    const [todaf, setTodaf] = useState(false);

    const [movimientosList, setMovimientosList] = useState([]);

    const [page, setPage] = useState(1);

    const [printFileModal, setPrintFileModal] = useState(false);

    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    const empresaSANAOKI = '8,11';
    // eslint-disable-next-line camelcase
    const sucursalSANAOKI_320 = '3,20';
    // eslint-disable-next-line camelcase
    const sucursalSANAOKI_221 = '2,21';
    useEffect(() => {
        gerPharmacyList();
    }, [criteria]);

    const gerPharmacyList = () => {
        const filter = {};
        filter.empresa = idEmpresa === 1 ? idEmpresa.toString().concat(',', empresaSANAOKI) : idEmpresa;
        switch (idSucursal) {
        case 4: filter.sucursal = idEmpresa === 1 ? idSucursal.toString().concat(',', sucursalSANAOKI_320) : idSucursal; break;
        case 7: filter.sucursal = idEmpresa === 1 ? idSucursal.toString().concat(',', sucursalSANAOKI_221) : idSucursal; break;
        default: filter.sucursal = idSucursal.toString();
        }
        filter.nombre = criteria;
        const filterString = JSON.stringify(filter);

        const params = new URLSearchParams({
            filter: filterString,
            page: page - 1,
            size: 100000,
        });

        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_BN_PHARMACYLIST}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'POST',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                setFarmaciaList(json.farmacias);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const gerProviderList = () => {
        fetch(`${VITAL_CARD_PRC_IN_BN_POVIDERLIST}`, {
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
                setProveedorList(json.proveedores);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const onToggleItemTable = (id, event) => {
        const isSelected = selectedId.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const record = selectedId.filter((data) => data !== id);
            setSelectedId(record);
        } else {
            setSelectedId([...selectedId, id]);
        }
        setTodaf(false);
        setTodas(false);
    };

    const [isValidateDate, setIsValidateDate] = useState(false);
    const [stateI, setStateI] = useState({
        name: null,
        dateError: null,
    });
    /**
     * @desc Mensaje de validacion fecha fin
     * */
    const [stateF, setStateF] = useState({
        name: null,
        dateError: null,
    });

    function renderProveedorList() {
        return proveedorList.map((dt, i) => (
            <MenuItem value={dt.id} key={i} name={dt.proveedor}>{dt.proveedor}</MenuItem>
        ));
    }

    const consultar = () => {
        if (todaf || todas) {
            console.log('...');
        } else if (!selectedId.length) {
            notify('Seleccione una farmacia para realizar consulta..!! ', notifyLevel.INFO);
            return;
        }

        if (!proveedor) {
            notify('Seleccione un proveedor para realizar consulta..!! ', notifyLevel.INFO);
            return;
        }

        const filter = {};
        filter.empresa = idEmpresa === 1 ? idEmpresa.toString().concat(',', empresaSANAOKI) : idEmpresa;
        switch (idSucursal) {
        case 4: filter.sucursal = idEmpresa === 1 ? idSucursal.toString().concat(',', sucursalSANAOKI_320) : idSucursal; break;
        case 7: filter.sucursal = idEmpresa === 1 ? idSucursal.toString().concat(',', sucursalSANAOKI_221) : idSucursal; break;
        default: filter.sucursal = idSucursal.toString();
        }
        filter.proveedor = proveedor;
        if (!todaf || !todas) {
            filter.farmacias = selectedId.join(',');
        }
        filter.fechaDesde = desde;
        filter.fechaHasta = hasta;
        filter.todaf = todaf ? 'S' : 'N';
        filter.todas = todas ? 'S' : 'N';

        const params = new URLSearchParams(filter);

        setLoadingConsultaA(true);
        fetch(`${VITAL_CARD_PRC_IN_BN_CONSULTAR}?${params.toString()}`, {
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
                setMovimientosList(json.movimientos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingConsultaA(false);
            });
    };

    const imprimir = () => {
        if (todaf || todas) {
            console.log('...');
        } else if (!selectedId.length) {
            notify('Seleccione una farmacia para realizar consulta..!! ', notifyLevel.INFO);
            return;
        }

        if (!proveedor) {
            notify('Seleccione un proveedor para realizar consulta..!! ', notifyLevel.INFO);
            return;
        }
        setPrintFileModal(true);
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return <>
        <DialogBranchCompany onLoadFarmacys={() => {
            dispatch(setShowModalEmpreSucur(false));
            gerPharmacyList();
            gerProviderList();
        }} />

        <DialogPrintFile openModal={printFileModal} closeModal={() => setPrintFileModal(false)}
            empresa={idEmpresa}
            sucursal={idSucursal}
            desde={desde}
            hasta={hasta}
            farmacias={selectedId}
            proveedor={proveedor}
            resumido={resumido}
            todaf={todaf}
            todas={todas}/>

        <Grid container>
            <Card>
                <CardContent>
                    <Grid container spacing={2}>
                        <Grid item xs={4} md={4}>
                            <FormControl variant="filled" hiddenLabel>
                                <FilledInput
                                    onChange={(e) => setCriteria(e.target.value)}
                                    value={criteria}
                                    id="reference-many-search"
                                    style={{ width: '100%', marginBottom: '5px' }}
                                    endAdornment={
                                        <InputAdornment position="end">
                                            <SearchIcon color="disabled" />
                                        </InputAdornment>}
                                    placeholder={translate('ra.action.search')}
                                    margin="dense"
                                />
                            </FormControl>
                            <div style={ farmaciaList.length > 0
                                ? {
                                    flex: '1 1 auto',
                                    overflowY: 'scroll',
                                    overflowX: 'hidden',
                                    height: '205px',
                                } : null}>
                                {
                                    loading ? <Loading/> : <ListContextProvider className={classes.list} value={{
                                        data: keyBy(farmaciaList, 'id'),
                                        ids: farmaciaList.map(({ id }) => id),
                                        currentSort: { field: 'id', order: 'DESC' },
                                        basePath: '/',
                                        selectedIds: selectedId,
                                    }}>
                                        <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                            <TextField source="lmfaNombre" label={translate('inbn.fields.pharmacy')}/>
                                        </Datagrid>
                                    </ListContextProvider>}
                            </div>
                        </Grid>
                        <Grid item xs={8} md={8}>
                            <Grid container spacing={2}>
                                <Grid item xs={4} md={4}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={todaf}
                                                name="todaf"
                                                color="primary"
                                                size="small"
                                                onChange={() => {
                                                    if (todaf) {
                                                        setTodaf(false);
                                                        setTodas(true);
                                                    } else {
                                                        setTodaf(true);
                                                        setTodas(false);
                                                    }
                                                    setSelectedId([]);
                                                }}
                                            />
                                        }
                                        // label={translate('inbn.fields.sucursal')}
                                        label={'X Cadena'}
                                    />
                                </Grid>
                                <Grid item xs={4} md={4}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={todas}
                                                name="todas"
                                                color="primary"
                                                size="small"
                                                onChange={() => {
                                                    if (todas) {
                                                        setTodas(false);
                                                        setTodaf(true);
                                                    } else {
                                                        setTodas(true);
                                                        setTodaf(false);
                                                    }
                                                    setSelectedId([]);
                                                }}
                                            />
                                        }
                                        // label={translate('inbn.fields.nacional')}
                                        label={'X Empresa'}
                                    />
                                </Grid>
                                <Grid item xs={4} md={4}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={resumido}
                                                name="resumido"
                                                color="primary"
                                                size="small"
                                                onChange={() => {
                                                    if (resumido) {
                                                        setResumido(false);
                                                    } else {
                                                        setResumido(true);
                                                    }
                                                }}
                                            />
                                        }
                                        label={translate('inbn.fields.resumido')}
                                    />
                                </Grid>
                                <Grid item xs={6} md={6}>
                                    <TextFieldUi
                                        label={translate('inbn.fields.desde')}
                                        value={desde}
                                        variant="filled"
                                        size="small"
                                        fullWidth
                                        onChange={(e) => {
                                            if (moment(e.target.value).isValid()) {
                                                setDesde(e.target.value);
                                                setStateI({ dateError: null });
                                                setIsValidateDate(false);
                                            } else {
                                                setIsValidateDate(true);
                                                setStateI({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                            }
                                        }}
                                        type="date"
                                        InputLabelProps={{ shrink: true }}
                                        {...{ ...(stateI.dateError ? stateI.dateError : {}) }}/>
                                </Grid>
                                <Grid item xs={6} md={6}>
                                    <TextFieldUi
                                        label={translate('inbn.fields.hasta')}
                                        value={hasta}
                                        size="small"
                                        variant="filled"
                                        onChange={(e) => {
                                            if (moment(e.target.value).isValid()) {
                                                setHasta(e.target.value);
                                                setStateF({ dateError: null });
                                                setIsValidateDate(false);
                                            } else {
                                                setIsValidateDate(true);
                                                setStateF({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                            }
                                        }}
                                        disabled={isValidateDate}
                                        type="date"
                                        fullWidth
                                        InputLabelProps={{ shrink: true }}
                                        {...{ ...(stateF.dateError ? stateF.dateError : {}) }} />
                                </Grid>
                                <Grid item xs={12} md={12}>
                                    <FormControl className={classes.formControl} size="small">
                                        <InputLabel htmlFor="sc">{translate('inbn.fields.proveedor')}</InputLabel>
                                        <Select
                                            variant="filled"
                                            value={proveedor}
                                            onChange={(event) => setProveedor(event.target.value)}>
                                            <MenuItem value={null}>Seleccione</MenuItem>
                                            {renderProveedorList()}
                                        </Select>
                                    </FormControl>

                                </Grid>
                                <Grid item xs={6} md={6}>
                                    <Button variant="contained" color="primary" onClick={consultar} fullWidth> { loadingConsultaA ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('inbn.actions.consultar') }</Button>
                                </Grid>
                                <Grid item xs={6} md={6}>
                                    <Button variant="contained" color="primary" onClick={imprimir} fullWidth> { translate('inbn.actions.imprimir') }</Button>
                                </Grid>
                            </Grid>
                        </Grid>
                        <Grid item xs={12} md={12}>

                            <div style={{
                                overflowY: 'scroll',
                                overflowX: 'scroll',
                                width: 'calc(100vw - 310px)',
                                height: 'calc(100vh - 390px)',
                            }}>
                                <ListContextProvider value={{
                                    data: keyBy(movimientosList, 'id'),
                                    ids: movimientosList.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'ASC' },
                                    basePath: '/',
                                    selectedIds: [],
                                }}>
                                    <Datagrid classes={{ row: classes.row }} >
                                        <TextField source="nfarmacia" label={translate('inbn.fields.nFramacia')} cellClassName={classes.tableCell}/>
                                        <TextField source="item" label={translate('inbn.fields.item')} cellClassName={classes.tableCell}/>
                                        <TextField source="fecha" label={translate('inbn.fields.fecha')} cellClassName={classes.tableCell}/>
                                        <TextField source="numeroAutorizacion" label={translate('inbn.fields.numeroAutorizacion')} cellClassName={classes.tableCell}/>
                                        <TextField source="cantidad" label={translate('inbn.fields.cantidad')} cellClassName={classes.tableCell}/>
                                        <NumberField source="pvp" label={translate('inbn.fields.pvp')} options={{ minimumFractionDigits: 2 }} cellClassName={classes.tableCell}/>
                                        <NumberField source="venta" label={translate('inbn.fields.venta')} options={{ minimumFractionDigits: 2 }} cellClassName={classes.tableCell}/>
                                        <NumberField source="porcentajeIva" label={translate('inbn.fields.porcentajeIva')} options={{ minimumFractionDigits: 2 }} cellClassName={classes.tableCell}/>
                                        <NumberField source="iva" label={translate('inbn.fields.iva')} options={{ minimumFractionDigits: 2 }} cellClassName={classes.tableCell}/>
                                        <NumberField source="cobrado" label={translate('inbn.fields.cobrado')} options={{ minimumFractionDigits: 2 }} cellClassName={classes.tableCell}/>
                                        <TextField source="fechaSistema" label={translate('inbn.fields.fechaSistema')} cellClassName={classes.tableCell}/>
                                        <TextField source="documentoVenta" label={translate('inbn.fields.documentoVenta')} cellClassName={classes.tableCell}/>
                                        <TextField source="empleadoCobra" label={translate('inbn.fields.empleadoCobra')} cellClassName={classes.tableCell}/>
                                        <TextField source="nempleado" label={translate('inbn.fields.nEmpleado')} cellClassName={classes.tableCell}/>
                                        <TextField source="producto" label={translate('inbn.fields.producto')} cellClassName={classes.tableCell}/>
                                        <TextField source="proveedor" label={translate('inbn.fields.proveedor')} cellClassName={classes.tableCell}/>
                                    </Datagrid>
                                </ListContextProvider >
                            </div>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </Grid>
    </>;
};
export default PharmacyseatsList;
