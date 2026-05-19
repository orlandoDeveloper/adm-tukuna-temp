import React, { useEffect, useState } from 'react';
import {
    Datagrid,
    DateField,
    ListContextProvider,
    Loading,
    NumberField,
    TextField,
    useNotify,
    useQuery, useMutation,
    useRefresh,
    useTranslate,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import {
    Button, Card, Grid, TextField as TextFieldMui,
} from '@material-ui/core';
import CardContent from '@material-ui/core/CardContent';

import SaveIcon from '@material-ui/icons/Save';
import GetAppIcon from '@material-ui/icons/GetApp';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { localStates, PagesStates, resultDatDeBaja } from './states';
import HelperTextField from './dialogs/HleperTextItenput';
import DateComponent from '../../shared/DateComponent/DateComponent';
import Confirm from './dialogs/Confirm';
import StringOrNumberToCheckboxField from '../../shared/StringOrNumberToCheckboxField';
import paramsExtension from '../../../tools/paramsExtension';
import { VITAL_CARD_PRC_DIFERENCIAS, VITAL_CARD_PRC_REGISTRAR_VALES } from '../../../api-router/api-router';
import simpleGet from '../../../services/simpleGet';
import HeaderDialog from './dialogs/HeaderDialog';
import DataProvider from '../../../providers/dataProvider';

const EmployeeList = (props) => {
    const refreshPage = useRefresh();
    const translate = useTranslate();
    const notify = useNotify();
    const { query } = props;
    const { showButtonAddEmploye } = props;
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(500);
    const [dataToDetailEmployee, setDataToDetailEmployee] = useState({ param: {} });

    const sucursalId = useSelector((state) => state.dialogBranchCompany.sucursalId);

    const [stateDialog, setStateDialog] = useState(PagesStates.hide);

    const [confirmDialog, setConfirmDialog] = useState(PagesStates.hide);

    const [selectedEmployeeIds, setSelectedEmployeeIds] = useState([]);

    const [selectedEmployeesId, setSelectedEmployeesId] = useState([]);
    const [selectedEmployeesRow, setSelectedEmployeesRow] = useState([]);

    const [selectedEmployeeRowData, setSelectedEmployeeRowData] = useState([]);
    const [employeeParams, setEmployeeParams] = useState({});

    const [dataTemp, setDataTemp] = useState([]);
    const [controlDetail, setControlDetail] = useState('');
    const [pathDiferences, setPathDiferences] = useState('');

    const [responseText, setResponseText] = useState('');

    const [finalData, setFinalData] = useState([]);

    const [isLoadingStatus, setIsLoadingStatus] = useState(false);

    const {
        data, total, loading, error, loaded,
    } = useQuery({
        type: 'getList',
        resource: 'difEmpleados',
        payload: {
            pagination: { page, perPage },
            sort: { field: 'id', order: 'ASC' },
            filter: query,
        },
    });

    useEffect(() => {
        window.console.log('Primer Render');
        if (data === undefined) {
            setDataTemp([]);
            showButtonAddEmploye(false);
            return;
        }
        setDataTemp([...data]);
    }, [data]);

    useEffect(() => {
        if (dataTemp !== []) setStateDialog(PagesStates.hide);
        setSelectedEmployeesId([]);
        setResponseText('');
    }, [props]);
    /* useEffect(() => {
        if (dataTemp === []) props.callback(null);
    }, [dataTemp]); */

    /* const onToggleItem = (rowId) => {
        const isEmployeeSelected = data.findIndex((item) => item === rowId) !== -1;
        if (isEmployeeSelected) {
            setSelectedEmployeeIds([]);
        } else {
            setSelectedEmployeeIds([rowId]);
        }
    }; */

    /* if (loading) {
        return <> <br/> <Card>
            <CardContent><Loading /></CardContent></Card> </>;
    }
    if (error) {
        return <p>ERROR: {error}</p>;
    } */

    if (loaded) {
        showButtonAddEmploye(dataTemp.length > 0);
    }

    const onRowClick = async (rowId) => {
        // setStateDialog(PagesStates.hide);
        const recordSelected = data.findIndex((item) => item === rowId) !== -1;
        if (recordSelected) {
            setSelectedEmployeeIds([]);
            // setStateDialog(PagesStates.hide);
        } else {
            setSelectedEmployeeIds([rowId]);
            // setStateDialog(PagesStates.show);
            const recordS = data.filter((item) => (item.id === rowId))[0];
            const params = { ...query };
            // Se hace el parse porque el back no reconoce los caracteres
            params.empDif = parseInt(rowId, 10);
            params.anio = parseInt(query.anio, 10);
            params.mes = parseInt(query.mes, 10);
            params.corte = parseInt(query.corte, 10);
            params.empleado = parseInt(rowId, 10);
            params.employeeSelected = recordS;
            setSelectedEmployeeRowData(recordS);
            setEmployeeParams(params);
            setDataToDetailEmployee({
                ...dataToDetailEmployee,
                param: {
                    params,
                },
            });
            const url = paramsExtension(VITAL_CARD_PRC_DIFERENCIAS, params);
            setPathDiferences(url);
            await getDiference(url, params.empDif);
            // setDiferenciasF();
            const dataTempEmployedDif = { ...finalData };
        }
    };

    function getDiference(url, empDif) {
        return new Promise((resolve, reject) => simpleGet(url)
            .then((result) => {
                setDataToDetailEmployee(
                    {
                        // empresa: queryParams.empresa,
                        statePage: localStates.loaded,
                        // employeeSelected: queryParams.employeeSelected,
                        empDif,
                        datadifferences: result.diferencias,
                        // farmacia: queryParams.farmacia,
                        totales: {
                            totalRegistrado: result.totalRegistrado,
                            totalRemitido: result.totalRemitido,
                            totalFaltante: result.totalFaltante,
                            totalSobrante: result.totalSobrante,
                        },
                    },
                );
                resolve();
            })
            .catch((error) => {
                reject(error);
            }));
        /* simpleGet(url)
            .then((result) => {

            })
            .catch(() => {
                // setOpenDialog(false);
            })
            .finally(() => {
                // setLocalState(localStates.loaded);
            }); */
    }

    function setDiferenciasF() {
        // if (finalData === undefined) { return; }
        // if (Object.keys(finalData).length === 0) { return; }
        const idEmpleado = employeeParams.empDif;
        const finalDataTemp = { ...finalData };
        // finalDataTemp[idEmpleado].registros = dataToDetailEmployee.datadifferences;
        setFinalData(finalDataTemp);
    }

    const changeStateDialog = (change) => {
        window.console.log('change', change);
        const { statePage } = change;
        if (change.refreshPage) {
            refreshPage();
        }
        // setStateDialog(statePage);
        // setDataToDetailEmployee({ param: {} });
    };

    const style = dataTemp.length > 10 ? {
        display: 'flex',
        flex: '1 1 auto',
        overflowY: 'scroll',
        overflowX: 'hidden',
        height: '450px',
    } : {
        display: 'flex',
        flex: '1 1 auto',
        overflowY: 'scroll',
        overflowX: 'hidden',
        height: 'auto',
    };

    const updateDues = (operation, code) => {
        const index = dataTemp.findIndex((item) => item.codigo === code);
        const auxData = [...dataTemp];
        auxData[index].cuotas = operation === '+' ? auxData[index].cuotas + 1 : auxData[index].cuotas - 1;
        setDataTemp(auxData);
    };

    const CuztomField = (event) => {
        const code = event.record.codigo;
        const dues = event.record.diferencia;
        return <>
            <TextFieldMui label={'Valor Vale'} size="small" InputLabelProps={{ shrink: true }} inputProps={{ readOnly: true }} value={parseFloat(dues).toFixed(2)}/>
        </>;
    };

    const DuesButtons = (props_) => {
        const code = props_.record.codigo;
        const dues = props_.record.cuotas;
        return <>
            <TextFieldMui label="N° Cuotas" size="small"
                variant="filled"
                InputLabelProps={{ shrink: true }}
                type="number"
                InputProps={{ inputProps: { min: '1', step: '1' } }}
                onInput={(e) => {
                    // eslint-disable-next-line radix
                    e.target.value = Math.max(0, parseInt(e.target.value)).toString().slice(0, 3);
                }}
                onChange={(e) => {
                    const { value } = e.target;
                    const index = dataTemp.findIndex((item) => item.codigo === code);
                    const auxData = [...dataTemp];
                    auxData[index].cuotas = value;
                    setDataTemp(auxData);
                }}
                value ={dues} />
        </>;
    };

    const onDateChance = (callback) => {
        console.log('');
    };

    /** @see Metodo para el control de confirmacion de proceso o cancelacion */
    const callbackConfirmDialog = async (callback) => {
        const { name } = callback;
        switch (name) {
        case 'confirm':

            const finalDataArray = [];
            const finalDataSend = [];
            // eslint-disable-next-line no-restricted-syntax
            for (const [key, value] of Object.entries(dataTemp)) {
                if (value.diferencia > 0) {
                    finalDataArray.push(value);
                }
            }
            let recordEmployed = [];
            if (finalDataArray.length > 0) {
                setIsLoadingStatus(true);
                // eslint-disable-next-line no-plusplus
                for (let i = 0; i < finalDataArray.length; i++) {
                    recordEmployed = finalDataArray[i];
                    if (recordEmployed.registros === undefined) {
                        const params = { ...query };
                        params.corte = parseInt(query.corte, 10);
                        params.anio = parseInt(query.anio, 10);
                        params.mes = parseInt(query.mes, 10);
                        params.empDif = recordEmployed.codigo;
                        params.empleado = recordEmployed.codigo;
                        delete params.vale;
                        // delete params.empresa;
                        const url = paramsExtension(VITAL_CARD_PRC_DIFERENCIAS, params);
                        // eslint-disable-next-line no-await-in-loop
                        const dataRegistros = await getDiferenceDetails(url);
                        recordEmployed.registros = dataRegistros.diferencias;
                        recordEmployed.totalFaltante = dataRegistros.totalFaltante;
                        recordEmployed.totalRegistrado = dataRegistros.totalRegistrado;
                        recordEmployed.totalRemitido = dataRegistros.totalRemitido;
                        recordEmployed.totalSobrante = dataRegistros.totalSobrante;
                    }
                    finalDataSend.push(recordEmployed);
                }
                finalDataSend.forEach((item) => {
                    item.registros.forEach((itemR) => {
                        const existe = selectedEmployeesRow.find((record) => record.empleado === item.codigo && record.id === itemR.id) !== undefined;
                        itemR.marca = existe ? 'S' : 'N';
                    });
                });
                try {
                    let textArea = '';
                    // eslint-disable-next-line no-plusplus
                    for (let i = 0; i < finalDataSend.length; i++) {
                        const recordEmployedSend = finalDataSend[i];
                        const params = {
                            empresa: query.empresa,
                            sucursal: sucursalId,
                            farmacia: query.farmacia,
                            tipoVale: parseInt(query.vale, 10),
                            empleado: recordEmployedSend.codigo,
                            totalFaltante: parseFloat(recordEmployedSend.diferencia),
                            totalCuotas: recordEmployedSend.cuotas,
                            // mes: moment().subtract(1, 'months').format('MM'),
                            mes: moment().month() + 1,
                            anio: moment().year(),
                            observaciones: 'VALE AUTOMATICO',
                            diferencias: recordEmployedSend.registros,
                        };
                        // window.console.log('params', params);
                        DataProvider.simplePost(VITAL_CARD_PRC_REGISTRAR_VALES, params)
                            // eslint-disable-next-line no-loop-func
                            .then((result) => {
                                const response = result.json;
                                textArea += `${response.excepcion.mensaje} ;`;
                                setResponseText(textArea);
                            });
                    }
                    notify('Se procesaron vales correctamente', 'success');
                    setConfirmDialog(PagesStates.hide);
                    setDataToDetailEmployee({
                        datadifferences: [],
                        totales: {
                            totalRegistrado: 0,
                            totalRemitido: 0,
                            totalFaltante: 0,
                            totalSobrante: 0,
                        },
                    });
                    setSelectedEmployeeIds([]);
                    setSelectedEmployeesId([]);
                    changeStateDialog({
                        refreshPage: true,
                        statePage: PagesStates.show,
                    });
                    setIsLoadingStatus(false);
                } catch (e) {
                    notify(translate('automaticVales.dialogs.entityNotSaved'), 'error');
                }
            } else { notify('No existen vales para procesar', 'info'); }
            break;
        case 'cancel':
            setConfirmDialog(PagesStates.hide);
            setSelectedEmployeesId([]);
            break;
        default: break;
        }
    };

    /** @see Obtiene diferencias en caliente para el escenario 1 */
    function getDiferenceDetails(url) {
        return new Promise((resolve, reject) => simpleGet(url)
            .then((result) => {
                resolve(result);
            })
            .catch((error) => {
                reject(error);
            }));
    }

    const onToggleItem = (id) => {
        const isEmployeesSelected = selectedEmployeesId.findIndex((employee) => employee === id) !== -1;
        if (isEmployeesSelected) {
            const employee = selectedEmployeesId.filter((item) => item !== id);
            const employeeRow = selectedEmployeesRow.filter((item) => item.id !== id);
            setSelectedEmployeesId(employee);
            setSelectedEmployeesRow(employeeRow);
        } else {
            // Agrega un elemento a un array...
            const selectRow = dataToDetailEmployee.datadifferences.find((item) => item.id === id);
            window.console.log('employee', selectRow);
            // window.console.log('employeeRow', employeeRow);
            setSelectedEmployeesId((prvstate) => [...prvstate, id]);
            setSelectedEmployeesRow((prvstate) => [...prvstate, selectRow]);
        }
    };

    useEffect(() => {
        if (dataToDetailEmployee.datadifferences !== undefined) {
            const dataToSend = dataToDetailEmployee.datadifferences.filter(filterIncludes);
            const totalFaltante = dataToSend.reduce((prev, cur) => prev + cur.faltante, 0);
            const valor = (dataToDetailEmployee.totales.totalFaltante - totalFaltante).toFixed(2);
            callBackResta(valor, dataToDetailEmployee.empDif);
        }
    }, [selectedEmployeesId]);

    const callBackResta = (valor, id) => {
        if (id !== undefined) {
            const index = dataTemp.findIndex((item) => item.codigo === id);
            const auxData = [...dataTemp];
            auxData[index].diferencia = parseFloat(valor.toString()).toFixed(2);
            setDataTemp(auxData);
        }
    };

    function filterIncludes(allDifferences) {
        return selectedEmployeesId.includes(allDifferences.id);
    }

    const sendShotDown = () => {
        const dataToSend = dataToDetailEmployee.datadifferences.filter(filterIncludes);
        dataToSend.forEach((diferencia) => {
            diferencia.marca = 'S';
        });
        const params = {};
        // Se establece manualmente el codigo del proveedor
        params.data = dataToSend;
        window.console.log('pageSate', dataToDetailEmployee.empDif);
        DataProvider.create('darDeBaja', params).then((result) => {
            const response = result.json;
            if (response.excepcion.id === resultDatDeBaja.ok.id
                && response.excepcion.nivel === resultDatDeBaja.ok.nivel) {
                notify('Diferencia dada de baja correctamente', 'success');
                setSelectedEmployeesId([]);
                setDataToDetailEmployee([]);
                getDiference(pathDiferences, dataToDetailEmployee.empDif);
                changeStateDialog({
                    refreshPage: false,
                    statePage: PagesStates.hide,
                });
            }
            if (response.excepcion.id === resultDatDeBaja.error.id
                && response.excepcion.nivel === resultDatDeBaja.error.nivel) {
                notify(translate('automaticVales.dialogs.entityNotSaved'), 'error');
            }
        });
    };

    const changePageState = (stateDiaalog) => {
        window.console.log('pageSate', stateDiaalog);
        window.console.log('employeeParams', employeeParams);
        const { refresh } = stateDiaalog;
        const { statePage } = stateDiaalog;
        if (refresh) {
            setSelectedEmployeesId([]);
            getDiference(pathDiferences, dataToDetailEmployee.empDif);
        }
        // setStatePageLocal(statePage);
        changeStateDialog({
            refreshPage: true,
            statePage: PagesStates.show,
        });
    };

    return (
        <>
            <Confirm statePatge={confirmDialog} isLoading={isLoadingStatus} callbackConfirmDialog={callbackConfirmDialog}/>
            <br/>
            <Card>
                <CardContent>
                    {/* <div style={ !dataTemp.length ? null : style }> */}
                    <div style={ dataTemp.length > 0
                        ? {
                            flex: '1 1 auto',
                            overflowY: 'scroll',
                            overflowX: 'hidden',
                            height: '305px',
                        } : null}>
                        <ListContextProvider value={{
                            data: keyBy(dataTemp, 'id'), // KeyBy generate a dictionary as {<id>: {id: <id>, ...}}
                            ids: dataTemp.map((item) => item.id),
                            currentSort: { field: 'id', order: 'ASC' },
                            basePath: '/automatic-vales',
                            selectedIds: selectedEmployeeIds,
                            total,
                            loading,
                            page,
                            perPage,
                            setPage,
                            setPerPage,
                            loaded,
                        }}>
                            {/* rowClick={onRowClick} */}
                            <Datagrid hasBulkActions={true} onToggleItem={onRowClick} onSelect={(e) => undefined}>
                                <TextField source="codigo" label={translate('automaticVales.selectionView.code')} sortable={false}/>
                                <TextField source="descripcion" label={translate('automaticVales.selectionView.employeeName')} sortable={false}/>
                                {/* <TextField source="diferencia" label={translate('automaticVales.selectionView.valueVale')} sortable={false}/> */}
                                {/* <TextField source="cuotas" label={translate('automaticVales.selectionView.quote')} /> */}
                                <CuztomField/>
                                <DuesButtons/>
                            </Datagrid>
                        </ListContextProvider>
                        {/* </div> */}
                    </div>
                </CardContent>
            </Card>
            <br/>
            <Card>
                <CardContent>
                    {selectedEmployeeRowData?.id ? <>
                        <HeaderDialog
                            totales={{
                                totalRegistrado: dataToDetailEmployee.totales?.totalRegistrado,
                                totalRemitido: dataToDetailEmployee.totales?.totalRemitido,
                                totalSobrante: dataToDetailEmployee.totales?.totalSobrante,
                                totalFaltante: dataToDetailEmployee.totales?.totalFaltante,
                            }}
                            empleado={selectedEmployeeRowData}
                            diffId={employeeParams.empDif}
                            changePageState={changePageState}
                            pharmacy={employeeParams.farmacia}
                            corte={ query.corte}
                            mescorte={query.mes}
                            aniocorte={query.anio}
                        /></> : null}
                    <ListContextProvider value={{
                        data: keyBy(dataToDetailEmployee.datadifferences, 'id'), // KeyBy generate a dictionary as {<id>: {id: <id>, ...}}
                        ids: dataToDetailEmployee.datadifferences?.map((item) => item.id),
                        currentSort: { field: 'fecha', order: 'ASC' },
                        basePath: '/automatic-vales',
                        selectedIds: selectedEmployeesId,
                    }}
                    >
                        <Datagrid hasBulkActions={true} onToggleItem={onToggleItem} >
                            <DateField source="fecha" options={{ timeZone: 'UTC', format: 'dd-MM-yyyy' }} label={translate('automaticVales.selectionView.date')}/>
                            <StringOrNumberToCheckboxField canBeClicked={false} source={'manual'} canBeSent={false} label={translate('automaticVales.selectionView.manual')} />
                            <TextField source="observaciones" label={translate('automaticVales.selectionView.observation')} />
                            <NumberField source="registrado" options={{ maximumFractionDigits: 2 }} label={translate('automaticVales.selectionView.registered')} />
                            <NumberField source="remitido" options={{ maximumFractionDigits: 2 }} label={translate('automaticVales.selectionView.remited')} />
                            <NumberField source="sobrante" options={{ maximumFractionDigits: 2 }} label={translate('automaticVales.selectionView.sobrante')} />
                            <NumberField source="faltante" options={{ maximumFractionDigits: 2 }} label={translate('automaticVales.selectionView.pending')} />
                        </Datagrid>
                    </ListContextProvider >
                    {/* { */}
                    {/*    stateDialog === PagesStates.show */}
                    {/*        ? <DetailEmployeeVales */}
                    {/*            dataTempEmployee ={dataTemp} */}
                    {/*            changeStateDialog={changeStateDialog} */}
                    {/*            stateDialog={stateDialog} */}
                    {/*            queryParams={dataToDetailEmployee} */}
                    {/*            callBackResta={testCallback} */}
                    {/*            corte={parseInt(query.corte, 10)} */}
                    {/*            mes={parseInt(query.mes, 10)} */}
                    {/*            uuidController={props.uuid} */}
                    {/*        /> */}
                    {/*        : null */}
                    {/* } */}
                </CardContent>
            </Card>
            <br/>
            <Card>
                <CardContent>
                    <Grid container spacing={2}>
                        <Grid item={true} md={2} sm={6}>
                            <DateComponent
                                label={translate('automaticVales.selectionView.date')}
                                fullWidth={false}
                                propertyName= {translate('automaticVales.selectionView.date')}
                                variant={'outlined'}
                                isRequired={false}
                                defaultValue={true}
                                onDateChance={onDateChance}
                            />
                            {/* <HelperTextField isRequired={true} propertyName={'value'} label={translate('automaticVales.selectionView.valueVale')} type={'text'} */}
                            {/*    callback={onDateChance} value={valusValue} variant={'outline'} /> */}
                        </Grid>
                        <Grid item={true} md={2} sm={6} style={{ paddingTop: '15px' }} >
                            <Button
                                style={{ justifyContent: 'center' }}
                                variant="contained"
                                color="primary"
                                size="large"
                                // disabled={ !ccansubmit}
                                startIcon={<SaveIcon/>}

                                onClick={(e) => {
                                    // eslint-disable-next-line no-unused-expressions
                                    !dataTemp.length ? notify('No existen empleados para procesar', 'warning') : setConfirmDialog(PagesStates.show);
                                }}
                            >{translate('automaticVales.dialogs.registerVale')}
                            </Button>
                        </Grid>
                        <Grid item={true} md={2} sm={6} style={{ paddingTop: '15px' }}>
                            <Button
                                variant="contained"
                                color="default"
                                size="large"
                                startIcon={<GetAppIcon/>}
                                disabled={!selectedEmployeesId.length}
                                onClick={sendShotDown}
                            >
                                {translate('automaticVales.dialogs.shotDown')}
                            </Button>
                        </Grid>
                        <Grid item={true} md={6} sm={6} >
                        </Grid>
                        <Grid item={true} md={12} >
                            <HelperTextField isRequired={true} fullWidth={true} propertyName={'value'} label="Bitacora de resultados Registro/Vales" type={'text'}
                                callback={onDateChance} value={responseText} variant={'outline'} />
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </>
    );
};
export default EmployeeList;
