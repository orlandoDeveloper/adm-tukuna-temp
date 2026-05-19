import React, { useEffect, useState } from 'react';
import keyBy from 'lodash/keyBy';
import {
    Datagrid, DateField, ListContextProvider, Loading, NumberField, TextField, useNotify, useTranslate,
} from 'react-admin';
import {
    Dialog, DialogActions, DialogContent, Grid,
} from '@material-ui/core';
import Button from '@material-ui/core/Button';
import SaveIcon from '@material-ui/icons/Save';
import GetAppIcon from '@material-ui/icons/GetApp';
import { useSelector } from 'react-redux';
import moment from 'moment';
import DateComponent from '../../../shared/DateComponent/DateComponent';
import StringOrNumberToCheckboxField from '../../../shared/StringOrNumberToCheckboxField';
import {
    localStates, PagesStates, resultDatDeBaja, resultRegistrarVales,
} from '../states';
import DataProvider from '../../../../providers/dataProvider';
import paramsExtension from '../../../../tools/paramsExtension';
import { VITAL_CARD_PRC_DIFERENCIAS, VITAL_CARD_PRC_REGISTRAR_VALES } from '../../../../api-router/api-router';
import simpleGet from '../../../../services/simpleGet';

import Confirm from './Confirm';
import HelperTextField from './HleperTextItenput';
import HeaderDialog from './HeaderDialog';

