import * as React from 'react';
import {
    Button,
    Card, CardActions,
    CardContent,
    Divider,
    FilledInput,
    FormControl,
    Grid,
    InputAdornment,
    InputLabel, MenuItem, Select,
    TextField as TextFieldUi,
    Tooltip, Typography,
} from '@material-ui/core';
import {
    Datagrid, ListContextProvider, Loading, Pagination, TextField, Title, useNotify, useTranslate,
} from 'react-admin';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import keyBy from 'lodash/keyBy';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { makeStyles } from '@material-ui/core/styles';
import SearchIcon from '@material-ui/icons/Search';
import LocalAtmIcon from '@material-ui/icons/LocalAtm';
import moment from 'moment';
import CircularProgress from '@material-ui/core/CircularProgress';
import SpellcheckIcon from '@material-ui/icons/Spellcheck';
import uuid from 'react-uuid';
import Alert from '@material-ui/lab/Alert';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import {
    VITAL_CARD_IN_DC_FARMACYS,
    VITAL_CARD_IN_DC_TYPE_REPORTS,
    VITAL_CARD_IN_DC_DIFFERENCES, VITAL_CARD_IN_DC_DIFFERENCES_FR,
    VITAL_CARD_IN_DC_DEPOSITS_BANK, VITAL_CARD_IN_DC_DEPOSITS_BANK_FR,
} from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import DialogEmployesList from './dialogs/DialogEmployesList';
import { setFiles, setJsonResponse } from '../../websocket-client/WebSocketClientSlice';
import { setSelectedEmployee } from './ReportDifferencesCashSlice';

