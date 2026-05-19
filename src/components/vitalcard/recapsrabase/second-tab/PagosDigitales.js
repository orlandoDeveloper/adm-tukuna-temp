import React, { useState, useEffect } from 'react';
import moment from 'moment';
import { useSelector } from 'react-redux';
import {
    Card,
    CardActions,
    CardContent,
    FilledInput,
    FormControl,
    Grid,
    InputAdornment,
    Typography,
    Button,
    TextField,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import Checkbox from '@material-ui/core/Checkbox';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import SearchIcon from '@material-ui/icons/Search';
import CircularProgress from '@material-ui/core/CircularProgress';
import AssessmentIcon from '@material-ui/icons/Assessment';
import { useTranslate, useNotify } from 'react-admin';
import { VITAL_CARD_GET_PAGOS_DIGITALES, VITAL_CARD_GET_TIPOS_PAGOS, VITAL_CARD_LOTES_PROCESAR } from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';

const useStyles = makeStyles(() => ({
    list: {
        height: '390px',
        overflow: 'auto',
    },
}));

const divListStyles = {
    border: '1px solid #949494',
    borderRadius: '5px',
    margin: '5px',
    padding: '5px',
    height: '435px',
};

const listTitleStyles = {
    marginTop: '3px',
    marginBottom: '3px',
    fontWeight: 'bold',
    marginLeft: '12px',
};

const PagosDigitales = ({ idSucursal }) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const classes = useStyles();
    const translate = useTranslate();
    const notify = useNotify();
    // const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    // Lista 1: Medios de pago digital (para consumo REST posterior)
    const [mediosPago, setMediosPago] = useState([]);
    const [mediosPagoTmp, setMediosPagoTmp] = useState([]);
    const [mediosPagoSeleccionados, setMediosPagoSeleccionados] = useState([]);
    const [isTodosMediosPago, setIsTodosMediosPago] = useState(false);
    const [textoBusquedaMedios, setTextoBusquedaMedios] = useState('');
    const [loadingMedios, setLoadingMedios] = useState(false);

    // Lista 2: Proveedores / canales (para consumo REST posterior)
    const [proveedores, setProveedores] = useState([]);
    const [proveedoresTmp, setProveedoresTmp] = useState([]);
    const [proveedoresSeleccionados, setProveedoresSeleccionados] = useState([]);
    const [isTodosProveedores, setIsTodosProveedores] = useState(false);
    const [textoBusquedaProveedores, setTextoBusquedaProveedores] = useState('');
    const [loadingProveedores, setLoadingProveedores] = useState(false);

    // Controls for mock processing UI
    const [desde, setDesde] = useState(moment().subtract(1, 'd').format('YYYY-MM-DD'));
    const [hasta, setHasta] = useState(moment().subtract(1, 'd').format('YYYY-MM-DD'));
    const [processing, setProcessing] = useState(false);
    const [processLog, setProcessLog] = useState('');

    const loadingDiv = <CircularProgress />;

    useEffect(() => {
        let mounted = true;
        setLoadingProveedores(false);
        setProveedoresTmp([]);
        return () => { mounted = false; };
    }, []);

    useEffect(() => {
        let mounted = true;
        const tipo = 'MANUAL';
        // eslint-disable-next-line no-console
        console.log('idSucursal', idSucursal);
        if (idSucursal > 0 && user?.token) {
            setLoadingMedios(true);
            fetch(`${VITAL_CARD_GET_PAGOS_DIGITALES}?tipoProceso=${tipo}`, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    if (!mounted) return;
                    const data = json.adBilleterasDigitalesList || (Array.isArray(json) ? json : []) || [];
                    const list = Array.isArray(data) ? data : [];
                    setMediosPago(list);
                    setMediosPagoTmp(list);
                })
                .catch(() => {
                    if (!mounted) return;
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                    setMediosPago([]);
                    setMediosPagoTmp([]);
                })
                .finally(() => {
                    if (!mounted) return;
                    setLoadingMedios(false);
                });
        } else {
            setMediosPago([]);
            setMediosPagoTmp([]);
            setLoadingMedios(false);
        }

        return () => {
            mounted = false;
        };
    }, [idSucursal]);

    useEffect(() => {
        let mounted = true;
        // Load tipos de pago when medios de pago are selected
        if (mediosPagoSeleccionados && mediosPagoSeleccionados.length > 0 && user?.token) {
            setLoadingProveedores(true);
            const codigoMedio = mediosPagoSeleccionados[mediosPagoSeleccionados.length - 1].codigo;
            fetch(`${VITAL_CARD_GET_TIPOS_PAGOS}?codigo=${codigoMedio}`, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    if (!mounted) return;
                    const data = json.adTiposPagos || (Array.isArray(json) ? json : []) || [];
                    const list = Array.isArray(data) ? data : [];
                    setProveedores(list);
                    setProveedoresTmp(list);
                })
                .catch(() => {
                    if (!mounted) return;
                    notify('Error cargando tipos de pago', notifyLevel.ERROR);
                    setProveedores([]);
                    setProveedoresTmp([]);
                })
                .finally(() => {
                    if (!mounted) return;
                    setLoadingProveedores(false);
                });
        } else {
            setProveedores([]);
            setProveedoresTmp([]);
            setLoadingProveedores(false);
        }

        return () => {
            mounted = false;
        };
    }, [mediosPagoSeleccionados]);

    const handleMediosPago = (value) => () => {
        const existe = mediosPagoSeleccionados.indexOf(value) !== -1;
        if (existe) {
            setMediosPagoSeleccionados(mediosPagoSeleccionados.filter((item) => item !== value));
            setIsTodosMediosPago(false);
        } else {
            setMediosPagoSeleccionados([...mediosPagoSeleccionados, value]);
        }
    };

    const handleProveedores = (value) => () => {
        const existe = proveedoresSeleccionados.indexOf(value) !== -1;
        if (existe) {
            setProveedoresSeleccionados(proveedoresSeleccionados.filter((item) => item !== value));
            setIsTodosProveedores(false);
        } else {
            setProveedoresSeleccionados([...proveedoresSeleccionados, value]);
        }
    };

    const onchangeTodosMediosPago = (event, checked) => {
        setIsTodosMediosPago(checked);
        setMediosPagoSeleccionados(checked ? [...mediosPago] : []);
    };

    const onchangeTodosProveedores = (event, checked) => {
        setIsTodosProveedores(checked);
        setProveedoresSeleccionados(checked ? [...proveedores] : []);
    };

    const buscarMediosPago = (e) => {
        const { value } = e.target;
        setTextoBusquedaMedios(value);
        if (value === '') {
            setMediosPago([...mediosPagoTmp]);
            return;
        }
        const filtrado = mediosPagoTmp.filter((item) => (item.descripcion || '').toUpperCase().includes(value.toUpperCase()));
        setMediosPago(filtrado);
    };

    const buscarProveedores = (e) => {
        const { value } = e.target;
        setTextoBusquedaProveedores(value);
        if (value === '') {
            setProveedores([...proveedoresTmp]);
            return;
        }
        const filtrado = proveedoresTmp.filter((item) => (item.descripcion || '').toUpperCase().includes(value.toUpperCase()));
        setProveedores(filtrado);
    };

    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);

    const empresaSANAOKI = '8,11';

    const procesarLote = () => {
        const medios = mediosPagoSeleccionados.map((m) => m.codigo);
        const tipos = proveedoresSeleccionados.map((p) => p.codigo);

        if (medios.length === 0) {
            notify('Seleccione al menos un medio de pago', notifyLevel.INFO);
            return;
        }

        if (tipos.length === 0) {
            notify('Seleccione al menos un tipo de pago', notifyLevel.INFO);
            return;
        }

        if (!desde || !hasta) {
            notify('Seleccione rango de fechas', notifyLevel.INFO);
            return;
        }

        if (moment(desde).isAfter(hasta)) {
            notify('Seleccione un rango de fechas valido', notifyLevel.INFO);
            return;
        }

        setProcessing(true);
        setProcessLog(`${new Date().toLocaleString()} - Iniciando procesamiento...`);

        const fusion = idEmpresa ? idEmpresa.toString().concat(',', empresaSANAOKI) : empresaSANAOKI;

        const params = new URLSearchParams({
            medioPago: medios.join(','),
            tiposPagos: tipos.join(','),
            nemFormaPago: 'BD',
            empresa: fusion,
            sucursal: idSucursal,
            fechaDesde: desde,
            fechaHasta: hasta,
            tipoProceso: 'AUTOMATICA',
        });

        const token = user?.token;
        fetch(`${VITAL_CARD_LOTES_PROCESAR}?${params.toString()}`, {
            headers: { authorization: `Bearer ${token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                // show server message if available
                const msg = json && (json.aviso || json.message || JSON.stringify(json));
                setProcessLog((p) => `${p}\n${new Date().toLocaleString()} - ${msg}`);
            })
            .catch((err) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
                setProcessLog((p) => `${p}\n${new Date().toLocaleString()} - Error: ${err.message}`);
            })
            .finally(() => {
                setProcessing(false);
            });
    };

    return (
        <>
            <Card>
                <CardContent>
                    <br />
                    <Grid container spacing={3}>
                        <Grid item xs={6}>
                            <div style={divListStyles}>
                                <Typography style={listTitleStyles}>Medios de pago digital</Typography>
                                <FormControl variant="filled" fullWidth hiddenLabel>
                                    <FilledInput
                                        onChange={buscarMediosPago}
                                        value={textoBusquedaMedios}
                                        id="pagos-digitales-search-medios"
                                        style={{ width: '50%', marginBottom: '5px' }}
                                        endAdornment={
                                            <InputAdornment position="end">
                                                <SearchIcon color="disabled" />
                                            </InputAdornment>}
                                        placeholder={translate('ra.action.search')}
                                        margin="dense"
                                    />
                                </FormControl>
                                {loadingMedios ? loadingDiv : (
                                    <List className={classes.list} dense disablePadding>
                                        {mediosPago.map((item) => {
                                            const id = item.codigo != null ? item.codigo : item.id;
                                            const labelId = `checkbox-medios-${id}`;
                                            const descripcion = item.descripcion || item.nombre || String(id);
                                            return (
                                                <ListItem
                                                    key={id}
                                                    role={undefined}
                                                    dense
                                                    button
                                                    onClick={handleMediosPago(item)}
                                                >
                                                    <ListItemIcon>
                                                        <Checkbox
                                                            edge="start"
                                                            checked={mediosPagoSeleccionados.indexOf(item) !== -1}
                                                            tabIndex={-1}
                                                            disableRipple
                                                            inputProps={{ 'aria-labelledby': labelId }}
                                                        />
                                                    </ListItemIcon>
                                                    <ListItemText id={labelId} primary={descripcion} />
                                                </ListItem>
                                            );
                                        })}
                                    </List>
                                )}
                            </div>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        name="cbTodosMediosPago"
                                        checked={isTodosMediosPago}
                                        onChange={onchangeTodosMediosPago}
                                    />
                                }
                                label="Todos los medios"
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <div style={divListStyles}>
                                <Typography style={listTitleStyles}>Tipos pagos</Typography>
                                <FormControl variant="filled" fullWidth hiddenLabel>
                                    <FilledInput
                                        onChange={buscarProveedores}
                                        value={textoBusquedaProveedores}
                                        id="pagos-digitales-search-proveedores"
                                        style={{ width: '100%', marginBottom: '5px' }}
                                        endAdornment={
                                            <InputAdornment position="end">
                                                <SearchIcon color="disabled" />
                                            </InputAdornment>}
                                        placeholder={translate('ra.action.search')}
                                        margin="dense"
                                    />
                                </FormControl>
                                {loadingProveedores ? loadingDiv : (
                                    <List className={classes.list} dense disablePadding>
                                        {proveedores.map((item) => {
                                            const id = item.codigo != null ? item.codigo : item.id;
                                            const labelId = `checkbox-proveedores-${id}`;
                                            const descripcion = item.descripcion || item.nombre || String(id);
                                            return (
                                                <ListItem
                                                    key={id}
                                                    role={undefined}
                                                    dense
                                                    button
                                                    onClick={handleProveedores(item)}
                                                >
                                                    <ListItemIcon>
                                                        <Checkbox
                                                            edge="start"
                                                            checked={proveedoresSeleccionados.indexOf(item) !== -1}
                                                            tabIndex={-1}
                                                            disableRipple
                                                            inputProps={{ 'aria-labelledby': labelId }}
                                                        />
                                                    </ListItemIcon>
                                                    <ListItemText id={labelId} primary={descripcion} />
                                                </ListItem>
                                            );
                                        })}
                                    </List>
                                )}
                            </div>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        name="cbTodosProveedores"
                                        checked={isTodosProveedores}
                                        onChange={onchangeTodosProveedores}
                                    />
                                }
                                label="Todos los proveedores"
                            />
                        </Grid>
                    </Grid>
                </CardContent>
                <CardActions />
            </Card>

            <Grid container spacing={2} alignItems="center" style={{ marginTop: 8 }}>
                <Grid item>
                    <TextField
                        label="Desde"
                        type="date"
                        value={desde}
                        onChange={(e) => setDesde(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                    />
                </Grid>
                <Grid item>
                    <TextField
                        label="Hasta"
                        type="date"
                        value={hasta}
                        onChange={(e) => setHasta(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                    />
                </Grid>
            </Grid>
            <br/>
            <Grid container spacing={1}>
                <Grid item xs={4} >
                    <Button
                        variant="contained"
                        color="primary"
                        style={{ textTransform: 'none' }}
                        disabled={processing}
                        startIcon={processing ? <CircularProgress size={'20px'}/> : <AssessmentIcon />}
                        onClick={procesarLote}
                    >
                                Procesar Lote
                    </Button>
                </Grid>
            </Grid>
            <TextField
                fullWidth
                multiline
                rows={6}
                variant="outlined"
                placeholder="Proceso"
                value={processLog}
                margin="normal"
                InputProps={{ readOnly: true }}
            />
        </>
    );
};

export default PagosDigitales;
