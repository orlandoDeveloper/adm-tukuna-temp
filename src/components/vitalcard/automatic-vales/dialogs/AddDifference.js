import React, { useEffect, useState } from 'react';
import {
    Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, TextField, Typography,
} from '@material-ui/core';
import IconCancel from '@material-ui/icons/Cancel';
import SaveIcon from '@material-ui/icons/Save';
import {
    NumberInput, required, SimpleForm, useNotify, useTranslate,
} from 'react-admin';

import { useSelector } from 'react-redux';
import moment from 'moment';
import AddCircleIcon from '@material-ui/icons/AddCircle';
import InputAdornment from '@material-ui/core/InputAdornment';
import { makeStyles } from '@material-ui/core/styles';
import CircularProgress from '@material-ui/core/CircularProgress';
import { PagesStates } from '../states';
import DataProvider from '../../../../providers/dataProvider';
import EmployeeSelectDialog from './EmployeeSelectDialog';

const resultRequestPost = {
    ok: {
        nivel: 'INFO',
        id: 'indcv.dif.regOk',
    },
    error: {
        nivel: 'ERROR',
        id: 'indcv.dif.regError',
    },
};
export const styles = {
    price: { width: '7em' },
    width: { width: '7em' },
    height: { width: '7em' },
    stock: { width: '7em' },
    widthFormGroup: { display: 'inline-block' },
    heightFormGroup: { display: 'inline-block', marginLeft: 32 },
};

const useStyles = makeStyles(styles);

