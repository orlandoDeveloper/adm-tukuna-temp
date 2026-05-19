import React, {
    useEffect, useState, useContext,
} from 'react';
import {
    Button,
    Card,
    CardActions,
    CardContent,
    FilledInput,
    FormControl,
    Grid,
    InputAdornment,
    TextField as TextFieldUi,
    Typography,
} from '@material-ui/core';

import { useDispatch, useSelector } from 'react-redux';
import {
    DataProviderContext, Loading, useNotify, useTranslate,
} from 'react-admin';
import moment from 'moment';
import { makeStyles } from '@material-ui/core/styles';
import SpellcheckIcon from '@material-ui/icons/Spellcheck';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import CircularProgress from '@material-ui/core/CircularProgress';
import ListItemText from '@material-ui/core/ListItemText';
import Checkbox from '@material-ui/core/Checkbox';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import SearchIcon from '@material-ui/icons/Search';
import { setSucursalId } from '../../../commons/branchcompany/DialogBranchCompanySlice';
import {
    VITAL_CARD_RECAPS_BASE_CREDIT_CARD, VITAL_CARD_RECAPS_PLANE_CAR, VITAL_CARD_RECAPS_FORM_PAYMENT, VITAL_CARD_RECAPS_PROCESAR,
} from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';

const useStyles = makeStyles((theme) => ({
    multilineColor: {
        color: 'white',
    },
    bitacora: {
        backgroundColor: 'black',
        width: '100%',
        paddingTop: '14px',
        paddingBottom: '14px',
        marginTop: '15px',
        borderRadius: '5px',
    },
    list: {
        height: '390px',
        overflow: 'auto',
    },
}));

