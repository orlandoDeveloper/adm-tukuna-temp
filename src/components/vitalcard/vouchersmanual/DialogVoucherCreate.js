import * as React from 'react';
import { useTranslate, useNotify } from 'react-admin';
import {
    Button, Dialog, DialogTitle, DialogActions, DialogContent, Grid, TextField, FormControl, InputLabel, MenuItem, Select,
} from '@material-ui/core';
import IconCancel from '@material-ui/icons/Cancel';
import { useEffect, useState } from 'react';
import moment from 'moment';
import CircularProgress from '@material-ui/core/CircularProgress';
import SaveIcon from '@material-ui/icons/Save';
import { number } from 'prop-types';
import { ThemeProvider as MuiThemeProvider } from '@material-ui/styles';
import InputMask from 'react-input-mask';
import { VITAL_CARD_PRC_INVDC_GUARDAR_VALES } from '../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../configuration/commons';

const DialogVoucherCreate = ({
    title, openModal, closeModal, refreshData, tipoVale, farmacia, empleado, empresa, sucursal,
}) => {
    const translate = useTranslate();
    const notify = useNotify();

    const [año, setAño] = useState('');
    const [mes, setMes] = useState('');
    const [fecha, setFecha] = useState(moment().format('YYYY-MM-DD'));
    const [valor, setValor] = useState('');
    const [numeroCuotas, setNumeroCuotas] = useState('');
    const [cuota, setCuota] = useState('');
    const [observaciones, setobservaciones] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        setAño(moment().year());
        setMes(moment().month() + 1);
        setFecha(moment().format('YYYY-MM-DD'));
        setValor('00.00');
        setCuota('1');
        setNumeroCuotas('1');
        setobservaciones('');
    }, [openModal]);

    useEffect(() => {
        setAño(moment(fecha).year());
        setMes(moment(fecha).month() + 1);
    }, [fecha]);

    const onSave = async () => {
        const user = JSON.parse(localStorage.getItem('user'));
        const vale = {
            vale: {
                tipoVale: parseFloat(tipoVale),
                empleado,
                farmacia: parseFloat(farmacia),
                valor: parseFloat(valor),
                fechaEmision: null,
                observaciones,
                año,
                fechaRegistro: new Date().toISOString(),
                usuario: null,
                mes,
                numeroCuotas: parseFloat(numeroCuotas),
                cuota: parseFloat(cuota),
                interfaze: null,
                liquidacion: 'S',
                activo: 'S',
                fecha,
                sucursal,
                valeRelacionado: null,
                manual: 'S',
            },
        };
        setIsLoading(true);
        fetch(`${VITAL_CARD_PRC_INVDC_GUARDAR_VALES}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(vale),
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                if (json && json.excepcion && json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                    refreshData();
                    closeModal();
                } else {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                }
            }).catch(() => {
                setIsLoading(false);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => setIsLoading(false));
    };

    return <>
        <Dialog open={openModal} fullWidth maxWidth={'sm'}>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={6}>
                        <TextField variant={'filled'} value={año} disabled onChange={(event) => setAño(event.target.value)} label={translate('invdc.fields.year')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <FormControl style={{ width: '100%' }} disabled>
                            <InputLabel id="mes-label">Mes</InputLabel>
                            <Select
                                labelId="mes-label"
                                id="mes-select"
                                value={mes}
                                variant={'filled'}
                                onChange={(event) => setMes(event.target.value)}
                            >
                                <MenuItem value={1}>Enero</MenuItem>
                                <MenuItem value={2}>Febrero</MenuItem>
                                <MenuItem value={3}>Marzo</MenuItem>
                                <MenuItem value={4}>Abril</MenuItem>
                                <MenuItem value={5}>Mayo</MenuItem>
                                <MenuItem value={6}>Junio</MenuItem>
                                <MenuItem value={7}>Julio</MenuItem>
                                <MenuItem value={8}>Agosto</MenuItem>
                                <MenuItem value={9}>Septiembre</MenuItem>
                                <MenuItem value={10}>Octubre</MenuItem>
                                <MenuItem value={11}>Noviembre</MenuItem>
                                <MenuItem value={12}>Diciembre</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item md={6}>
                        <TextField variant={'filled'} type='date' value={fecha} onChange={(event) => setFecha(event.target.value)} label={translate('invdc.fields.date')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <TextField variant={'filled'} type="text" value={valor}
                            onChange={(event) => {
                                const re = /^\d{0,5}(\d\.\d?|\.\d)?\d?$/g;
                                if (event.target.value === '' || re.test(event.target.value)) {
                                    setValor(event.target.value);
                                }
                            }}
                            label={translate('invdc.fields.valueVale')}
                            InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <TextField variant={'filled'} disabled type="number" value={numeroCuotas} onChange={(event) => setNumeroCuotas(event.target.value)} label={translate('invdc.fields.numCuotas')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <TextField variant={'filled'} disabled type="number" value={cuota} onChange={(event) => setCuota(event.target.value)} label={translate('invdc.fields.cuotaNum')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                    <Grid item md={12}>
                        <TextField multiline variant="outlined" rows={4} value={observaciones} onChange={(event) => setobservaciones(event.target.value)} label={translate('invdc.fields.obs')} InputLabelProps={{ shrink: true }} fullWidth/>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    disabled={isLoading}
                    onClick={() => onSave()}
                    fullWidth
                    startIcon={isLoading ? <CircularProgress size={'24px'}/> : <SaveIcon/>}
                >
                    {translate('invdc.fields.guardar')}
                </Button>
                <Button
                    onClick={closeModal}
                    variant="contained"
                    size="small"
                    fullWidth
                    startIcon={<IconCancel />}
                >
                    {translate('invdc.fields.salir')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogVoucherCreate;
