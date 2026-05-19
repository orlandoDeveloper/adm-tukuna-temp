import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    Button,
    Card,
    CardActions,
    CardContent, Divider,
    Grid,
    TextField as TextFieldUi,
    Typography,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/styles';
import { Title, useNotify, useTranslate } from 'react-admin';
import moment from 'moment';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import CircularProgress from '@material-ui/core/CircularProgress';
import { useDispatch, useSelector } from 'react-redux';
import { withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import ViewComfyIcon from '@material-ui/icons/ViewComfy';
import InfoIcon from '@material-ui/icons/Info';

import uuid from 'react-uuid';
import InsertDriveFileIcon from '@material-ui/icons/InsertDriveFile';
import DialogAcountList from './dialogs/DialogAcountList';
import DialogCompanyList from './dialogs/DialogCompanyList';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import { setSelectedAccount, setSelectedCompany } from './ReportBackgroundSlice';
import { VITAL_CARD_CXC_REPORT_FOND } from '../../../api-router/api-router';
import { setFiles, setJsonResponse } from '../../websocket-client/WebSocketClientSlice';
import { setDataDateEmployes } from '../differencerecord/DifferenceRecordSlice';

const stylesDialog = (theme) => ({
    root: {
        margin: 0,
        padding: theme.spacing(2),
    },
    closeButton: {
        position: 'absolute',
        right: theme.spacing(1),
        top: theme.spacing(1),
        color: theme.palette.grey[500],
    },
});

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '10px',
    },
    margin: {
        margin: theme.spacing(1.5),
    },
}));

