import * as React from 'react';
import {
    useNotify, useTranslate,
} from 'react-admin';
import {
    Card,
    CardContent, TextField as TextFieldUI,
    Grid, FormControl, InputLabel, Select, MenuItem, CircularProgress, Button,

} from '@material-ui/core';
import { makeStyles } from '@material-ui/styles';

import { useDispatch } from 'react-redux';
import moment from 'moment';
import { useEffect, useState } from 'react';
import Typography from '@material-ui/core/Typography';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import simpleGet from '../../../../services/simpleGet';
import paramsExtension from '../../../../tools/paramsExtension';
import {
    VITAL_CARD_CONCILIACIONES_CONVENIOS,
    VITAL_CARD_CONCILIACIONES_CONVENIOS_BLOQUEO_REPORT,
    VITAL_CARD_CONCILIACIONES_CONVENIOS_ESTADO,
    VITAL_CARD_CONCILIACIONES_CONVENIOS_UPDATE,
    VITAL_CARD_CONCILIACIONES_MOTIVOS,
    VITAL_CARD_PRC_PROMO_PUNTOS,
} from '../../../../api-router/api-router';
import { setFiles, setJsonResponse } from '../../../websocket-client/WebSocketClientSlice';

const useStyles = makeStyles((theme) => ({
    formControl: {
        minWidth: 120,
        width: '100%',
        fontSize: 12,
    },
    title: {
        fontSize: 14,
    },
}));

