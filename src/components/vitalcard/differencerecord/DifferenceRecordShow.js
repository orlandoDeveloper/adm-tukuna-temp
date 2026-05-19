import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    Typography,
    FormControlLabel,
    DialogContent,
    DialogActions,
    Dialog,
    Grid,
    FormControl,
    FilledInput,
    InputAdornment, TextField as TextFieldUi, List, ListItem, ListItemText, Link,
} from '@material-ui/core';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Checkbox from '@material-ui/core/Checkbox';

import {
    Datagrid, TextInput, useNotify, useTranslate,
    DateInput, TextField, ListContextProvider, SimpleForm, Pagination,
} from 'react-admin';
import { makeStyles, withStyles } from '@material-ui/core/styles';

import CompareIcon from '@material-ui/icons/Compare';
import SearchIcon from '@material-ui/icons/Search';
import keyBy from 'lodash/keyBy';

import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import CircularProgress from '@material-ui/core/CircularProgress';
import moment from 'moment';
import Alert from '@material-ui/lab/Alert';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setEmpresaId, setShowModalEmpreSucur, setIsLoadingButton } from '../../commons/branchcompany/DialogBranchCompanySlice';
import { setDataDateEmployes } from './DifferenceRecordSlice';
import {
    VITAL_CARD_FARMACYS,
    VITAL_CARD_GENERATE_DIFFERENT,
} from '../../../api-router/api-router';

import DialogEmployeesList from './DialogEmployeesList';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import DialogDifferentsList from './DialogDifferentsList';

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
    root: {
        flexGrow: 1,
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(1),
    },
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    bitacora: {
        backgroundColor: '#313131',
        width: '100%',
        paddingTop: '14px',
        paddingBottom: '14px',
        marginTop: '15px',
        borderRadius: '5px',
    },
}));

