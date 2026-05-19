import * as React from 'react';
import {
    Button,
    Card, CardContent, FilledInput, FormControl, Grid, InputAdornment, TextField as TextFieldUi, Tooltip,
    Select, InputLabel, MenuItem,
} from '@material-ui/core';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import SearchIcon from '@material-ui/icons/Search';
import SpellcheckIcon from '@material-ui/icons/Spellcheck';
import AssessmentIcon from '@material-ui/icons/Assessment';
import AppsIcon from '@material-ui/icons/Apps';
import {
    Datagrid,
    DateField,
    ListContextProvider,
    Loading,
    Pagination,
    ResourceContextProvider,
    TextField,
    useNotify,
    useTranslate,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import { makeStyles } from '@material-ui/core/styles';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import CircularProgress from '@material-ui/core/CircularProgress';
import DialogBranchCompany from '../../../commons/branchcompany/DialogBranchCompany';
import { setIsLoadingButton, setShowModalEmpreSucur } from '../../../commons/branchcompany/DialogBranchCompanySlice';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import OutlinedDiv from '../../accountsreceivable/OutlinedDiv';
import {
    VITAL_CARD_FUNDATIONS_ACTIVE_INACTIVE_ALL,
    VITAL_CARD_FUNDATIONS_BUSINESS,
    VITAL_CARD_FUNDATIONS_FARMACYS,
    VITAL_CARD_FUNDATIONS_CARGA_FARMACIA_SUCURSAL,
    VITAL_CARD_FUNDATIONS_CARGA_FARMACIA_NACIONAL,
    VITAL_CARD_FUNDATIONS_REPORTES,
} from '../../../../api-router/api-router';
import PDFViewerBASE64 from '../../../shared/PDFViewer/PDFViewerBASE64';
import StringOrNumberToCheckboxField from '../../../shared/StringOrNumberToCheckboxField';

const useStyles = makeStyles((theme) => ({
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    bitacora: {
        backgroundColor: '#313131',
        width: '100%',
        paddingTop: '14px',
        paddingBottom: '14px',
        marginTop: '15px',
        borderRadius: '5px',
    },
}));

const InCfMain = (props) => {
    const translate = useTranslate();
    const user = JSON.parse(localStorage.getItem('user'));
    const dispatch = useDispatch();
    const classes = useStyles();
    const notify = useNotify();
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const [empresa, setEmpresa] = useState(0);
    const [sucursal, setSucursal] = useState(0);
    const [textPharmacy, setTextPharmacy] = useState('');
    const [dataFundationsList, setDataFundationsList] = useState([]);
    const [selectedFundationsId, setSelectedFundationsId] = useState([]);
    const [loading, setLoading] = useState(undefined);

    const [fundationsSelectedID, setFundationsSelectedID] = useState([]);
    const [fundationSelected, setFundationSelected] = useState({});

    const [selectedFundacion, setSelectedFundacion] = useState({});

    const [isActiveFF, setIsActiveFF] = useState(false);

    const [isLoadingStatus, setIsLoadingStatus] = useState(false);

    const [dataFundacionesFarmacias, setDataFundacionesFarmacias] = useState([]);

    const [modalPdf, setModalPdf] = useState(false);

    const [file, setFile] = useState('');

    const [tipoReporte, setTipoReporte] = useState();
    const onSelectBusinessAndSucursal = () => {
        if (idEmpresa !== 0 && idSucursal !== 0) {
            dispatch(setIsLoadingButton(true));
            setEmpresa(idEmpresa);
            setSucursal(idSucursal);
            dispatch(setShowModalEmpreSucur(false));
            cargarFundaciones();
        } else {
            notify('Debe seleccionar Emppresa y Sucursal', notifyLevel.ERROR);
        }
    };

    useEffect(() => {
        if (idEmpresa !== 0 && idSucursal !== 0) {
            cargarFundaciones();
        }
    }, []);

    const cargarFundaciones = () => {
        const param = { codigo: idEmpresa };
        const params = new URLSearchParams(param);
        setLoading(true);
        fetch(`${VITAL_CARD_FUNDATIONS_BUSINESS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                console.log('Fund ={} ', json);
                // setDescuentosList(json.descuentos);
                // setFundationsSelectedID([json.fundaciones[0].id]);
                setDataFundationsList(json.fundaciones);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const onToggleAllItemTable = (event) => {
        setSelectedFundationsId(event);
        console.log('Cargar datos');
    };

    /* const onToggleItemTable = (id, event) => {
        console.log('id', id);
        const isSelectedFundation = selectedFundationsId.findIndex((farmacy) => farmacy === id) !== -1;
        if (isSelectedFundation) {
            const newFarmacys = selectedFundationsId.filter((farmacy) => farmacy !== id);
            setSelectedFundationsId(newFarmacys);
        } else {
            setSelectedFundationsId([...selectedFundationsId, id]);
        }
    }; */

    const onToggleItemTable = (id) => {
        console.log('Dat', selectedFundacion);
        setSelectedFundacion({ });
        const isSelected = fundationsSelectedID.findIndex((element) => element === id) !== -1;
        if (!isSelected) {
            setFundationsSelectedID([id]);
            const index = dataFundationsList.findIndex((element) => element.id === id);
            setSelectedFundacion(dataFundationsList[index]);
            // completeFields(clientesIngresosList[index]);
        }
    };

    const onToggleItemTables = (id, event) => {
        const isSelected = fundationsSelectedID.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const record = fundationsSelectedID.filter((data) => data !== id);
            setFundationsSelectedID(record);
            // setIsEnabledSelect(true);
            const fundacion = dataFundationsList.filter((plan) => record.includes(plan.id));
            setSelectedFundacion([...fundacion]);
        } else {
            setFundationsSelectedID([id]);
            const index = dataFundationsList.findIndex((data) => data.id === id);
            setFundationSelected(dataFundationsList[index]);
            // setIsEnabledSelect(false);
            // const fundacion = dataFundationsList.filter((plan) => planesId.includes(plan.id));
            // setSelectedFundacion([...fundacion]);
            // const index = dataFundationsList.findIndex((fp) => fp.id === id);
            setSelectedFundacion([...selectedFundacion, dataFundationsList[index]]);
        }
    };

    useEffect(() => {
        if (selectedFundacion.codigo) cargarFarmacias();
    }, [selectedFundacion]);

    const cargarFarmacias = () => {
        // setLoadingClienteMas(true);
        const param = { codigofundacion: selectedFundacion?.codigo, empresa: idEmpresa };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_FUNDATIONS_FARMACYS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                const auxData = json.fundacionesfarmacia;
                const dataFinal = [];
                auxData.forEach((a) => dataFinal.push(a.farmaciasFundacion));
                setDataFundacionesFarmacias(dataFinal);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                // setLoadingClienteMas(false);
            });
    };

    const BooleanCheckLiq = ({ record = {}, source }) => <Checkbox disabled={false} checked={record.activa !== 'N'} color="primary"
        onChange={(e) => console.log(record) } />;

    const ejectActivateInactive = () => {
        const requestBody = {};
        requestBody.estado = isActiveFF ? 'S' : 'N';
        requestBody.fundacion = selectedFundacion.codigo;
        requestBody.empresa = idEmpresa;
        fetch(`${VITAL_CARD_FUNDATIONS_ACTIVE_INACTIVE_ALL}`, {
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
                console.log(json);
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                    cargarFarmacias();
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
                setLoading(false);
            });
    };

    const ejectCargaXSucursal = () => {
        const requestBody = {};
        requestBody.fundacion = selectedFundacion.codigo;
        requestBody.fechaActivo = new Date();
        requestBody.sucursal = idSucursal;
        requestBody.empresa = idEmpresa;
        fetch(`${VITAL_CARD_FUNDATIONS_CARGA_FARMACIA_SUCURSAL}`, {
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
                console.log(json);
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                    cargarFarmacias();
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
                setLoading(false);
            });
    };

    const ejectCargaNacional = () => {
        if (selectedFundacion.codigo === undefined) {
            notify('Seleecione fundacion es requerido', notifyLevel.ERROR);
            return;
        }
        const requestBody = {};
        setIsLoadingStatus(true);
        requestBody.fundacion = selectedFundacion.codigo;
        requestBody.fechaActivo = new Date();
        requestBody.sucursal = idSucursal;
        requestBody.empresa = idEmpresa;
        fetch(`${VITAL_CARD_FUNDATIONS_CARGA_FARMACIA_NACIONAL}`, {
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
                console.log(json);
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                    cargarFarmacias();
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
                setIsLoadingStatus(false);
            });
    };

    const printReporte = () => {
        if (tipoReporte === undefined) {
            notify('Seleecione fundacines tipo reporte', notifyLevel.ERROR);
            return;
        }
        setIsLoadingStatus(true);
        const params = new URLSearchParams({
            estado: tipoReporte,
            empresa: idEmpresa,
        });
        fetch(`${VITAL_CARD_FUNDATIONS_REPORTES}?${params.toString()}`, {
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
                if (json && json.alert.level === levelErrors.INFO) {
                    setModalPdf(true);
                    setFile(json.file.content);
                } else {
                    const key = json.alert.message;
                    const message = translate(`inrdf.${key}`);
                    notify(message, notifyLevel[json.alert.level]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoadingStatus(false);
            });
    };

    const onChangeState = (state) => {
        // console.log(state);
    };

    const resultUpdated = (callback) => {
        if (callback) notify('Se INACTIVO farmacia correctamente', 'warning');
        if (!callback) notify('Se ACTIVO farmacia correctamente', 'info');
    };

    return <>
        <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} />
        <Grid container spacing={2}>
            <Grid item md={5} xs={5}>
                <Card>
                    <CardContent>
                        <OutlinedDiv label='Listado de fundaciones'>
                            <Grid container spacing={2}>
                                <Grid item md={5} sm={6}>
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
                                                    <SearchIcon color="disabled"/>
                                                </InputAdornment>}
                                            placeholder={translate('ra.action.search')}
                                            margin="dense"
                                        />
                                    </FormControl>
                                </Grid>
                            </Grid>
                            <br/>
                            <div style={dataFundationsList.length > 0
                                ? {
                                    flex: '1 1 auto',
                                    overflowY: 'scroll',
                                    overflowX: 'hidden',
                                    height: '265px',
                                } : null}>
                                {
                                    loading ? <Loading/> : <ListContextProvider value={{
                                        data: keyBy(dataFundationsList, 'id'),
                                        ids: dataFundationsList.map(({ id }) => id),
                                        currentSort: { field: 'id', order: 'DESC' },
                                        basePath: '/',
                                        selectedIds: fundationsSelectedID,
                                        resource: 'cashdifferences',
                                    }}>
                                        <Datagrid
                                            hasBulkActions={true}
                                            onSelect={onToggleAllItemTable}
                                            onToggleItem={onToggleItemTable}
                                        >
                                            <TextField source="lpsaIdentificacion"
                                                label={translate('incf.datagrid.identifyFundations')}
                                                headerClassName={classes.tableHeader}/>
                                            <TextField source="lpsaRazonSocial" label={translate('incf.datagrid.ruc')}
                                                headerClassName={classes.tableHeader}/>
                                        </Datagrid>
                                    </ListContextProvider>}
                            </div>
                        </OutlinedDiv>
                    </CardContent>
                </Card>
            </Grid>
            <Grid item md={7} xs={5}>
                <Card>
                    <CardContent>
                        <OutlinedDiv label='Datos'>
                            <Grid container spacing={3}>
                                <Grid item xs={12}>
                                    <TextFieldUi label="Fundación" fullWidth={true} size="small"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={selectedFundacion !== {} ? selectedFundacion.lpsaRazonSocial : ''}
                                    />
                                </Grid>
                                <Grid item xs={4}>
                                    <TextFieldUi label="Código" fullWidth={true} size="small"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={selectedFundacion !== {} ? selectedFundacion.codigo : ''}
                                    />
                                </Grid>
                                <Grid item xs={4}>
                                    <TextFieldUi label="Orden" fullWidth={true} size="small"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={selectedFundacion.campo2 !== null ? selectedFundacion.campo2 : '' }
                                    />
                                </Grid>
                                <Grid item xs={4}>
                                    <TextFieldUi label="Tercero" fullWidth={true} size="small"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={selectedFundacion !== {} ? selectedFundacion.lpsaTercero : ''}
                                    />
                                </Grid>
                                <Grid item xs={8}>

                                </Grid>
                                <Grid item xs={4}>
                                    <TextFieldUi label="Fecha Activo" fullWidth={true} size="small"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={selectedFundacion !== {} ? selectedFundacion.fechaActivo : ''}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <Tooltip title="Farmacias" placement="top">
                                        <FormControlLabel
                                            style={{ padding: '5px' }}
                                            control={
                                                <Checkbox
                                                    name="cbPharmacys"
                                                    value={isActiveFF}
                                                    checked={isActiveFF}
                                                    onChange={(e) => {
                                                        setIsActiveFF(e.target.checked);
                                                        /* if (e.target.checked) {
                                                            setSelectedFarmacysId(dataPharmacyList.map(({ id }) => id));
                                                            setSelectedPharmacy([...dataPharmacyList]);
                                                        } else {
                                                            setSelectedFarmacysId([]);
                                                            setSelectedPharmacy([]);
                                                        }
                                                        setIsAllPharmacy(e.target.checked); */
                                                    }}
                                                />
                                            }
                                            label="Activar Fundacion y Farmacias"
                                        />
                                    </Tooltip>
                                </Grid>
                                <Grid item xs={2}></Grid>
                                <Grid item xs={4}>
                                    <FormControl fullWidth>
                                        <InputLabel id="">Fundaciones reporte</InputLabel>
                                        <Select
                                            labelId="Fundaciones"
                                            id="selectTipo"
                                            value={tipoReporte}
                                            label="Fundaciones"
                                            onChange={(e) => setTipoReporte(e.target.value)}
                                        >
                                            <MenuItem value={'S'}>ACtivas</MenuItem>
                                            <MenuItem value={'N'}>In-Activas</MenuItem>
                                            <MenuItem value={'T'}>Todas</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>
                        </OutlinedDiv>
                        <br/><br/>
                        <Grid container spacing={3}>
                            <Grid item md={3}>
                                <Button
                                    id='btnActidaDesactiva'
                                    variant="contained"
                                    color="primary"
                                    fullWidth={true}
                                    style={{ textTransform: 'none' }}
                                    disabled={isLoadingStatus}
                                    startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <AppsIcon/>}
                                    // onClick={() => setModalPDFImprimir(true)}
                                    // startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <SpellcheckIcon />}
                                    onClick={ejectActivateInactive}
                                >
                                    Activar/Desactivar
                                    {/* {translate('mreports.buttons.reportCoa')} */}
                                </Button>
                            </Grid>
                            <Grid item md={3}>
                                {/* <Button */}
                                {/*    id='btnCargaXsucursal' */}
                                {/*    variant="contained" */}
                                {/*    color="primary" */}
                                {/*    fullWidth={true} */}
                                {/*    style={{ textTransform: 'none' }} */}
                                {/*    onClick={ejectCargaXSucursal} */}
                                {/*    disabled={isLoadingStatus} */}
                                {/*    startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <SpellcheckIcon/>} */}
                                {/* > */}
                                {/*   Carga X Surcusal */}
                                {/* </Button> */}
                            </Grid>
                            <Grid item md={3}>
                                <Button
                                    id='btnCargaNacional'
                                    variant="contained"
                                    color="primary"
                                    fullWidth={true}
                                    style={{ textTransform: 'none' }}
                                    onClick={ejectCargaNacional}
                                    disabled={isLoadingStatus}
                                    startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <SpellcheckIcon/>}
                                    // onClick={() => setModalPDFImprimir(true)}
                                    // startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <SpellcheckIcon />}
                                    // onClick={generarImprimirDiferencias}
                                >
                                    Carga Nacional
                                    {/* {translate('mreports.buttons.reportCoa')} */}
                                </Button>
                            </Grid>
                            <Grid item md={3}>
                                <Button
                                    id='btnRerportes'
                                    variant="contained"
                                    color="primary"
                                    fullWidth={true}
                                    style={{ textTransform: 'none' }}
                                    disabled={isLoadingStatus}
                                    startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <AssessmentIcon/>}
                                    onClick={printReporte}
                                >
                                    Reporte
                                    {/* {translate('mreports.buttons.reportCoa')} */}
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>
        <br/>
        <Card>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item xs={6}>
                        <FormControl variant="filled" hiddenLabel>
                            <FilledInput

                                value={null}
                                id="reference-many-farmacys"
                                style={{ textTransform: 'none' }}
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
                <br/>
                <div style={dataFundationsList.length > 0
                    ? {
                        flex: '1 1 auto',
                        overflowY: 'scroll',
                        overflowX: 'hidden',
                        height: '265px',
                    } : null}>
                    {
                        loading && dataFundacionesFarmacias.length === 0 ? <Loading /> : <ResourceContextProvider value="fundaciones" {...props}>
                            <ListContextProvider value={{
                                data: keyBy(dataFundacionesFarmacias, 'id'),
                                ids: dataFundacionesFarmacias.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/',
                            // selectedIds: selectedSaldosId,
                            }} >
                                <Tooltip title="Farmacias" placement="top">
                                    <Datagrid hasBulkActions={true} onSelect={(e) => undefined}
                                        onToggleItem={undefined}>
                                        <TextField source="id" headerClassName={classes.tableHeader} sortable={false}/>
                                        <TextField source="lfmaNombre" headerClassName={classes.tableHeader} sortable={false}/>
                                        <DateField source="validoDesde" options={{ timeZone: 'UTC' }} headerClassName={classes.tableHeader} sortable={false}/>
                                        <StringOrNumberToCheckboxField
                                            source="activa"
                                            changeState={onChangeState}
                                            label={'Estado'}
                                            canBeClicked={true}
                                            optionalCallback={resultUpdated}
                                            canBeSent={true}
                                            dataAux={selectedFundacion.codigo}
                                            idEmpresa={idEmpresa}
                                        />
                                        {/* <DateField source="saldoMensual" options={{ timeZone: 'UTC' }} headerClassName={classes.tableHeader} sortable={false}/> */}
                                    </Datagrid>
                                </Tooltip>
                            </ListContextProvider>
                        </ResourceContextProvider> }
                </div>
            </CardContent>
        </Card>
        <PDFViewerBASE64 title={translate('in_imprime.title.report')} openModal={modalPdf} filePdfs={file} handleClose={() => setModalPdf(false)}/>
    </>;
};
export default InCfMain;
