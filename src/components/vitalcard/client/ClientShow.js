/* eslint-disable react/no-unknown-property */
import * as React from 'react';

import {
    Show,
    TextField,
    TextInput,
    ReferenceManyField,
    DateInput,
    Datagrid,
    SimpleForm,
    Tab,
    TabbedShowLayout,
    useShowController,
    NumberField,
    useRedirect,
    useTranslate,
    DateField,
    useNotify,
    ListContextProvider,
    fetchEnd,
    useRecordContext,
    Toolbar,
    useUnselectAll,
    useEditController, useResourceContext,
} from 'react-admin';
import {
    Typography, Box, Card, CardContent, Button, DialogContent, DialogActions, Dialog, TextField as TextFieldMui,
} from '@material-ui/core';
import { useEffect, useState } from 'react';
import { withStyles, makeStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import PictureAsPdfIcon from '@material-ui/icons/PictureAsPdf';
import FormatIndentIncreaseIcon from '@material-ui/icons/FormatIndentIncrease';
import ListIcon from '@material-ui/icons/List';
import Grid from '@material-ui/core/Grid';
import keyBy from 'lodash/keyBy';
import CircularProgress from '@material-ui/core/CircularProgress';
import { useDispatch, useSelector } from 'react-redux';
import {
    VITAL_CARD_SEARCH_API,
    VITAL_CARD_STATEMENT_API,
    VITAL_CARD_REPORT_STATEMENT_API,
    VITAL_CARD_TRANSACTIONS_API,
    VITAL_CARD_DEFERRED_API,
} from '../../../api-router/api-router';

import ShowQuickInformation from './ShowQuickInformation';
import { levelErrors, notifyLevel } from '../../../configuration/commons';

import { setIdentificacionR, setNumeroTarjetaR } from './ClientShowSlice';

const stylesD = (theme) => ({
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

export const styles = {
    fecha: { display: 'inline-block' },
    valor: { display: 'inline-block', marginLeft: 32 },
    cuota: { display: 'inline-block', marginLeft: 32 },
    valcuota: { display: 'inline-block', marginLeft: 32 },
};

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
    titletab: {
        fontWeight: 'bold',
    },
}));

const currencyStyle = { style: 'currency', currency: 'USD' };

