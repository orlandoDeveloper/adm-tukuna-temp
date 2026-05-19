import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Box,
    Button,
    Card,
    CardActions,
    CardContent, FilledInput,
    FormControl,
    FormControlLabel,
    Grid, InputAdornment,
    makeStyles,
    TextField as TextFieldUi,
    Tooltip,
} from '@material-ui/core';
import {
    Datagrid,
    DateField,
    Filter,
    SelectInput,
    SimpleForm,
    TextField,
    TextInput,
    useTranslate,
    Pagination, ListContextProvider,
    minLength,
    maxLength,
    NumberInput,
    useNotify, Loading, required,
} from 'react-admin';
import Checkbox from '@material-ui/core/Checkbox';
import MonetizationOnIcon from '@material-ui/icons/MonetizationOn';
import CircularProgress from '@material-ui/core/CircularProgress';
import AccountBalanceWalletIcon from '@material-ui/icons/AccountBalanceWallet';
import keyBy from 'lodash/keyBy';
import SearchIcon from '@material-ui/icons/Search';
import moment from 'moment';
import DateFnsUtils from '@date-io/date-fns';

import { MuiPickersUtilsProvider, DatePicker } from '@material-ui/pickers';

import uuid from 'react-uuid';
import {
    setIsLoadingButton,
    setShowModalEmpreSucur,
} from '../../commons/branchcompany/DialogBranchCompanySlice';

import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import {
    VITAL_CARD_REPORTS_BALANCE,
    VITAL_CARD_REPORTS_SALDOS,
    VITAL_CARD_RE_PRINT_SALDOS,
} from '../../../api-router/api-router';
import { MONTHS, notifyLevel } from '../../../configuration/commons';
import { setJsonResponse } from '../../websocket-client/WebSocketClientSlice';

const useStylesFilterForm = makeStyles({
    formClassName: { backgroundColor: 'red', width: '100%' },
    inputComponent: { width: '50%' },
});

const useStyles = makeStyles((theme) => ({
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    tableCell: {
        maxWidth: 300,
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
    },
}));

const GlobalFilter = (props) => {
    const handleChange = (event) => {
        const input = event.target;
        const start = input.selectionStart;
        const end = input.selectionEnd;
        // form.change('facName', input.value.toUpperCase());
    };
    return <Filter {...props}>
        <TextInput label="Descripción"
            source="facName" alwaysOn onChange={(e) => handleChange(e)} autoCapitalize="words" inputProps={{ style: { textTransform: 'uppercase' } }} />
    </Filter>;
};

