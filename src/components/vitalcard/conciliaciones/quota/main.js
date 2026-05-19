import * as React from 'react';
import {
    Datagrid,
    ListContextProvider, Loading, TextField,
    useNotify, useTranslate,
} from 'react-admin';
import {
    Card,
    CardContent, TextField as TextFieldUI,
    Grid, MenuItem, FormControl, InputLabel, Select, TextField as TextFieldUi, Button, CircularProgress,

} from '@material-ui/core';
import { makeStyles } from '@material-ui/styles';

import { useDispatch } from 'react-redux';
import moment from 'moment';
import { useEffect, useState } from 'react';
import Typography from '@material-ui/core/Typography';
import AppBar from '@material-ui/core/AppBar';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import Box from '@material-ui/core/Box';
import PropTypes from 'prop-types';
import keyBy from 'lodash/keyBy';
import simpleGet from '../../../../services/simpleGet';
import paramsExtension from '../../../../tools/paramsExtension';
import {

    VITAL_CARD_CONCILIACIONES_CONVENIOS_ACTIVOS,

    VITAL_CARD_CONCILIACIONES_CONVENIOS_CUOTA_REPORT, VITAL_CARD_CONCILIACIONES_CONVENIOS_CUOTA_REPORT_VISUAL,
    VITAL_CARD_CONCILIACIONES_CONVENIOS_VALORES,

} from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';
import DialogNuevoCupo from './Dialog/NuevoCupo';
import DialogEditarCupo from './Dialog/EditarCupo';
import { setFiles, setJsonResponse } from '../../../websocket-client/WebSocketClientSlice';

TabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.any.isRequired,
    value: PropTypes.any.isRequired,
};

