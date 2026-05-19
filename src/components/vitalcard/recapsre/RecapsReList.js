import React, { useEffect, useState } from 'react';
import {
    Button,
    Card,
    CardActions,
    CardContent,
    Dialog,
    DialogContent,
    DialogTitle,
    Divider, FilledInput, FormControl,
    Grid, InputAdornment, InputLabel,
    Tab,
    TextField as TextFieldUi, Tooltip,
} from '@material-ui/core';
import { Pagination as PaginationUI } from '@material-ui/lab';
import { useDispatch, useSelector } from 'react-redux';
import moment from 'moment';
import {
    Datagrid,
    DateField,
    fetchEnd,
    ListContextProvider,
    Loading,
    Pagination,
    TextField,
    Title,
    useNotify,
    useTranslate,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import EjectIcon from '@material-ui/icons/Eject';
import DoubleArrowIcon from '@material-ui/icons/DoubleArrow';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import Checkbox from '@material-ui/core/Checkbox';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import Alert from '@material-ui/lab/Alert';
import uuid from 'react-uuid';
import CircularProgress from '@material-ui/core/CircularProgress';
import AssignmentIcon from '@material-ui/icons/Assignment';
import InsertDriveFileIcon from '@material-ui/icons/InsertDriveFile';
import SearchIcon from '@material-ui/icons/Search';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import {
    VITAL_CARD_RECAPS_FILE_ISSUERS,
    VITAL_CARD_RECAPS_DETAIL_PLAN,
    VITAL_CARD_RECAPS_PROCCES_RE,
    VITAL_CARD_RECAPS_PROCCES_DUPLICATE,
    VITAL_CARD_RECAPS_EXCEL, VITAL_CARD_RECAPS_FORMAS_PAGO, VITAL_CARD_RECAPS_EXCEL_TARJETAS,
} from '../../../api-router/api-router';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { notifyLevel } from '../../../configuration/commons';
import {
    setFiles,
    setIsWaitingResponse, setJsonResponse,
} from '../../websocket-client/WebSocketClientSlice';

const stylesDialog = (theme) => ({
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
        height: '350px',
        overflow: 'auto',
    },
    root: {
        '& > *': {
            marginTop: theme.spacing(2),
        },
    },
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
}));

const TabLink = (props) => (
    <Tab {...props} />
);