const ReportBalanceMain = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const uuidUser = localStorage.getItem('uuid');
    const { title } = props;
    const notify = useNotify();
    const classes = useStyles();
    const dispatch = useDispatch();
    const translate = useTranslate();
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const [empresa, setEmpresa] = useState(0);
    const [sucursal, setSucursal] = useState(0);
    const [selectedSaldos, setSelectedSaldos] = useState({});
    const [dataSaldos, setDataSaldos] = useState([]);
    const [selectedSaldosId, setSelectedSaldosId] = useState([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [perPage, setPerPage] = useState(5);
    const [descripcion, setDescripcion] = useState('');
    const [isEnabledSelectSaldos, setIsEnabledSelectSaldos] = useState(true);
    const [tarjetaCredito, setTarjetaCredito] = useState(true);
    const [year, setYear] = useState(0);
    const [month, setMonth] = useState(0);
    const [reprint, setReprint] = useState(false);
    // const REPRINT_ID = 'Reporte definitivo ya emitido, debe reimprimirlo...';
    const [isLoadingReport, setIsLoadingReport] = useState(false);
    const [isValid, setIsValid] = useState(false);

    const [isLoadingReimpresion, setIsLoadingReimpresion] = useState(false);
    const [loading, setLoading] = useState(undefined);

    const [date, setDate] = useState(null);

    const onSelectBusinessAndSucursal = () => {
        if (idEmpresa !== 0 && idSucursal !== 0) {
            dispatch(setIsLoadingButton(true));
            setEmpresa(idEmpresa);
            setSucursal(idSucursal);
            dispatch(setShowModalEmpreSucur(false));
            cargarSaldos();
        } else {
            notify('Debe seleccionar Emppresa y Sucursal', notifyLevel.ERROR);
        }
    };

    const initialStateValue = [{ id: 0, value: ' --- Select A State --- ' }];

    useEffect(() => {
        setDataSaldos([]);
        if (idEmpresa !== 0 && idSucursal !== 0) cargarSaldos();
    }, [page, perPage, descripcion]);

    useEffect(() => {
        console.log();
        return (() => {
            dispatch(setIsLoadingButton(false));
        });
    }, []);

    function cargarSaldos() {
        setLoading(true);
        const filter = { empresa: idEmpresa, sucursal: idSucursal };
        if (descripcion !== '') filter.facName = descripcion;

        const params = new URLSearchParams({
            filter: JSON.stringify(filter),
            page: page - 1,
            size: perPage,
        });
        fetch(`${VITAL_CARD_REPORTS_BALANCE}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                setTotal(response.headers.get('size'));
                setLoading(false);
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setDataSaldos(json.tipoFacturas);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                dispatch(setIsLoadingButton(false));
            });
    }

    const onToggleItemTable = (id, event) => {
        const isSaldosSelected = selectedSaldosId.findIndex((saldo) => saldo === id) !== -1;
        setReprint(false);

        if (isSaldosSelected) {
            const saldo = selectedSaldosId.filter((saldo) => saldo !== id);
            setSelectedSaldosId(saldo);
            setSelectedSaldos({});
            setIsEnabledSelectSaldos(true);
        } else {
            setSelectedSaldosId([id, ...selectedSaldosId]);

            const index = dataSaldos.findIndex((saldo) => saldo.id === id);
            setSelectedSaldos(dataSaldos[index]);
            setIsEnabledSelectSaldos(false);
        }
    };

    const BooleanCheckLiq = ({ record = {}, source }) => <Checkbox disabled={true} checked={record.seContabiliza === 'S'} color="primary" />;

    const handleOnClickReporteAntiguedad = (e) => {
        if (month === 0) {
            notify('Seleccione el mes es requerido..........!', notifyLevel.WARN);
            return;
        }

        if (year === 0 || year < 0) {
            notify('Seleccione el año es requerido', notifyLevel.WARN);
            return;
        }

        if (!selectedSaldos.id) {
            notify('Seleccione el saldo es requerido', notifyLevel.WARN);
            return;
        }
        reporteSaldosNacional();
    };

    const handleOnClickReporteReimpresion = (e) => {
        if (month === 0) {
            notify('Seleccione el mes es requerido..........!!!', notifyLevel.WARN);
            return;
        }

        if (year === 0 && year < 0) {
            notify('Ingrese el año es requerido', notifyLevel.WARN);
            return;
        }

        if (!selectedSaldos.id) {
            notify('Seleccione tipos de factura es requerido', notifyLevel.WARN);
            return;
        }
        reimpresionSaldos();
    };

    const reporteSaldosNacional = async () => {
        setReprint(false);
        setIsLoadingReport(true);
        const fileId = uuid();
        const params = new URLSearchParams({
            empresa: idEmpresa,
            sucursal: idSucursal,
            tipoFactura: selectedSaldosId.toString(),
            descripcionTipoFact: selectedSaldos.descripcion,
            mes: month,
            anio: year,
            tarjCredito: tarjetaCredito ? 'S' : 'N',
            uuid: uuidUser,
            fileId,
        });

        await fetch(`${VITAL_CARD_REPORTS_SALDOS}?${params.toString()} `, {
            headers: { authorization: `Bearer ${user.token}`, menuOption: 'reportbalance' },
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
                    notify(translate(`reportbalance.reports.${json.alert.message}`), notifyLevel.INFO); // TODO: Revisar retorno de mensaje
                }
            })
            .finally(() => {
                setIsLoadingReport(false);
            });
    };

    const reimpresionSaldos = async () => {
        setIsLoadingReimpresion(true);
        const fileId = uuid();
        const params = new URLSearchParams({
            empresa: idEmpresa,
            sucursal: idSucursal,
            tipoFactura: selectedSaldosId.toString(),
            descripcionTipoFact: selectedSaldos.descripcion,
            mes: month,
            anio: year,
            tarjCredito: tarjetaCredito ? 'S' : 'N',
            uuid: uuidUser,
            fileId,
        });
        await fetch(`${VITAL_CARD_RE_PRINT_SALDOS}?${params.toString()} `, {
            headers: { authorization: `Bearer ${user.token}`, menuOption: 'reportbalance' },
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
                    notify('Error al generar archivo', notifyLevel.ERROR); // TODO: Revisar retorno de mensaje
                }
                cleamParams();
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoadingReimpresion(false);
            });
    };

    const yearNumberFormat = (num) => {
        const newNum = num.replace(/[-]+/g, '');
        let x;
        if (newNum.length <= 4) {
            x = newNum;
        }/* else if (newNum.length > 3 && newNum.length <= 6) {
            x = `${newNum.slice(0, 3)}-${newNum.slice(3, 6)}`;
        } else {
            x = `${newNum.slice(0, 3)}-${newNum.slice(3, 6)}-${newNum.slice(6, 10)}`;
        } */
        return x;
    };

    function cleamParams() {
        setMonth(0);
        setYear(0);
        setTarjetaCredito(false);
        setSelectedSaldosId([]);
        setDate(null);
        cargarSaldos();
    }

    const dateParser = (v) => {
        // v is a `Date` object
        // eslint-disable-next-line no-restricted-globals
        if (!(v instanceof Date) || isNaN(v)) return;
        const pad = '00';
        const yy = v.getFullYear().toString();
        const mm = (v.getMonth() + 1).toString();
        const dd = v.getDate().toString();
        // eslint-disable-next-line consistent-return
        return `${yy}-${(pad + mm).slice(-2)}-${(pad + dd).slice(-2)}`;
    };

    const digitGroup = (value) => {
        if (value === undefined || value === null || /^\s*$/g.test(value)) {
            return '';
        }
        value = value.toString();
        value = value.replace(/,/g, '');
        const str = value.toString().split('.');
        if (str[0].length > 4) {
            str[0] = str[0].replace(/(\d)(?=(\d{3})+$)/g, '$1,');
        }
        const result = str.join('.');
        return result;
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return <>
        <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} />
        <Card>
            <CardContent>
                <OutlinedDiv label='Selección'>
                    <SimpleForm toolbar={false} initialValues={{ typeSubscription: month, anio: year }}>
                        <div style={{ width: '35%' }}>
                            <Box display={{ md: 'block', lg: 'flex' }}>
                                <Box flex={2} mr={{ md: 0, lg: '0.5em' }}>
                                    <Box display={{ xs: 'block', sm: 'flex' }}>
                                        <Box flex={1} mr={{ xs: 0, sm: '1.5em' }}>
                                            <SelectInput
                                                source="typeSubscription"
                                                choices={MONTHS}
                                                label="Mes"
                                                value={month}
                                                required={true}
                                                onChange={(e) => {
                                                    setMonth(e.target.value);
                                                    setReprint(false);
                                                }}
                                            />
                                        </Box>
                                        <Box flex={1} ml={{ xs: '0', sm: '0.10em' }}>
                                            <MuiPickersUtilsProvider utils={DateFnsUtils} >
                                                <DatePicker
                                                // error={cutoffDateError}
                                                    views={['year']}
                                                    variant="inline"
                                                    animateYearScrolling
                                                    autoOk
                                                    margin="dense"
                                                    label="Año"
                                                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}
                                                    // invalidDateMessage={translate('statement.cutoffDateError')}
                                                    value={date}
                                                    // defaultValue={cutoffDate}
                                                    onChange={(date) => {
                                                        const selectedDate = moment(date);
                                                        setYear(selectedDate.format('YYYY'));
                                                        setDate(selectedDate);
                                                    // setCutoffDate(selectedDate.format('YYYY-MM-DD'));
                                                    }}
                                                    maxDate={new Date()}
                                                />
                                            </MuiPickersUtilsProvider>
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>
                            <Box display="flex" p={0} alignItems="flex-start">
                                <Box p={1} width="100%">
                                    <FormControlLabel
                                        control={<Checkbox checked={tarjetaCredito} onChange={(event, value) => setTarjetaCredito(value)}
                                            name="tarjetaCredito" />}
                                        label="Tarjeta Crédito"
                                    />
                                </Box>
                            </Box>
                        </div>
                    </SimpleForm>
                </OutlinedDiv>
            </CardContent>
            <CardActions>
                <Button
                    variant="contained"
                    color="primary"
                    // disabled={reprint}
                    style={{ textTransform: 'none' }}
                    onClick={handleOnClickReporteAntiguedad}
                    disabled={isLoadingReport }
                    startIcon={isLoadingReport ? <CircularProgress size={'24px'} /> : <MonetizationOnIcon />}
                >
                    {translate('reportbalance.labels.finalBalances')}
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    style={{ textTransform: 'none' }}
                    onClick={handleOnClickReporteReimpresion}
                    disabled={isLoadingReimpresion}
                    // startIcon={<AccountBalanceWalletIcon />}
                    startIcon={isLoadingReimpresion ? <CircularProgress size={'24px'} /> : <AccountBalanceWalletIcon />}
                >
                    {translate('reportbalance.labels.balancesReprint')}
                </Button>
            </CardActions>
        </Card>
        <br />
        <Card>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item xs={6}>
                        <FormControl variant="filled" hiddenLabel>
                            <FilledInput
                                onChange={(event) => {
                                    setDescripcion(event.target.value);
                                }}
                                value={descripcion}
                                id="reference-many-farmacys"
                                style={{ textTransform: 'none' }}
                                endAdornment={
                                    <InputAdornment position="end">
                                        <SearchIcon color="disabled" />
                                    </InputAdornment>}
                                placeholder={translate('ra.action.search')}
                                margin="dense"
                            />
                        </FormControl>

                    </Grid>
                </Grid>
                <br/>
                {loading && dataSaldos.length === 0 ? <Loading /> : <ListContextProvider value={{
                    data: keyBy(dataSaldos, 'id'),
                    ids: dataSaldos.map(({ id }) => id),
                    currentSort: { field: 'id', order: 'DESC' },
                    basePath: '/balances',
                    selectedIds: selectedSaldosId,
                }} >
                    <Tooltip title="Tipos de facturas" placement="top">
                        <Datagrid hasBulkActions={true} onSelect={(e) => undefined}
                            onToggleItem={onToggleItemTable}>
                            <TextField source="id" headerClassName={classes.tableHeader} sortable={false}/>
                            <TextField source="descripcion" headerClassName={classes.tableHeader} sortable={false}/>
                            <DateField source="fechaContabilizacion" options={{ timeZone: 'UTC' }} headerClassName={classes.tableHeader} sortable={false}/>
                            <BooleanCheckLiq source="seContabiliza" headerClassName={classes.tableHeader} sortable={false}/>
                            <DateField source="saldoMensual" options={{ timeZone: 'UTC' }} headerClassName={classes.tableHeader} sortable={false}/>
                        </Datagrid>
                    </Tooltip>
                    <Pagination
                        page={page}
                        perPage={perPage}
                        setPage={setPage}
                        setPerPage={setPerPage}
                        total={total}
                    />
                </ListContextProvider> }

            </CardContent>
        </Card>
    </>;
};
export default ReportBalanceMain;