const DetailEmployeeVales = (props) => {
    const translate = useTranslate();
    const notify = useNotify();
    const queryParams = props.queryParams.param.params;
    const { stateDialog, callBackResta } = props;
    const { changeStateDialog } = props;
    const { dataTempEmployee } = props;

    // const [statePageLocal, setStatePageLocal] = useState(stateDialog);

    // const { uuidController } = props;
    const [dataToDetailEmployee, setDataToDetailEmployee] = useState({});
    const sucursalId = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const [selectedEmployeesId, setSelectedEmployeesId] = useState([]);
    const [pathDiferences, setPathDiferences] = useState('');
    const [valusValue, setValusValue] = useState(null);
    //
    const [ccansubmit, setCcansubmit] = useState(PagesStates.canSumbit);
    const [responseText, setResponseText] = useState('');
    // const [controlDetail, setControlDetail] = useState('');

    // TODO: Data a enviar
    const [finalData, setFinalData] = useState({});
    const [selectedEmployeesRow, setSelectedEmployeesRow] = useState([]);
    if (queryParams === undefined) {
        return <></>;
    }

    useEffect(() => {
        if (queryParams?.empresa) {
            setDataToDetailEmployee(
                {
                    empresa: queryParams.empresa,
                    statePage: localStates.loading,
                    employeeSelected: queryParams.employeeSelected,
                    empDif: queryParams.empDif,
                    farmacia: queryParams.farmacia,
                    datadifferences: [],
                    totales: {
                        totalRegistrado: 0,
                        totalRemitido: 0,
                        totalFaltante: 0,
                        totalSobrante: 0,
                    },
                },
            );
            const query = { ...queryParams };
            delete query.employeeSelected;
            const url = paramsExtension(VITAL_CARD_PRC_DIFERENCIAS, query);
            setPathDiferences(url);
            // setValusValue(queryParams.employeeSelected.diferencia);
            getDiference(url);
        }
        const dataTempEmployedDif = { ...finalData };
        dataTempEmployee.map((item) => {
            if (item.codigo in dataTempEmployedDif) {
                dataTempEmployedDif[item.codigo].cuotas = item.cuotas;
                dataTempEmployedDif[item.codigo].diferencia = item.diferencia;
            } else {
                dataTempEmployedDif[item.codigo] = item;
            }
            return undefined;
        });
        setFinalData(dataTempEmployedDif);
        setResponseText('');
    }, [props]);

    useEffect(() => {
        if (finalData === undefined) { return; }
        if (Object.keys(finalData).length === 0) { return; }
        const idEmpleado = queryParams.empDif;
        const finalDataTemp = { ...finalData };
        finalDataTemp[idEmpleado].registros = dataToDetailEmployee.datadifferences;
        setFinalData(finalDataTemp);
    }, [dataToDetailEmployee]);

    /* useEffect(() => {

    }, [finalData]); */

    useEffect(() => {
        if (dataToDetailEmployee.datadifferences !== undefined) {
            const dataToSend = dataToDetailEmployee.datadifferences.filter(filterIncludes);
            const totalFaltante = dataToSend.reduce((prev, cur) => prev + cur.faltante, 0);
            const valor = (dataToDetailEmployee.totales.totalFaltante - totalFaltante).toFixed(2);
            if (valor > 0) {
                setCcansubmit(PagesStates.canSumbit);
            } else {
                setCcansubmit(PagesStates.canNotSumbit);
            }
            setValusValue(valor);
            callBackResta(valor, dataToDetailEmployee.empDif);
        }
    }, [selectedEmployeesId]);

    if (!queryParams?.empresa) {
        return <></>;
    }

    const onModalClose = () => {
        setSelectedEmployeesId([]);
        setDataToDetailEmployee([]);
        changeStateDialog({
            refreshPage: false,
            statePage: PagesStates.hide,
        });
    };

    function filterIncludes(allDifferences) {
        return selectedEmployeesId.includes(allDifferences.id);
    }

    /**
     *
     * @param url endpoint para obtener el detalle de diferencias de un empleado.
     * Se envia la url porque no realiza el primer render  correctamente
     * No se controla correctamente // Cambiar a useEffect ..??
     */
    function getDiference(url) {
        simpleGet(url)
            .then((result) => {
                setDataToDetailEmployee(
                    {
                        empresa: queryParams.empresa,
                        statePage: localStates.loaded,
                        employeeSelected: queryParams.employeeSelected,
                        empDif: queryParams.empDif,
                        datadifferences: result.diferencias,
                        farmacia: queryParams.farmacia,
                        totales: {
                            totalRegistrado: result.totalRegistrado,
                            totalRemitido: result.totalRemitido,
                            totalFaltante: result.totalFaltante,
                            totalSobrante: result.totalSobrante,
                        },
                    },
                );
            })
            .catch(() => {
                // setOpenDialog(false);
            })
            .finally(() => {
                // setLocalState(localStates.loaded);
            });
    }

    /**
     *
     * @param url endpoint para obtener el detalle de diferencias de un empleado.
     * Se envia la url porque no realiza el primer render  correctamente
     * No se controla correctamente // Cambiar a useEffect ..??
     */
    function getDiferenceDetails(url) {
        return new Promise((resolve, reject) => simpleGet(url)
            .then((result) => {
                resolve(result.diferencias);
            })
            .catch((error) => {
                reject(error);
            }));
    }

    const sendShotDown = () => {
        const dataToSend = dataToDetailEmployee.datadifferences.filter(filterIncludes);
        dataToSend.forEach((diferencia) => {
            diferencia.marca = 'S';
        });
        const params = {};
        // Se establece manualmente el codigo del proveedor
        params.data = dataToSend;
        DataProvider.create('darDeBaja', params).then((result) => {
            const response = result.json;
            if (response.excepcion.id === resultDatDeBaja.ok.id
                && response.excepcion.nivel === resultDatDeBaja.ok.nivel) {
                notify('Diferencia dada de baja correctamente', 'success');
                setSelectedEmployeesId([]);
                setDataToDetailEmployee([]);
                getDiference(pathDiferences);
                /* changeStateDialog({
                    refreshPage: false,
                    statePage: PagesStates.hide,
                }); */
            }
            if (response.excepcion.id === resultDatDeBaja.error.id
                && response.excepcion.nivel === resultDatDeBaja.error.nivel) {
                notify(translate('automaticVales.dialogs.entityNotSaved'), 'error');
            }
        });
    };

    const sendVales = () => {
        setConfirmDialog(PagesStates.show);
    };

    const onDateChance = (callback) => {
        console.log({ callback });
    };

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
            setSelectedEmployeesId((prvstate) => [...prvstate, id]);
            setSelectedEmployeesRow((prvstate) => [...prvstate, selectRow]);
        }
    };

    const changePageState = (stateDiaalog) => {
        const { refresh } = stateDiaalog;
        const { statePage } = stateDiaalog;
        if (refresh) {
            getDiference(pathDiferences);
        }
        // setStatePageLocal(statePage);
        changeStateDialog({
            refreshPage: true,
            statePage: PagesStates.show,
        });
    };

    const ListComponent = <ListContextProvider value={{
        data: keyBy(dataToDetailEmployee.datadifferences, 'id'), // KeyBy generate a dictionary as {<id>: {id: <id>, ...}}
        ids: dataToDetailEmployee.datadifferences?.map((item) => item.id),
        currentSort: { field: 'fecha', order: 'ASC' },
        basePath: '/automatic-vales',
        selectedIds: selectedEmployeesId,
    }}
    >
        <Datagrid hasBulkActions={true}
            onToggleItem={onToggleItem} >
            <DateField source="fecha" options={{ timeZone: 'UTC', format: 'dd-MM-yyyy' }} label={translate('automaticVales.selectionView.date')}/>
            <StringOrNumberToCheckboxField canBeClicked={false} source={'manual'} canBeSent={false} label={translate('automaticVales.selectionView.manual')} />
            <TextField source="observaciones" label={translate('automaticVales.selectionView.observation')} />
            <NumberField source="registrado" label={translate('automaticVales.selectionView.registered')} />
            <NumberField source="remitido" label={translate('automaticVales.selectionView.remited')} />
            <NumberField source="sobrante" label={translate('automaticVales.selectionView.sobrante')} />
            <NumberField source="faltante" label={translate('automaticVales.selectionView.pending')} />
        </Datagrid>
    </ListContextProvider>;

    const Diealog = <DialogContent dividers>
        <div style={{
            height: '100%',
            width: '100%',
        }}>
            {dataToDetailEmployee.datadifferences?.length
                ? ListComponent : null}
        </div>
    </DialogContent>;

    const callbackConfirmDialog = async (callback) => {
        const { name } = callback;
        switch (name) {
        case 'confirm':
            const { values } = callback;
            const { observation } = values;
            const finalDataArray = [];
            // eslint-disable-next-line no-restricted-syntax
            for (const [key, value] of Object.entries(finalData)) {
                if (value.diferencia > 0) {
                    finalDataArray.push(value);
                }
            }
            if (finalDataArray.length > 0) {
            // eslint-disable-next-line no-plusplus
                for (let i = 0; i < finalDataArray.length; i++) {
                    const recordEmployed = finalDataArray[i];
                    if (recordEmployed.registros === undefined) {
                        queryParams.empDif = recordEmployed.codigo;
                        queryParams.empleado = recordEmployed.codigo;
                        const query = { ...queryParams };
                        delete query.employeeSelected;
                        const url = paramsExtension(VITAL_CARD_PRC_DIFERENCIAS, query);
                        // eslint-disable-next-line no-await-in-loop
                        const registros = await getDiferenceDetails(url);
                        recordEmployed.registros = registros;
                    }
                }
                finalDataArray.forEach((item) => {
                    item.registros.forEach((itemR) => {
                        const existe = selectedEmployeesRow.find((record) => record.empleado === item.codigo && record.id === itemR.id) !== undefined;
                        itemR.marca = existe ? 'S' : 'N';
                    });
                });
                try {
                    let textArea = '';
                    // eslint-disable-next-line no-plusplus
                    for (let i = 0; i < finalDataArray.length; i++) {
                        const recordEmployed = finalDataArray[i];
                        const params = {
                            empresa: dataToDetailEmployee.empresa,
                            farmacia: dataToDetailEmployee.farmacia,
                            empleado: recordEmployed.codigo,
                            sucursal: sucursalId,
                            // mes: moment().subtract(1, 'months').format('MM'),
                            mes: moment().month() + 1,
                            anio: moment().year(),
                            tipoVale: queryParams.vale,
                            diferencias: recordEmployed.registros,
                            totalFaltante: recordEmployed.diferencia,
                            observaciones: 'VALE AUTOMATICO',
                            totalCuotas: recordEmployed.cuotas,
                        };
                        // eslint-disable-next-line no-loop-func
                        DataProvider.simplePost(VITAL_CARD_PRC_REGISTRAR_VALES, params).then((result) => {
                            const response = result.json;
                            textArea += `${response.excepcion.mensaje} ;`;
                            setResponseText(textArea);
                            // setResponseText(response.excepcion.mensaje);
                        /* if (response.excepcion.id === resultRegistrarVales.ok.id
                    && response.excepcion.nivel === resultRegistrarVales.ok.nivel) {

                        }
                        if (response.excepcion.id === resultRegistrarVales.error.id
                    && response.excepcion.nivel === resultRegistrarVales.error.nivel) {

                        } */
                        });
                    }
                    notify('Se procesaron vales correctamente', 'success');
                    // setConfirmDialog(PagesStates.hide);
                    getDiference(pathDiferences);
                /* changePageState({
                    refresh: true,
                    statePage: PagesStates.hide,
                }); */
                } catch (e) {
                    notify(translate('automaticVales.dialogs.entityNotSaved'), 'error');
                }
            } else {
                notify(translate('automaticVales.dialogs.ennttyEmpty'), 'info');
                setConfirmDialog(PagesStates.hide);
            }
            break;
        case 'cancel':
            setConfirmDialog(PagesStates.hide);
            break;
        default: break;
        }
    };

    const draw = () => {
        let optionToDraw;
        switch (dataToDetailEmployee.statePage) {
        case localStates.loading:
            optionToDraw = <Loading/>;
            break;
        case localStates.loaded:
            optionToDraw = Diealog;
            break;
        default: optionToDraw = null;
            break;
        }
        return optionToDraw;
    };

    const actions = <> <br/> <Grid container spacing={2}>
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
                onClick={sendVales}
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
    </>;

    const onKeyUp = (e) => {
        if (e.keyCode === 27) {
            changeStateDialog({
                refreshPage: false,
                statePage: PagesStates.hide,
            });
        }
    };

    return (
        <>
            {queryParams.employeeSelected?.id
                ? <>
                    <HeaderDialog
                        totales={{
                            totalRegistrado: dataToDetailEmployee.totales?.totalRegistrado,
                            totalRemitido: dataToDetailEmployee.totales?.totalRemitido,
                            totalSobrante: dataToDetailEmployee.totales?.totalSobrante,
                            totalFaltante: dataToDetailEmployee.totales?.totalFaltante,
                        }}
                        empleado={queryParams.employeeSelected}
                        diffId={dataToDetailEmployee.diffId}
                        changePageState={changePageState}
                        pharmacy={dataToDetailEmployee.farmacia}
                        corte={ props.corte}
                        mescorte={props.mes}
                    />
                    <br/>
                    {
                        draw()
                    }
                </> : null
            }
        </>
    );
};

export default DetailEmployeeVales;
