import * as React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import {
    Button,
    Card,
    CardContent,
    FormControl,
    Grid,
    TextField as TextFieldUi,
    InputLabel,
    Select,
    MenuItem, CircularProgress, FilledInput, InputAdornment,
} from '@material-ui/core';
import {
    useTranslate, useNotify, Datagrid, ListContextProvider, TextField, Loading,
} from 'react-admin';
import { useEffect, useState } from 'react';
import keyBy from 'lodash/keyBy';
import { useSelector } from 'react-redux';
import SearchIcon from '@material-ui/icons/Search';
import moment from 'moment';
import {
    VITAL_CARD_PRC_IN_DC1_CLAS_MOVIMIENTO,
    VITAL_CARD_PRC_IN_DC1_FACTURAS,
    VITAL_CARD_PRC_IN_DC1_FARMACIAS, VITAL_CARD_PRC_IN_DC1_TIPO_MOVIMIENTO,
} from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';
import DialogEmpleado from './Dialog/DialogEmpleado';
import DialogEmpleadoCC from './Dialog/DialogEmpleadoCallCenter';
import DialogFactura from './Dialog/DialogFacturas';
import DialogBusinessSelects from '../accountsreceivable/DialogBusinessSelects';

const useStyles = makeStyles((theme) => ({
    circularProgress: {
        marginLeft: '5px',
    },
    Button: {
        marginTop: '5px',
    },
    textField: {
        marginLeft: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    formControl: {
        margin: theme.spacing(1),
        minWidth: 120,
        width: '100%',
    },
    list: {
        height: '400px',
        overflow: 'auto',
    },
    resize: {
        fontSize: '0.5rem',
    },
    root: {
        margin: 0,
        padding: theme.spacing(2),
    },
}));

const divListStyles = {
    border: '1px solid #949494',
    borderRadius: '5px',
    padding: '5px',
    height: '450px',
};

const styles = (theme) => ({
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

const InCD1Main = (props) => {
    const classes = useStyles();
    const translate = useTranslate();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));

    const empresaId = useSelector((state) => state.dialogBusiness.empresaId);

    const [desde, setDesde] = useState(moment().format('YYYY-MM-DD'));
    const [hasta, setHasta] = useState(moment().format('YYYY-MM-DD'));
    const [documento, setDocumento] = useState(null);
    const [tipoMovimiento, setTipoMovimiento] = useState(null);
    const [clasMovimiento, setClasMovimiento] = useState(null);
    const [tContinuo, setTContinuo] = useState(null);
    const [donacion, setDonacion] = useState('T');
    const [canalVenta, setCanalVenta] = useState(null);
    const [cancelada, setCancelada] = useState(null);
    const [aed, setAed] = useState(null);
    const [cajero, setCajero] = useState(null);
    const [farmacia, setFarmacia] = useState({ });
    const [pdesde, setPDesde] = useState(0);
    const [phasta, setPHasta] = useState(999999999);

    const [tipoMovimientoList, setTipoMovimientoList] = useState([]);
    const [clasMovimientoList, setClasMovimientoList] = useState([]);

    const [farmaciaList, setFarmaciaList] = useState([]);
    const [facturaList, setFacturaList] = useState([]);

    const [modalEmpleado, setModalEmpleado] = useState(false);
    const [modalEmpleadoCC, setModalEmpleadoCC] = useState(false);
    const [modalFactura, setModalFactura] = useState(false);

    const [selectedId, setSelectedId] = useState([]);
    const [isEnabledSelect, setIsEnabledSelect] = useState(true);

    const [loadingFarmacia, setLoadingFarmacia] = useState(false);
    const [loadingConsultaA, setLoadingConsultaA] = useState(false);
    const [loadingConsultaB, setLoadingConsultaB] = useState(false);

    const [loading, setLoading] = useState(false);
    const [criteria, setCriteria] = useState('');

    const [controlInicio, setControlInicio] = useState(false);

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

    const empresaSANAOKI = '8,11';

    useEffect(() => {
        getTiposMovimientos();
        if (tipoMovimiento !== null) {
            getClasMovimientos();
        }
    }, [tipoMovimiento]);

    useEffect(() => {
        if (empresaId) {
            getFarmacias();
        }
    }, [empresaId]);

    const onToggleItemTable = (id, event) => {
        const isSelected = selectedId.findIndex((data) => data === id) !== -1;
        if (isSelected) {
            const record = selectedId.filter((data) => data !== id);
            setSelectedId(record);
            setIsEnabledSelect(true);
        } else {
            setSelectedId([id]);
            const index = farmaciaList.findIndex((data) => data.id === id);
            setFarmacia(farmaciaList[index]);
            setIsEnabledSelect(false);
        }
    };

    const getFarmacias = () => {
        if (controlInicio) {
            if ((documento === '' || !documento) && pdesde === 0 && phasta === 999999999) {
                notify(`${translate('incd1.fields.amountValidation')}`, notifyLevel.ERROR);
                return;
            }
        }
        setFarmaciaList([]);

        const request = {};
        if (controlInicio && desde) {
            request.desde = desde;
        }
        if (controlInicio && hasta) {
            request.hasta = hasta;
        }
        if (documento) {
            request.documento = documento;
        }
        if (pdesde !== 0 || phasta !== 999999999) {
            request.inicial = pdesde;
            request.pFinal = phasta;
        }

        if (tipoMovimiento) {
            request.tipoMovimiento = tipoMovimiento;
        }

        if (clasMovimiento) {
            request.clasificacionMovimiento = clasMovimiento;
        }

        if (tContinuo) {
            request.tratamientoContinuo = tContinuo;
        }

        if (donacion) {
            request.donacion = donacion;
        }

        if (canalVenta) {
            request.canalVenta = canalVenta;
        }

        if (cancelada) {
            request.cancelada = cancelada;
        }

        if (aed && aed.id) {
            request.empleadoEntrega = aed.id;
        }
        if (cajero && cajero.id) {
            request.empleadoRealiza = cajero.id;
        }

        switch (empresaId) { // eslint-disable-line default-case
        case 1: request.empresa = empresaId.toString().concat(',', empresaSANAOKI);
            break;
        default: request.empresa = empresaId;
            break;
        }

        // request.empresa = empresaId;
        const filterString = JSON.stringify(request);
        const params = new URLSearchParams(
            {
                filter: filterString,
                page: 0,
                size: 100000,
            },
        );
        setLoadingFarmacia(true);
        fetch(`${VITAL_CARD_PRC_IN_DC1_FARMACIAS}?${params.toString()}`, {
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
                if (json && json.farmacias && json.farmacias.length > 0) {
                    setFarmaciaList(json.farmacias);
                    setControlInicio(true);
                } else {
                    notify('No se encontraron datos', notifyLevel.INFO);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingFarmacia(false);
            });
    };

    const realizarConsulta = () => {
        if (!farmacia.id) {
            notify('No ha seleccionado la farmacia a consultar ', notifyLevel.INFO);
            return;
        }

        const request = {};

        if (desde) {
            request.desde = desde;
        }
        if (hasta) {
            request.hasta = hasta;
        }
        if (documento) {
            request.documento = documento;
        }
        if (clasMovimiento && clasMovimiento.id) {
            request.clasificacionMovimiento = clasMovimiento.id;
        }
        if (pdesde >= 0) {
            request.valorInical = pdesde;
        }
        if (phasta) {
            request.valorFinal = phasta;
        }
        if (tContinuo) {
            request.tratamientoContinuo = tContinuo;
        }
        if (donacion) {
            request.donacion = donacion;
        }
        if (aed && aed.id) {
            request.empleadoEntrega = aed.id;
        }
        if (cajero && cajero.id) {
            request.empleadoRealiza = cajero.id;
        }
        if (cancelada) {
            request.cancelada = cancelada;
        }
        if (canalVenta) {
            request.canalVenta = canalVenta;
        }
        if (farmacia && farmacia.id) {
            request.farmacia = farmacia.id;
        }

        const filterString = JSON.stringify(request);
        const params = new URLSearchParams(
            {
                filter: filterString,
                page: 0,
                size: 10000,
            },
        );
        setLoadingConsultaA(true);
        fetch(`${VITAL_CARD_PRC_IN_DC1_FACTURAS}?${params.toString()}`, {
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
                console.log(json);
                if (json.facturas && json.facturas.length) {
                    setFacturaList(json.facturas);
                    setModalFactura(true);
                } else {
                    notify('No se encontró información', notifyLevel.INFO);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingConsultaA(false);
            });
    };

    const realizarConsultaDocumento = () => {
        if (!farmacia && !farmacia.id) {
            notify('No ha seleccionado la farmacia a consultar ', notifyLevel.INFO);
            return;
        }
        if (!documento) {
            notify('No ha ingresado el número de documento a consultar ... ', notifyLevel.INFO);
            return;
        }

        const request = {};
        if (documento) {
            request.documento = documento;
        }
        if (donacion) {
            request.donacion = donacion;
        }
        if (farmacia && farmacia.id) {
            request.farmacia = farmacia.id;
        }
        if (pdesde >= 0) {
            request.valorInical = pdesde;
        }
        if (phasta) {
            request.valorFinal = phasta;
        }

        const filterString = JSON.stringify(request);
        const params = new URLSearchParams(
            {
                filter: filterString,
                page: 0,
                size: 10000,
            },
        );
        setLoadingConsultaB(true);
        fetch(`${VITAL_CARD_PRC_IN_DC1_FACTURAS}?${params.toString()}`, {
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
                if (json.facturas && json.facturas.length) {
                    setFacturaList(json.facturas);
                    setModalFactura(true);
                } else {
                    notify('No se registra número de documento, verifique por favor...', notifyLevel.INFO);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingConsultaB(false);
            });
    };

    const getTiposMovimientos = () => {
        fetch(`${VITAL_CARD_PRC_IN_DC1_TIPO_MOVIMIENTO}`, {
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
                setTipoMovimientoList(json.tmovimientos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    const getClasMovimientos = () => {
        const filterString = JSON.stringify({
            tmovimiento: tipoMovimiento,
        });
        const params = new URLSearchParams(
            {
                filter: filterString,
                page: 0,
                size: 10000,
            },
        );

        fetch(`${VITAL_CARD_PRC_IN_DC1_CLAS_MOVIMIENTO}?${params.toString()}`, {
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
                setClasMovimientoList(json.clasificacionMovs);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    };

    function renderTipoMovimiento() {
        return tipoMovimientoList.map((dt, i) => (
            <MenuItem value={dt.id} key={i} name={dt.descripcion}>{dt.id} {dt.descripcion}</MenuItem>
        ));
    }

    function renderClasMovimiento() {
        return clasMovimientoList.map((dt, i) => (
            <MenuItem value={dt.id} key={i} name={dt.descripcion}>{dt.id} {dt.descripcion}</MenuItem>
        ));
    }

    const buscarFarmacia = (event) => {
        setCriteria(event.target.value);
        setFarmaciaList([]);

        const request = {};
        if (desde) {
            request.desde = desde;
        }
        if (hasta) {
            request.hasta = hasta;
        }
        if (documento) {
            request.documento = documento;
        }
        if (pdesde && pdesde !== 0) {
            request.inicial = pdesde;
        }
        if (phasta && phasta !== 999999999) {
            request.pFinal = phasta;
        }

        switch (empresaId) { // eslint-disable-line default-case
        case 1: request.empresa = empresaId.toString().concat(',', empresaSANAOKI);
            break;
        default: request.empresa = empresaId;
            break;
        }

        // request.empresa = empresaId;
        const filterString = JSON.stringify(request);
        const params = new URLSearchParams(
            {
                filter: filterString,
                page: 0,
                size: 100000,
            },
        );
        setLoadingFarmacia(true);
        fetch(`${VITAL_CARD_PRC_IN_DC1_FARMACIAS}?${params.toString()}`, {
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
                if (json && json.farmacias && json.farmacias.length > 0) {
                    const filteredResults = json.farmacias.filter((x) => x.nombre.toUpperCase().includes(event.target.value.toUpperCase()));
                    setFarmaciaList(filteredResults);
                } else {
                    notify('No se encontraron datos', notifyLevel.INFO);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingFarmacia(false);
            });
    };

    return <>
        <DialogBusinessSelects/>
        <Card>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item xs={4} md={4}>

                        <FormControl variant="filled" hiddenLabel>
                            <FilledInput
                                onChange={buscarFarmacia}
                                value={criteria}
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
                        <div style={ farmaciaList.length > 0
                            ? {
                                flex: '1 1 auto',
                                overflowY: 'scroll',
                                overflowX: 'hidden',
                                height: '450px',
                            } : null}>
                            {
                                loading ? <Loading/> : <ListContextProvider className={classes.list} value={{
                                    data: keyBy(farmaciaList, 'id'),
                                    ids: farmaciaList.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/',
                                    selectedIds: selectedId,
                                }}>
                                    <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                        <TextField source="nombre" label={translate('incd1.fields.pharmacy')}/>
                                    </Datagrid>
                                </ListContextProvider>}
                        </div>
                    </Grid>
                    <Grid item xs={8} md={8}>
                        <Grid container spacing={2}>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('incd1.fields.desde')}
                                    value={desde}
                                    variant="filled"
                                    fullWidth
                                    onChange={(e) => {
                                        if (moment(e.target.value).isValid()) {
                                            setDesde(e.target.value);
                                            setStateI({ dateError: null });
                                            setIsValidateDate(false);
                                        } else {
                                            setIsValidateDate(true);
                                            setStateI({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                        }
                                    }}
                                    type="date"
                                    InputLabelProps={{ shrink: true }}
                                    {...{ ...(stateI.dateError ? stateI.dateError : {}) }}/>
                            </Grid>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('incd1.fields.hasta')}
                                    value={hasta}
                                    variant="filled"
                                    onChange={(e) => {
                                        if (moment(e.target.value).isValid()) {
                                            setHasta(e.target.value);
                                            setStateF({ dateError: null });
                                            setIsValidateDate(false);
                                        } else {
                                            setIsValidateDate(true);
                                            setStateF({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                        }
                                    }}
                                    disabled={isValidateDate}
                                    type="date"
                                    fullWidth
                                    InputLabelProps={{ shrink: true }}
                                    {...{ ...(stateF.dateError ? stateF.dateError : {}) }}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <TextFieldUi
                                    label={translate('incd1.fields.documento')}
                                    value={documento}
                                    variant="filled"
                                    onChange={(event) => setDocumento(event.target.value)}
                                    type="text"
                                    fullWidth
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={3}>
                                <Button variant="contained"
                                    color="primary"
                                    onClick={getFarmacias} disabled={loadingFarmacia} fullWidth> { loadingFarmacia ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('incd1.actions.todasFarmacias') }</Button>
                            </Grid>
                            <Grid item md={6}>
                                <FormControl className={classes.formControl} size="small">
                                    <InputLabel htmlFor="sc">{translate('incd1.fields.tipoMovimiento')}</InputLabel>
                                    <Select
                                        variant="filled"
                                        value={tipoMovimiento}
                                        onChange={(event) => setTipoMovimiento(event.target.value)}>
                                        <MenuItem value={null}>Seleccione</MenuItem>
                                        {renderTipoMovimiento()}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={6}>
                                <FormControl className={classes.formControl} size="small">
                                    <InputLabel htmlFor="sc">{translate('incd1.fields.clasMovimiento')}</InputLabel>
                                    <Select
                                        variant="filled"
                                        value={clasMovimiento}
                                        onChange={(event) => setClasMovimiento(event.target.value)}>
                                        <MenuItem value={null}>Seleccione</MenuItem>
                                        {renderClasMovimiento()}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item md={3}>
                                <FormControl className={classes.formControl} size="small">
                                    <InputLabel htmlFor="sc">{translate('incd1.fields.tContinuo')}</InputLabel>
                                    <Select
                                        variant="filled"
                                        value={tContinuo}
                                        onChange={(event) => setTContinuo(event.target.value)}>
                                        <MenuItem value={null}>Seleccione</MenuItem>
                                        <MenuItem value={'S'}>SI</MenuItem>
                                        <MenuItem value={'N'}>NO</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={3}>
                                <FormControl className={classes.formControl} size="small">
                                    <InputLabel htmlFor="sc">{translate('incd1.fields.donacion')}</InputLabel>
                                    <Select
                                        variant="filled"
                                        value={donacion}
                                        onChange={(event) => setDonacion(event.target.value)}>
                                        <MenuItem value={null}>Seleccione</MenuItem>
                                        <MenuItem value={'T'}>Todos</MenuItem>
                                        <MenuItem value={'N'}>Sin donacion</MenuItem>
                                        <MenuItem value={'S'}>Con donaciones</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={3}>
                                <FormControl className={classes.formControl} size="small">
                                    <InputLabel htmlFor="sc">{translate('incd1.fields.canalVenta')}</InputLabel>
                                    <Select
                                        variant="filled"
                                        value={canalVenta}
                                        onChange={(event) => setCanalVenta(event.target.value)}>
                                        <MenuItem value={null}>Seleccione</MenuItem>
                                        <MenuItem value={'F'}>Farmacias</MenuItem>
                                        <MenuItem value={'D'}>Call Center</MenuItem>
                                        <MenuItem value={'I'}>Internet</MenuItem>
                                        <MenuItem value={'B'}>Bodega</MenuItem>
                                        <MenuItem value={'W'}>Carrito de compras</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item md={3}>
                                <FormControl className={classes.formControl} size="small">
                                    <InputLabel htmlFor="sc">{translate('incd1.fields.cancelada')}</InputLabel>
                                    <Select
                                        variant="filled"
                                        value={cancelada}
                                        onChange={(event) => setCancelada(event.target.value)}>
                                        <MenuItem value={null}>Seleccione</MenuItem>
                                        <MenuItem value={'S'}>S</MenuItem>
                                        <MenuItem value={'N'}>N</MenuItem>
                                        <MenuItem value={'A'}>A</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.aed')}
                                    value={aed ? (`${aed.primerNombre} ${aed.segundoNombre} ${aed.primerApellido} ${aed.segundoApellido}`) : null}
                                    variant="filled"
                                    type="text"
                                    fullWidth
                                    placeholder={'Clic para buscar'}
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    onClick={() => { setModalEmpleado(true); }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.cajero')}
                                    value={cajero ? (`${cajero.primerNombre} ${cajero.segundoNombre} ${cajero.primerApellido} ${cajero.segundoApellido}`) : null}
                                    variant="filled"
                                    type="text"
                                    fullWidth
                                    placeholder={'Clic para buscar'}
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    onClick={() => { setModalEmpleadoCC(true); }}
                                />
                            </Grid>

                            <Grid item md={12}>
                                {translate('incd1.fields.rangoValoresDocumento')}
                            </Grid>

                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.desde')}
                                    value={pdesde}
                                    variant="filled"
                                    placeholder={'0'}
                                    fullWidth
                                    onChange={(event) => setPDesde(event.target.value)}
                                    type="number"
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item md={6}>
                                <TextFieldUi
                                    label={translate('incd1.fields.hasta')}
                                    value={phasta}
                                    variant="filled"
                                    placeholder={'999999999'}
                                    onChange={(event) => setPHasta(event.target.value)}
                                    type="number"
                                    fullWidth
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>

                            <Grid item md={6}>
                                <Button variant="contained" color="primary" onClick={realizarConsulta} disabled={isEnabledSelect && loadingConsultaA} fullWidth> { loadingConsultaA ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('incd1.actions.realizarConsulta') }</Button>
                            </Grid>
                            <Grid item md={6}>
                                <Button variant="contained" color="primary" onClick={realizarConsultaDocumento} disabled={isEnabledSelect && loadingConsultaB} fullWidth> { loadingConsultaB ? <CircularProgress className={classes.circularProgress} color="inherit" /> : translate('incd1.actions.consultaPorDocuemento') }</Button>
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>

        <DialogEmpleado
            openModal={modalEmpleado}
            closeModal={() => setModalEmpleado(false)}
            setObject={(value) => setAed(value)}/>

        <DialogEmpleadoCC
            openModal={modalEmpleadoCC}
            closeModal={() => setModalEmpleadoCC(false)}
            setObject={(value) => setCajero(value)}/>

        <DialogFactura
            openModal={modalFactura}
            closeModal={() => setModalFactura(false)}
            farmacia={farmacia}
            facturaList={facturaList}
        />
    </>;
};
export default InCD1Main;