const ClientShow = (props) => {
    const controllerProps = useRecordContext(props);
    const redirect = useRedirect();
    const classes = props;
    const { id } = props;
    const translate = useTranslate();
    const notify = useNotify();
    const classess = useStyles();
    const dispatch = useDispatch();
    const user = JSON.parse(localStorage.getItem('user'));
    const [dataEstadosCuenta, setDataEstadosCuenta] = useState([]);
    const [dataTarjeta, setDataTarjeta] = useState({});
    const [dataEstadosCuentaTarjeta, setDataEstadosCuentaTarjeta] = useState([]);
    const [dataFactureTransaction, setdataFactureTransaction] = useState([]);
    const [dataDeferredTransaction, setDataDeferredTransaction] = useState([]);
    const [mensajeDebito, setMensajeDebito] = useState('');
    const [totalCuotaTransaccion, setTotalCuotaTransaccion] = useState(0);
    const [valorTotalFactura, setValorTotalFactura] = useState(0);
    const [totalConsumosFactura, setTotalConsumosFactura] = useState(0);
    const [totalPagosFactura, setTotalPagosFactura] = useState(0);

    const [mainCuotasTransaccion, setmainCuotasTransaccion] = useState([]);
    const [cabeceraCuotasTransaccion, setCabeceraCuotasTransaccion] = useState([]);

    const [estadosCuenta, setEstadosCuenta] = useState([]);

    const [isDialog, setIsDialog] = useState(false);
    const [isDialogDiferidas, setIsDialogDiferidas] = useState(false);

    const [isLoadinReporte, setIsLoadinReporte] = useState(false);
    const [isLoadinDetalle, setIsLoadinDetalle] = useState(false);

    const [selectedAccountStatement, setSelectedAccountStatement] = useState('');
    const [selectedValueToBill, setSelectedValueToBill] = useState('');

    const [filePdfs, setFilePdfs] = useState(undefined);
    const [namePdf, setNamePdf] = useState('');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState();
    const [idTarjeta, setIdTarjeta] = useState(undefined);

    const searchType = useSelector((state) => state.returnItemShow.type);

    useEffect(() => {
        window.console.log('Tipo', controllerProps);
        // if (filePdfs !== undefined) { setTimeout(() => { const titleId = document.getElementById('title'); titleId.innerHTML = 'tile'; }, 3000); }
    }, []);

    useEffect(() => {
        /* if (!controllerProps.record) {
            redirect('/clients');
            return;
        }
        if (!props.hasShow) {
            return;
        } */
        fetch(`${VITAL_CARD_SEARCH_API}/${id}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                console.log(json.tarjeta);
                console.log(json.tarjeta.tarjeta);
                setIdTarjeta(json.tarjeta.tarjeta.tarjetaOrigen);
                setDataTarjeta(json.tarjeta.tarjeta);
                // setDataEstadosCuentaTarjeta(json.tarjeta);
                setDataEstadosCuenta(json.tarjeta);
                setLoading(false);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                dispatch(fetchEnd());
            });
    }, []);

    useEffect(() => {
        if (idTarjeta !== undefined) {
            fetch(`${VITAL_CARD_STATEMENT_API}/${idTarjeta}`, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    console.log('LOG', json);
                    setEstadosCuenta(json.estados);
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                });

            fetch(`${VITAL_CARD_TRANSACTIONS_API}/${idTarjeta}`, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    console.log('JSON', json);
                    setMensajeDebito(json.mensajeDebito);
                    setValorTotalFactura(json.valorTotal);
                    setTotalConsumosFactura(json.totalConsumos);
                    setTotalPagosFactura(json.totalPagos);
                    setdataFactureTransaction(json.transacciones);
                    setLoading(false);
                }).catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                    dispatch(fetchEnd()); // stop the global loading indicator
                });
        }
    }, [idTarjeta]);

    const ButtonField = ({ source, record }) => (
        <Button
            disabled={isLoadinReporte && selectedAccountStatement === record.fechaEmision}
            onClick={() => {
                setIsLoadinReporte(true);
                setSelectedAccountStatement(record.fechaEmision);
                fetch(`${VITAL_CARD_REPORT_STATEMENT_API}?centroCostos=${record.centroCostosVitalcard}&tarjeta=${record.numeroTarjeta}&fechaEmision=${record.fechaEmision} `, {
                    headers: { authorization: `Bearer ${user.token}` },
                    method: 'GET',
                }).then((response) => response.json())
                    .then((json) => {
                        if (json.alert.level === levelErrors.INFO) {
                            setIsDialog(true);
                            const keyError = json.alert.message;
                            const message = translate(`statementaccounts.${keyError}`);
                            setNamePdf(json.file.name);
                            setFilePdfs(json.file.content);
                            notify(message, notifyLevel[json.alert.level]);
                            setIsLoadinReporte(false);
                        }
                        if (json.alert.level === levelErrors.ERROR) {
                            const keyError = json.alert.message;
                            const message = translate(`statementaccounts.${keyError}`);
                            notify(message, notifyLevel[json.alert.level]);
                            setIsLoadinReporte(false);
                        }
                    });
            }}
        >
            <PictureAsPdfIcon />  {isLoadinReporte && selectedAccountStatement === record.fechaEmision ? <CircularProgress size={'24px'} /> : ''}Reporte
        </Button>
    );

    const ButtonFacture = ({ source, record }) => {
        if (record.transaccion.numeroPlazos > 1) {
            return (<Button
                disabled={isLoadinDetalle && selectedValueToBill === record.transaccion.codigo}
                onClick={() => {
                    setIsLoadinDetalle(true);
                    setSelectedValueToBill(record.transaccion.codigo);
                    const body = { codigoTransaccion: record.transaccion.codigo };
                    fetch(`${VITAL_CARD_DEFERRED_API}`, {
                        headers: {
                            authorization: `Bearer ${user.token}`,
                            Accept: 'application/json, text/plain',
                            'Content-Type': 'application/json;charset=UTF-8',
                        },
                        method: 'POST',
                        body: JSON.stringify(body),
                    })
                        .then((response) => response.json())
                        .then((json) => {
                            setDataDeferredTransaction(json.diferidas);
                            setTotalCuotaTransaccion(json.totalDiferido);
                            setIsDialogDiferidas(true);
                            setmainCuotasTransaccion(record);
                            setCabeceraCuotasTransaccion(record.transaccion);
                            setIsLoadinDetalle(false);
                        });
                }}><FormatIndentIncreaseIcon /> {isLoadinDetalle && selectedValueToBill === record.transaccion.codigo
                    ? <CircularProgress size={'24px'} /> : 'Detalle'}</Button>);
        } return null;
    };

    const handleChange = (event) => {
        // console.log('Entro', event);
    };

    const myClick = (event) => {
        console.log('clicked !', event); // refContainer is null !!!
    };

    const handleClose = () => {
        setIsDialog(false);
        setIsDialogDiferidas(false);
    };

    const PostTitle = (props) => <span>Cliente: {`${dataTarjeta.identificacion}`} - Tarjeta {`#${dataTarjeta.numeroTarjeta}`}</span>;

    const DialogTitle = withStyles(stylesD)((props) => {
        const {
            children, classes, onClose, ...other
        } = props;
        return (
            <MuiDialogTitle disableTypography className={classes.root} {...other}>
                <Typography variant="h6">{children}</Typography>
                {onClose ? (
                    <IconButton aria-label="close" className={classes.closeButton} onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                ) : null}
            </MuiDialogTitle>
        );
    });

    const PostCreateToolbar = (props) => (
        <Toolbar {...props}>
            <Button >Listar</Button>
        </Toolbar>
    );

    return <>
        <Card className={classes.card}>
            <CardContent>
                <Button
                    style={{ float: 'right', paddingRight: '25px' }}
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<ListIcon />}
                    onClick={() => {
                        if (searchType === 'IDENTIFICACION') {
                            dispatch(setIdentificacionR(dataTarjeta.identificacion));
                            dispatch(setNumeroTarjetaR(''));
                        }

                        if (searchType === 'NUMERO_TARJETA') {
                            dispatch(setNumeroTarjetaR(id));
                            dispatch(setIdentificacionR(''));
                        }

                        redirect('/clients');
                    }}
                > Listar
                </Button>
                <br/>
                <br/>
                <Show {...props} title={<PostTitle />} >
                    <TabbedShowLayout >
                        <Tab label="Informacion Cliente" className={classes.titletab} >
                            <SimpleForm toolbar={null}
                                onSubmit={null}>
                                <Box p="1em" fullWidth={true}>
                                    <Box display="flex">
                                        <Box flex={2} mr="1em">
                                            <Box display="flex">
                                                <Box flex={0.5} mr="0.5em">
                                                    <TextFieldMui value={dataTarjeta.numeroTarjeta} variant="filled" label="Numero Tarjeta" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}/>
                                                    {/* <TextInput disabled={true} value={dataTarjeta.numeroTarjeta} source={dataTarjeta.numeroTarjeta} label="Numero Tarjeta" */}
                                                    {/*    fullWidth={true} */}
                                                    {/*    options={{ fullWidth: true }} */}
                                                    {/* /> */}
                                                </Box>
                                                <Box flex={0.5} ml="0.5em">
                                                    <TextFieldMui value={dataTarjeta.identificacion} variant="filled" label="Cliente número" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}/>
                                                    {/* <TextInput source="identificacion" label="Cliente número" resource="Identificacion" options={{ fullWidth: true }} disabled={true} /> */}
                                                </Box>
                                                <Box flex={1} ml="0.5em">
                                                    <TextFieldMui value={dataEstadosCuenta.namecentrocosto} variant="filled" label="Centro Costo" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}/>
                                                    {/* <TextInput disabled={true} initialValue={dataEstadosCuenta.namecentrocosto} source="namecentrocosto" */}
                                                    {/*    options={{ fullWidth: true }} /> */}
                                                </Box>
                                            </Box>
                                            <Box display="flex">
                                                <Box flex={0.5} mr="0.5em">
                                                    <TextInput disabled={true} initialValue={dataEstadosCuenta.numeroUnico} source="numeroUnico" label="Cliente número"
                                                        options={{ fullWidth: true }} />
                                                </Box>
                                                <Box flex={0.5} mr="0.5em">
                                                    <DateInput label={translate('resources.statements.fields.ClienteDesde')} source="clienteDesde"
                                                        options={{ format: 'yyyy-MM-dd' }} defaultValue={dataEstadosCuenta.clienteDesde}
                                                        disabled={true} fullWidth={true} />
                                                </Box>
                                                <ShowQuickInformation {...props} id={dataTarjeta.persona} />
                                            </Box>
                                            <Box display="flex">
                                                <Box flex={2} mr="0.5em">
                                                    <TextFieldMui value={dataTarjeta.primerApellido} variant="filled" label="Primer Apellido" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}/>
                                                    {/* <TextInput source="primerApellido" defaultValue={dataEstadosCuenta.primerApellido} */}
                                                    {/*    options={{ fullWidth: true }} disabled={true} /> */}
                                                </Box>
                                                <Box flex={2} mr="0.5em">
                                                    <TextFieldMui value={dataTarjeta.segundoApellido} variant="filled" label="Segundo Apellido" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}/>
                                                    {/* <TextInput source="segundoApellido" options={{ fullWidth: true }} disabled={true} /> */}
                                                </Box>
                                                <Box flex={1} mr="0.5em">
                                                    <TextFieldMui value={dataTarjeta.primerNombre} variant="filled" label="Primer Nombre" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}/>
                                                    {/* <TextInput source="primerNombre" options={{ fullWidth: true }} disabled={true} /> */}
                                                </Box>
                                                <Box flex={2} ml="0.5em">
                                                    <TextFieldMui value={dataTarjeta.razonSocial} variant="filled" label="Razón Social" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                    />
                                                    {/* <TextInput source="razonSocial" options={{ fullWidth: true }} disabled={true} /> */}
                                                </Box>
                                            </Box>
                                            <br/>
                                            <Box display="flex">
                                                <Box flex={2} mr="0.5em">
                                                    <TextFieldMui value={dataTarjeta.fechaCaducidadServicio} variant="filled" label="Fecha Caducidad Servicio" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                        type="date"
                                                    />
                                                    {/* <DateInput label={translate('resources.statements.fields.FechaCaducidadServicio')} source="FechaCaducidadServicio" */}
                                                    {/*    options={{ format: 'yyyy-MM-dd' }} defaultValue={dataEstadosCuentaTarjeta.fechaCaducidadServicio} */}
                                                    {/*    disabled={true} fullWidth={true} /> */}

                                                </Box>
                                                <Box flex={2} ml="0.5em">
                                                    <TextFieldMui value={dataTarjeta.fechaVencimiento} variant="filled" label="Fecha Máxima Pago" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                        type="date"
                                                    />
                                                    {/* <DateInput label={translate('resources.statements.fields.FechaMaximaPagoEc')} source="FechaMaximaPago" */}
                                                    {/*    options={{ format: 'yyyy-MM-dd' }} defaultValue={dataEstadosCuentaTarjeta.fechaVencimiento} */}
                                                    {/*    disabled={true} fullWidth={true} /> */}
                                                </Box>
                                                <Box flex={2} ml="0.5em">
                                                    <TextFieldMui value={dataTarjeta.fechaEmision} variant="filled" label="Fecha Emision" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                        type="date"
                                                    />
                                                    {/* <DateInput source="FechaEmision" options={{ format: 'yyyy-MM-dd' }} initialValue={dataEstadosCuentaTarjeta.fechaEmision} */}
                                                    {/*    disabled={true} fullWidth={true} /> */}
                                                </Box>
                                            </Box>
                                            <br/>
                                            <Box display="flex">
                                                <Box flex={2} mr="0.5em">
                                                    <TextFieldMui value={dataTarjeta.fechaCaducidadPlastico} variant="filled" label="Fecha Caducidad Plastico" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                        type="date"
                                                    />
                                                    {/* <DateInput source="FechaCaducidadPlastico" options={{ format: 'yyyy-MM-dd' }} initialValue={dataEstadosCuentaTarjeta.fechaCaducidadPlastico} */}
                                                    {/*    disabled={true} fullWidth={true} /> */}
                                                </Box>
                                                <Box flex={2} ml="0.5em">
                                                    <TextFieldMui value={dataTarjeta.fechaCorteEc} variant="filled" label="Fec. Ultimo Corte" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                        type="date"
                                                    />
                                                    {/* <DateInput label={translate('resources.statements.fields.FechaCorteEc')} source="FechaCorteEc" options={{ format: 'yyyy-MM-dd' }} */}
                                                    {/*    defaultValue={dataEstadosCuentaTarjeta.fechaCorteEc} */}
                                                    {/*    disabled={true} fullWidth={true} /> */}
                                                </Box>
                                                <Box flex={2} ml="0.5em">
                                                    <TextFieldMui value={dataTarjeta.cupo} variant="filled" label="Cupo Total" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                    />
                                                    {/* <TextInput label={translate('resources.statements.fields.Cupo')} source="Cupo" initialValue={dataEstadosCuentaTarjeta.cupo} */}
                                                    {/*    disabled={true} options={{ fullWidth: true }} /> */}
                                                </Box>
                                            </Box>
                                            <br/>
                                            <Box display="flex">
                                                <Box flex={2} mr="0.5em">
                                                    <TextFieldMui value={dataTarjeta.productoVitalcard} variant="filled" label="Producto Vitalcard" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                    />
                                                    {/* <TextInput label={translate('resources.statements.fields.ProductoVitalcard')} source="ProductoVitalcard" */}
                                                    {/*    initialValue={dataEstadosCuentaTarjeta.productoVitalcard} */}
                                                    {/*    disabled={true} options={{ fullWidth: true }} /> */}
                                                </Box>
                                                <Box flex={2} ml="0.5em">
                                                    <TextFieldMui value={dataEstadosCuenta.nameestadotarjeta} variant="filled" label="Estado Tarjeta" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                    />
                                                    {/* <TextInput label={translate('resources.statements.fields.Nameestadotarjeta')} source="Nameestadotarjeta" */}
                                                    {/*    initialValue={dataEstadosCuenta.nameestadotarjeta} */}
                                                    {/*    disabled={true} options={{ fullWidth: true }} /> */}
                                                </Box>
                                                <Box flex={2} ml="0.5em">
                                                    <TextFieldMui value={dataEstadosCuenta.cupoold} variant="filled" label="Cupo Anterior" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                    />
                                                    {/* <TextInput label={translate('resources.statements.fields.Cupoold')} source="Cupoold" */}
                                                    {/*    initialValue={dataEstadosCuenta.cupoold} */}
                                                    {/*    disabled={true} options={{ fullWidth: true }} /> */}

                                                </Box>
                                            </Box>
                                            <br/>
                                            <Box display="flex">
                                                <Box flex={2} mr="0.5em">
                                                    <TextFieldMui value={dataTarjeta.tipoPaciente} variant="filled" label="Tipo Paciente" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                    />
                                                    {/* <TextInput label={translate('resources.statements.fields.TipoPaciente')} source="TipoPaciente" */}
                                                    {/*    initialValue={dataEstadosCuenta.tipoPaciente} */}
                                                    {/*    disabled={true} options={{ fullWidth: true }} /> */}
                                                </Box>
                                                <Box flex={2} ml="0.5em">
                                                    <TextFieldMui value={dataTarjeta.saldoCuenta} variant="filled" label="Saldo Cuenta" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                    />
                                                    {/* <TextInput label={translate('resources.statements.fields.SaldoCuenta')} source="SaldoCuenta" */}
                                                    {/*    initialValue={dataEstadosCuentaTarjeta.saldoCuenta} */}
                                                    {/*    disabled={true} options={{ fullWidth: true }} /> */}
                                                </Box>
                                                <Box flex={2} ml="0.5em">
                                                    <TextFieldMui value={dataEstadosCuenta.cupodisp} variant="filled" label="Cupo Disponible" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                    />
                                                    {/* <TextInput label={translate('resources.statements.fields.Cupodisp')} source="Cupodisp" */}
                                                    {/*    initialValue={dataEstadosCuenta.cupodisp} */}
                                                    {/*    disabled={true} options={{ fullWidth: true }} /> */}
                                                </Box>
                                            </Box>
                                            <br/>
                                            <Box display="flex">

                                                <Box flex={2} mr="0.5em">
                                                    <TextFieldMui id="mensajeDebitoA" label="Mensaje Debito" fullWidth={true}
                                                        disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                        variant="filled"
                                                        value ={mensajeDebito} onChange={(e) => {
                                                            e.target.value = mensajeDebito;
                                                        }} />
                                                </Box>

                                                <Box flex={1} ml="0.5em">
                                                    <TextFieldMui value={dataEstadosCuenta.campoCortesia} variant="filled" label="Campo Cortesia" fullWidth={true} disabled={true}
                                                        InputLabelProps={{
                                                            shrink: true,
                                                        }}
                                                    />
                                                    {/* <TextInput label={translate('resources.statements.fields.CampoCortesia')} source="campoCortesia" */}
                                                    {/*    variant="filled" */}
                                                    {/*    initialValue={dataEstadosCuenta.campoCortesia} */}
                                                    {/*    disabled={true} options={{ fullWidth: true }} /> */}
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>
                            </SimpleForm>
                        </Tab>
                        <Tab label="Estado de Cuenta" >
                            {estadosCuenta.length > 0
                                ? <ListContextProvider value={{
                                    data: keyBy(estadosCuenta, 'id'),
                                    ids: estadosCuenta.map(({ id }) => id),
                                    currentSort: { field: 'fechaEmision', order: 'ASC' },
                                    basePath: '/',
                                    selectedIds: [],
                                }}>
                                    <Datagrid {...props} classes={{ row: classes.row }} emp >
                                        <DateField source="fechaEmision" options={{ timeZone: 'UTC', format: 'dd-MM-yyyy' }} headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <NumberField source="saldoAnterior" options={currencyStyle} headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <NumberField source="totalPagos" options={currencyStyle} headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <NumberField source="totalConsumos" options={currencyStyle} headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <NumberField source="totalCreditos" options={currencyStyle} headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <NumberField source="totalDebitos" options={currencyStyle} headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <NumberField source="saldoDiferido" options={currencyStyle} headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <NumberField source="totalPagar" options={currencyStyle} headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <ButtonField />
                                    </Datagrid>
                                </ListContextProvider > : <Typography variant="subtitle1">No se encontraron resultados</Typography>}
                        </Tab>
                        <Tab label="Valores por Facturar" basePath='transactions' resource='transactions' >
                            <div style={dataFactureTransaction && dataFactureTransaction.length > 0
                                ? {
                                    display: 'flex',
                                    flex: '1 1 auto',
                                    overflowY: 'auto',
                                    overflowX: 'hidden',
                                } : null}>

                                <ListContextProvider value={{
                                    data: keyBy(dataFactureTransaction, 'id'),
                                    ids: dataFactureTransaction.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'ASC' },
                                    basePath: '/transactions',
                                    selectedIds: [],
                                }}>
                                    <Datagrid {...dataFactureTransaction}>
                                        <DateField options={{ timeZone: 'UTC', format: 'dd-MM-yyyy' }} source="transaccion.fechaTransaccion" label="Fecha" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <NumberField source="valorCalculado" options={currencyStyle} label="Valor" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <TextField source="cuotaActual" label="Cuota/Actual" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <NumberField source="valorCuota1" options={currencyStyle} label="Val. Cuota" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <TextField source="transaccion.valorProtesto" label="ComPago/Desc" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <TextField source="descFarmacia" label="Farmacia" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <TextField source="transaccion.documento" label="Documento" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <TextField source="nametransaccion" label="Clasificación" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <TextField source="transaccion.protestado" label="Protestado" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} sortable={false} />
                                        <ButtonFacture />
                                    </Datagrid>
                                </ListContextProvider>
                            </div>
                            <div style={{
                                float: 'left', marginRight: '30px', marginTop: '10px', marginBottom: '15px',
                            }}>
                                <Typography variant="h7" style={{ fontWeight: 'bold' }}>{parseFloat(totalConsumosFactura).toFixed(2)}</Typography> &nbsp;
                            </div>
                            <div style={{
                                float: 'left', marginRight: '30px', marginTop: '10px', marginBottom: '15px',
                            }}>
                                <Typography variant="h7" style={{ fontWeight: 'bold' }}>Consumos:</Typography> &nbsp;
                                <Typography variant="h7" style={{ fontWeight: 'bold' }}>{parseFloat(totalConsumosFactura).toFixed(2)}</Typography>
                            </div>
                            <div style={{
                                float: 'left', marginRight: '30px', marginTop: '10px', marginBottom: '15px',
                            }}>
                                <Typography variant="h7" style={{ fontWeight: 'bold' }}>Pagos:</Typography> &nbsp;
                                <Typography variant="h7" style={{ fontWeight: 'bold' }}>{parseFloat(totalPagosFactura).toFixed(2)}</Typography>
                            </div>
                            <Grid container spacing={2}>
                                <Grid item xs={4}>
                                    <div style={{ float: 'right' }}>VMa:&nbsp; <Typography variant="h7" style={{ fontWeight: 'bold' }}>{mainCuotasTransaccion.vm}</Typography> </div>
                                </Grid>
                                <Grid item xs={4}>
                                    <div><Typography variant="h7" style={{ fontWeight: 'bold' }}>{mainCuotasTransaccion.namecausal}</Typography> </div>
                                </Grid>
                                <Grid item xs={4}>
                                    <div style={{ float: 'left' }}><Typography variant="h7" style={{ fontWeight: 'bold' }}>{mainCuotasTransaccion.base}</Typography> </div>
                                </Grid>
                            </Grid>

                        </Tab>
                    </TabbedShowLayout>
                </Show>
            </CardContent>
        </Card>

        <Dialog open={isDialog} aria-label="report" fullWidth onClose={handleClose}
            maxWidth="lg">
            <DialogTitle onClose={handleClose}>Estado de Cuenta</DialogTitle>
            <DialogContent dividers>
                {filePdfs !== undefined
                    ? <div>
                        <iframe id="visorPdf" width="100%" height="500px" frameBorder="0" webkitallowfullscreen={true} title={namePdf}
                            src={`data:application/pdf;base64,${filePdfs}`} filename={namePdf}
                            mozallowfullscreen={true} allowFullScreen={true}/>
                    </div>
                    : null}
            </DialogContent>
            <DialogActions>

            </DialogActions>
        </Dialog>

        <Dialog open={isDialogDiferidas} fullWidth={true} maxWidth={'lg'} onClose={handleClose}>
            <DialogTitle onClose={handleClose}>Cuotas de la Transacción</DialogTitle>
            <DialogContent dividers>
                <SimpleForm toolbar={null} >
                    <Box fullWidth={true}>
                        <Box display="flex" style={{ justifyContent: 'space-between' }}>
                            <Box>
                                <DateInput source="Fecha"
                                    options={{ format: 'yyyy-MM-dd' }} defaultValue={cabeceraCuotasTransaccion.fechaTransaccion}
                                    disabled={true} />
                            </Box>
                            <Box>
                                <TextInput source="Valor"
                                    initialValue={mainCuotasTransaccion.valorCalculado}
                                    disabled={true} />
                            </Box>
                            <Box>
                                <TextInput source="Cuota"
                                    initialValue={mainCuotasTransaccion.cuotaActual}
                                    disabled={true} />
                            </Box>
                            <Box>
                                <TextInput source="ValCuota" f
                                    initialValue={cabeceraCuotasTransaccion.valorCuota}
                                    disabled={true} />
                            </Box>
                            <Box>
                                <TextInput source="ComPagoDescuento"
                                    initialValue={cabeceraCuotasTransaccion.valorInteres}
                                    disabled={true} />
                            </Box>
                        </Box>
                        <Box display="flex" style={{ justifyContent: 'space-between' }}>
                            <Box>
                                <TextInput source="farmacia"
                                    initialValue={mainCuotasTransaccion.descFarmacia}
                                    disabled={true} />
                            </Box>
                            <Box>
                                <TextInput source="documento"
                                    initialValue={cabeceraCuotasTransaccion.documento}
                                    disabled={true} />
                            </Box>
                            <Box>
                                <TextInput source="clasificacion"
                                    initialValue={mainCuotasTransaccion.nametransaccion}
                                    disabled={true} />
                            </Box>
                            <Box>
                                <TextInput source="prote"
                                    initialValue={cabeceraCuotasTransaccion.protestado}
                                    disabled={true} />
                            </Box>
                        </Box>
                    </Box>
                </SimpleForm>
                <ListContextProvider value={{
                    data: keyBy(dataDeferredTransaction, 'id'),
                    ids: dataDeferredTransaction.map(({ id }) => id),
                    currentSort: { field: 'id', order: 'ASC' },
                    basePath: '/deferred',
                    selectedIds: [],
                }}>
                    <Datagrid>
                        <TextField source="numeroCuota" label="Cuota" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} />
                        <NumberField source="valorCuota" options={currencyStyle}
                            label="Valor" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} />
                        <TextField source="fechaTransaccion" label="Fecha" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} />
                        <TextField source="fechaFacturacion" label="Fecha/Facturación" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} />
                        <NumberField source="valorInteres" options={currencyStyle}
                            label="Valor Interes" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} />
                        <NumberField source="saldoCuota" options={currencyStyle}
                            label="Saldo Cuota" headerClassName={classess.tableHeader} cellClassName={classess.tableCell} />
                    </Datagrid>
                </ListContextProvider>
                <div style={{
                    float: 'left', marginLeft: '120px', marginTop: '10px', marginBottom: '15px',
                }}>
                    &nbsp;
                    <Typography variant="h7" style={{ fontWeight: 'bold' }}>{parseFloat(totalCuotaTransaccion).toFixed(2)}</Typography>
                </div>
            </DialogContent>
            <DialogActions>
            </DialogActions>
        </Dialog>
    </>;
};

export default ClientShow;
