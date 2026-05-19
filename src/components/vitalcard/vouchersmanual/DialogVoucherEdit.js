import * as React from 'react';
import { useTranslate, useNotify } from 'react-admin';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    Grid,
    TextField,
    FormControlLabel,
    Checkbox,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    DialogTitle,
} from '@material-ui/core';
import IconCancel from '@material-ui/icons/Cancel';
import CloudDownloadOutlinedIcon from '@material-ui/icons/CloudDownloadOutlined';
import { useEffect, useState } from 'react';
import CircularProgress from '@material-ui/core/CircularProgress';
import SaveIcon from '@material-ui/icons/Save';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import { VITAL_CARD_PRC_INVDC_GUARDAR_VALES } from '../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../configuration/commons';

const DialogVoucherEdit = ({
    title, openModal, closeModal, object, refreshData,
}) => {
    const translate = useTranslate();
    const notify = useNotify();

    const [numero, setNumero] = useState('');
    const [año, setAño] = useState('');
    const [mes, setMes] = useState('');
    const [fecha, setFecha] = useState('');
    const [valor, setValor] = useState('');
    const [numeroCuotas, setNumeroCuotas] = useState('');
    const [cuota, setCuota] = useState('');
    const [liquidacion, setLiquidacion] = useState('');
    const [observaciones, setobservaciones] = useState('');
    const [activo, setActivo] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        setNumero(object.numero);
        setAño(object.año);
        setMes(object.mes);
        setFecha(object.fecha);
        setValor(object.valor);
        setNumeroCuotas(object.numeroCuotas);
        setCuota(object.cuota);
        setLiquidacion(object.liquidacion);
        setobservaciones(object.observaciones);
        setActivo(object.activo);
    }, [object]);

    const onCheckActivo = async () => {
        if (activo === 'S') {
            setActivo('N');
        } else {
            setActivo('S');
        }
    };

    const onSave = async () => {
        const user = JSON.parse(localStorage.getItem('user'));

        object.año = año;
        object.mes = mes;
        object.observaciones = observaciones;
        object.activo = activo;

        const vale = { vale: object };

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
                        <TextField variant={'filled'} value={numero} onChange={(event) => setNumero(event.target.value)} label={translate('invdc.fields.noVale')} InputLabelProps={{ shrink: true }} disabled fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <TextField variant={'filled'} type="number" value={año} onChange={(event) => setAño(event.target.value)} label={translate('invdc.fields.year')} InputLabelProps={{ shrink: true }} disabled fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <FormControl style={{ width: '100%' }} disabled>
                            <InputLabel id="mes-label">Mes</InputLabel>
                            <Select
                                labelId="mes-label"
                                id="mes-select"
                                value={mes}
                                variant={'filled'}
                                di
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
                        <TextField variant={'filled'} value={fecha} onChange={(event) => setFecha(event.target.value)} label={translate('invdc.fields.date')} InputLabelProps={{ shrink: true }} disabled fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <TextField variant={'filled'} type="number" value={valor} onChange={(event) => setValor(event.target.value)} label={translate('invdc.fields.valueVale')} InputLabelProps={{ shrink: true }} disabled fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <TextField variant={'filled'} type="number" value={numeroCuotas} onChange={(event) => setNumeroCuotas(event.target.value)} label={translate('invdc.fields.numCuotas')} InputLabelProps={{ shrink: true }} disabled fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <TextField variant={'filled'} type="number" value={cuota} onChange={(event) => setCuota(event.target.value)} label={translate('invdc.fields.cuotaNum')} InputLabelProps={{ shrink: true }} disabled fullWidth/>
                    </Grid>
                    <Grid item md={6}>
                        <FormControlLabel disabled control={<Checkbox checked={ liquidacion === 'S' } />} label={translate('invdc.fields.xLiquidar')} fullWidth />
                    </Grid>
                    <Grid item md={6}>
                        <FormControlLabel control={<Checkbox checked={ activo === 'S' } />} onClick={onCheckActivo} label={translate('invdc.fields.active')} fullWidth/>
                    </Grid>
                    <Grid item md={12}>
                        <TextField multiline variant="outlined" rows={4} value={observaciones} onChange={(event) => setobservaciones(event.target.value)} label={translate('invdc.fields.obs')} InputLabelProps={{ shrink: true }} disabled fullWidth/>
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

export default DialogVoucherEdit;