const AddDifference = (props) => {
    const classes = useStyles();
    const notify = useNotify();
    const translate = useTranslate();
    const { dialogCreateState } = props;
    const { employee } = props;
    const { pharmacy } = props;
    const { changePageState } = props;
    const { isButtonAdd } = props;
    const [dateAux, setDateAux] = useState(0);
    const [date, setDate] = useState('');
    const [pending, setPending] = useState(0);
    const [remited, setRemited] = useState(0);
    const [registered, setRegistered] = useState(0);
    const [sobrante, setSobrante] = useState(0);
    const [observation, setObservation] = useState('S/O');
    const [newRecord, setNewRecord] = useState(false);
    const [employeeSelected, setEmployeeSelected] = useState(0);
    const [employeeSelectDialogState, setEmployeeSelectDialogState] = useState(PagesStates.hide);
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const [isLoadingGenerate, setIsLoadingGenerate] = useState(false);

    useEffect(() => () => {
        // eslint-disable-next-line no-console
        if (isButtonAdd) {
            setDateAux(parseInt(props.mescorte, 10));
            setDate(moment([props.aniocorte, props.mescorte - 1, 1]).format('YYYY-MM-DD'));
        }
    }, [props]);

    // limpiar seleccion previa
    useEffect(() => () => {
        setSobrante(0);
        setPending(0);
        setRemited(0);
        setRegistered(0);
        setEmployeeSelected(0);
    }, [dialogCreateState]);

    useEffect(() => {
        if (!employee) {
            setNewRecord(true);
        }
    }, [employee]);

    useEffect(() => {
        setSobrante(0);
        setPending(0);
        if (registered > remited) {
            setPending(registered - remited);
        }
        if (registered < remited) {
            setSobrante(remited - registered);
        }
    }, [registered, remited]);

    if (dialogCreateState === PagesStates.hide) {
        return <></>;
    }

    const onClickClose = () => {
        changePageState({
            refresh: false,
            statePage: PagesStates.hide,
        });
    };

    /* const onChangeValue = (fieldChange) => {
        const { name } = fieldChange;
        if (name === 'date') {
            setDate(fieldChange.date);
        }
    }; */

    const handleSubmit = (event) => {
        setIsLoadingGenerate(true);
        event.preventDefault();
        const entity = {};
        if (props.employee?.id !== undefined) {
            entity.empleado = props.employee.id;
        } else {
            if (!employeeSelected.id) {
                notify(translate('automaticVales.dialogs.employeeNoSelected'), 'warning');
                setIsLoadingGenerate(false);
                return;
            }
            entity.empleado = employeeSelected.id;
        }
        entity.farmacia = pharmacy;

        // eslint-disable-next-line radix
        const dateCompare = parseInt(moment(date).format('M').toString());
        if (dateAux !== dateCompare) {
            notify('Fecha seleccionada es inválida', 'warning');
            setIsLoadingGenerate(false);
            return;
        }
        entity.fecha = date;
        // eslint-disable-next-line no-restricted-globals
        if (registered === undefined || isNaN(registered) || remited === undefined || isNaN(remited)) {
            notify('Campos vacios deben ser ingresados', 'warning');
            setIsLoadingGenerate(false);
            return;
        }
        entity.registrado = registered;
        entity.remitido = remited;
        entity.faltante = pending;
        entity.sobrante = sobrante;
        if (observation) {
            if (!observation.length) {
                notify(translate('automaticVales.dialogs.employeeErrorObservacion'), 'warning');
                return;
            }
            entity.observaciones = observation;
        }

        const param = {
            data: entity,
        };

        if (registered === 0 && remited === 0 && pending === 0 && sobrante === 0) {
            notify('No se registro ninguna diferencia ', 'info');
            setIsLoadingGenerate(false);
            changePageState({
                refresh: true,
                statePage: PagesStates.hide,
            });
            return;
        }

        DataProvider.create('difCaja', param)
            .then((result) => {
                const response = result.json;
                if (response.excepcion.id === resultRequestPost.ok.id
                    && response.excepcion.nivel === resultRequestPost.ok.nivel) {
                    notify(translate('automaticVales.dialogs.entitySaved'), 'info');
                    setIsLoadingGenerate(false);
                    changePageState({
                        refresh: true,
                        statePage: PagesStates.hide,
                    });
                }
                if (response.excepcion.id === resultRequestPost.error.id
                    && response.excepcion.nivel === resultRequestPost.error.nivel) {
                    notify(translate('automaticVales.dialogs.entityNotSaved'), 'error');
                    setIsLoadingGenerate(false);
                }
            });
    };

    const callbackSelection = (record) => {
        const { id } = record;
        if (id === 'select') {
            setEmployeeSelected(record.record);
        }
        setEmployeeSelectDialogState(PagesStates.hide);
    };

    const click = (proaps) => {
        setEmployeeSelectDialogState(PagesStates.show);
    };

    const onKeyUp = (e) => {
        if (e.keyCode === 27) {
            onClickClose();
        }
    };

    const getDayLess = (corte, mescorte) => {
        const diasI = moment().startOf('month').format('DD-MM-YYYY');
        const diasF = moment().endOf('month').format('DD-MM-YYYY');

        const currentTime = new Date();
        const day = currentTime.getDate();
        const month = currentTime.getMonth() + 1;
        const year = currentTime.getFullYear();
        console.log('Dia', day, corte);
        console.log('Mes', month);
        console.log('Dias', new Date(year, mescorte, 0).getDate());
        if (day >= corte) {
            return day - 15;
        }

        if (day < corte) {
            const mesC = new Date(year, mescorte - 1, 0).getDate();
            const maxDaysLastMonth = new Date(year, mescorte, 1).getDate();
            // console.log(maxDaysLastMonth);
            return maxDaysLastMonth + mesC + day - 1;
        }

        return 0;
    };

    return (
        <>
            <EmployeeSelectDialog
                callbackSelection={callbackSelection}
                pageState={employeeSelectDialogState}
                empresa={idEmpresa}/>
            <Dialog open={dialogCreateState === PagesStates.show} onKeyUp={onKeyUp} maxWidth={'sm'} fullWidth={true}>
                <form onSubmit={handleSubmit}>
                    <DialogTitle> <Typography variant="h6" gutterBottom> Registro de difrerencias manuales de nuevos empleados  </Typography></DialogTitle>
                    <DialogContent dividers>
                        <SimpleForm toolbar={null} initialValues={{
                            registrado: registered, remitido: remited, faltante: pending, sobrante,
                        }} >
                            <Grid container={true} fullWidth spacing={2}>
                                <Grid item={true} sm={12}>
                                    {newRecord
                                        ? <Grid container={true} spacing={2}>
                                            <Grid item={true} sm={8}>
                                                < TextField fullWidth
                                                    disabled={!employeeSelected}
                                                    value={employeeSelected?.descripcion}
                                                    label={translate('automaticVales.dialogs.employee')}
                                                    variant={'outlined'} type={'text'} InputLabelProps={{
                                                        shrink: true,
                                                    }}/>
                                            </Grid>
                                            <Grid item={true} sm={4}>
                                                <Button
                                                    fullWidth
                                                    variant="contained"
                                                    color="primary"
                                                    onClick={click}
                                                    startIcon={<AddCircleIcon/>}
                                                >
                                                    {translate('automaticVales.dialogs.employeeSelect')}
                                                </Button>
                                            </Grid>
                                        </Grid>
                                        : < TextField fullWidth value={employee?.descripcion}
                                            label={translate('automaticVales.dialogs.employee')}
                                            variant={'outlined'} type={'text'} InputLabelProps={{
                                                shrink: true,
                                            }}/>
                                    }
                                </Grid>
                                <Grid item={true} sm={3} >
                                    <NumberInput
                                        className={classes.width}
                                        source="registrado"
                                        variant={'outlined'}
                                        InputLabelProps={{ shrink: true }}
                                        InputProps={{
                                            endAdornment: (<InputAdornment position="end">$</InputAdornment>),
                                        }}
                                        validate={requiredValidate}
                                        onChange={(event) => {
                                            setRegistered(parseFloat(parseFloat(event.target.value).toFixed(2)));
                                        }}
                                    />
                                </Grid>
                                <Grid item={true} sm={3} >
                                    <NumberInput
                                        className={classes.width}
                                        source="remitido"
                                        variant={'outlined'}
                                        InputLabelProps={{ shrink: true }}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="start">
                                                    $
                                                </InputAdornment>
                                            ),
                                        }}
                                        validate={requiredValidate}
                                        onChange={(event) => {
                                            setRemited(parseFloat(parseFloat(event.target.value).toFixed(2)));
                                        }}
                                    />
                                </Grid>
                                <Grid item={true} sm={3} >
                                    <NumberInput
                                        className={classes.width}
                                        source="faltante"
                                        variant={'outlined'}
                                        defaultValue={pending}
                                        InputLabelProps={{ shrink: true }}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="start">
                                                    $
                                                </InputAdornment>
                                            ),
                                            readOnly: true,
                                        }}
                                        validate={requiredValidate}
                                    />
                                </Grid>
                                <Grid item={true} sm={3} >
                                    <NumberInput
                                        className={classes.width}
                                        source="sobrante"
                                        variant={'outlined'}
                                        defaultValue={sobrante}
                                        InputLabelProps={{ shrink: true }}
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="start">
                                                    $
                                                </InputAdornment>
                                            ),
                                            readOnly: true,
                                        }}
                                        validate={requiredValidate}
                                    />
                                </Grid>
                                <Grid item={true} sm={4} xs={12} >
                                    <TextField
                                        label={translate('automaticVales.selectionView.date')}
                                        variant="outlined"
                                        type="date"
                                        value={date}
                                        disabled={true}
                                        style={{ paddingRight: '10px' }}
                                        defaultValue={date}
                                        InputLabelProps={{ shrink: true }}
                                        onChange={(e) => {
                                            setDate(e.target.value);
                                        }}
                                    />
                                </Grid>
                                <Grid item={true} sm={8} xs={12} style={{ paddingLeft: '30px' }}>
                                    <TextField
                                        onChange={(event) => {
                                            setObservation(event.target.value);
                                        }}
                                        fullWidth
                                        value={observation}
                                        required={true}
                                        multiline label={translate('automaticVales.selectionView.observation')}
                                        variant={'outlined'}
                                        // inputProps={{ readOnly: true }}
                                        InputLabelProps={{
                                            shrink: true,
                                        }}/>
                                </Grid>
                            </Grid>
                        </SimpleForm>
                    </DialogContent>
                    <DialogActions>
                        <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            type={'submit'}
                            disabled={isLoadingGenerate}
                            startIcon={isLoadingGenerate ? <CircularProgress size={'20px'}/> : <SaveIcon />}
                        >{translate('automaticVales.selectionView.save')}
                        </Button>
                        <Button
                            onClick={onClickClose}
                            variant="contained"
                            size="small"
                        >{translate('automaticVales.selectionView.cancel')}<IconCancel/>
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </>
    );
};
const requiredValidate = [required()];
export default AddDifference;
