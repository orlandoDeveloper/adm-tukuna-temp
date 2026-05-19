import React, { useEffect, useState } from 'react';
import {
    Button,
    Card,
    CardContent,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    ButtonGroup,
    Tooltip,
    TextField as TextFieldUI,
    TextField as TextFieldUi,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import { useDispatch, useSelector } from 'react-redux';
import {
    useTranslate, TextField, ListContextProvider, useNotify, Datagrid, DateField, Loading, NumberField, NumberInput,
} from 'react-admin';
import AccountCircleIcon from '@material-ui/icons/AccountCircle';
import keyBy from 'lodash/keyBy';
import SearchIcon from '@material-ui/icons/Search';
import AssessmentOutlinedIcon from '@material-ui/icons/AssessmentOutlined';
import MenuBookOutlinedIcon from '@material-ui/icons/MenuBookOutlined';
import ReceiptOutlinedIcon from '@material-ui/icons/ReceiptOutlined';
import EditIcon from '@material-ui/icons/Edit';
import Checkbox from '@material-ui/core/Checkbox';
import CircularProgress from '@material-ui/core/CircularProgress';
import Autocomplete from '@material-ui/lab/Autocomplete';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import simpleGet from '../../../services/simpleGet';
import paramsExtension from '../../../tools/paramsExtension';
import {
    VITAL_CARD_PRC_INVDC_ARCHIVO_DIFERENCIAS,
    VITAL_CARD_PRC_INVDC_FARMACIAS,
    VITAL_CARD_PRC_INVDC_IMPRIME_VALES,
    VITAL_CARD_PRC_INVDC_RESUMEN_VALES,
    VITAL_CARD_PRC_INVDC_TIPOS_VALES,
    VITAL_CARD_PRC_INVDC_VALES,
    VITAL_CARD_PRC_INVDC_VALES_DIFERENCIAS,
    VITAL_CARD_PRC_INVDC_VALES_RELACIONADOS,
} from '../../../api-router/api-router';
import DialogEmpeados from './DialogEmpleados';
import DialogDiferencias from './DialogDiferencias';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import PDFViewerBASE64 from '../../shared/PDFViewer/PDFViewerBASE64';
import DialogReporteDiferencias from './DialogReporteDiferencias';
import DialogVoucherEdit from './DialogVoucherEdit';
import DialogVoucherCreate from './DialogVoucherCreate';
import DialogConfirmEdit from './DialogConfirmEdit';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: 10,
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(1),
    },
    textField: {
        marginLeft: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    formControl: {
        margin: theme.spacing(1),
        minWidth: 120,
        width: '100%',
    },
    button: {
        marginTop: '20px',
    },
}));

