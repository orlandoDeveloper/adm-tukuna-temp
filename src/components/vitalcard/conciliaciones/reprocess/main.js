import * as React from 'react';
import {
    Datagrid, TextField,
    ListContextProvider, Pagination,
    useNotify, useTranslate, Loading,
} from 'react-admin';
import {
    Button,
    Card,
    CardContent, CircularProgress, FormControl, TextField as TextFieldUI,
    Grid, InputLabel, MenuItem, Select,

} from '@material-ui/core';
import { makeStyles } from '@material-ui/styles';

import { useDispatch } from 'react-redux';
import moment from 'moment';
import { useEffect, useState } from 'react';
import keyBy from 'lodash/keyBy';
import Typography from '@material-ui/core/Typography';
import simpleGet from '../../../../services/simpleGet';
import paramsExtension from '../../../../tools/paramsExtension';
import {
    VITAL_CARD_CONCILIACIONES_INSTITUCIONES,
    VITAL_CARD_CONCILIACIONES_RECETAS_ERROR,
    VITAL_CARD_CONCILIACIONES_REPROCESAR,
    VITAL_CARD_CONCILIACIONES_TIEMPO_CONSULTA, VITAL_CARD_CONCILIACIONES_TIEMPO_CONSULTA_2,
    VITAL_CARD_CONCILIACIONES_ZONAS_NO_CONCILIADAS,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import DialogTimeReprocess from './Dialog/TiempoDialog';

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

const ReprocesarMain = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();
    const [init, setInit] = useState(false);

    const [isValidateDate, setIsValidateDate] = useState(false);
    const [state, setState] = useState({
        name: null,
        dateError: null,
    });

    const [loading, setLoading] = useState(false);
    const [loadingA, setLoadingA] = useState(false);

    const [empresaPublica, setEmpresaPublica] = useState(null);
    const [desde, setDesde] = useState(moment().add(-1, 'days').format('YYYY-MM-DD'));
    const [desdeAux, setDesdeAux] = useState(moment().add(-1, 'days').format('YYYY-MM-DD'));
    const [hasta, setHasta] = useState(moment().add(-1, 'days').format('YYYY-MM-DD'));

    const [empresaPublicaList, setEmpresaPublicaList] = useState([]);

    const [zonasNoConciliadasList, setZonasNoConciliadasList] = useState([]);
    const [recetasErrorList, setRecetasErrorList] = useState([]);

    const [puedeReprocesar, setPuedeReprocesar] = useState(false);
    const [tiempoConsulta, setTiempoConsulta] = useState(1);

    const [modalConfirm, setModalConfirm] = useState(false);

    function rederEmpesaPublicaList() {
        return empresaPublicaList.map((dt, i) => (
            <MenuItem
                label={translate('conciliaciones.fields.empresaPublica')}
                value={dt}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion.toUpperCase()}
            </MenuItem>
        ));
    }

    function cargarRecetasError() {
        const filter = {
            institucion: empresaPublica.empresa,
            fechai: desde,
            fechaf: hasta,
        };
        const params = new URLSearchParams(filter);
        setLoading(true);
        fetch(`${VITAL_CARD_CONCILIACIONES_RECETAS_ERROR}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                if (json.puedeReprocesar === 'N') {
                    setPuedeReprocesar(false);
                } else {
                    setPuedeReprocesar(true);
                }
                if (json.recetasError) {
                    setRecetasErrorList(json.recetasError);
                }
                if (json.zonasNoConciliadas) {
                    setZonasNoConciliadasList(json.zonasNoConciliadas);
                }

                if (json.excepcion && json.excepcion.id) {
                    notify(json.excepcion.id, notifyLevel.INFO);
                }
                setLoading(false);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    }

    function reprocesar() {
        const filter = {
            puedeReprocesar: puedeReprocesar ? 'S' : 'N',
            institucion: empresaPublica.empresa,
            fechai: desde,
            fechaf: hasta,
        };
        const params = new URLSearchParams(filter);
        setLoading(true);
        notify('Incio el reproceso de conciliación', notifyLevel.INFO);
        fetch(`${VITAL_CARD_CONCILIACIONES_REPROCESAR}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                    setPuedeReprocesar(false);
                    setRecetasErrorList([]);
                    setZonasNoConciliadasList([]);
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
    }

    const getEmpresasPublicas = () => {
        setInit(true);
        const param = {};
        simpleGet(paramsExtension(VITAL_CARD_CONCILIACIONES_INSTITUCIONES, param)).then((response) => {
            if (response.instituciones) {
                setEmpresaPublicaList(response.instituciones);
            }
        }).catch(() => notify('Error inesperado en el servidor', notifyLevel.ERROR)).finally(() => setInit(false));
    };

    const getTiempoConsulta = () => {
        const param = {};
        simpleGet(paramsExtension(VITAL_CARD_CONCILIACIONES_TIEMPO_CONSULTA, param)).then((response) => {
            if (response.tiempoConsulta) {
                setTiempoConsulta(response.tiempoConsulta);
            }
        });
    };

    useEffect(() => {
        getEmpresasPublicas();
        getTiempoConsulta();
    }, []);

    return <>
        {init ? <Loading/> : <div>

            <Card className={classes.root}>
                <CardContent>
                    <Typography className={classes.title} color="textSecondary" gutterBottom>{translate('conciliaciones.title')}</Typography>
                    <Grid container spacing={2}>
                        <Grid item md={4} xs={4}>
                            <FormControl className={classes.formControl} size={'small'} >
                                <InputLabel htmlFor="sc">{translate('conciliaciones.fields.empresaPublica')}</InputLabel>
                                <Select
                                    labelId="demo-simple-select-label"
                                    id="sc"
                                    value={empresaPublica}
                                    variant="filled"
                                    fullWidth
                                    size={'small'}
                                    required
                                    onChange={(event) => {
                                        setEmpresaPublica(event.target.value);
                                        setPuedeReprocesar(false);
                                        localStorage.removeItem('tiempoEspera');
                                    }}
                                >
                                    { rederEmpesaPublicaList()}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item md={4} xs={4}>
                            <TextFieldUI
                                label={translate('conciliaciones.fields.desde')}
                                value={desde}
                                required
                                variant="filled"
                                fullWidth
                                size={'small'}
                                inputProps={{
                                    max: hasta,
                                }}
                                onChange={(e) => {
                                    if (moment(e.target.value).isValid()) {
                                        setDesde(e.target.value);
                                        setState({ dateError: null });
                                        setIsValidateDate(false);
                                    } else {
                                        setIsValidateDate(true);
                                        setState({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                    }
                                    setPuedeReprocesar(false);
                                }}
                                type="date"
                                className={classes.textField}
                                InputLabelProps={{ shrink: true }}
                                {...{ ...(state.dateError ? state.dateError : {}) }}
                            />
                        </Grid>
                        <Grid item md={4} xs={4}>
                            <TextFieldUI
                                label={translate('conciliaciones.fields.hasta')}
                                value={hasta}
                                required
                                variant="filled"
                                inputProps={{
                                    max: moment().add(-1, 'days').format('YYYY-MM-DD'),
                                    min: desde,
                                }}
                                fullWidth
                                size={'small'}
                                disabled={isValidateDate}
                                onChange={(event) => {
                                    setHasta(event.target.value);
                                    setPuedeReprocesar(false);
                                    localStorage.removeItem('tiempoEspera');
                                }}
                                type="date"
                                className={classes.textField}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item md={3} xs={3}></Grid>
                        <Grid item md={3} xs={3}>
                            <Button
                                variant="contained"
                                color="primary"
                                size={'small'}
                                disabled={loading}
                                onClick={() => {
                                    if (empresaPublica) {
                                        const filter = {
                                            fechai: desde,
                                            fechaf: hasta,
                                            institucion: empresaPublica.empresa,
                                        };
                                        const params = new URLSearchParams(filter);
                                        setLoading(true);
                                        fetch(`${VITAL_CARD_CONCILIACIONES_TIEMPO_CONSULTA_2}?${params.toString()}`, {
                                            headers: { authorization: `Bearer ${user.token}` },
                                            method: 'GET',
                                        })
                                            .then((response) => {
                                                if (!response.ok) { throw Error(response.statusText); }
                                                return response.json();
                                            })
                                            .then((json) => {
                                                if (json.ultimaEjecucion) {
                                                    const tiempoActual = moment();
                                                    const ultimaEjecucion = moment(json.ultimaEjecucion, 'DD/MM/YYYY H:mm:ss');

                                                    const diff = tiempoActual.diff(ultimaEjecucion, 'minutes');

                                                    if (diff >= json.tiempoConsulta) {
                                                        cargarRecetasError();
                                                    } else {
                                                        setModalConfirm(true);
                                                    }
                                                    setTiempoConsulta(json.tiempoConsulta);
                                                } else {
                                                    cargarRecetasError();
                                                }
                                            })
                                            .catch((error) => {
                                                notify('Error inesperado en el servidor', notifyLevel.ERROR);
                                            })
                                            .finally(() => {
                                                setLoading(false);
                                            });
                                    } else {
                                        notify('Seleccione una empresa publica', notifyLevel.INFO);
                                    }
                                }}
                                fullWidth>
                                { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('conciliaciones.fields.search')}
                            </Button>
                        </Grid>
                        <Grid item md={3} xs={3}>
                            <Button
                                variant="contained"
                                color="primary"
                                size={'small'}
                                disabled={!puedeReprocesar}
                                onClick={() => {
                                // let tiempoEspera = localStorage.getItem('tiempoEspera');
                                // let tiempoActual = moment();
                                // if (tiempoEspera) {
                                //     tiempoActual = moment(tiempoActual);
                                //     tiempoEspera = moment(tiempoEspera);
                                //     const diff = tiempoActual.diff(tiempoEspera, 'minutes');
                                //     if (diff >= tiempoConsulta) {
                                //         localStorage.removeItem('tiempoEspera');
                                //         localStorage.setItem('tiempoEspera', moment());
                                    reprocesar();
                                //     } else {
                                //         setModalConfirm(true);
                                //     }
                                // } else {
                                //     localStorage.setItem('tiempoEspera', moment());
                                //     reprocesar();
                                // }
                                }}
                                fullWidth>
                                { loadingA ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('conciliaciones.fields.reprocesar')}
                            </Button>
                        </Grid>
                        <Grid item md={3} xs={3}></Grid>
                    </Grid>
                </CardContent>
            </Card>
            <br/>
            <Card className={classes.root}>
                <CardContent>
                    <Typography className={classes.title} color="textSecondary" gutterBottom>{translate('conciliaciones.fields.recetasError')}</Typography>
                    <Grid container spacing={2}>
                        <Grid item md={12} xs={12}>
                            <ListContextProvider value={{
                                data: keyBy(recetasErrorList, 'id'),
                                ids: recetasErrorList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'ASC' },
                                basePath: '/',
                                selectedIds: [],
                            }}>
                                <Datagrid>
                                    <TextField source="campo5" label={translate('conciliaciones.table.codcuadre')}/>
                                    <TextField source="campo6" label={translate('conciliaciones.table.fechaorden')}/>
                                    <TextField source="campo7" label={translate('conciliaciones.table.codzona')}/>
                                    <TextField source="campo8" label={translate('conciliaciones.table.codunico')}/>
                                    <TextField source="campo9" label={translate('conciliaciones.table.coddispensacion')}/>
                                    <TextField source="campo10" label={translate('conciliaciones.table.valortotalreceta')}/>
                                    <TextField source="campo11" label={translate('conciliaciones.table.cantidadtotalreceta')}/>
                                </Datagrid>
                            </ListContextProvider >
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            <br/>
            <Card className={classes.root}>
                <CardContent>
                    <Typography className={classes.title} color="textSecondary" gutterBottom>{translate('conciliaciones.fields.recetasPorZona')}</Typography>
                    <Grid container spacing={2}>
                        <Grid item md={12} xs={12}>
                            <ListContextProvider value={{
                                data: keyBy(zonasNoConciliadasList, 'id'),
                                ids: zonasNoConciliadasList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/',
                                selectedIds: [],
                            }}>
                                <Datagrid>
                                    <TextField source="codigocuadre" label={translate('conciliaciones.table.codcuadre')}/>
                                    <TextField source="fechaConciliacion" label={translate('conciliaciones.table.fechaConciliacion')}/>
                                    <TextField source="zona" label={translate('conciliaciones.table.codzona')}/>
                                    <TextField source="codigoverificacion" label={translate('conciliaciones.table.codigoverificacion')}/>
                                    <TextField source="idestablecimiento" label={translate('conciliaciones.table.idestablecimiento')}/>
                                    <TextField source="totalitems" label={translate('conciliaciones.table.totalitems')}/>
                                    <TextField source="totalordenes" label={translate('conciliaciones.table.totalordenes')}/>
                                    <TextField source="totalvalor" label={translate('conciliaciones.table.totalvalor')}/>
                                </Datagrid>
                            </ListContextProvider >
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <DialogTimeReprocess closeModal={() => setModalConfirm(false)} openModal={modalConfirm} tiempoEspera={tiempoConsulta}/>
        </div>}
    </>;
};
export default ReprocesarMain;
