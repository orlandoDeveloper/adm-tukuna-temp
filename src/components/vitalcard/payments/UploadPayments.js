/**
 * Propouse: Funcionalidad para carga de archivos VCT
 */
import React, { useEffect, useState } from 'react';
import {
    Button,
    Card,
    CardActions,
    CardContent,
    CardHeader, Chip,
    CircularProgress,
    Grid,
    TextField,
} from '@material-ui/core';
import {
    BooleanField, TextField as TextFieldRa,
    Datagrid, DateField,
    FileField, FileInput, List, ListContextProvider, SimpleForm, useNotify, useRecordContext, useTranslate,
} from 'react-admin';
import AssignmentTurnedInIcon from '@material-ui/icons/AssignmentTurnedIn';
import AssessmentIcon from '@material-ui/icons/Assessment';
import PublishIcon from '@material-ui/icons/Publish';
import WarningIcon from '@material-ui/icons/Warning';
import ErrorIcon from '@material-ui/icons/Error';
import CheckCircleIcon from '@material-ui/icons/CheckCircle';
import { useDispatch, useSelector } from 'react-redux';
import keyBy from 'lodash/keyBy';
import { makeStyles } from '@material-ui/core/styles';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
import PictureAsPdfIcon from '@material-ui/icons/PictureAsPdf';
import moment from 'moment';
import {
    FileExtensions, FileStatus, ResponseStatus, SendStatus,
} from './ComponentStates';
import {
    VITAL_CARD_PRC_EXPORT_REPORT,
    VITAL_CARD_PRC_IN_ARCH_PROCESS,
    VITAL_CARD_PRC_IN_ARCH_VALIDATE,
    VITAL_CARD_REPORT_STATEMENT_API,
} from '../../../api-router/api-router';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
// import { fireEvent } from '@testing-library/react';

function getBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        console.log(file instanceof Blob);
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
    });
}

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(1),
    },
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
const UploadPayments = (props) => {
    const translate = useTranslate();
    const notify = useNotify();
    const dispatch = useDispatch();
    const classes = useStyles();
    const user = JSON.parse(localStorage.getItem('user'));
    const [fileStatus, setFileStatus] = useState(FileStatus.unSelected);
    const [serviceState, setServiceState] = useState(SendStatus.noUploading);
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const [message, setMessage] = useState('');
    const [file, setFile] = useState([]);
    const [responseValidate, setResponseValidate] = useState([]);
    const [dataErrores, setDataErrores] = useState([]);
    const [isButtonValidate, setIsButtonValidate] = useState(false);
    const [isButtonProcesar, setIsButtonProcesar] = useState(false);
    const [isButtonReporteG, setIsButtonReporteG] = useState(false);
    const [isLoadingReimpresion, setIsLoadingReimpresion] = useState(false);
    const [isLoadingImpresionGeneral, setIsLoadingImpresionGeneral] = useState(false);
    const selectOthers = (event) => {
        console.log('E', event);
        if (event !== null) {
            setFileStatus(FileStatus.selected);
        }
        if (event.length === 0) {
            setResponseValidate([]);
            setIsButtonValidate(false);
            setIsButtonProcesar(false);
        } else {
            setFile(event);
            setIsButtonValidate(true);
        }
        // event.forEach((x) => {
        //     // eslint-disable-next-line no-restricted-syntax
        //     for (const auxFile of file) {
        //         console.log('F->', x.name);
        //         // if (auxFile.name === auxEevent.name) setFile(event);
        //         // else notify('Archivos ya seleccionados', notifyLevel.ERROR);
        //     }
        // });
        // // eslint-disable-next-line no-restricted-syntax
        // for (const auxEevent of event) {
        //     // eslint-disable-next-line no-restricted-syntax
        //     for (const auxFile of file) {
        //         if (auxFile.name === auxEevent.name)
        //         else notify('Archivos ya seleccionados', notifyLevel.ERROR);
        //     }
        // }
    };
    const onClickValidate = async () => {
        if (file === null) {
            return;
        }
        setServiceState(SendStatus.uploading);
        const dataR = [];
        // eslint-disable-next-line no-restricted-syntax
        for (const dataFiles of file) {
            // eslint-disable-next-line no-loop-func,no-await-in-loop
            await getBase64(dataFiles).then((result) => {
                dataR.push(
                    {
                        archivo: {
                            nombre: dataFiles.name.split('.')[0],
                            contenido: result.split(',')[1],
                        },
                        empresa: idEmpresa,
                    },
                );
            });
        }
        fetch(`${VITAL_CARD_PRC_IN_ARCH_VALIDATE}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                accept: '*/* ',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(dataR),
        }).then((response) => {
            if (!response.ok) throw Error(response.statusText);
            return response.json();
        }).then((json) => {
            let cont = 1;
            const auxJson = json.map((x) => {
                const returnData = {};
                const auxX = { ...x };
                // eslint-disable-next-line no-plusplus
                returnData.id = cont++;
                returnData.archivoNombre = auxX.excepcion.archivoNombre;
                returnData.mensaje = auxX.excepcion.mensaje;
                returnData.nivel = auxX.excepcion.nivel;
                returnData.errores = auxX.excepcion.errores;
                returnData.procesados = auxX.excepcion.procesados;
                return returnData;
            });

            setResponseValidate(auxJson);
            const countProcesar = json.filter((x) => x.excepcion.nivel === levelErrors.ERROR);
            if (countProcesar.length > 0) setFileStatus(FileStatus.selected);
            else { setIsButtonValidate(false); setIsButtonProcesar(true); }
            /* if (json.excepcion.nivel === levelErrors.INFO) {
                const label = translate('payments.mensaje.validacion');
                setMessage(`${label}${json.excepcion.mensaje}`);
                setFileStatus(FileStatus.validated);
            } else if (json.excepcion?.nivel === ResponseStatus.ERROR) {
                setMessage(`${json?.excepcion.mensaje}`);
                setFileStatus(FileStatus.errorProcessed);
            } */
        })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setServiceState(SendStatus.noUploading);
            });
    };

    const onProcess = async () => {
        if (file === null) {
            return;
        }
        setServiceState(SendStatus.uploading);
        // let dataSend = [];
        // requestBody.empresa = idEmpresa;
        // requestBody.sucursal = idSucursal;
        const requestBody = [];
        // eslint-disable-next-line no-restricted-syntax
        for (const dataFiles of file) {
            // eslint-disable-next-line no-loop-func,no-await-in-loop
            await getBase64(dataFiles).then((result) => {
                requestBody.push(
                    {
                        archivo: {
                            nombre: dataFiles.name.split('.')[0],
                            contenido: result.split(',')[1],
                        },
                        empresa: idEmpresa,
                        sucursal: idSucursal,
                    },
                );
            });
        }
        fetch(`${VITAL_CARD_PRC_IN_ARCH_PROCESS}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                accept: '*/* ',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(requestBody),
        }).then((response) => {
            if (!response.ok) throw Error(response.statusText);
            return response.json();
        }).then((json) => {
            let cont = 1;
            const auxJson = json.map((x) => {
                const returnData = {};
                const auxX = { ...x };
                // eslint-disable-next-line no-plusplus
                returnData.id = cont++;
                returnData.archivoNombre = auxX.excepcion.archivoNombre;
                returnData.mensaje = auxX.excepcion.mensaje;
                returnData.nivel = auxX.excepcion.nivel;
                returnData.errores = auxX.excepcion.errores;
                returnData.procesados = auxX.excepcion.procesados;
                return returnData;
            });
            setResponseValidate(auxJson);
            setIsButtonReporteG(true);
            /* if (json.excepcion.nivel === levelErrors.INFO) {
                setMessage(`${json.excepcion.id}`);
                setFileStatus(FileStatus.processed);
            } else if (json.excepcion?.nivel === ResponseStatus.ERROR) {
                setMessage(`${json?.excepcion.mensaje}`);
                setFileStatus(FileStatus.errorProcessed);
            } */
        }).catch((error) => {
            notify('Error inesperado en el servidor', notifyLevel.ERROR);
        })
            .finally(() => {
                setServiceState(SendStatus.noUploading);
            });
        /* .then((response) => response.json()
            .then((text) => {
            })); */
    };

    const onSelectBusinessAndSucursal = () => {
        dispatch(setShowModalEmpreSucur(false));
    };
    const iconSelected = serviceState ? <CircularProgress size={'24px'} color={'inherit'} />
        : <AssignmentTurnedInIcon />;
    const iconValidated = serviceState ? <CircularProgress size={'24px'} color={'inherit'} />
        : <PublishIcon />;

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    const MyExpandedRow = () => {
        const record = useRecordContext();
        if (!record) return '';
        return <div>Hello from {record.id}</div>;
    };
    const TextFieldStatus = (props) => {
        const { record } = props;
        if (record === undefined) {
            return <Chip size="small" label={''}/>;
        }
        // console.log('R->', record.errores.length);
        // eslint-disable-next-line default-case
        switch (record.nivel) {
        case 'INFO': return record.errores.length === 0 ? <Chip size="small" variant="outlined" color={'primary'} className={classes.chip} label={'VALIDO'} />
            : <Chip size="small" label={'VALIDO CON ERRORES'} color="secondary" style={{ background: 'red' }} className={classes.chip}/>;
        case 'WARN': return <Chip size="small" label={'REVISION'} />;
        case 'ERROR': return <Chip size="small" label={'FALLA LECTURA'} color="secondary" style={{ background: 'red' }} className={classes.chip}/>;
        default: return <Chip size="small" label={''}/>;
        }
    };

    useEffect(() => (() => {
        if (FileStatus.unSelected === fileStatus) { setIsButtonValidate(false); } else { setIsButtonValidate(true); }
    }), [fileStatus]);

    const exportExcelErrors1 = (resource) => {
        const fileType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
        const dataExportar = [];
        const cabezeras = [
            'LineaError',
        ];
        // TODO: Se cambia data seleccionada x data completa para ser exportada
        const selectedData = [];
        // eslint-disable-next-line no-plusplus
        for (let i = 0; i < resource.length; i++) {
            const item = {
                LineaError: resource[i].linea,
            };
            selectedData.push(item);
        }
        dataExportar.push(...selectedData);
        const ws = XLSX.utils.json_to_sheet(dataExportar, { header: cabezeras });
        const wb = { Sheets: { data: ws }, SheetNames: ['data'] };
        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: fileType });
        FileSaver.saveAs(data, `ErrorProceso${new Date().getTime()}.xlsx`);
    };

    const exportExcelErrors = (nameFile, resource, type) => {
        let id;
        // eslint-disable-next-line default-case
        switch (type) {
        case 0:
            id = resource.map((x) => x.procesados).filter((e) => e !== null).toString(); // .concat(',', resource.map((x) => x.errores.map((y) => y.codigo)).toString()); // .concat(',', resource.errores.map((e) => e.codigo).toString());
            setIsLoadingImpresionGeneral(true);
            break;
        case 1: id = resource;
            setIsLoadingReimpresion(true);
            break;
        case 2: id = resource.map((x, y) => x.codigo).toString();
            setIsLoadingReimpresion(true);
            break;
        }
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
                const separator = '-';
                const blob = base64ToBlob(base64Response, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', type);
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `${nameFile + separator + moment().format().toString()}  .xlsx`;
                link.click();
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            });
    };

    function base64ToBlob(base64, type = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', typer) {
        const binStr = atob(base64);
        const len = binStr.length;
        const arr = new Uint8Array(len);
        // eslint-disable-next-line no-plusplus
        for (let i = 0; i < len; i++) {
            arr[i] = binStr.charCodeAt(i);
        }
        if (typer === 1 || typer === 2) setIsLoadingReimpresion(false);
        else setIsLoadingImpresionGeneral(false);
        return new Blob([arr], { type });
    }
    const ButtonFieldProcces = ({ source, record }) => (
        record.procesados !== null
            ? <Button
                variant="contained"
                color="primary"
                style={{ textTransform: 'none' }}
                onClick={() => {
                    exportExcelErrors(`Reporte_procesados_${record.archivoNombre}`, record.procesados, 1);
                }}
                disabled={isLoadingReimpresion}
                startIcon={isLoadingReimpresion ? <CircularProgress size={'24px'} /> : <AssessmentIcon />}
            >
                {translate('payments.reportP')}
            </Button>
            : null
    );
    const ButtonFieldReject = ({ source, record }) => (
        // record.errores !== null &&
        record.errores.length > 0
            ? <Button
                variant="contained"
                color="inherit"
                style={{ textTransform: 'none' }}
                onClick={() => {
                    exportExcelErrors(`Reporte_no_procesados_${record.archivoNombre}`, record.errores, 2);
                }}
                startIcon={isLoadingReimpresion ? <CircularProgress size={'24px'} /> : <AssessmentIcon />}
            >
                {translate('payments.reportF')}
            </Button>
            : null
    );

    return (
        <>
            <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} />
            <Card>
                <CardHeader>
                </CardHeader>
                <CardContent>
                    <SimpleForm
                        toolbar={false}
                    >
                        <FileInput
                            source="file"
                            label="Cargar de archivo"
                            accept={FileExtensions}
                            multiple={true}
                            onChange={(e) => {
                                selectOthers(e);
                            }}
                        >
                            <FileField source="src" title="title" />
                        </FileInput>
                    </SimpleForm>
                </CardContent>
                <CardActions>
                    <Grid container spacing={2} >
                        <Grid item={3}>
                            {
                                isButtonValidate
                                     && <Button
                                         variant="contained"
                                         color="secondary"
                                         style={{ textTransform: 'none' }}
                                         startIcon={iconSelected}
                                         onClick={onClickValidate}>
                                         {translate('payments.validate')}
                                     </Button>
                            }
                            &nbsp;
                        </Grid>
                        <Grid item={3}>
                            {
                                isButtonProcesar && <Button
                                    fullWidth={true}
                                    startIcon={iconValidated}
                                    variant="contained"
                                    color="primary"
                                    style={{ textTransform: 'none' }}
                                    onClick={onProcess}>
                                    {translate('payments.process')}
                                </Button>
                            }

                        </Grid>
                        <Grid item={3}>
                            {
                                isButtonReporteG && <Button
                                    onClick={() => {
                                        exportExcelErrors('Reporte_general_', responseValidate, 0);
                                    }}
                                    disabled={isLoadingImpresionGeneral}
                                    startIcon={isLoadingImpresionGeneral ? <CircularProgress size={'24px'} /> : <AssessmentIcon />}
                                    variant="contained">Reporte general
                                </Button>
                            }
                        </Grid>
                    </Grid>
                </CardActions>
            </Card>
            <br/>
            <Card>
                <CardContent>
                    <ListContextProvider value={{
                        data: keyBy(responseValidate, 'id'),
                        ids: responseValidate.map(({ id }) => id),
                        currentSort: { field: 'id', order: 'DESC' },
                        basePath: '/',
                        selectedIds: [],
                    }} >
                        <Datagrid onSelect={(e) => undefined}>
                            <TextFieldRa source="archivoNombre" label='Archivo' headerClassName={classes.tableHeader}/>
                            <TextFieldRa source="mensaje" label='Mensaje Validación' headerClassName={classes.tableHeader}/>
                            <TextFieldStatus source="nivel" estate="Estado" label="Estado" headerClassName={classes.tableHeader} sortable={false}/>
                            <ButtonFieldProcces/>
                            <ButtonFieldReject/>
                        </Datagrid>
                    </ListContextProvider>
                </CardContent>
            </Card>
        </>
    );
};
export default UploadPayments;