const ReportBackground = (props) => {
    const uuidUser = localStorage.getItem('uuid');
    const user = JSON.parse(localStorage.getItem('user'));
    const classes = useStyles();
    const translate = useTranslate();
    const notify = useNotify();
    const dispatch = useDispatch();
    const [fechaInicio, setFechaInicio] = useState(moment().format('YYYY-MM-DD'));
    const [fechaFin, setFechaFin] = useState(moment().format('YYYY-MM-DD'));
    const [isLoadingGenerate, setIsLoadingGenerate] = useState(false);
    const [params, setParams] = useState({});
    const [isDisabledSearchAcounts, setIsDisabledSearchAcounts] = useState(false);
    const [isDisabledSearchCompanies, setIsDisabledSearchCompanies] = useState(false);
    const [isCheckSucursal, setIsCheckSucursal] = useState(false);
    const [isCheckANivelNacional, setIsCheckANivelNacional] = useState(false);

    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    const selectedAccount = useSelector((state) => state.reportBackground.selectedAccount);
    const selectedCompany = useSelector((state) => state.reportBackground.selectedCompany);
    const websocketFiles = useSelector((state) => state.webSocket.files);
    const [isWaitingFile, setIsWaitingFile] = useState(false);
    const [waitingFile, setWaitingFile] = useState('');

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

    useEffect(() => {
        const include = websocketFiles.includes(waitingFile);
        setIsWaitingFile(include);
    }, [websocketFiles]);

    useEffect(() => {
        console.log('');
        return (() => {
            dispatch(setSelectedAccount({}));
            dispatch(setSelectedCompany({}));
        });
    }, []);

    const generarReporte = (event) => {
        if (fechaInicio === '' || fechaFin === '') {
            notify('Seleccione un rango de fechas valido', notifyLevel.WARN, {}, false);

            return;
        }
        if (Object.keys(selectedAccount).length === 0 || selectedAccount.codigo === undefined) {
            notify('Seleccione una cuenta bancaria', notifyLevel.WARN);
            return;
        }
        if (!isCheckSucursal && !isCheckANivelNacional) {
            if (Object.keys(selectedCompany).length === 0 || selectedCompany.id === undefined) {
                notify('NO ha seleccionado la farmacia, debe hacerlo para imprimr el reporte por farmacia', notifyLevel.WARN);
                return;
            }
        }
        setIsLoadingGenerate(true);
        const fileId = uuid();
        const params = new URLSearchParams({
            empresa: idEmpresa,
            sucursal: idSucursal,
            codigoCuenta: selectedAccount.codigo,
            fechaDesde: fechaInicio,
            fechaHasta: fechaFin,
            porSucursal: isCheckSucursal ? 'S' : 'N',
            aNivelNacional: isCheckANivelNacional ? 'S' : 'N',
            uuid: uuidUser,
            fileId,
        });

        if (!isCheckSucursal && !isCheckANivelNacional) { params.append('farmacia', selectedCompany.id); }

        fetch(`${VITAL_CARD_CXC_REPORT_FOND}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}`, menuOption: 'backreport' },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                console.log('response', response);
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
                setIsLoadingGenerate(false);
            });
    };

    const onSelectBusinessAndSucursal = () => {
        if (idEmpresa !== 0 && idSucursal !== 0) {
            // dispatch(setIsLoadingButton(true));
            // setEmpresa(idEmpresa);
            // setSucursal(idSucursal);
            dispatch(setSelectedAccount({ id: '', mensaje: '', cuenta: '' }));
            dispatch(setSelectedCompany({ empresa: '', nombre: '' }));
            dispatch(setShowModalEmpreSucur(false));
            // cargarSaldos();
        } else {
            notify('Debe seleccionar Emppresa y Sucursal', notifyLevel.ERROR);
        }
    };

    const handleDateChange = (e, value) => {
        // console.log(e.target.value, value);

        const selected = new Date(e.target.value);
        const maxDate = moment().format('YYYY-MM-DD');
        const d = moment(fechaInicio).format('DD');
        const m = moment(fechaInicio).format('MM');
        const a = moment(fechaInicio).format('YYYY');
        // maxDate.setHours(0, 0, 0, 0);
        // maxDate.setDate(maxDate.getDate() + 1);

        if (moment(fechaInicio).isValid()) {
            setState({ dateError: null });
        } else {
            setState({ dateError: { helperText: 'Fecha Invalida', error: true } });
        }
        /* if (fechaInicio < maxDate) {
            setState({ dateError: null });
        } else {
            setState({ dateError: { helperText: 'Fecha Invalida', error: true } });
        } */
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return <>
        <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} />
        <Card>
            <Title title={translate('backreport.name')} />
        </Card>
        <Card>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item md={3} sm={6} >
                        <TextFieldUi
                            label="Fecha Inicio"
                            type="date"
                            defaultValue={moment().format('YYYY-MM-DD')}
                            inputProps={{
                                max: fechaFin,
                            }}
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
                            variant="filled"
                            {...{ ...(stateI.dateError ? stateI.dateError : {}) }}
                        />
                    </Grid>
                    <Grid item md={3} sm={6} >
                        <TextFieldUi
                            label="Fecha Fin"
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
                                    setIsValidateDate(false);
                                } else {
                                    setIsValidateDate(true);
                                    setStateF({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                }
                            }}
                            variant="filled"
                            {...{ ...(stateF.dateError ? stateF.dateError : {}) }}
                        />
                    </Grid>
                </Grid>
                <br/>
                <Grid container spacing={2}>
                    <Grid item md={1} sm={1} >
                        <TextFieldUi
                            label="Cuenta"
                            fullWidth={true}
                            defaultValue={selectedAccount.id}
                            value={selectedAccount.id}
                            InputProps={{
                                readOnly: true,
                            }}
                            variant="filled"
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item xs={0.5} md={0.5} >
                        <DialogAcountList disabled={isDisabledSearchAcounts} />
                    </Grid>
                    <Grid item md={3} sm={8} >
                        <TextFieldUi
                            label="Banco"
                            fullWidth={true}
                            defaultValue={selectedAccount.mensaje}
                            value={selectedAccount.mensaje}
                            InputProps={{
                                readOnly: true,
                            }}
                            variant="filled"
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item md={2} sm={5}>
                        <TextFieldUi
                            label="Numero"
                            fullWidth={true}
                            defaultValue={selectedAccount.cuenta}
                            value={selectedAccount.cuenta}
                            InputProps={{
                                readOnly: true,
                            }}
                            variant="filled"
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                </Grid>
                <br/>
                <Grid container spacing={2}>
                    <Grid item md={1} sm={1} >
                        <TextFieldUi
                            label="Pdv"
                            defaultValue={selectedCompany.empresa}
                            value={selectedCompany.empresa}
                            InputProps={{
                                readOnly: true,
                            }}
                            variant="filled"
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item md={0.5} sm={0.5}>
                        <DialogCompanyList disabledB={isDisabledSearchCompanies}/>
                    </Grid>
                    <Grid item md={3} sm={8} >
                        <TextFieldUi
                            label="Nombre"
                            fullWidth={true}
                            defaultValue={selectedCompany.nombre}
                            value={selectedCompany.nombre}
                            InputProps={{
                                readOnly: true,
                            }}
                            variant="filled"
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>

                </Grid>
                <br/>
                <Grid container spacing={2}>
                    <Grid item md={2} sm={6} >
                        <FormControlLabel
                            style={{ padding: '5px' }}
                            control={<Checkbox checked={isCheckSucursal}
                                onChange={
                                    (event, value) => {
                                        setIsDisabledSearchCompanies(value || isCheckANivelNacional);
                                        setIsCheckSucursal(value);
                                    }
                                }
                                name="xsucursal" />
                            }
                            label={translate('backreport.components.checkXSucursal')}
                        />
                    </Grid>
                    <Grid item md={2} sm={6} >
                        <FormControlLabel
                            style={{ padding: '5px' }}
                            control={<Checkbox checked={isCheckANivelNacional}
                                onChange={
                                    (event, value) => {
                                        setIsDisabledSearchCompanies(value || isCheckSucursal);
                                        setIsCheckANivelNacional(value);
                                    }
                                }
                                name="anivelnacional" />
                            }
                            label={translate('backreport.components.checkANivelNacional')}
                        />
                    </Grid>
                </Grid>
                <Divider variant="middle" />
            </CardContent>
            <CardActions>
                <Grid container spacing={2}>
                    <Grid item md={2} sm={6} >
                        <Button
                            variant="contained"
                            color="primary"
                            style={{ textTransform: 'none' }}
                            disabled={isLoadingGenerate}
                            startIcon={isLoadingGenerate ? <CircularProgress size={'20px'}/> : <ViewComfyIcon />}
                            onClick={generarReporte}
                        >
                            { translate('backreport.buttons.reporte')}
                        </Button>
                    </Grid>
                </Grid>
            </CardActions>
        </Card>
    </>;
};
export default ReportBackground;