const useStyles = makeStyles((theme) => ({
    root: {
        '& > *': {
            marginTop: theme.spacing(2),
        },
    },
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    loading: {
        height: '240px',
    },
    formControl: {
        minWidth: 120,
        padding: 'px',
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
}));

const ReportDifferencesCash = (props) => {
    const uuidUser = localStorage.getItem('uuid');
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
    const notify = useNotify();
    const classes = useStyles();
    const dispatch = useDispatch();
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const [textPharmacy, setTextPharmacy] = useState('');
    const [dataPharmacyList, setDataPharmacyList] = useState([]);

    const [fechaInicio, setFechaInicio] = useState(moment().format('YYYY-MM-DD'));
    const [fechaFin, setFechaFin] = useState(moment().format('YYYY-MM-DD'));

    const [loading, setLoading] = useState(undefined);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [perPage, setPerPage] = useState(5);

    const [isLoadingStatus, setIsLoadingStatus] = useState(false);

    const [typesReports, setTypesReports] = useState([]);
    const [typeId, setTypeId] = useState(null);

    const [isAllPharmacy, setIsAllPharmacy] = useState(false);
    const [isNationalLevel, setIsNationalLevel] = useState(false);
    const [isOnlyMissing, setIsOnlyMissing] = useState(false);
    const [isAllEmployees, setIsAllEmployees] = useState(true);
    const [todos, setTodos] = useState('TODOS');
    const [selectedPharmacy, setSelectedPharmacy] = useState([]);
    const [selectedPharmacyIds, setSelectedPharmacyIds] = useState([]);
    const selectedEmployee = useSelector((state) => state.reportDifferenceCash.selectedEmployee);

    const websocketFiles = useSelector((state) => state.webSocket.files);
    const [isWaitingFile, setIsWaitingFile] = useState(false);
    const [waitingFile, setWaitingFile] = useState('');

    const [defaultValue, setDefaultValue] = useState('F');
    /**
     * @desc Constante de validacion de fechas True , False */
    const [isValidateDate, setIsValidateDate] = useState(false);
    /**
     * @desc Mensaje de validacion fecha inicio
     * */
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

    const reportTypes = {
        DIFERENCIAS: 'DIFERENCIAS',
        DIFERENCIAS_FR: 'DIFERENCIAS_FR',
        DEPOSITOS: 'DEPOSITOS',
        DEPOSITOS_FR: 'DEPOSITOS_FR',
    };

    const [currentReport, setCurrentReport] = useState('');

    useEffect(() => {
        callServiceReport();
        return (() => {
            dispatch(setSelectedEmployee({}));
        });
    }, []);

    useEffect(() => {
        const include = websocketFiles.includes(waitingFile);
        setIsWaitingFile(include);

        if (!include) {
            setCurrentReport('');
        }
    }, [websocketFiles]);

    function callServiceReport() {
        fetch(`${VITAL_CARD_IN_DC_TYPE_REPORTS}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                console.log('json.tipoReporte', json.tipoReporte);
                const reports = extracted(json.tipoReporte, 'id', 'descripcion');
                console.log('reports', reports);
                setTypesReports(reports);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    }

    function extracted(data, identifier, keyToExtract) {
        return data.map((item) => <MenuItem
            key={item[identifier]}
            value={item[identifier]}
        >
            {item[keyToExtract]}
        </MenuItem>);
    }

    const onReportClick = (callback) => {
        if (callback.name === 'reportes') {
            setTypeId(callback.id);
        }
    };

    useEffect(() => {
        if (idEmpresa !== 0 && idSucursal !== 0) {
            cargarFarmacias();
        }
    }, [page, perPage, textPharmacy]);

    const onSelectBusinessAndSucursal = () => {
        dispatch(setShowModalEmpreSucur(false));
        cargarFarmacias();
    };

    function cargarFarmacias() {
        setLoading(true);
        const filter = {
            empresa: idEmpresa, sucursal: idSucursal, tarjeta: '', descripcionTc: '',
        };

        if (textPharmacy !== '') {
            // eslint-disable-next-line no-restricted-globals
            const isNumber = !isNaN(textPharmacy);

            if (isNumber) {
                filter.unidadNegocio = textPharmacy;
            } else {
                filter.nombre = textPharmacy;
            }
        }

        const params = new URLSearchParams({
            filter: JSON.stringify(filter),
            page: page - 1,
            size: perPage,
        });

        fetch(`${VITAL_CARD_IN_DC_FARMACYS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                setTotal(response.headers.get('size'));
                setLoading(false);
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setDataPharmacyList(json.farmacias);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    }

    const onToggleItemPharmacy = (rowId) => {
        const isPharmacySelected = selectedPharmacyIds.findIndex((item) => item === rowId) !== -1;
        setIsAllPharmacy(false);

        if (isPharmacySelected) {
            const data = selectedPharmacy.filter((item) => item.id !== rowId);
            const dataIds = data.map((item) => item.id);
            setSelectedPharmacyIds([...dataIds]);
            setSelectedPharmacy([...data]);
        } else {
            const index = dataPharmacyList.findIndex((item) => item.id === rowId);
            setSelectedPharmacy([dataPharmacyList[index], ...selectedPharmacy]);
            setSelectedPharmacyIds([rowId, ...selectedPharmacyIds]);
            setIsNationalLevel(false);
        }
    };

    const generarImprimirDiferencias = (text) => {
        let path;
        if (text === 'dif') {
            path = VITAL_CARD_IN_DC_DIFFERENCES;
            setCurrentReport(reportTypes.DIFERENCIAS);
        }
        if (text === 'difFR') {
            path = VITAL_CARD_IN_DC_DIFFERENCES_FR;
            setCurrentReport(reportTypes.DIFERENCIAS_FR);
        }

        /* if (selectedPharmacy.length === 0) {
            notify('Debe seleccionar al menos una farmacia', notifyLevel.WARN);
            return;
        } */

        if (!isAllPharmacy && !isNationalLevel && !isOnlyMissing && selectedPharmacy.length === 0) {
            notify('No ha seleccionado farmacias.....', notifyLevel.INFO);
            return;
        }
        if (isOnlyMissing && selectedPharmacy.length === 0) {
            notify('No ha seleccionado farmacias.....', notifyLevel.INFO);
            return;
        }

        if (Object.keys(selectedEmployee).length === 0 && !isAllEmployees) {
            notify('Seleccione un empleado o todos', notifyLevel.WARN);
            return;
        }
        if (fechaInicio === '' && fechaFin === '') {
            notify('Seleccione el rango de fechas', notifyLevel.WARN);
            return;
        }
        /* if (typeId === 0) {
            notify('Seleccione el tipo de reporte', notifyLevel.WARN);
            return;
        } */
        setIsLoadingStatus(true);
        const fileId = uuid();
        const body = {
            empresa: idEmpresa,
            sucursal: idSucursal,
            nivelNacional: isNationalLevel ? 'S' : 'N',
            todosEmpleados: isAllEmployees ? 'S' : 'N',
            todasSucursales: isAllPharmacy ? 'S' : 'N',
            empleado: selectedEmployee.id,
            fechaDesde: fechaInicio,
            fechaHasta: fechaFin,
            farmacias: selectedPharmacy, // TODO: corregir al enviar por GET
            tipoReporte: defaultValue,
            faltantes: isOnlyMissing ? 'S' : 'N',
        };
        fetch(`${path}?uuid=${uuidUser}&fileId=${fileId}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                menuOption: 'cashdifferences',
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(body),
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
                setIsLoadingStatus(false);
            });
    };

    const generarDepositosBancos = (text) => {
        let path;
        if (text === 'bank') {
            path = VITAL_CARD_IN_DC_DEPOSITS_BANK;
            setCurrentReport(reportTypes.DEPOSITOS);
        }
        if (text === 'bankFR') {
            path = VITAL_CARD_IN_DC_DEPOSITS_BANK_FR;
            setCurrentReport(reportTypes.DEPOSITOS_FR);
        }
        const fileId = uuid();
        if (fechaInicio === '' && fechaFin === '') {
            notify('Seleccione el rango de fechas', notifyLevel.WARN);
            return;
        }
        const params = new URLSearchParams({
            fechaDesde: fechaInicio,
            fechaHasta: fechaFin,
            uuid: uuidUser,
            fileId,
        });
        const body = {
            empresa: idEmpresa,
            sucursal: idSucursal,
            nivelNacional: isNationalLevel ? 'S' : 'N',
            todosEmpleados: isAllEmployees ? 'S' : 'N',
            todasSucursales: isAllPharmacy ? 'S' : 'N',
            empleado: selectedEmployee.id,
            fechaDesde: fechaInicio,
            fechaHasta: fechaFin,
            farmacias: selectedPharmacy, // TODO: corregir al enviar por GET
            tipoReporte: defaultValue,
            faltantes: isOnlyMissing ? 'S' : 'N',
        };
        setIsLoadingStatus(true);
        window.fetch(`${path}?uuid=${uuidUser}&fileId=${fileId}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                menuOption: 'cashdifferences',
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(body),
        })
        /* fetch(`${path}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}`, menuOption: 'cashdifferences' },
            method: 'GET',
        }) */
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
                /*  setWaitingFile(fileId);
                dispatch(setFiles([...websocketFiles, fileId]));
                notify(translate(`cashdifferences.notifyFile.${json.message}`), notifyLevel.INFO); */
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoadingStatus(false);
            });
    };

    const handleValueChange = (event) => {
        setDefaultValue(event.target.value);
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return <>
        <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} />
        <Card>
            <Title title={translate('cashdifferences.name')} />
        </Card>
        <Card>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item md={4} sm={6}>
                        <FormControl variant="filled" hiddenLabel>
                            <FilledInput
                                onChange={(event) => {
                                    const { value } = event.target;
                                    setTextPharmacy(value);
                                }}
                                inputProps={{ style: { textTransform: 'uppercase' } }}
                                value={textPharmacy}
                                id="reference-many-id"
                                endAdornment={
                                    <InputAdornment position="end">
                                        <SearchIcon color="disabled" />
                                    </InputAdornment>}
                                placeholder={translate('ra.action.search')}
                                margin="dense"
                            />
                        </FormControl>
                    </Grid>
                </Grid>
                <br />
                <Grid md={12} sm={12}>
                    <div >
                        {/* eslint-disable-next-line no-nested-ternary */}
                        {loading ? <Loading className={classes.loading} /> : dataPharmacyList.length > 0 ? <ListContextProvider value={{
                            data: keyBy(dataPharmacyList, 'id'),
                            ids: dataPharmacyList.map(({ id }) => id),
                            currentSort: { field: 'id', order: 'DESC' },
                            basePath: '/',
                            selectedIds: selectedPharmacyIds,
                            resource: 'cashdifferences',
                        }}>
                            <Datagrid
                                hasBulkActions={true}
                                onToggleItem={onToggleItemPharmacy}
                            >
                                <TextField source="unidadNegocio" label={translate('cashdifferences.fields.unidadNegocio')} headerClassName={classes.tableHeader}/>
                                <TextField source="lmfaNombre" label={translate('cashdifferences.fields.lmfaNombre')} headerClassName={classes.tableHeader}/>
                            </Datagrid>
                            <Pagination
                                page={page}
                                perPage={perPage}
                                setPage={setPage}
                                setPerPage={setPerPage}
                                total={total}
                            />
                        </ListContextProvider> : <Typography variant="nodata">No se encontraron resultados</Typography>}
                    </div>
                </Grid>
                <Alert severity="success"> <Typography>Farmacias Seleccionadas: {isAllPharmacy ? <b>Todas</b> : <b>{selectedPharmacy.length}</b>}</Typography></Alert>
                <br />
                <br />
                <Divider variant="middle" />
                <br />
                <Tooltip title="Se marcarán todas las farmacias" placement="top">
                    <FormControlLabel
                        style={{ padding: '5px' }}
                        control={
                            <Checkbox
                                name="cbPharmacys"
                                value={isAllPharmacy}
                                checked={isAllPharmacy}
                                onChange={(e) => {
                                    setIsAllPharmacy(e.target.checked);
                                    if (e.target.checked) {
                                        setSelectedPharmacy([...dataPharmacyList]);
                                        const pharmacyIds = dataPharmacyList.map((item) => item.id);
                                        setSelectedPharmacyIds(pharmacyIds);
                                        setIsNationalLevel(false);
                                    } else {
                                        setSelectedPharmacy([]);
                                        setSelectedPharmacyIds([]);
                                    }
                                }}
                            />
                        }
                        label={translate('cashdifferences.labels.allBranches')}
                    />
                </Tooltip>
                <Tooltip title="Marcar nivel a nacional" placement="top">
                    <FormControlLabel
                        style={{ padding: '5px' }}
                        control={
                            <Checkbox
                                name="cbNationalLevel"
                                value={isNationalLevel}
                                checked={isNationalLevel}
                                onChange={(e) => {
                                    setIsNationalLevel(e.target.checked);
                                    if (e.target.checked) {
                                        setIsAllPharmacy(false);
                                        setSelectedPharmacy([]);
                                        setSelectedPharmacyIds([]);
                                    }
                                }}
                            />
                        }
                        label={translate('cashdifferences.labels.nacionalLevel')}
                    />
                </Tooltip>
                <Tooltip title="Solo faltantes" placement="top">
                    <FormControlLabel
                        style={{ padding: '5px' }}
                        control={
                            <Checkbox
                                name="cbOnlyMissing"
                                value={isOnlyMissing}
                                checked={isOnlyMissing}
                                onChange={(e) => {
                                    setIsOnlyMissing(e.target.checked);
                                }}
                            />
                        }
                        label={translate('cashdifferences.labels.onlyMissing')}
                    />
                </Tooltip>
                <br />
                <br />
                <OutlinedDiv label='Selección de fechas'>
                    <Grid container spacing={2}>
                        <Grid item xs={4} >
                            <TextFieldUi
                                label="Desde"
                                type="date"
                                defaultValue={moment().format('YYYY-MM-DD')}
                                inputProps={{
                                    max: moment().format('YYYY-MM-DD'),
                                }}
                                placeholder="dd/mm/aaaa"
                                InputLabelProps={{
                                    shrink: true,
                                }}
                                value={fechaInicio}
                                onChange={(e) => {
                                    if (moment(e.target.value).isValid()) {
                                        setFechaInicio(e.target.value);
                                        setStateI({ dateError: null });
                                        setIsValidateDate(false);
                                    } else {
                                        setIsValidateDate(true);
                                        setStateI({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                    }
                                }}
                                {...{ ...(stateI.dateError ? stateI.dateError : {}) }}
                            />
                        </Grid>
                        <Grid item xs={4} >
                            <TextFieldUi
                                label="Hasta"
                                type="date"
                                defaultValue={moment().format('YYYY-MM-DD')}
                                inputProps={{
                                    max: moment().format('YYYY-MM-DD'),
                                    min: fechaInicio,
                                }}

                                InputLabelProps={{
                                    shrink: true,
                                }}
                                disabled={isValidateDate}
                                value={fechaFin}
                                onChange={(e) => {
                                    if (moment(e.target.value).isValid()) {
                                        setFechaFin(e.target.value);
                                        setStateF({ dateError: null });
                                        // setIsValidateDate(false);
                                    } else {
                                        // setIsValidateDate(true);
                                        setStateF({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                    }
                                }}
                                {...{ ...(stateF.dateError ? stateF.dateError : {}) }}
                            />
                        </Grid>
                        <Grid item xs={4} >
                        </Grid>
                    </Grid>
                </OutlinedDiv>
                <br />
                <br />
                <Grid container spacing={2}>
                    <Grid item xs={2} >
                        <Tooltip title="Se marcarán todos los empleados" placement="right">
                            <FormControlLabel
                                style={{ padding: '5px' }}
                                control={
                                    <Checkbox
                                        name="checkEmpleados"
                                        value={isAllEmployees}
                                        checked={isAllEmployees}
                                        onChange={(e) => {
                                            setIsAllEmployees(e.target.checked);
                                            dispatch(setSelectedEmployee({ id: 0, descripcion: '' }));
                                        }}
                                    />
                                }
                                label="Todos los empleados"
                            />
                        </Tooltip>
                    </Grid>
                    <Grid item xs={4} >
                        <TextFieldUi
                            label={translate('cashdifferences.labels.employee')}
                            fullWidth={true}
                            defaultValue={isAllEmployees ? todos : selectedEmployee.descripcion}
                            value={isAllEmployees ? todos : selectedEmployee.descripcion}
                            InputProps={{
                                readOnly: true,
                            }}
                            variant="filled"
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item xs={2} >
                        <DialogEmployesList isButtonDisabled={isAllEmployees}/>
                    </Grid>
                </Grid>
                <br/>
                <Divider variant="middle" />
                <br/>
                <Grid container spacing={2}>
                    <Grid item xs={3} >
                        {/* <SelectOptionComponent */}
                        {/*    displayName={translate('cashdifferences.selectionView.selectionReport')} */}
                        {/*    propertyName={'reportes'} */}
                        {/*    isRequired={true} */}
                        {/*    defautlValue = {typesReports} */}
                        {/*    values={ typesReports } */}
                        {/*    callback={onReportClick}/> */}
                        <FormControl className={classes.formControl} fullWidth={true}>
                            <InputLabel>{translate('cashdifferences.selectionView.selectionReport')}</InputLabel>
                            <Select
                                labelId= "Input label"
                                id= "Select"
                                variant="outlined"
                                className={classes.selectEmpty}
                                value= {undefined}
                                defaultValue= {defaultValue}
                                onChange= {handleValueChange}
                            >
                                {typesReports}
                            </Select>
                        </FormControl>

                    </Grid>
                </Grid>
                <br/>
                <Divider variant="middle" />
            </CardContent>
            <CardActions>
                <Button
                    id='btnDiferencias'
                    variant="contained"
                    color="primary"
                    style={{ textTransform: 'none' }}
                    disabled={isLoadingStatus}
                    startIcon={currentReport === reportTypes.DIFERENCIAS && isLoadingStatus ? <CircularProgress size={'20px'}/> : <SpellcheckIcon />}
                    onClick={(e) => generarImprimirDiferencias('dif')}
                >
                    {translate('cashdifferences.buttons.printDifferences')}
                </Button>
                <Button
                    id="btnDiferenciasFR"
                    variant="contained"
                    color="primary"
                    style={{ textTransform: 'none' }}
                    disabled={isLoadingStatus}
                    startIcon={currentReport === reportTypes.DIFERENCIAS_FR && isLoadingStatus ? <CircularProgress size={'20px'}/> : <SpellcheckIcon />}
                    onClick={(e) => generarImprimirDiferencias('difFR')}
                >
                    {translate('cashdifferences.buttons.printDifferencesFR')}
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    style={{ textTransform: 'none' }}
                    disabled={isLoadingStatus}
                    startIcon={currentReport === reportTypes.DEPOSITOS && isLoadingStatus ? <CircularProgress size={'20px'}/> : <LocalAtmIcon />}
                    onClick={(e) => generarDepositosBancos('bank')}
                >
                    {translate('cashdifferences.buttons.bankDeposits')}
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    style={{ textTransform: 'none' }}
                    disabled={isLoadingStatus}
                    startIcon={currentReport === reportTypes.DEPOSITOS_FR && isLoadingStatus ? <CircularProgress size={'20px'}/> : <LocalAtmIcon />}
                    onClick={(e) => generarDepositosBancos('bankFR')}
                >
                    {translate('cashdifferences.buttons.bankDepositsFR')}
                </Button>
            </CardActions>
        </Card>
    </>;
};

export default ReportDifferencesCash;