const TarjetasView = ({ idSucursal }) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const dispatch = useDispatch();
    const classes = useStyles();
    const notify = useNotify();
    const translate = useTranslate();
    const dataProvider = useContext(DataProviderContext);
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    // const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const [tarjetasCredito, setTarjetasCredito] = useState([]);
    const [tarjetasCreditoTmp, setTarjetasCreditoTmp] = useState([]);
    const [planesCredito, setPlanesCredito] = useState([]);
    const [formasPago, setFormasPago] = useState([]);
    const [isLoadingStatus, setIsLoadingStatus] = useState(false);

    const [tarjetasSeleccionadas, setTarjetasSeleccionadas] = useState([]);
    const [planesSeleccionados, setPlanesSeleccionados] = useState([]);
    const [formasPagoSeleccionados, setFormasPagoSeleccionados] = useState([]);

    const [loading, setLoading] = useState(false);
    const [isLoadingPlanes, setIsLoadingPlanes] = useState(false);
    const [isLoadingFormasPago, setIsLoadingFormasPago] = useState(false);

    const [isTodasTarjetas, setIsTodasTarjetas] = useState(false);
    const [isTodosPlanes, setIsTodosPlanes] = useState(false);
    const [isTodasFormaPago, setIsTodasFormaPago] = useState(false);
    const [textoTarjeta, setTextoTarjeta] = useState('');
    const [fechaInicio, setFechaInicio] = useState(moment().subtract(1, 'd').format('YYYY-MM-DD'));
    const [fechaFin, setFechaFin] = useState(moment().subtract(1, 'd').format('YYYY-MM-DD'));

    const [planesSeleccionadosTmp, setPlanesSeleccionadosTmp] = useState([]);
    const [aviso, setAviso] = useState('');

    const empresaSANAOKI = '8,11';

    const [isValidateDate, setIsValidateDate] = useState(false);
    const [stateI, setStateI] = useState({
        name: null,
        dateError: null,
    });
    const [stateF, setStateF] = useState({
        name: null,
        dateError: null,
    });

    const [stateFR, setStateFR] = useState({
        name: null,
        dateError: null,
        error: false,
    });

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

    const loadingDiv = <CircularProgress />;

    useEffect(() => {
        const tipo = 'MANUAL';
        if (idSucursal > 0) {
            fetch(`${VITAL_CARD_RECAPS_BASE_CREDIT_CARD}?tipoProceso=${tipo}`, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    setTarjetasCredito(json.adTarjetasCredito);
                    setTarjetasCreditoTmp(json.adTarjetasCredito);
                    setLoading(false);
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                });
        }
        return () => {};
    }, [idSucursal]);

    useEffect(() => {
        let codigoTarjeta = 0;
        if (tarjetasSeleccionadas.length === 0) {
            return;
        }
        const codigoTodasTarjetas = tarjetasCredito.length;
        if (Number(tarjetasSeleccionadas[tarjetasSeleccionadas.length - 1].codigo) === codigoTodasTarjetas) {
            // Evita acceder al penultimo elemento cuando solo existe una tarjeta seleccionada.
            if (tarjetasSeleccionadas.length < 2) {
                return;
            }
            codigoTarjeta = tarjetasSeleccionadas[tarjetasSeleccionadas.length - 2].codigo;
        } else {
            codigoTarjeta = tarjetasSeleccionadas[tarjetasSeleccionadas.length - 1].codigo;
        }
        setIsLoadingPlanes(true);
        fetch(`${VITAL_CARD_RECAPS_PLANE_CAR}?tarjeta=${codigoTarjeta}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                setPlanesCredito(json.adPlanesCredito);
                setIsLoadingPlanes(false);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    }, [tarjetasSeleccionadas, tarjetasCredito]);

    useEffect(() => {
        setIsLoadingFormasPago(true);
        fetch(`${VITAL_CARD_RECAPS_FORM_PAYMENT}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                const formas = (json.faFormasPago || []).filter((item) => item.codigo !== 'BD');
                setFormasPago(formas);
                setIsLoadingFormasPago(false);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    }, []);

    useEffect(() => {
        const planes = [];
        tarjetasCredito.forEach((element) => {
            fetch(`${VITAL_CARD_RECAPS_PLANE_CAR}?tarjeta=${element.codigo}`, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) {
                        throw Error(response.statusText);
                    }
                    return response.json();
                })
                .then((json) => {
                    json.adPlanesCredito.forEach((item) => {
                        planes.push(item);
                    });
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                });
        });
        setPlanesSeleccionadosTmp(planes);
    }, [tarjetasCredito]);

    const handleTarjetas = (value) => () => {
        const existe = tarjetasSeleccionadas.indexOf(value) !== -1;
        if (existe) {
            const filter = tarjetasSeleccionadas.filter((item) => item !== value);
            setTarjetasSeleccionadas(filter);
            setIsTodasTarjetas(false);
        } else {
            setTarjetasSeleccionadas([...tarjetasSeleccionadas, value]);
        }

        setPlanesCredito([]);
    };

    const handlePlanes = (value) => () => {
        const existe = planesSeleccionados.indexOf(value) !== -1;
        if (existe) {
            const filter = planesSeleccionados.filter((item) => item !== value);
            setPlanesSeleccionados(filter);
            setIsTodosPlanes(false);
        } else {
            setPlanesSeleccionados([...planesSeleccionados, value]);
        }
    };

    const handleFormasPago = (value) => () => {
        const existe = formasPagoSeleccionados.indexOf(value) !== -1;
        if (existe) {
            const filter = formasPagoSeleccionados.filter((item) => item !== value);
            setFormasPagoSeleccionados(filter);
            setIsTodasFormaPago(false);
        } else {
            setFormasPagoSeleccionados([...formasPagoSeleccionados, value]);
        }
    };

    const onchangeTarjetas = (event, checked) => {
        const newValue = checked;
        setIsTodasTarjetas(newValue);

        if (newValue) {
            setTarjetasSeleccionadas([...tarjetasCredito]);
        } else {
            setTarjetasSeleccionadas([]);
        }
    };

    const onchangePlanes = (event, checked) => {
        const newValue = checked;
        setIsTodosPlanes(newValue);

        if (newValue) {
            setPlanesSeleccionados([...planesCredito]);
        } else {
            setPlanesSeleccionados([]);
        }
    };

    const onchangeFormaPago = (event, checked) => {
        const newValue = checked;
        setIsTodasFormaPago(newValue);

        if (newValue) {
            setFormasPagoSeleccionados([...formasPago]);
        } else {
            setFormasPagoSeleccionados([]);
        }
    };

    const buscarTarjetas = (e) => {
        const { value } = e.target;
        setTextoTarjeta(value);
        if (value === '') {
            setTarjetasCredito([...tarjetasCreditoTmp]);
            return;
        }
        const tarjetas = tarjetasCreditoTmp.filter((item) => item.descripcion.toUpperCase().includes(value.toUpperCase()));
        setTarjetasCredito(tarjetas);
    };

    const procesarRecaps = (e) => {
        const tarjetas = tarjetasSeleccionadas.map((item) => item.codigo);
        let planes = planesSeleccionados.map((item) => item.codigo);
        const formasPago = formasPagoSeleccionados.map((item) => item.codigo);

        if (tarjetas.length === 0) {
            notify('Seleccione al menos una tarjeta', notifyLevel.INFO);
            return;
        }

        if (planes.length === 0) {
            notify('Seleccione al menos un plan', notifyLevel.INFO);
            return;
        }

        if (formasPago.length === 0) {
            notify('Seleccione al menos una forma de pago', notifyLevel.INFO);
            return;
        }
        if (moment(fechaInicio).isAfter(fechaFin)) {
            notify('Seleccione un rango de fechas valido', notifyLevel.INFO);
            return;
        }

        if (isTodosPlanes) {
            planes = planesSeleccionadosTmp.map((item) => item.codigo);
        }

        setIsLoadingStatus(true);
        setAviso('');
        const fusion = idEmpresa.toString().concat(',', empresaSANAOKI);
        const params = new URLSearchParams({
            tarjetas: tarjetas.join(','),
            planesCr: planes.join(','),
            formasPago: formasPago.join(','),
            empresa: fusion,
            sucursal: idSucursal,
            fechaDocs: fechaInicio,
            fechaHasta: fechaFin,
            tipoProceso: 'MANUAL',
        });

        fetch(`${VITAL_CARD_RECAPS_PROCESAR}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                setAviso(json.aviso);
            }).catch(() => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoadingStatus(false);
            });
    };

    if (loading) return <Loading />;

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return (
        <>
            <Card>
                <CardContent>
                    <br />
                    <Grid container spacing={3}>
                        <Grid item xs={4}>
                            <div style={divListStyles}>
                                <FormControl variant="filled" hiddenLabel>
                                    <FilledInput
                                        onChange={buscarTarjetas}
                                        value={textoTarjeta}
                                        id="reference-many-search"
                                        style={{ width: '100%', marginBottom: '5px' }}
                                        endAdornment={
                                            <InputAdornment position="end">
                                                <SearchIcon color="disabled" />
                                            </InputAdornment>}
                                        placeholder={translate('ra.action.search')}
                                        margin="dense"
                                    />
                                </FormControl>

                                <List className={classes.list} dense={true} disablePadding={true}>
                                    {tarjetasCredito.map((item) => {
                                        const labelId = `checkbox-list-label-${item.codigo}`;
                                        return (
                                            <ListItem key={item.codigo} role={undefined} dense={true} button
                                                onClick={handleTarjetas(item)}>
                                                <ListItemIcon>
                                                    <Checkbox
                                                        edge="start"
                                                        checked={tarjetasSeleccionadas.indexOf(item) !== -1}
                                                        tabIndex={-1}
                                                        disableRipple
                                                        inputProps={{ 'aria-labelledby': labelId }}
                                                    />
                                                </ListItemIcon>
                                                <ListItemText id={labelId} primary={item.descripcion} />
                                            </ListItem>
                                        );
                                    })}
                                </List>
                            </div>
                            <Checkbox
                                name="cbTarjetas"
                                checked={isTodasTarjetas}
                                value={isTodasTarjetas}
                                onChange={onchangeTarjetas}
                            /> Todas las tarjetas
                        </Grid>
                        <Grid item xs={4}>
                            <div style={divListStyles}>
                                <Typography style={listTitleStyles}>Plan Crédito</Typography>
                                {isLoadingPlanes ? loadingDiv
                                    : <List className={classes.list} dense={true} disablePadding={true}>
                                        {planesCredito.map((item) => {
                                            const labelId = `checkbox-list-label-${item.codigo}`;
                                            return (
                                                <ListItem key={item.codigo} role={undefined} dense={true} button
                                                    onClick={handlePlanes(item)}>
                                                    <ListItemIcon>
                                                        <Checkbox
                                                            edge="start"
                                                            checked={planesSeleccionados.indexOf(item) !== -1}
                                                            tabIndex={-1}
                                                            disableRipple
                                                            inputProps={{ 'aria-labelledby': labelId }}
                                                        />
                                                    </ListItemIcon>
                                                    <ListItemText id={labelId} primary={item.descripcion} />
                                                </ListItem>
                                            );
                                        })}
                                    </List> }
                            </div>
                            <FormControlLabel
                                style={{ padding: '5px' }}
                                control={
                                    <Checkbox
                                        name="cbPlanes"
                                        checked={isTodosPlanes}
                                        value={isTodosPlanes}
                                        onChange={onchangePlanes}
                                    />
                                }
                                label="Todos los planes"
                            />
                        </Grid>
                        <Grid item xs={4}>
                            <div style={divListStyles}>
                                <Typography style={listTitleStyles}>Formas Pago</Typography>
                                {isLoadingFormasPago ? loadingDiv
                                    : <List className={classes.list} dense={true} disablePadding={true}>
                                        {formasPago.map((item) => {
                                            const labelId = `checkbox-list-label-${item.codigo}`;
                                            return (
                                                <ListItem key={item.codigo} role={undefined} dense={true} button
                                                    onClick={handleFormasPago(item)}>
                                                    <ListItemIcon>
                                                        <Checkbox
                                                            edge="start"
                                                            checked={formasPagoSeleccionados.indexOf(item) !== -1}
                                                            tabIndex={-1}
                                                            disableRipple
                                                            inputProps={{ 'aria-labelledby': labelId }}
                                                        />
                                                    </ListItemIcon>
                                                    <ListItemText id={labelId} primary={item.descripcion} />
                                                </ListItem>
                                            );
                                        })}
                                    </List>}
                            </div>
                            <FormControlLabel
                                style={{ padding: '5px' }}
                                control={
                                    <Checkbox
                                        name="cbFormas"
                                        checked={isTodasFormaPago}
                                        value={isTodasFormaPago}
                                        onChange={onchangeFormaPago}
                                    />
                                }
                                label="Todas las formas"
                            />
                        </Grid>
                    </Grid>
                    <hr />
                    <br />
                    <Grid container spacing={3}>
                        <Grid item xs={3} >
                            <TextFieldUi
                                InputLabelProps={{
                                    shrink: true,
                                }}
                                label="Desde"
                                type="date"
                                defaultValue={moment().format('YYYY-MM-DD')}
                                inputProps={{
                                    max: moment().format('YYYY-MM-DD'),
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
                        <Grid item xs={4} >
                            <TextFieldUi
                                InputLabelProps={{
                                    shrink: true,
                                }}
                                label="Hasta"
                                type="date"
                                defaultValue={moment().format('YYYY-MM-DD')}
                                inputProps={{
                                    max: moment().format('YYYY-MM-DD'),
                                    min: fechaInicio,
                                }}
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
                    <Grid container spacing={1}>
                        <Grid item xs={4} >
                            <Button
                                variant="contained"
                                color="primary"
                                style={{ textTransform: 'none' }}
                                disabled={isLoadingStatus}
                                startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <SpellcheckIcon />}
                                onClick={procesarRecaps}
                            >
                                Procesar Recaps
                            </Button>
                        </Grid>
                    </Grid>
                    <br/>
                    <Grid container spacing={1}>
                        <Grid item xs={12} >
                            <TextFieldUi
                                id="outlined-multiline-static"
                                label="Proceso"
                                multiline
                                fullWidth
                                rows={6}
                                value={aviso}
                                variant="outlined"
                            />
                        </Grid>
                    </Grid>
                </CardContent>
                <CardActions>
                </CardActions>
            </Card>
            <br />
        </>
    );
};
export default TarjetasView;