const RecapsReList = ({ props }) => {
    const uuidUser = localStorage.getItem('uuid');
    const user = JSON.parse(localStorage.getItem('user'));
    const dispatch = useDispatch();
    const translate = useTranslate();
    const classes = useStyles();
    const notify = useNotify();

    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const [description, setDescription] = useState('');

    const [fechaInicio, setFechaInicio] = useState(moment().format('YYYY-MM-DD'));
    const [fechaFin, setFechaFin] = useState(moment().format('YYYY-MM-DD'));

    const [dialogOpen, setDialogOpen] = useState(false);

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [perPage, setPerPage] = useState(5);
    const [loading, setLoading] = useState(undefined);
    const [loadingDetallesPlanes, setLoadingDetallesPlanes] = useState(undefined);

    const [totalPlanes, setTotalPlanes] = useState(0);
    const [perPagePlanes, setPerPagePlanes] = useState(50);
    const [pagePlanes, setPagePlanes] = useState(1);

    const [detallePlaneSeleccionado, setDetallePlaneSeleccionado] = useState([]);

    const [detallesPlanes, setDetallesPlanes] = useState([]);
    const [todosPlanes, setTodosPlanes] = useState(false);
    const [todasSucursal, setTodasSucursal] = useState(true);
    const [todasNacional, setTodasNacional] = useState(false);

    const [searchPlanes, setSearchPlanes] = useState('');
    const [planesFitradoAux, setPlanesFitradoAux] = useState([]);
    const [tarjetasPlanCredito, setTarjetasPlanCredito] = useState([]);
    const [selectedPLanesId, setSelectedPLanesId] = useState([]);
    const [selectedPlanes, setSelectedPlanes] = useState([]);
    const websocketFiles = useSelector((state) => state.webSocket.files);
    const [waitingFileProcess, setWaitingFileProcess] = useState('');
    const [isWaitingFileProcess, setIsWaitingFileProcess] = useState(false);
    const [waitingFileExport, setWaitingFileExport] = useState('');
    const [isWaitingFileExport, setIsWaitingFileExport] = useState(false);
    const [waitingFileDouble, setWaitingFileDouble] = useState('');
    const [isWaitingFileDouble, setIsWaitingFileDouble] = useState(false);

    const [formaPagoList, setFormaPagoList] = useState([]);
    const [selectedFpId, setSelectedFpId] = useState([]);
    const [selectedFp, setSelectedFp] = useState([]);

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

    useEffect(() => {
        const includeProcess = websocketFiles.includes(waitingFileProcess);
        setIsWaitingFileProcess(includeProcess);

        // const includeExport = websocketFiles.includes(waitingFileExport);
        // setIsWaitingFileExport(includeExport);

        //  const includeDouble = websocketFiles.includes(waitingFileDouble);
        // setIsWaitingFileDouble(includeDouble);
    }, [websocketFiles]);

    useEffect(() => {
        if (selectedPLanesId.length === 0) {
            setTodosPlanes(false);
        }
    }, [selectedPLanesId]);

    const onSelectBusinessAndSucursal = () => {
        setSelectedPLanesId([]);
        setSelectedPlanes([]);
        setSelectedFpId([]);
        setSelectedFp([]);
        setTodosPlanes(false);
        dispatch(setShowModalEmpreSucur(false));
        cargarPlanes();
    };

    useEffect(() => {
        if (idEmpresa !== 0 && idSucursal !== 0) {
            cargarPlanes();
            setTodosPlanes(false);
            // setSelectedPLanesId([]);
        }
    }, [page, perPage, description]);

    function cargarPlanes() {
        setLoading(true);
        const filter = { tarjeta: '', descripcionTc: '' };
        const params = new URLSearchParams({
            tarjeta: description,
        });
        setSelectedPLanesId([]);
        setSelectedPlanes([]);
        fetch(`${VITAL_CARD_RECAPS_FILE_ISSUERS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                setLoading(false);
                return response.json();
            })
            .then((json) => {
                setTarjetasPlanCredito(json.planes);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });

        fetch(`${VITAL_CARD_RECAPS_FORMAS_PAGO}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setFormaPagoList(json.formasPago);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
            });
    }

    const onToggleItemTable = (id, event) => {
        const isPlanesSelected = selectedPLanesId.findIndex((planes) => planes === id) !== -1;
        if (isPlanesSelected) {
            const planesId = selectedPLanesId.filter((planes) => planes !== id);
            setSelectedPLanesId(planesId);
            const planes = tarjetasPlanCredito.filter((plan) => planesId.includes(plan.id));
            setSelectedPlanes([...planes]);
        } else {
            setSelectedPLanesId([...selectedPLanesId, id]);
            const index = tarjetasPlanCredito.findIndex((planes) => planes.id === id);
            setSelectedPlanes([...selectedPlanes, tarjetasPlanCredito[index]]);
        }
        setTodosPlanes(false);
    };

    const onToggleItemTableFormaPago = (id, event) => {
        const isFpSelected = selectedFpId.findIndex((fp) => fp === id) !== -1;
        if (isFpSelected) {
            const fpId = selectedFpId.filter((fp) => fp !== id);
            setSelectedFpId(fpId);
            const formasPago = formaPagoList.filter((fp) => fpId.includes(fp.id));
            setSelectedFp([...formasPago]);
        } else {
            setSelectedFpId([...selectedFpId, id]);
            const index = formaPagoList.findIndex((fp) => fp.id === id);
            setSelectedFp([...selectedFp, formaPagoList[index]]);
        }
    };

    const DialogTitle = withStyles(stylesDialog)((props) => {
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

    const BooleanCheckLiq = ({ record = {}, source }) => <Checkbox disabled={true} checked={record.activo === 'S'} color="primary" />;

    const handleClose = () => {
        setDialogOpen(false);
        setDetallePlaneSeleccionado([]);
    };

    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        margin: '5px',
        padding: '5px',
        height: '390px',
    };

    const procesarRecaps = (event) => {
        if (selectedPLanesId.length === 0) {
            notify('Debe seleccionar tarjetas para procesar', notifyLevel.INFO);
            return;
        }

        if (selectedFpId.length === 0) {
            notify('Debe seleccionar una forma de pago para procesar', notifyLevel.INFO);
            return;
        }

        if (fechaInicio === '' || fechaFin === '') {
            notify('Seleccione un rango de fechas valido', notifyLevel.INFO);
            return;
        }

        if (selectedFp.find((fp) => fp.formaPago === 'PP')) {
            notify('No se genera información para formas de pago Place to Pay, desmarque la opción para continuar...', notifyLevel.INFO);
            return;
        }

        const fileId = uuid();
        let fp = '';
        if (selectedFp.length > 0) {
            selectedFp.forEach((element) => {
                fp += `${element.formaPago},`;
            });
        }
        fp = fp.substring(0, fp.length - 1);
        const body = {
            planes: selectedPlanes,
            empresa: idEmpresa,
            sucursal: idSucursal,
            desde: fechaInicio,
            hasta: fechaFin,
            uuid: uuidUser,
            fileId,
            todosLosPlanes: todosPlanes ? 'S' : 'N',
            formaPago: fp,
        };

        if (todasNacional) {
            body.sucursal = undefined;
        }
        setIsWaitingFileProcess(true);

        fetch(`${VITAL_CARD_RECAPS_PROCCES_RE}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                menuOption: 'recapsre',
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
                'Accept-Encoding': 'gzip, deflate',
            },
            method: 'POST',
            body: JSON.stringify(body),
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                console.log('response', response);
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
                setIsWaitingFileProcess(false);
            });
    };

    const detailPlanes = (event) => {
        setLoadingDetallesPlanes(true);
        const filter = { sucursal: idSucursal, plan: selectedPLanesId[0] };
        const params = new URLSearchParams({
            filter: JSON.stringify(filter),
            page: pagePlanes - 1,
            size: perPagePlanes,
        });

        fetch(`${VITAL_CARD_RECAPS_DETAIL_PLAN}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((res) => {
                const sizeAux = res.headers.get('size');
                const extraPage = sizeAux % perPagePlanes > 0 ? 1 : 0;
                const otraVariable = sizeAux / perPagePlanes;
                // eslint-disable-next-line radix
                const totalPageAux = parseInt(`${otraVariable}`);
                setTotalPlanes(totalPageAux + extraPage);
                return res.json();
            })
            .then((json) => {
                const sizeAux = json.length;
                const extraPage = sizeAux % perPagePlanes > 0 ? 1 : 0;
                const otraVariable = sizeAux / perPagePlanes;
                // eslint-disable-next-line radix
                const totalPageAux = parseInt(`${otraVariable}`);
                setTotalPlanes(totalPageAux + extraPage);
                setDetallesPlanes(json.detalle);
                setPlanesFitradoAux(json.detalle);
                setLoadingDetallesPlanes(false);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingDetallesPlanes(false);
            });
    };

    useEffect(() => {
        detailPlanes(null);
    }, [pagePlanes]);

    const duplicaRecaps = () => {
        const fileId = uuid();
        const body = {
            plan: selectedPlanes[0], detalle: detallePlaneSeleccionado[0], empresa: idEmpresa, sucursal: idSucursal, uuid: uuidUser, field: fileId,
        };
        setIsWaitingFileDouble(true);
        fetch(`${VITAL_CARD_RECAPS_PROCCES_DUPLICATE}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                menuOption: 'recapsre',
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
                'Accept-Encoding': 'gzip, deflate',
            },
            method: 'POST',
            body: JSON.stringify(body),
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
                setIsWaitingFileDouble(false);
                fetchEnd();
            });
    };

    const handleChange = (e, p) => {
        setPagePlanes(p);
    };

    const busquedaPlanes = (texto) => {
        if (texto === '') {
            setPlanesFitradoAux([...detallesPlanes]);
            return;
        }
        const planes = detallesPlanes.filter((item) => item.numero.toString().includes(texto));
        setPlanesFitradoAux(planes);
    };

    useEffect(() => {
    }, [tarjetasPlanCredito]);

    const descargarExcelRecaps = () => {
        if (selectedPLanesId.length === 0) {
            notify('Debe seleccionar tarjetas para procesar', notifyLevel.INFO);
            return;
        }

        if (selectedFpId.length === 0) {
            notify('Debe seleccionar una forma de pago para procesar', notifyLevel.INFO);
            return;
        }

        if (fechaInicio === '' || fechaFin === '') {
            notify('Seleccione un rango de fechas valido', notifyLevel.INFO);
            return;
        }

        setIsWaitingFileExport(true);

        const fileId = uuid();
        let fp = '';
        if (selectedFp.length > 0) {
            selectedFp.forEach((element) => {
                fp += `${element.formaPago},`;
            });
        }

        fp = fp.substring(0, fp.length - 1);

        const params = new URLSearchParams({
            empresa: idEmpresa,
            uuid: uuidUser,
            fileId,
            desde: fechaInicio,
            hasta: fechaFin,
            formaPago: fp,
        });

        if (!todasNacional) {
            params.append('sucursal', idSucursal);
        }

        if (selectedPlanes.length > 0) {
            const fileId = uuid();

            const params2 = new URLSearchParams({
                uuid: uuidUser,
                fileId,
                todosPlanes: todosPlanes ? 'S' : 'N',
            });

            const body = {
                empresa: idEmpresa,
                sucursal: !todasNacional ? idSucursal : null,
                desde: fechaInicio,
                hasta: fechaFin,
                planes: selectedPlanes,
                formaPago: fp,
            };
            fetch(`${VITAL_CARD_RECAPS_EXCEL_TARJETAS}?${params2.toString()}`, {
                headers: {
                    authorization: `Bearer ${user.token}`,
                    menuOption: 'recapsre',
                    Accept: 'application/json, text/plain',
                    'Content-Type': 'application/json;charset=UTF-8',
                },
                method: 'POST',
                body: JSON.stringify(body),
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
                    setIsWaitingFileExport(false);
                });
        } else {
            fetch(`${VITAL_CARD_RECAPS_EXCEL}?${params.toString()}`, {
                headers: { authorization: `Bearer ${user.token}`, menuOption: 'recapsre' },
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
                    setIsWaitingFileExport(false);
                });
        }
    };

    const [detallePlanesId, setDetallePlanesId] = useState([]);

    const handleDetallePlanes = (value) => () => {
        const existe = detallePlaneSeleccionado.indexOf(value) !== -1;
        if (existe) {
            const filter = detallePlaneSeleccionado.filter((item) => item !== value);
            setDetallePlaneSeleccionado(filter);
        } else setDetallePlaneSeleccionado([value]);
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return <>
        <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} />
        <Card>
            <CardContent>
                <Title title="Generar Archivos Planos Para Emisores" />
                <Grid item xs={4}>
                    <Tooltip title="Se marcarán todas las tarjetas" placement="right">
                        <FormControlLabel
                            style={{ padding: '5px' }}
                            control={
                                <Checkbox
                                    name="cbPlanes"
                                    value={todosPlanes}
                                    checked={todosPlanes}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            setSelectedPLanesId(tarjetasPlanCredito.map(({ id }) => id));
                                            setSelectedPlanes([...tarjetasPlanCredito]);
                                        } else {
                                            setSelectedPLanesId([]);
                                            setSelectedPlanes([]);
                                        }
                                        setTodosPlanes(e.target.checked);
                                    }}
                                />
                            }
                            label="Marcar/Desmarcar"
                        />
                    </Tooltip>
                </Grid>
                <Divider variant="middle" />
                <br />
                <Grid container spacing={2}>
                    <Grid item xs={4}>
                        <FormControl variant="filled" hiddenLabel>
                            <FilledInput
                                onChange={(event) => {
                                    setDescription(event.target.value);
                                }}
                                style={{ textTransform: 'none' }}
                                value={description}
                                id="reference-many-search"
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
                <Grid container spacing={2}>
                    <Grid item xs={8}>
                        {loading ? <Loading />

                            : <div style={ tarjetasPlanCredito.length > 0
                                ? {
                                    flex: '1 1 auto',
                                    overflowY: 'scroll',
                                    overflowX: 'hidden',
                                    height: '300px',
                                } : null}>
                                <ListContextProvider value={{
                                    data: keyBy(tarjetasPlanCredito, 'id'),
                                    ids: tarjetasPlanCredito.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/recapsre',
                                    selectedIds: selectedPLanesId,
                                    resource: 'recapsre',
                                }}>
                                    <Datagrid hasBulkActions={true} onSelect={(e) => undefined}
                                        onToggleItem={onToggleItemTable}>
                                        <TextField source="nombreTarjeta" label={translate('recapsre.fields.descripcionTc')} headerClassName={classes.tableHeader}/>
                                        <TextField source="descripcion" label={translate('recapsre.fields.descripcion')} headerClassName={classes.tableHeader}/>
                                        {/* <BooleanCheckLiq source="activo" label={translate('recapsre.fields.activo')} headerClassName={classes.tableHeader}/> */}
                                    </Datagrid>
                                </ListContextProvider>
                            </div>}

                    </Grid>
                    <Grid item xs={4}>
                        {loading ? <Loading /> : <ListContextProvider value={{
                            data: keyBy(formaPagoList, 'id'),
                            ids: formaPagoList.map(({ id }) => id),
                            currentSort: { field: 'id', order: 'DESC' },
                            basePath: '/recapsre',
                            selectedIds: selectedFpId,
                            resource: 'recapsre',
                        }}>
                            <Datagrid hasBulkActions={true} onSelect={(e) => undefined}
                                onToggleItem={onToggleItemTableFormaPago}>
                                <TextField source="codigo" label={translate('recapsre.fields.codigo')} headerClassName={classes.tableHeader}/>
                                <TextField source="descripcion" label={translate('recapsre.fields.descripcionFp')} headerClassName={classes.tableHeader}/>
                            </Datagrid>
                        </ListContextProvider>}
                    </Grid>
                </Grid>
                <br/>
                <Alert severity="success"> <Typography>Tarjetas Seleccionadas: {todosPlanes ? <b>Todas</b> : <b>{selectedPlanes.length}</b>} </Typography></Alert>
                <br />
                <br />
                <Divider variant="middle" />
                <br />
                <Grid container spacing={2}>
                    <Grid item xs={2} >
                        <Button
                            variant="contained"
                            color="primary"
                            style={{ textTransform: 'none' }}
                            disabled={selectedPLanesId.length === 0 || selectedPLanesId.length > 1 }
                            startIcon={<DoubleArrowIcon />}
                            onClick={() => {
                                detailPlanes();
                                setDialogOpen(true);
                            }}
                        >
                            Duplicar Archivo
                        </Button>
                    </Grid>
                </Grid>
                <br />
                <Divider variant="middle" />
                <br />
                <OutlinedDiv label='Selección de fechas'>
                    <Grid container spacing={2}>
                        <Grid item xs={2} >
                            <TextFieldUi
                                label="Desde"
                                type="date"
                                defaultValue={moment().format('YYYY-MM-DD')}
                                inputProps={{
                                    max: moment().format('YYYY-MM-DD'),
                                }}
                                placeholder="dd/mm/aaaa"
                                InputLabelProps={{
                                    shrink: true,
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
                        <Grid item xs={2} >
                            <TextFieldUi
                                label="Hasta"
                                type="date"
                                defaultValue={moment().format('YYYY-MM-DD')}
                                inputProps={{
                                    max: moment().format('YYYY-MM-DD'),
                                    min: fechaInicio,
                                }}
                                placeholder="dd/mm/aaaa"
                                InputLabelProps={{
                                    shrink: true,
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
                </OutlinedDiv>
                <br />
                <br />
                <Grid container spacing={2}>
                    <Grid item xs={2} >
                        <Tooltip title="Se marcarán todas sucursales" placement="top">
                            <FormControlLabel
                                style={{ padding: '5px' }}
                                control={
                                    <Checkbox
                                        name="ckSucursales"
                                        value={todasSucursal}
                                        checked={todasSucursal}
                                        onChange={(event) => {
                                            setTodasSucursal(event.target.checked);
                                            setTodasNacional(false);
                                        }}
                                    />
                                }
                                label={translate('recapsre.labels.branchOffice')}
                            />
                        </Tooltip>
                    </Grid>
                    <Grid item xs={2} >
                        <Tooltip title="A Nivel Nacional" placement="top">
                            <FormControlLabel
                                style={{ padding: '5px' }}
                                control={
                                    <Checkbox
                                        name="ckNational"
                                        value={todasNacional}
                                        checked={todasNacional}
                                        onChange={(event) => {
                                            setTodasNacional(event.target.checked);
                                            setTodasSucursal(false);
                                        }}
                                    />
                                }
                                label={translate('recapsre.labels.national')}
                            />
                        </Tooltip>
                    </Grid>
                </Grid>
                <Divider variant="middle" />
                <br />
                <Grid container spacing={2}>
                    <Grid item xs={2} >
                        <Button
                            variant="contained"
                            color="primary"
                            style={{ textTransform: 'none' }}
                            startIcon={isWaitingFileProcess ? <CircularProgress size={'20px'}/> : <EjectIcon />}
                            disabled={isWaitingFileProcess || isValidateDate}
                            onClick={procesarRecaps}
                        >
                            Procesar Información
                        </Button>
                    </Grid>
                    <Grid item xs={2} >
                        <Button
                            variant="contained"
                            color="primary"
                            style={{ textTransform: 'none' }}
                            startIcon={isWaitingFileExport ? <CircularProgress size={'20px'}/> : <InsertDriveFileIcon />}
                            disabled={isWaitingFileExport || isValidateDate}
                            onClick={() => {
                                descargarExcelRecaps();
                            }}
                        >
                            Exportar Excel
                        </Button>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>

        <Dialog open={dialogOpen} fullWidth={true} onClose={handleClose}
            maxWidth="md">
            <DialogTitle onClose={handleClose}>Duplicar archivos planos para Emisores</DialogTitle>
            <DialogContent dividers={true}>
                <Grid container spacing={3}>
                    <Grid item xs={4}>
                        <div style={divListStyles}>
                            <TextFieldUi
                                type="text"
                                placeholder="Número"
                                style={{ width: '100%', marginBottom: '5px' }}
                                value={searchPlanes}
                                onChange={(e) => { setSearchPlanes(e.target.value); busquedaPlanes(e.target.value); }}
                            />
                            {/* eslint-disable-next-line no-nested-ternary */}
                            {loadingDetallesPlanes ? <Loading />
                                : planesFitradoAux.length > 0
                                    ? <List className={classes.list} dense={true} disablePadding={true}>
                                        {planesFitradoAux.map((item) => {
                                            const labelId = `checkbox-list-label-${item.codigo}`;
                                            return (
                                                <ListItem key={item.numero} role={undefined} dense={true} button
                                                    onClick={ handleDetallePlanes(item)}
                                                >
                                                    <ListItemIcon>
                                                        <Checkbox
                                                            edge="start"
                                                            checked={detallePlaneSeleccionado.indexOf(item) !== -1}
                                                            tabIndex={-1}
                                                            disableRipple
                                                            inputProps={{ 'aria-labelledby': labelId }}
                                                        />
                                                    </ListItemIcon>
                                                    <ListItemText id={labelId} primary={item.numero} />
                                                </ListItem>
                                            );
                                        })}
                                    </List> : null}
                        </div>
                        <div className={classes.root}>
                            <PaginationUI
                                count={totalPlanes}
                                size="small"
                                page={pagePlanes}
                                variant="outlined"
                                shape="round"
                                onChange={handleChange}
                            />
                        </div>
                    </Grid>
                    <Grid item xs={8}>
                        <OutlinedDiv label='Datos'>
                            <Grid container spacing={3}>
                                <Grid item xs={12}>
                                    <TextFieldUi label="Nombre Tarjeta" fullWidth={true} size="small"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={selectedPlanes.length > 0 ? selectedPlanes[0].nombreTarjeta : ''} />
                                </Grid>
                                <Grid item xs={8}>
                                    <TextFieldUi label="Descripcion" fullWidth={true} size="small"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={selectedPlanes.length > 0 ? selectedPlanes[0].descripcion : ''} />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextFieldUi label="Desde" fullWidth={true} size="small" type="date"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={detallePlaneSeleccionado.length > 0 ? detallePlaneSeleccionado[0].desde : ''} />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextFieldUi label="Hasta" fullWidth={true} size="small" type="date"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={detallePlaneSeleccionado.length > 0 ? detallePlaneSeleccionado[0].hasta : ''} />
                                </Grid>
                                <Grid item xs={8}>
                                    <TextFieldUi label="Enviado el" fullWidth={true} size="small" type="date"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={detallePlaneSeleccionado.length > 0 ? detallePlaneSeleccionado[0].fechaRegistro : ''} />
                                </Grid>
                                <Grid item xs={8}>
                                    <Button
                                        variant="contained"
                                        startIcon={isWaitingFileDouble ? <CircularProgress size={'20px'}/> : <AssignmentIcon />}
                                        disabled={detallePlaneSeleccionado.length === 0 || isWaitingFileDouble}
                                        color="primary"
                                        onClick={() => {
                                            duplicaRecaps();
                                        }}
                                    >
                                        {translate('recapsre.buttons.duplicate')}
                                    </Button>
                                </Grid>
                                <Grid item xs={6}>
                                    <TextFieldUi label="Secuencia" fullWidth={true} size="small"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={detallePlaneSeleccionado.length > 0 ? detallePlaneSeleccionado[0].secuencia : ''} />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextFieldUi label="Usuario" fullWidth={true} size="small"
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        variant="filled"
                                        InputLabelProps={{ shrink: true }}
                                        value={detallePlaneSeleccionado.length > 0 ? detallePlaneSeleccionado[0].usuario : ''} />
                                </Grid>
                            </Grid>
                        </OutlinedDiv>
                    </Grid>
                </Grid>
            </DialogContent>
        </Dialog>
    </>;
};

export default RecapsReList;
