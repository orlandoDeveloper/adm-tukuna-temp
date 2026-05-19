import React, { useEffect, useState, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Button,
    Card,
    CardContent,
    Divider,
    FilledInput,
    FormControl,
    Grid,
    InputAdornment,
    List,
    ListItem, ListItemText,
    TextField as TextFieldUi, Typography,
} from '@material-ui/core';
import {
    Datagrid, ListContextProvider, Loading, TextField, Title, useNotify, useTranslate,
} from 'react-admin';
import moment from 'moment';
import keyBy from 'lodash/keyBy';
import SearchIcon from '@material-ui/icons/Search';
import CircularProgress from '@material-ui/core/CircularProgress';
import SpellcheckIcon from '@material-ui/icons/Spellcheck';
import { makeStyles } from '@material-ui/core/styles';
import uuid from 'react-uuid';
import OutlinedDiv from '../accountsreceivable/OutlinedDiv';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { VITAL_CARD_PRC_IN_RG_PHARMACYLIST, VITAL_CARD_PRC_IN_RG_MANAGMENTREPORT } from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';
import { setFiles, setJsonResponse } from '../../websocket-client/WebSocketClientSlice';
import DialogBusinessSelects from './DialogBusinessSelects';

const useStyles = makeStyles((theme) => ({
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

const ReportManagerList = (props) => {
    const uuidUser = localStorage.getItem('uuid');
    const user = JSON.parse(localStorage.getItem('user'));
    const classes = useStyles();
    const dispatch = useDispatch();
    const translate = useTranslate();
    const notify = useNotify();

    const [fechaInicio, setFechaInicio] = useState(moment().format('YYYY-MM-DD'));
    const [fechaFin, setFechaFin] = useState(moment().format('YYYY-MM-DD'));
    const [txtClave, setTxtClave] = useState('');
    const [textPharmacy, setTextPharmacy] = useState('');
    const [dataPharmacyList, setDataPharmacyList] = useState([]);

    const [selectedFarmacys, setSelectedFarmacys] = useState([]);
    const [selectedPharmacyIds, setSelectedPharmacyIds] = useState([]);

    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(1000);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(undefined);
    const [currentReport, setCurrentReport] = useState('');

    // const idEmpresa = useSelector((state) => state.dialogBusiness.empresaId);
    // const idSucursal = useSelector((state) => state.dialogBusiness.sucursalId);

    const idEmpresa = useSelector((state) => state.dialogBusiness.empresaId);
    // const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    const [isLoadingStatus, setIsLoadingStatus] = useState(false);
    const websocketFiles = useSelector((state) => state.webSocket.files);
    const [isWaitingFile, setIsWaitingFile] = useState(false);
    const [waitingFile, setWaitingFile] = useState('');
    const empresaSANAOKI = '8,11';
    /**
     * @desc Constante de validacion de fechas True , False */
    const [isValidateDate, setIsValidateDate] = useState(false);
    /**
    /**
     * @desc Mensaje de validacion fecha inicio
     * */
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
    const [open, setOpen] = useState(true);
    useEffect(() => {
        const include = websocketFiles.includes(waitingFile);
        setIsWaitingFile(include);

        if (!include) {
            setCurrentReport('');
        }
    }, [websocketFiles]);

    const onSelectBusinessAndSucursal = () => {
        setOpen(false);
        dispatch(setShowModalEmpreSucur(false));
        cargarFarmacias();
    };

    useEffect(() => {
        if (total > 0) setPerPage(total);
    }, [total]);

    useEffect(() => {
        console.log('<--| Id empresa: ');
        if (idEmpresa !== 0) {
            cargarFarmacias();
        }
    }, [page, perPage, textPharmacy]);

    useEffect(() => {
        // window.console.log('S:->', Object.keys(dataPharmacyList).length);
        if (Object.keys(dataPharmacyList).length > 0) {
            // setSelectedFarmacys(dataPharmacyList);
            const newArr = [...dataPharmacyList];
            dataPharmacyList.forEach((elemento, index) => {
                newArr[index] = elemento.id;
            }); // window.console.log('R->', elemento, indice));
            setSelectedFarmacys(newArr);
            // window.console.log('D:->', selectedFarmacys);
        }
    }, [dataPharmacyList]);

    const onToggleAllItemTable = (event) => {
        // window.console.log('S:->', event);
        setSelectedFarmacys(event);
    };

    const onToggleItemTable = (id, event) => {
        // console.log('id', id);
        const isSelectedFarmacy = selectedFarmacys.findIndex((farmacy) => farmacy === id) !== -1;
        if (isSelectedFarmacy) {
            const newFarmacys = selectedFarmacys.filter((farmacy) => farmacy !== id);
            setSelectedFarmacys(newFarmacys);
        } else {
            setSelectedFarmacys([...selectedFarmacys, id]);
        }
    };

    function cargarFarmacias() {
        setLoading(true);
        const filter = {
            // empresa: idEmpresa === 1 ? idEmpresa.toString().concat(',', empresaSANAOKI) : idEmpresa,
            empresa: idEmpresa,
            sucursal: 50,
            nombre: '',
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

        fetch(`${VITAL_CARD_PRC_IN_RG_PHARMACYLIST}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                // setTotal(response.headers.get('size'));
                setLoading(false);
                return response.json();
            })
            .then((json) => {
                // setTotal(json.length);
                setDataPharmacyList(json.farmacias);
                // dataPharmacyList.forEach((elemento, indice) => setSelectedFarmacys([indice])); // window.console.log('R->', elemento, indice));
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    }

    const generarReportes = () => {
        setIsLoadingStatus(true);
        const fileId = uuid();
        const body = {
            empresa: idEmpresa,
            sucursal: 50,
            farmacias: dataPharmacyList.filter((item) => selectedFarmacys.map((e) => e).includes(item.id)),
            fechaDesde: fechaInicio,
            fechaHasta: fechaFin,
            uuid: uuidUser,
            field: fileId,
        };
        window.fetch(`${VITAL_CARD_PRC_IN_RG_MANAGMENTREPORT}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                menuOption: 'mreports',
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
                setIsLoadingStatus(false);
            });
    };

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return <>
        <Title title={translate('mreports.name')} />
        <DialogBusinessSelects isOpen ={open} onLoadFarmacys={onSelectBusinessAndSucursal}/>
        {/* <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} /> */}

        <Card>
            <CardContent>
                <OutlinedDiv label='Listado de farmacias'>
                    <Grid container spacing={2}>
                        <Grid item md={4} sm={6}>
                            <FormControl variant="filled" hiddenLabel>
                                <FilledInput
                                    onChange={(event) => {
                                        const { value } = event.target;
                                        setTextPharmacy(value);
                                    }}
                                    inputProps={{ style: { textTransform: 'uppercase' } }}
                                    value={textPharmacy}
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
                    <br />
                    <div style={ dataPharmacyList.length > 0
                        ? {
                            flex: '1 1 auto',
                            overflowY: 'scroll',
                            overflowX: 'hidden',
                            height: '305px',
                        } : null}>
                        {
                            loading ? <Loading/> : <ListContextProvider value={{
                                data: keyBy(dataPharmacyList, 'id'),
                                ids: dataPharmacyList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/',
                                selectedIds: selectedFarmacys,
                                resource: 'cashdifferences',
                            }}>
                                <Datagrid
                                    hasBulkActions={true}
                                    onSelect={onToggleAllItemTable}
                                    onToggleItem={onToggleItemTable}
                                >
                                    <TextField source="farmacia" label={translate('mreports.fields.farmacia')} headerClassName={classes.tableHeader} />
                                    <TextField source="lmfaNombre" label={translate('mreports.fields.nombre')} headerClassName={classes.tableHeader}/>
                                    <TextField source="fechaInicial" label={translate('mreports.fields.desde')} headerClassName={classes.tableHeader}/>
                                    <TextField source="fechaFinal" label={translate('mreports.fields.hasta')} headerClassName={classes.tableHeader}/>
                                </Datagrid>
                            </ListContextProvider>}
                    </div>
                </OutlinedDiv>
                <br/><br/><br/>
                <OutlinedDiv label='Selección rabgo de fechas'>
                    <Grid container spacing={3}>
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

                                InputLabelProps={{
                                    shrink: true,
                                }}
                                disabled={isValidateDate}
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
                                {...{ ...(stateF.dateError ? stateF.dateError : {}) }}
                            />
                        </Grid>

                    </Grid>
                </OutlinedDiv>
                <br />
                <br />
                <Divider variant="middle" />
                <br />
                {/* <CardContent> */}
                {/*    <div className={classes.bitacora}> */}
                {/*        <List dense={true} disablePadding={true}> */}

                {/*        </List> */}
                {/*    </div> */}
                {/* </CardContent> */}
                <Button
                    id='btnDiferencias'
                    variant="contained"
                    color="primary"
                    style={{ textTransform: 'none' }}
                    disabled={isLoadingStatus || isValidateDate}
                    startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <SpellcheckIcon />}
                    onClick={ generarReportes}
                >
                    {translate('mreports.buttons.reportCoa')}
                </Button>
            </CardContent>
        </Card>
    </>;
};

export default ReportManagerList;