const LocksMain = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();

    const [convenioA, setConvenioA] = useState(null);
    const [convenioB, setConvenioB] = useState(null);
    const [convenioListA, setConvenioListA] = useState([]);
    const [convenioListB, setConvenioListB] = useState([]);
    const [accion, setAccion] = useState(null);
    const [accionList, setAccionList] = useState([]);
    const [motivo, setMotivo] = useState(null);
    const [motivoList, setMotivoList] = useState([]);

    const [desde, setDesde] = useState(moment().format('YYYY-MM-DD'));
    const [hasta, setHasta] = useState(moment().format('YYYY-MM-DD'));

    const [loadingA, setLoadingA] = useState(false);
    const [loadingReport, setLoadingReport] = useState(false);

    const [isValidateDate, setIsValidateDate] = useState(false);
    const [state, setState] = useState({
        name: null,
        dateError: null,
    });

    useEffect(() => {
        getConvenios();
        getMotivos();
    }, []);

    const getConvenios = () => {
        const param = {};
        simpleGet(paramsExtension(VITAL_CARD_CONCILIACIONES_CONVENIOS, param)).then((response) => {
            if (response.convenios) {
                setConvenioListA(response.convenios);
                setConvenioListB(response.convenios);
            }
        }).catch(() => notify('Ocurrio un error inesperado', notifyLevel.ERROR));
    };

    const getMotivos = () => {
        const param = {};
        simpleGet(paramsExtension(VITAL_CARD_CONCILIACIONES_MOTIVOS, param)).then((response) => {
            if (response.motivos) {
                setMotivoList(response.motivos);
            }
        }).catch(() => notify('Ocurrio un error inesperado', notifyLevel.ERROR));
    };

    const getEstado = (c) => {
        const param = { convenio: c.convenio };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_CONCILIACIONES_CONVENIOS_ESTADO}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setAccion(json.estado);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    };

    const onSave = () => {
        setLoadingA(true);
        const param = { convenio: convenioA.convenio, motivo: motivo.idAsegMotivos, estado: accion };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_CONCILIACIONES_CONVENIOS_UPDATE}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                    setConvenioA(null);
                    setAccion(null);
                    setMotivo(null);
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
                setLoadingA(false);
            });
    };

    const onReport = () => {
        setLoadingReport(true);
        const param = { convenio: convenioB.convenio, fechaDesde: desde, fechaHasta: hasta };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_CONCILIACIONES_CONVENIOS_BLOQUEO_REPORT}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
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
                setLoadingReport(false);
            });
    };

    function rederConvenioListA() {
        return convenioListA.map((dt, i) => (
            <MenuItem
                label={translate('quotas.fields.convenio')}
                value={dt}
                key={i}
                name={dt.razonSocial}
            >
                {dt.razonSocial}
            </MenuItem>
        ));
    }

    function rederConvenioListB() {
        return convenioListB.map((dt, i) => (
            <MenuItem
                label={translate('quotas.fields.convenio')}
                value={dt}
                key={i}
                name={dt.razonSocial}
            >
                {dt.razonSocial}
            </MenuItem>
        ));
    }

    function rederMotivoList() {
        return motivoList.map((dt, i) => (
            <MenuItem
                label={translate('quotas.fields.convenio')}
                value={dt}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    return <>
        <Grid container spacing={2}>
            <Grid item md={4} xs={4}>
                <Card className={classes.root}>
                    <CardContent>
                        <Typography className={classes.title} color="textSecondary" gutterBottom>{translate('locks.title')}</Typography>
                        <Grid container spacing={2}>
                            <Grid item md={12} xs={12}>
                                <FormControl className={classes.formControl} size={'small'} >
                                    <InputLabel htmlFor="sc">{translate('locks.fields.covenant')}</InputLabel>
                                    <Select
                                        labelId="demo-simple-select-label"
                                        id="sc"
                                        value={convenioA}
                                        variant="filled"
                                        fullWidth
                                        size={'small'}
                                        required
                                        InputLabelProps={{ shrink: true }}
                                        onChange={(event) => {
                                            setConvenioA(event.target.value);
                                            getEstado(event.target.value);
                                        }}
                                    >
                                        { rederConvenioListA()}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={12} xs={12}>
                                <FormControl className={classes.formControl} size={'small'} >
                                    <InputLabel htmlFor="sc">{translate('locks.fields.action')}</InputLabel>
                                    <Select
                                        labelId="demo-simple-select-label"
                                        id="sc"
                                        value={accion}
                                        variant="filled"
                                        fullWidth
                                        size={'small'}
                                        required
                                        InputLabelProps={{ shrink: true }}
                                        onChange={(event) => {
                                            setAccion(event.target.value);
                                        }}
                                    >
                                        <MenuItem value={null}>Seleccione</MenuItem>
                                        <MenuItem value={'N'}>BLOQUEO</MenuItem>
                                        <MenuItem value={'I'}>DESBLOQUEO</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={12} xs={12}>
                                <FormControl className={classes.formControl} size={'small'} >
                                    <InputLabel htmlFor="sc">{translate('locks.fields.reason')}</InputLabel>
                                    <Select
                                        labelId="demo-simple-select-label"
                                        id="sc"
                                        value={motivo}
                                        variant="filled"
                                        fullWidth
                                        size={'small'}
                                        required
                                        InputLabelProps={{ shrink: true }}
                                        onChange={(event) => {
                                            setMotivo(event.target.value);
                                        }}
                                    >
                                        <MenuItem value={null}>Seleccione</MenuItem>
                                        { rederMotivoList()}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={12} xs={12}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    disabled={loadingA}
                                    onClick={() => {
                                        if (convenioA && accion && motivo) {
                                            onSave();
                                        } else {
                                            notify('Complete los campos', notifyLevel.INFO);
                                        }
                                    }}
                                    fullWidth>
                                    { loadingA ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('locks.fields.save')}
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Grid>
            <Grid item md={8} xs={8}>
                <Card className={classes.root}>
                    <CardContent>
                        <Typography className={classes.title} color="textSecondary" gutterBottom>{translate('locks.report')}</Typography>
                        <Grid container spacing={2}>
                            <Grid item md={4} xs={4}>
                                <FormControl className={classes.formControl} size={'small'} >
                                    <InputLabel htmlFor="sc">{translate('locks.fields.covenant')}</InputLabel>
                                    <Select
                                        labelId="demo-simple-select-label"
                                        id="sc"
                                        value={convenioB}
                                        variant="filled"
                                        fullWidth
                                        size={'small'}
                                        required
                                        InputLabelProps={{ shrink: true }}
                                        onChange={(event) => {
                                            setConvenioB(event.target.value);
                                            // getEstado(event.target.value);
                                        }}
                                    >
                                        <MenuItem value={null}>Seleccione</MenuItem>
                                        { rederConvenioListB()}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={4} xs={4}>
                                <TextFieldUI
                                    label={translate('quotas.fields.desde')}
                                    value={desde}
                                    required
                                    variant="filled"
                                    fullWidth
                                    size={'small'}
                                    inputProps={{
                                        max: desde,
                                    }}
                                    onChange={(e) => {
                                        setDesde(e.target.value);
                                    }}
                                    type="date"
                                    className={classes.textField}
                                    InputLabelProps={{ shrink: true }}

                                />
                            </Grid>
                            <Grid item md={4} xs={4}>
                                <TextFieldUI
                                    label={translate('quotas.fields.hasta')}
                                    value={hasta}
                                    required
                                    variant="filled"
                                    inputProps={{
                                        max: moment().format('YYYY-MM-DD'),
                                        min: desde,
                                    }}
                                    fullWidth
                                    size={'small'}
                                    disabled={isValidateDate}
                                    onChange={(event) => {
                                        setHasta(event.target.value);
                                    }}
                                    type="date"
                                    className={classes.textField}
                                    InputLabelProps={{ shrink: true }}/>
                            </Grid>
                            <Grid item md={12} xs={12}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    disabled={loadingReport}
                                    onClick={() => {
                                        onReport();
                                    }}
                                    fullWidth>
                                    { loadingReport ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('locks.fields.report')}
                                </Button>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>

    </>;
};
export default LocksMain;