const DifferenceRecordShow = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
    const notify = useNotify();
    const dispatch = useDispatch();
    const classes = useStyles();
    const [openDialogDifferents, setOpenDialogDifferents] = useState(false);

    const [isLoadingGenerate, setIsLoadingGenerate] = useState(false);
    const [isLoadingCheckDifferences, setIsLoadingCheckDifferences] = useState(false);
    const [isLoadingSelect, setIsLoadingSelect] = useState(false);
    const [isDisabledSearchEmployee, setIsDisabledSearchEmployee] = useState(false);

    const [todaSucursal, setTodaSucursal] = useState(false);
    const [todosEmpleados, setTodosEmpleados] = useState(true);
    const [actionModal, setActionModal] = useState(false);
    // const [cajero, setCajero] = useState(undefined);
    const [dateInit, setDateInit] = useState(moment().format('YYYY-MM-DD'));
    const [dateEnd, setDateEnd] = useState(moment().format('YYYY-MM-DD'));
    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const dataEmployees = useSelector((state) => state.differentRecord.dataDateEmployes);

    const [loading, setLoading] = useState(undefined);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [perPage, setPerPage] = useState(5);

    const [textPharmacy, setTextPharmacy] = useState('');
    const [dataFarmacys, setDataFarmacys] = useState([]);
    const [selectedFarmacys, setSelectedFarmacys] = useState([]);

    const [params, setParams] = useState({});

    const [aviso, setAviso] = useState('');
    const [resultBitacora, setResultBitacora] = useState([]);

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
        window.console.log('');
        return () => {
            dispatch(setEmpresaId({ empresaId: 0 }));
            dispatch(setDataDateEmployes({ dataDateEmployes: { } }));
        };
    }, []);

    useEffect(() => {
        if (idEmpresa !== 0 && idSucursal !== 0) {
            cargarFarmacias();
        }
    }, [page, perPage, textPharmacy]);

    const onSelectBusinessAndSucursal = () => {
        dispatch(setShowModalEmpreSucur(false));
        cargarFarmacias();
    };

    function cargarFarmacias() {
        dispatch(setIsLoadingButton(true));
        setLoading(true);
        const filter = {
            empresa: idEmpresa, sucursal: idSucursal, nombre: '', farmacia: '',
        };
        if (textPharmacy !== '') {
            // eslint-disable-next-line no-restricted-globals
            const isNumber = !isNaN(textPharmacy);

            if (isNumber) {
                filter.unidadNegocio = textPharmacy;
            } else {
                filter.nombre = textPharmacy;
            }
        }

        const params = new URLSearchParams({
            filter: JSON.stringify(filter),
            page: page - 1,
            size: perPage,
        });

        fetch(`${VITAL_CARD_FARMACYS}?${params.toString()} `, {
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
                setDataFarmacys(json.farmacias);

                dispatch(setIsLoadingButton(false));
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    }

    const onToggleItemTable = (id, event) => {
        const isSelectedFarmacy = selectedFarmacys.findIndex((farmacy) => farmacy === id) !== -1;
        if (isSelectedFarmacy) {
            const newFarmacys = selectedFarmacys.filter((farmacy) => farmacy !== id);
            setSelectedFarmacys(newFarmacys);
        } else {
            setSelectedFarmacys([...selectedFarmacys, id]);
        }
    };

    const onToggleAllItemTable = (event) => {
        setSelectedFarmacys(event);
    };

    const generarDiferents = (event) => {
        /* if (idEmpresa === 0 && idSucursal === 0) {
            notify('No ha seleccionado una empresa ni una sucursal', notifyLevel.ERROR);
            return;
        } */
        if (selectedFarmacys.length === 0 && !todaSucursal) {
            notify('No ha seleccionado farmacias .....', notifyLevel.INFO);
            return;
        }

        if (dateInit === undefined || dateEnd === undefined) {
            notify('Seleccione un rango de fechas válido', notifyLevel.ERROR);
            return;
        }

        if (!todosEmpleados && dataEmployees.id === undefined) {
            notify('Seleccione un empleado', notifyLevel.ERROR);
            return;
        }

        saveDifferentsData();
    };

    async function saveDifferentsData() {
        setResultBitacora([]);
        const body = {
            empresa: idEmpresa,
            sucursal: idSucursal,
            fechaDesde: dateInit,
            fechaHasta: dateEnd,
            todaSucursal: 'S',
            todosEmpleados: 'S',
        };

        if (!todaSucursal) {
            body.todaSucursal = 'N';
            body.farmacias = selectedFarmacys.toString();
        }
        if (!todosEmpleados) {
            body.todosEmpleados = 'N';
            body.empleado = dataEmployees.id;
        }
        setIsLoadingGenerate(true);
        await fetch(`${VITAL_CARD_GENERATE_DIFFERENT}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(body),
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                const txtAviso = json.excepcion.mensaje;

                // txtAviso.map((item) => console.log(item));

                if (json.excepcion.nivel === levelErrors.INFO) {
                    if (json.excepcion.mensaje !== null) {
                        const arr = txtAviso.split(' - ');
                        const vara = arr.splice(1);

                        const p = vara.map((item) => `Empleado ${item} consta como liquidado, no generará diferencias...`);
                        setResultBitacora(p);
                    }
                    const keyError = json.excepcion.id;
                    const message = translate(`differencerecord.${keyError}`);

                    notify(message, notifyLevel[json.excepcion.nivel]);
                    setIsLoadingGenerate(false);
                }
                /* if (json.excepcion.nivel === levelErrors.WARN) {
                    const keyError = json.excepcion.id;
                    const message = `${translate(`differencerecord.${keyError}`)} ${json.nombreEmpleado} ${translate(`differencerecord.${keyError}_`)}`;
                    notify(message, notifyLevel[json.excepcion.nivel]);
                    setIsLoadingGenerate(false);
                } */
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoadingGenerate(false);
            });
    }

    const handleOpendDialog = () => {
        if (selectedFarmacys.length < 1) {
            notify('Seleccione una farmacia para consultar Diferencias', notifyLevel.INFO);
            return;
        }
        if (selectedFarmacys.length > 1) {
            notify('Seleccione una farmacia para consultar Diferencias', notifyLevel.INFO);
            return;
        }
        if (dateInit === undefined || dateEnd === undefined) {
            notify('Seleccione un rango de fechas valido', 'INFO');
            return;
        }
        selectDifferentsData();
        setOpenDialogDifferents(true);
    };

    function selectDifferentsData() {
        const sendParameter = {
            farmacia: selectedFarmacys[0].toString(),
            fechaDesde: dateInit,
            fechaHasta: dateEnd,
        };
        setParams(sendParameter);
        setIsLoadingSelect(true);
    }

    const handleCloseDialog = () => {
        setOpenDialogDifferents(false);
    };

    // custom title dialog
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

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return <>
        <DialogBranchCompany actionModal={actionModal} onLoadFarmacys={onSelectBusinessAndSucursal} />
        <Card className={classes.card}>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <FormControl variant="filled" hiddenLabel>
                            <FilledInput
                                onChange={(event) => {
                                    const { value } = event.target;
                                    setTextPharmacy(value);
                                }}
                                value={undefined}
                                id="reference-many-id"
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
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <ListContextProvider value={{
                            data: keyBy(dataFarmacys, 'farmacia'),
                            ids: dataFarmacys.map(({ farmacia }) => farmacia),
                            currentSort: { field: 'farmacia', order: 'ASC' },
                            basePath: '/farmacys',
                            selectedIds: selectedFarmacys,
                        }}>
                            <Datagrid hasBulkActions={true}
                                onSelect={onToggleAllItemTable}
                                onToggleItem={onToggleItemTable}
                            >
                                <TextField source="unidadNegocio" headerClassName={classes.tableHeader}/>
                                <TextField source="lmfaNombre" label="Nombre" headerClassName={classes.tableHeader}/>
                            </Datagrid>
                            <Pagination
                                page={page}
                                perPage={perPage}
                                setPage={setPage}
                                setPerPage={setPerPage}
                                total={total}
                            />
                        </ListContextProvider >
                        {/* </div> */}
                        <Alert severity="success"> <Typography>Farmacias Seleccionadas: {todaSucursal ? <b>Todas</b> : <b>{selectedFarmacys.length}</b>}</Typography></Alert>

                    </Grid>

                </Grid>
            </CardContent>
        </Card>
        <br/>
        <Card className={classes.card}>
            <CardContent>
                <OutlinedDiv label='Diferencias'>
                    <SimpleForm toolbar={false} initialValues={{ empleado: dataEmployees.descripcion }}>
                        <div style={{ width: '35%' }}>
                            <Box display={{ md: 'block', lg: 'flex' }}>
                                <Box flex={2} mr={{ md: 0, lg: '1em' }}>
                                    <Box display={{ xs: 'block', sm: 'flex' }}>
                                        <Box flex={1} mr={{ xs: 0, sm: '0.5em' }}>
                                            <DateInput source="desde"
                                                onChange={(event) => {
                                                    if (moment(event.target.value).isValid()) {
                                                        setDateInit(event.target.value);
                                                        setStateI({ dateError: null });
                                                        setIsValidateDate(false);
                                                    } else {
                                                        setIsValidateDate(true);
                                                        setStateI({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                                    }
                                                }}
                                                defaultValue={moment().format('YYYY-MM-DD')}
                                                {...{ ...(stateI.dateError ? stateI.dateError : {}) }}
                                                inputProps={{
                                                    max: moment().format('YYYY-MM-DD'),
                                                }}
                                            />
                                        </Box>
                                        <Box flex={1} ml={{ xs: 0, sm: '0.5em' }}>
                                            <DateInput source="hasta"
                                                onChange={(event) => {
                                                    if (moment(event.target.value).isValid()) {
                                                        setDateEnd(event.target.value);
                                                        setStateF({ dateError: null });
                                                        setIsValidateDate(false);
                                                    } else {
                                                        setIsValidateDate(true);
                                                        setStateF({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                                    }
                                                }}
                                                defaultValue={moment().format('YYYY-MM-DD')}
                                                {...{ ...(stateF.dateError ? stateF.dateError : {}) }}
                                                inputProps={{
                                                    max: moment().format('YYYY-MM-DD'),
                                                    min: dateInit,
                                                }}/>
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>
                            <Box display={{ md: 'block', lg: 'flex' }}>
                                <Box flex={2} mr={{ md: 0, lg: '1em' }}>
                                    <FormControlLabel
                                        control={<Checkbox checked={todaSucursal} onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedFarmacys(dataFarmacys.map(({ farmacia }) => farmacia));
                                            } else setSelectedFarmacys([]);
                                            setTodaSucursal(e.target.checked);
                                        }
                                        } name="sucursal" />}
                                        label={translate('differencerecord.sucursal')}
                                    />
                                </Box>
                                <Box flex={2} mr={{ md: 0, lg: '1em' }}>
                                    <FormControlLabel
                                        control={<Checkbox checked={todosEmpleados} onChange={(e) => {
                                            const checkValue = e.target.checked;
                                            setTodosEmpleados(checkValue);
                                            setIsDisabledSearchEmployee(checkValue);
                                        }}
                                        name="employed" />}
                                        label={translate('differencerecord.employes')}
                                    />
                                </Box>
                            </Box>
                            <Box display="flex" p={0} >
                                <Box p={0} width="100%">
                                    <TextInput
                                        source="empleado"
                                        resource="customers"
                                        disabled={isDisabledSearchEmployee}
                                        fullWidth
                                    />
                                </Box>
                                <Box mt="1em" />
                                <Box p={0} alignItems="center" >
                                    <DialogEmployeesList disabled={isDisabledSearchEmployee}/>
                                </Box>
                            </Box>
                        </div>
                    </SimpleForm>
                </OutlinedDiv>
            </CardContent>
            <CardContent>
                <div className={classes.bitacora}>
                    <List dense={true} disablePadding={true}>
                        {/* eslint-disable-next-line react/jsx-key */}
                        {resultBitacora.map((item) => (<ListItem dense={true} style={{ paddingTop: '0px', paddingBottom: '0px' }}>
                            <ListItemText style={{ color: 'white', marginTop: '0px', marginBottom: '0px' }} primary={item}/>
                        </ListItem>))}
                    </List>
                </div>
            </CardContent>
            <CardActions>
                <Button
                    variant="contained"
                    color="primary"
                    style={{ textTransform: 'none' }}
                    onClick={generarDiferents}
                    disabled={isLoadingGenerate || isValidateDate}
                    className={classes.button}
                    startIcon={isLoadingGenerate ? <CircularProgress size={'20px'}/> : <CompareIcon />}
                >
                    { translate('differencerecord.buttons.generateDifferences')}
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    style={{ textTransform: 'none' }}
                    disabled={isLoadingCheckDifferences || isValidateDate}
                    onClick={handleOpendDialog}
                    className={classes.button}
                    startIcon={isLoadingCheckDifferences ? <CircularProgress size={'20px'}/> : <SearchIcon />}
                >
                    { translate('differencerecord.buttons.selectDifferences')}
                </Button>
            </CardActions>
        </Card>
        <Dialog open={openDialogDifferents} fullWidth={true} onClose={handleCloseDialog}
            maxWidth="lg">
            <DialogTitle onClose={handleCloseDialog}>Diferencias por farmacia y entre fechas</DialogTitle>
            <DialogContent dividers>
                <DialogDifferentsList parameter={params} />
            </DialogContent>
            <DialogActions>

            </DialogActions>
        </Dialog>
    </>;
};
export default DifferenceRecordShow;