function TabPanel(props) {
    const {
        children, value, index, ...other
    } = props;
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`scrollable-auto-tabpanel-${index}`}
            aria-labelledby={`scrollable-auto-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box p={1}>
                    <Typography variant={'inherit'}>{children}</Typography>
                </Box>
            )}
        </div>
    );
}

function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        'aria-controls': `scrollable-auto-tabpanel-${index}`,
    };
}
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

const QuotaMain = (props) => {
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

    // Variables para porcentaje de cupo.
    const [convenioA, setConvenioA] = useState(null);
    const [convenioListA, setConvenioListA] = useState([]);
    const [percentage, setPercentage] = useState(null);
    const [loadingA, setLoadingA] = useState(false);
    const [loadingReport, setLoadingReport] = useState(false);

    // Variables para reporte porcentaje de cupo.
    const [convenioB, setConvenioB] = useState(null);
    const [convenioListB, setConvenioListB] = useState([]);
    const [desde, setDesde] = useState(moment().format('YYYY-MM-DD'));
    const [hasta, setHasta] = useState(moment().format('YYYY-MM-DD'));
    const [loadingConsultar, setLoadingConsultar] = useState(false);
    const [loadingB, setLoadingB] = useState(false);

    // Tabla 1 con la informacion del cupo seleccionado
    const [dataConvenio, setDataConvenio] = useState([]);
    const [dataConvenioLog, setDataConvenioLog] = useState([]);

    // Nuevo y editar cupos
    const [dialogNuevo, setDialogNuevo] = useState(false);
    const [dialogEditar, setDialogEditar] = useState(false);

    const [value, setValue] = useState(0);
    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    useEffect(() => {
        getConvenios();
    }, []);

    // Métodos para porcentaje de cupo.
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

    const getConvenios = () => {
        const param = {};
        setInit(true);
        simpleGet(paramsExtension(VITAL_CARD_CONCILIACIONES_CONVENIOS_ACTIVOS, param)).then((response) => {
            if (response.convenios) {
                setConvenioListA(response.convenios);
                setConvenioListB(response.convenios);
            }
        }).catch(() => notify('Error inesperado en el servidor', notifyLevel.ERROR)).finally(() => setInit(false));
    };

    const consultar = (convenio) => {
        const objeto = {};
        objeto.tercero = convenio.tercero;
        objeto.nconvenio = convenio.razonSocial;
        const param = { convenio: convenio.convenio, mes: 12 };
        setLoadingConsultar(true);
        simpleGet(paramsExtension(VITAL_CARD_CONCILIACIONES_CONVENIOS_VALORES, param)).then((response) => {
            objeto.cupoTotal = response.cupoTotal;
            objeto.cupoUtilizado = response.cupoUtilizado;
            objeto.cupoDisponible = response.cupoDisponible;
            objeto.cupoPorcentaje = Math.round(((response.cupoUtilizado / response.cupoTotal) * 100) * 100) / 100;
            setPercentage(response.cupoTotal);
        }).catch(() => notify('Error inesperado en el servidor', notifyLevel.ERROR))
            .finally(() => {
                setDataConvenio([objeto]);
                setLoadingConsultar(false);
            });
    };

    const onConsult = () => {
        setLoadingReport(true);
        const param = { fechaDesde: desde, fechaHasta: hasta };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_CONCILIACIONES_CONVENIOS_CUOTA_REPORT_VISUAL}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                json.logsCupos.forEach((element) => {
                    element.cupoPorcentaje = Math.round(((element.cupoUtilizado / element.cupoTotal) * 100) * 100) / 100;
                });

                setDataConvenioLog(json.logsCupos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingReport(false);
            });
    };

    const onReport = () => {
        setLoadingReport(true);
        const param = { fechaDesde: desde, fechaHasta: hasta };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_CONCILIACIONES_CONVENIOS_CUOTA_REPORT}?${params.toString()}`, {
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

    return <>
        {init ? <Loading/> : <div>
            <AppBar position="static" color="default">
                <Tabs
                    value={value}
                    onChange={handleChange}
                    indicatorColor="primary"
                    textColor="primary"
                    variant="scrollable"
                    scrollButtons="auto"
                    aria-label="scrollable auto tabs example"
                >
                    <Tab fullWidth={true} className={classes.titletab} label={translate('quotas.tabs.percentage')} {...a11yProps(0)} />
                    <Tab fullWidth={true} className={classes.titletab} label={translate('quotas.tabs.report')} {...a11yProps(1)} />
                </Tabs>
            </AppBar>
            <TabPanel value={value} index={0}>
                <Card className={classes.root}>
                    <CardContent>
                        <Grid container spacing={2}>
                            <Grid item md={5} xs={5}>
                                <FormControl className={classes.formControl} size={'small'} >
                                    <InputLabel htmlFor="sc">{translate('quotas.fields.covenant')}</InputLabel>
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
                                            consultar(event.target.value);
                                        }}
                                    >
                                        { rederConvenioListA()}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={5} xs={5}>
                                <TextFieldUi
                                    label={translate('quotas.fields.percentage')}
                                    value={percentage}
                                    disabled={true}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    fullWidth/>
                            </Grid>
                            <Grid item md={2} xs={2}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size={'large'}
                                    disabled={!convenioA}
                                    onClick={() => setDialogEditar(true)}
                                    fullWidth>
                                    {translate('quotas.fields.edit')}
                                </Button>
                            </Grid>
                            <Grid item md={12} xs={12}>
                                {loadingConsultar ? <Loading/> : <ListContextProvider value={{
                                    data: keyBy(dataConvenio, 'id'),
                                    ids: dataConvenio.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/',
                                    selectedIds: [],
                                }}>
                                    <Datagrid>
                                        <TextField source="tercero" label={translate('quotas.table.tercero')}/>
                                        <TextField source="nconvenio" label={translate('quotas.table.nconvenio')}/>
                                        <TextField source="cupoTotal" label={translate('quotas.table.cupoTotal')}/>
                                        <TextField source="cupoDisponible" label={translate('quotas.table.cupoDisponible')}/>
                                        <TextField source="cupoPorcentaje" label={translate('quotas.table.cupoPorcentaje')}/>
                                    </Datagrid>
                                </ListContextProvider >}
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </TabPanel>
            <TabPanel value={value} index={1}>
                <Card className={classes.root}>
                    <CardContent>
                        <Grid container spacing={2}>
                            <Grid item md={3} xs={3}>
                                <TextFieldUI
                                    label={translate('quotas.fields.desde')}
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
                                    }}
                                    type="date"
                                    className={classes.textField}
                                    InputLabelProps={{ shrink: true }}
                                    {...{ ...(state.dateError ? state.dateError : {}) }}
                                />
                            </Grid>
                            <Grid item md={3} xs={3}>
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
                            <Grid item md={3} xs={3}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size={'large'}
                                    disabled={loadingB}
                                    onClick={() => {
                                        onConsult();
                                    }}
                                    fullWidth>
                                    { loadingB ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('quotas.fields.consult')}
                                </Button>
                            </Grid>
                            <Grid item md={3} xs={3}>
                                <Button
                                    variant="contained"
                                    color="default"
                                    size={'large'}
                                    disabled={loadingReport}
                                    onClick={() => {
                                        onReport();
                                    }}
                                    fullWidth>
                                    { loadingReport ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('quotas.fields.report')}
                                </Button>
                            </Grid>

                            <Grid item md={12} xs={12}>
                                <ListContextProvider value={{
                                    data: keyBy(dataConvenioLog, 'id'),
                                    ids: dataConvenioLog.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/',
                                    selectedIds: [],
                                }}>
                                    <Datagrid>
                                        <TextField source="tercero" label={translate('quotas.table.tercero')}/>
                                        <TextField source="descAseguradora" label={translate('quotas.table.nconvenio')}/>
                                        <TextField source="cupoTotal" label={translate('quotas.table.cupoTotal')}/>
                                        <TextField source="cupoDisponible" label={translate('quotas.table.cupoDisponible')}/>
                                        <TextField source="cupoPorcentaje" label={translate('quotas.table.cupoPorcentaje')}/>
                                        <TextField source="fechaActualizacion" label={translate('quotas.table.fechaModifica')}/>
                                        <TextField source="descMotivo" label={translate('quotas.table.causal')}/>
                                        <TextField source="usuarioActualizacion" label={translate('quotas.table.usuarioModifica')}/>
                                    </Datagrid>
                                </ListContextProvider >
                            </Grid>

                        </Grid>
                    </CardContent>
                </Card>
            </TabPanel>

            <DialogEditarCupo openModal={dialogEditar}
                closeModal={() => setDialogEditar(false)}
                convenio={convenioA} cupoAnterior={percentage} updateTable={() => consultar(convenioA)}/>
        </div>}
    </>;
};
export default QuotaMain;