const VouchersManualList = (props) => {
    const classes = useStyles();
    const translate = useTranslate();
    const notify = useNotify();

    const [actionModal, setActionModal] = useState(false);
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const dispatch = useDispatch();

    const [tipoVale, setTipoVale] = useState('');
    const [tipoValesList, setTipoValesList] = useState([]);
    const [farmacia, setFarmacia] = useState(null);
    const [farmaciaList, setFarmaciaList] = useState([]);
    const [empleado, setEmpleado] = useState({});
    const [valesList, setValesList] = useState([]);
    const [diferenciasList, setDiferenciasList] = useState([]);
    const [tituloDiferenciasDialog, setTituloDiferenciasDialog] = useState([]);
    const [object, setObject] = useState({});

    const [vale, setVale] = useState({});

    const [modalEmpleados, setModalEmpleados] = useState(false);
    const [modalDiferencias, setModalDiferencias] = useState(false);
    const [modalPDFResumen, setModalPDFResumen] = useState(false);
    const [modalPDFImprimir, setModalPDFImprimir] = useState(false);
    const [modalReporteDiferencias, setModalReporteDiferencias] = useState(false);
    const [modalEditar, setModalEditar] = useState(false);
    const [modalCreate, setModalCreate] = useState(false);
    const [modalConfirmEdit, setModalConfirmEdit] = useState(false);

    const [PDFResumen, setPDFResumen] = useState('');
    const [PDFImprimir, setPDFImprimir] = useState('');

    const [recordActive, setRecordActive] = useState({});
    const [message, setMessage] = useState('');

    const [isLoadingA, setIsLoadingA] = useState(false);
    const [isLoadingB, setIsLoadingB] = useState(false);
    const [isLoadingC, setIsLoadingC] = useState(false);
    const [isLoadingD, setIsLoadingD] = useState(false);

    const [isLoading, setIsLoading] = useState(false);

    const [selectedTipoVales, setSelectedTipoVales] = useState([]);

    useEffect(() => {
        getTipoValesList();
    }, []);

    useEffect(() => {
        setValesList([]);
        setIsLoading(true);
        simpleGet(`${VITAL_CARD_PRC_INVDC_VALES}?tipoVale=${tipoVale}&farmacia=${farmacia?.id}&empleado=${empleado.id}`).then((response) => {
            if (response.vales) {
                console.log(response.vales);
                setValesList(response.vales);
            }
        }).catch((err) => notify('Error inesperado en el servidor', notifyLevel.ERROR))
            .finally(() => setIsLoading(false));
    }, [tipoVale, farmacia, empleado]);

    const getTipoValesList = async () => {
        const param = { };
        simpleGet(paramsExtension(VITAL_CARD_PRC_INVDC_TIPOS_VALES, param)).then((response) => {
            if (response.tiposVales) {
                setTipoValesList(response.tiposVales);
            }
        });
    };

    const getFarmaciasList = async (idEmpresa, idSucursal) => {
        simpleGet(`${VITAL_CARD_PRC_INVDC_FARMACIAS}?empresa=${idEmpresa}&sucursal=${idSucursal}`).then((response) => {
            if (response.farmacias) {
                setFarmaciaList(response.farmacias);
            }
        });
    };

    function renderFarmacias() {
        return farmaciaList.map((dt, i) => (
            <MenuItem
                label={translate('invdc.fields.pharmacy')}
                value={dt.id}
                key={i}
                name={dt.lmfaNombre}
            >
                {dt.id} {dt.lmfaNombre}
            </MenuItem>
        ));
    }

    function openModalEmpleado() {
        setModalEmpleados(true);
    }

    function openModalReporteDiferencias() {
        if (farmacia.id && empleado.id) {
            setModalReporteDiferencias(true);
        } else {
            notify(translate('invdc.fields.validateFarmaciaEmpleado'));
        }
    }

    function openModalCreate() {
        if (!tipoVale && !farmacia.id && !empleado.id) {
            notify(translate('invdc.fields.completeInput'));
        } else {
            setModalCreate(true);
        }
    }

    const handleEmpleado = (emp) => {
        setEmpleado(emp);
    };

    const handleFarmacia = (event) => {
        setFarmacia(event.target.value);
    };

    const cargarNegocios = async () => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (idEmpresa && idSucursal) {
            dispatch(setShowModalEmpreSucur(false));
            getFarmaciasList(idEmpresa, idSucursal);
        }
    };

    const cargarDataVales = () => {
        setValesList([]);
        setIsLoading(true);
        simpleGet(`${VITAL_CARD_PRC_INVDC_VALES}?tipoVale=${tipoVale}&farmacia=${farmacia?.id}&empleado=${empleado.id}`).then((response) => {
            if (response.vales) {
                setValesList(response.vales);
            }
        }).catch((err) => notify('Error inesperado en el servidor', notifyLevel.ERROR))
            .finally(() => setIsLoading(false));
    };

    const ButtonAcciones = ({ record = {}, source }) => {
        function onConsultar() {
            setIsLoadingA(true);
            if (record.manual === 'S') {
                notify(translate('invdc.fields.noDetail'), { type: 'info' });
                setIsLoadingA(false);
            } else if (record.manual === 'N') {
                let status = 'INACTIVO';
                if (record.activo === 'S') {
                    status = 'ACTIVO';
                }
                setTituloDiferenciasDialog(`Diferencias asignadas al vale ${record.numero}, ${status}. CUOTA: ${record.cuota} de ${record.numeroCuotas}`);
                simpleGet(`${VITAL_CARD_PRC_INVDC_VALES_DIFERENCIAS}?vale=${record.numero}`).then((response) => {
                    if (response.diferencias) {
                        let index = 0;
                        response.diferencias.forEach((element) => {
                            element.cod = index + 1;
                            // eslint-disable-next-line no-plusplus
                            index++;
                        });
                        setDiferenciasList(response.diferencias);

                        setModalDiferencias(true);
                    }
                }).catch(() => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                    setIsLoadingA(false);
                }).finally(() => {
                    setIsLoadingA(false);
                });
            }
        }

        function onReporte() {
            /**
             * porVale 1 si es por vale
             * porVale 0 si no es por vale
             * */
            setIsLoadingB(true);
            const params = `?farmacia=${farmacia?.id}&empleado=${empleado.id}&vale=${record.numero}&porVale=1`;
            simpleGet(`${VITAL_CARD_PRC_INVDC_ARCHIVO_DIFERENCIAS}${params}`).then((json) => {
                if (json && json.alert.level === levelErrors.INFO) {
                    const keyError = json.alert.message;
                    const message = translate(`${keyError}`);
                    notify(message, notifyLevel[json.alert.level]);
                    const base64F = json.file.content;
                    const link = document.createElement('a');
                    link.download = `${json.file.name}.${json.file.extension}`;
                    link.href = `data:application/vnd.ms-excel;base64,${base64F}`;
                    link.charset = 'ISO-8859-1';
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                } else {
                    const keyError = json.alert.message;
                    const message = translate(`${keyError}`);
                    notify(message, notifyLevel[json.alert.level]);
                }
            }).catch(() => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
                setIsLoadingB(false);
            }).finally(() => {
                setIsLoadingB(false);
            });
        }

        function onResumen() {
            setIsLoadingC(true);
            const params = `?empleado=${empleado.id}&farmacia=${farmacia?.id}&sucursal=4&anio=${record.año}&mes=${record.mes}&tipoVale=${record.tipoVale}&empresa=1`;
            simpleGet(`${VITAL_CARD_PRC_INVDC_RESUMEN_VALES}${params}`).then((json) => {
                if (json && json.alert.level === levelErrors.INFO) {
                    const keyError = json.alert.message;
                    const message = translate(`${keyError}`);
                    notify(message, notifyLevel[json.alert.level]);
                    setPDFResumen(json.file.content);
                    setModalPDFResumen(true);
                } else {
                    const keyError = json.alert.message;
                    const message = translate(`${keyError}`);
                    notify(message, notifyLevel[json.alert.level]);
                }
            }).catch(() => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
                setIsLoadingC(false);
            })
                .finally(() => { setIsLoadingC(false); });
        }

        function onImprimir() {
            setIsLoadingD(true);
            const params = `?empleado=${empleado.id}&farmacia=${farmacia?.id}&sucursal=${idSucursal}&anio=${record.año}&mes=${record.mes}&tipoVale=${record.tipoVale}&empresa=${idEmpresa}`;
            simpleGet(`${VITAL_CARD_PRC_INVDC_IMPRIME_VALES}${params}`).then((json) => {
                if (json && json.alert.level === levelErrors.INFO) {
                    const keyError = json.alert.message;
                    const message = translate(`${keyError}`);
                    notify(message, notifyLevel[json.alert.level]);
                    setPDFImprimir(json.file.content);
                    setModalPDFImprimir(true);
                } else {
                    const keyError = json.alert.message;
                    const message = translate(`${keyError}`);
                    notify(message, notifyLevel[json.alert.level]);
                }
            }).catch(() => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
                setIsLoadingD(false);
            })
                .finally(() => setIsLoadingD(false));
        }

        return <>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <ButtonGroup variant="text" size="small" color="primary">
                        <Tooltip title="Consultar diferencias">
                            <Button disabled={isLoadingA} startIcon={isLoadingA ? <CircularProgress size={'24px'}/> : <SearchIcon/>} onClick={onConsultar}></Button>
                        </Tooltip>
                        <Tooltip title="Reporte de diferencias">
                            <Button disabled={isLoadingB} startIcon={isLoadingB ? <CircularProgress size={'24px'}/> : <AssessmentOutlinedIcon/>} onClick={onReporte}></Button>
                        </Tooltip>
                        <Tooltip title="Resumen de vales">
                            <Button disabled={isLoadingC} startIcon={isLoadingC ? <CircularProgress size={'24px'}/> : <MenuBookOutlinedIcon/>} onClick={onResumen}></Button>
                        </Tooltip>
                        <Tooltip title="Imprimir vales">
                            <Button disabled={isLoadingD} startIcon={isLoadingD ? <CircularProgress size={'24px'}/> : <ReceiptOutlinedIcon/>} onClick={onImprimir}></Button>
                        </Tooltip>
                    </ButtonGroup>
                </Grid>
            </Grid>
        </>;
    };

    const BooleanCheck = ({ record = {}, source }) => {
        const theRecord = { ...record };

        function f() {
            console.log(theRecord);

            if (record.activo === 'S') {
                record.activo = 'N';
            } else {
                record.activo = 'S';
            }

            if (record.manual === 'N') {
                if (record.activo === 'S') {
                    setMessage(translate('invdc.fields.noActive'));
                    setRecordActive(record);
                    setModalConfirmEdit(true);
                } else if (record.valeRelacionado === null) {
                    setMessage(`Seguro desactiva el vale: ${record.numero}`);
                    setRecordActive(record);
                    setModalConfirmEdit(true);
                } else {
                    simpleGet(`${VITAL_CARD_PRC_INVDC_VALES_RELACIONADOS}?valeRelacionado=${record.numero}`).then((response) => {
                        if (response.vales) {
                            setMessage(`Se van a desactivar los vales: ${response.vales}`);
                            setRecordActive(record);
                            setModalConfirmEdit(true);
                        }
                    });
                }
            } else {
                setMessage(`Seguro cambia el estado del vale: ${record.numero}`);
                setRecordActive(record);
                setModalConfirmEdit(true);
            }
        }

        return <Checkbox checked={ record.activo === 'S' } onClick={f} color="primary"/>;
    };

    const BooleanCheckLiq = ({ record = {}, source }) => <Checkbox disabled={true} checked={ record?.liquidacion === 'S' } color="primary"/>;

    const RegXMesCheck = ({ record = {}, source }) => <Checkbox disabled={true} checked={ record?.valorXMes === 'S' } color="primary"/>;

    const TextFieldMes = ({ record = {}, source }) => {
        if (record.mes === 1) {
            record.mesLabel = 'Enero';
        }
        if (record.mes === 2) {
            record.mesLabel = 'Febrero';
        }
        if (record.mes === 3) {
            record.mesLabel = 'Marzo';
        }
        if (record.mes === 4) {
            record.mesLabel = 'Abril';
        }
        if (record.mes === 5) {
            record.mesLabel = 'Mayo';
        }
        if (record.mes === 6) {
            record.mesLabel = 'Junio';
        }
        if (record.mes === 7) {
            record.mesLabel = 'Julio';
        }
        if (record.mes === 8) {
            record.mesLabel = 'Agosto';
        }
        if (record.mes === 9) {
            record.mesLabel = 'Septiembre';
        }
        if (record.mes === 10) {
            record.mesLabel = 'Octubre';
        }
        if (record.mes === 11) {
            record.mesLabel = 'Noviembre';
        }
        if (record.mes === 12) {
            record.mesLabel = 'Diciembre';
        }

        if (record.mes == null) {
            record.mesLabel = 'N/A';
        }

        // eslint-disable-next-line consistent-return
        return (<TextField source='mesLabel' label={translate('invdc.fields.typeVale')} />);
    };

    const [selectedId, setSelectedId] = useState([]);

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((f) => f === id) !== -1;
        if (isSelected) {
            const data = selectedId.filter((f) => f !== id);
            setSelectedId(data);
        } else {
            setSelectedId([id]);
            const index = valesList.findIndex((f) => f.id === id);
            setVale(valesList[index]);
        }
    };

    const onToggleItemTipoVales = (id) => {
        const isSelected = selectedTipoVales.findIndex((f) => f === id) !== -1;
        if (isSelected) {
            const data = selectedTipoVales.filter((f) => f !== id);
            setSelectedTipoVales(data);
            setTipoVale(null);
        } else {
            setSelectedTipoVales([id]);
            setTipoVale(id);
        }
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return <>
        <DialogBranchCompany actionModal={actionModal} onLoadFarmacys={cargarNegocios} />
        <Card className={classes.root}>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item md={4}>
                        <ListContextProvider value={{
                            data: keyBy(tipoValesList, 'id'),
                            ids: tipoValesList.map(({ id }) => id),
                            currentSort: {
                                field: 'id',
                                order: 'ASC',
                            },
                            basePath: '/',
                            selectedIds: selectedTipoVales,
                        }}>
                            <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTipoVales}>
                                <TextField source="descripcion" label={translate('invdc.fields.typeVale')} />
                                <RegXMesCheck source="valorXMes" label={'Reg. X Mes'} />
                            </Datagrid>
                        </ListContextProvider>
                    </Grid>
                    <Grid item md={4}>
                        <Autocomplete
                            id="combo-box-tipo-factura"
                            value={farmacia}
                            options={farmaciaList}
                            variant="filled"
                            onChange={(event, newValue) => {
                                setFarmacia(newValue);
                            }}
                            getOptionLabel={(option) => `${option.lmfaNombre}`}
                            renderInput={(params) => <TextFieldUi {...params} label={translate('invdc.fields.pharmacy')} size="small" />}
                        />
                    </Grid>
                    <Grid item md={4}>
                        <Button className={classes.button} variant="contained" fullWidth startIcon={<AccountCircleIcon />} onClick={openModalEmpleado}>{empleado.descripcion}</Button>
                    </Grid>

                </Grid>

            </CardContent>
        </Card>

        <Card className={classes.root}>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item md={12} justify="flex-end">
                        <Grid container spacing={2} justify="flex-end">
                            <Grid item md={4} >
                                <Button size="small" disabled={!(tipoVale && farmacia?.id && empleado?.id)} variant="contained" onClick={openModalReporteDiferencias} fullWidth>{translate('invdc.fields.reportDiffDate')}</Button>
                            </Grid>
                            <Grid item md={3} >
                                <Button size="small" disabled={!(tipoVale && farmacia?.id && empleado?.id)} variant="contained" color="primary" onClick={openModalCreate} fullWidth>{translate('invdc.fields.create')}</Button>
                            </Grid>
                        </Grid>
                    </Grid>
                    <Grid item md={12}>
                        {isLoading ? <Loading className={classes.loading}/>
                            : <ListContextProvider value={{
                                data: keyBy(valesList, 'id'),
                                ids: valesList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'ASC' },
                                basePath: '/vouchersmanual',
                                selectedIds: selectedId,
                            }}>
                                <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable} >
                                    <TextField source="numero" label={translate('invdc.fields.noVale')}/>
                                    <TextField source="año" label={translate('invdc.fields.year')}/>
                                    <TextFieldMes source="mes" label={translate('invdc.fields.month')}/>
                                    <DateField source="fecha" label={translate('invdc.fields.date')} options={{ timeZone: 'UTC' }}/>
                                    <NumberField source="valor" label={translate('invdc.fields.valor')} options={{ minimumFractionDigits: 2 }}/>
                                    <TextField source="numeroCuotas" label={translate('invdc.fields.numCuotas')}/>
                                    <TextField source="cuota" label={translate('invdc.fields.cuotaNum')}/>
                                    <BooleanCheckLiq source="liquidacion" label={translate('invdc.fields.xLiquidar')}/>
                                    <TextField source="observaciones" label={translate('invdc.fields.obs')}/>
                                    <BooleanCheck source="activo" label={translate('invdc.fields.active')}/>
                                    <ButtonAcciones/>
                                </Datagrid>
                            </ListContextProvider >}
                    </Grid>
                </Grid>
            </CardContent>
        </Card>

        <DialogEmpeados idEmpresa={idEmpresa} setObject={handleEmpleado} openModal={modalEmpleados} closeModal={() => setModalEmpleados(false)}/>
        <DialogDiferencias title={tituloDiferenciasDialog} dataList={diferenciasList}
            openModal={modalDiferencias} closeModal={() => {
                setModalDiferencias(false);
                setDiferenciasList([]);
            }}/>
        <DialogReporteDiferencias title={translate('invdc.fields.repDiffDates')} farmacia={farmacia?.id} empleado={empleado.id} openModal={modalReporteDiferencias} closeModal={() => setModalReporteDiferencias(false)} vale={vale}/>
        <PDFViewerBASE64 openModal={modalPDFResumen} handleClose={() => setModalPDFResumen(false)} filePdfs={PDFResumen} title={translate('invdc.fields.reporte')}/>
        <PDFViewerBASE64 openModal={modalPDFImprimir} handleClose={() => setModalPDFImprimir(false)} filePdfs={PDFImprimir} title={translate('invdc.fields.reporte')}/>
        <DialogVoucherEdit openModal={modalEditar} closeModal={() => setModalEditar(false)} title={translate('invdc.fields.edit')} object={object} refreshData={cargarDataVales}/>
        <DialogVoucherCreate openModal={modalCreate} closeModal={() => setModalCreate(false)} title={translate('invdc.fields.createVale')} refreshData={cargarDataVales} tipoVale={tipoVale} farmacia={farmacia?.id} empleado={empleado.id} sucursal={idSucursal} empresa={idEmpresa}/>
        <DialogConfirmEdit openModal={modalConfirmEdit} closeModal={() => setModalConfirmEdit(false)} title={translate('invdc.fields.confirm')} object={recordActive} refreshData={cargarDataVales} message={message}/>
    </>;
};

export default VouchersManualList;
