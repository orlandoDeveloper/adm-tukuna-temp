import * as React from 'react';
import keyBy from 'lodash/keyBy';
import { useState, useEffect } from 'react';
import SearchIcon from '@material-ui/icons/Search';
import {
    Card,
    CardContent,
    FormControlLabel,
    Checkbox,
    Button,
    Grid,
    Paper,
    TextField,
    makeStyles, Select, FilledInput,
    MenuItem, InputAdornment,
    FormControl,
    InputLabel,
} from '@material-ui/core';
import StoreIcon from '@material-ui/icons/Store';
import {
    Datagrid,
    TextField as TextFieldRA,
    ListContextProvider, Title, useNotify, useTranslate, Loading,
} from 'react-admin';
import OutlinedDiv from '../accountsreceivable/OutlinedDiv';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import {
    VITAL_CARD_PRC_EMPPR_EMPRESAS_AD, VITAL_CARD_PRC_INFO_EMPRESA_AD, VITAL_CARD_PRC_ESTABLECIMIENTOS_AD, VITAL_CARD_PRC_UP_ESTABLECIMIENTOS_AD,
} from '../../../api-router/api-router';

import PuntosEstablecimientos from './dialog/PuntosEstablecimientos';
import NuevoEstablecimiento from './dialog/NuevoEstablecimiento';

const tiposEmpresa = [
    { value: 'F', label: 'Fybeca' },
    { value: 'S', label: 'Sana Sana' },
    { value: 'O', label: 'Otras' },
];

const useStyles = makeStyles((theme) => ({
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    formControl: {
        width: '100%',
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    select: {
        height: '19px',
        fontSize: 14,
    },
    label: {
        fontSize: '14px',
    },
    title: {
        fontSize: 12,
    },
    listContainer: {
        height: '400px',
        overflow: 'auto',
        marginBottom: theme.spacing(2),
    },
    loadingContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
    },
    formContainer: {
        height: '100%',
        overflow: 'auto',
    },
    buttonContainer: {
        marginTop: theme.spacing(2),
        display: 'flex',
        gap: theme.spacing(1),
        padding: '0 16px 16px',
    },
    paper: {
        padding: theme.spacing(2),
        height: '100%',
    },
    readOnlyInput: {
        backgroundColor: theme.palette.grey[100],
    },
}));

const divListStyles = {
    border: '1px solid #949494',
    borderRadius: '5px',
    padding: '5px',
    height: '542px',
};

const AdEstablishmentMain = (props) => {
    const classes = useStyles();
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
    const notify = useNotify();
    const [abPersonasList, setAbPersonasList] = useState([]);
    const [abEmpresa, setAbEmpresa] = useState({});
    const [selected, setSelected] = useState({});
    const [selectedId, setSelectedId] = useState([]);
    const [identificacion, setIdentificacion] = useState('');
    const [loading, setLoading] = useState(undefined);
    const [textBusiness, setTextBusiness] = useState('');
    const [textEstablishment, setTextEstablishment] = useState('');
    const [dataEstablishmentList, setDataEstablishmentList] = useState([]);

    const [selectedEstablishmentId, setSelectedEstablishmentId] = useState([]);
    const [selectedEstablishment, setSelectedEstablishment] = useState({});

    const [dialogPuntos, setDialogPuntos] = useState(false);
    const [dialogNuevoEstablecimiento, setDialogNuevoEstablecimiento] = useState(false);

    const [filteredPersonasList, setFilteredPersonasList] = useState([]);

    const [formData, setFormData] = useState({
        razonSocial: '',
        codigo: '',
        tipoEmpresa: '',
        codigoJde: '',
        noResolucion: '',
        incluyeIva: false,
        tieneFarmacias: false,
        contribEspecial: false,
    });

    const [editMode, setEditMode] = useState(false);
    const [saving, setSaving] = useState(false);

    const [establecimientoForm, setEstablecimientoForm] = useState({
        descripcion: '',
        farmacia: '',
        establecimiento: '',
        activo: false,
        activoDesde: '',
        inactivoDesde: '',
        actualizadoEl: '',
        usuarioActualiza: '',
        nroPuntosAut: '',
        ptosAutActivos: '',
        nroPtoManual: '',
        peSriInicio: '',
        peSriHasta: '',
        peSriAutoimpreso: '',
    });

    const handleChange = (event) => {
        const {
            name, value, type, checked,
        } = event.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
    };

    useEffect(() => {
        fetchEmpresas();
    }, []);

    const fetchEmpresas = (searchText = '') => {
        const params = new URLSearchParams();
        if (searchText && searchText.length >= 3) {
            params.append('identificacion', searchText);
        }
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_EMPPR_EMPRESAS_AD}?${params.toString()}`, {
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
                setAbPersonasList(json.empresas);
                setFilteredPersonasList(json.empresas);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    // Fetch when search text changes (debounced)
    useEffect(() => {
        if (textEstablishment.length >= 3) {
            loadEstablishment(selected.codigo, textEstablishment);
        }
    }, [textEstablishment]);

    // Fetch when search text changes (debounced)
    useEffect(() => {
        const timerId = setTimeout(() => {
            if (textBusiness.length >= 3 || textBusiness.length === 0) {
                fetchEmpresas(textBusiness);
            }
        }, 500); // 500ms debounce

        return () => clearTimeout(timerId);
    }, [textBusiness]);

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((element) => element === id) !== -1;
        if (!isSelected) {
            setSelectedId([id]);
            const index = abPersonasList.findIndex((element) => element.id === id);
            setSelected(abPersonasList[index]);
            completeFields(abPersonasList[index]);
            setEditMode(false);
        }
    };

    const completeFields = (element) => {
        const params = new URLSearchParams({
            codigo: element.codigo,
        });
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_INFO_EMPRESA_AD}?${params.toString()}`, {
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
                setAbEmpresa(json.empresa);
                setFormData({
                    razonSocial: element.razonSocial || '',
                    codigo: element.codigo?.toString() || '',
                    tipoEmpresa: json.empresa?.tipoEmpresa || '',
                    codigoJde: json.empresa?.codigoJde || '',
                    noResolucion: json.empresa?.resolucionSri || '',
                    incluyeIva: json.empresa?.incluyeIva || false,
                    tieneFarmacias: json.empresa?.farmacias || false,
                    contribEspecial: json.empresa?.contribuyenteEspecial || false,
                });
                loadEstablishment(element.codigo, '');
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const loadEstablishment = (codigo, searchText) => {
        const paramsEst = new URLSearchParams({
            empresa: codigo,
        });
        if (searchText && searchText.length >= 3) {
            paramsEst.append('filtroEstablecimiento', searchText);
        }
        fetch(`${VITAL_CARD_PRC_ESTABLECIMIENTOS_AD}?${paramsEst.toString()}`, {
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
                setDataEstablishmentList(json.establecimientos);
            })
            .catch((error) => {
                notify('Error cargando establecimiento', notifyLevel.ERROR);
            });
    };

    const handleEstablecimientoChange = (e) => {
        // eslint-disable-next-line object-curly-newline
        const { name, value, type, checked } = e.target;
        setEstablecimientoForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const getLastThreeDigits = (value) => {
        if (!value) return '';
        const str = value.toString();
        return str.length >= 3 ? str.slice(-3) : str;
    };

    const onToggleItemEstablecimento = (id) => {
        const isSelected = selectedEstablishmentId.findIndex((element) => element === id) !== -1;
        if (!isSelected) {
            setSelectedEstablishmentId([id]);
            const index = dataEstablishmentList.findIndex((element) => element.id === id);
            setSelectedEstablishment(dataEstablishmentList[index]);
            setEstablecimientoForm({
                establecimiento: dataEstablishmentList[index].establecimiento || '',
                descripcion: dataEstablishmentList[index].descripcion || '',
                farmacia: dataEstablishmentList[index].farmacia || '',
                activo: dataEstablishmentList[index].activo || false,
                activoDesde: dataEstablishmentList[index].activoDesde || '',
                inactivoDesde: dataEstablishmentList[index].inactivoDesde || '',
                actualizadoEl: dataEstablishmentList[index].fechaActualiza || '',
                usuarioActualiza: dataEstablishmentList[index].usuarioActualiza || '',
                nroPuntosAut: dataEstablishmentList[index].puntosAutorizados || '',
                ptosAutActivos: dataEstablishmentList[index].puntosAutActivos || '',
                nroPtoManual: dataEstablishmentList[index].puntosManual || '',
                peSriInicio: getLastThreeDigits(dataEstablishmentList[index].peSriInicio),
                peSriHasta: getLastThreeDigits(dataEstablishmentList[index].peSriHasta),
                peSriAutoimpreso: getLastThreeDigits(dataEstablishmentList[index].peSriAutoimpreso),
            });
            setEditMode(false);
        } else {
            setSelectedEstablishmentId([]);
            setSelectedEstablishment({});
            setEstablecimientoForm({
                descripcion: '', farmacia: '', establecimiento: '', activo: false, activoDesde: '', inactivoDesde: '', actualizadoEl: '', usuarioActualiza: '', nroPuntosAut: '', ptosAutActivos: '', nroPtoManual: '', peSriInicio: '', peSriHasta: '', peSriAutoimpreso: '',
            });
            setEditMode(false);
        }
    };

    const handleEditClick = () => {
        setEditMode(true);
        setSaving(false);
    };

    const handleSaveClick = async () => {
        setSaving(true);
        const requestBody = {};
        const establecimiento = {
            ...establecimientoForm,
        };
        requestBody.empresa = formData.codigo;
        requestBody.establecimiento = establecimiento;
        fetch(`${VITAL_CARD_PRC_UP_ESTABLECIMIENTOS_AD}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(requestBody),
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                    // Recargar la lista de establecimientos después de actualización exitosa
                    loadEstablishment(formData.codigo, '');
                    // Limpiar selección y formulario después de actualización exitosa
                    setSelectedEstablishmentId([]);
                    setSelectedEstablishment({});
                    setEstablecimientoForm({
                        descripcion: '', farmacia: '', establecimiento: '', activo: false, activoDesde: '', inactivoDesde: '', actualizadoEl: '', usuarioActualiza: '', nroPuntosAut: '', ptosAutActivos: '', nroPtoManual: '', peSriInicio: '', peSriHasta: '', peSriAutoimpreso: '',
                    });
                    setEditMode(false);
                } else {
                    const key = json.excepcion.mensaje;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidors', notifyLevel.ERROR);
            })
            .finally(() => {
                // setLoading(false);
            });
    };

    return <>
        <Title title={translate('establishment.name')} />
        <Grid container spacing={2}>
            <Grid item md={4} xs={4}>
                <Card>
                    <CardContent>
                        <OutlinedDiv label='Listado de empresas'>
                            <Grid container spacing={2}>
                                <Grid item md={5} sm={6}>
                                    <FormControl variant="filled" hiddenLabel>
                                        <FilledInput
                                            onChange={(event) => {
                                                const { value } = event.target;
                                                setTextBusiness(value);
                                            }}
                                            inputProps={{ style: { textTransform: 'uppercase' } }}
                                            value={textBusiness}
                                            id="reference-many-id"
                                            endAdornment={
                                                <InputAdornment position="end">
                                                    <SearchIcon color="disabled"/>
                                                </InputAdornment>}
                                            placeholder={translate('ra.action.search')}
                                            margin="dense"
                                        />
                                    </FormControl>
                                </Grid>
                            </Grid>
                            <br/>
                            <div style={ abPersonasList.length > 0
                                ? {
                                    flex: '1 1 auto',
                                    overflowX: 'hidden',
                                    height: '325px',
                                } : null}>
                                <ListContextProvider value={{
                                    data: keyBy(filteredPersonasList, 'id'),
                                    ids: filteredPersonasList.map(({ id }) => id),
                                    currentSort: { field: 'id', order: 'DESC' },
                                    basePath: '/employees',
                                    selectedIds: selectedId,
                                }}>
                                    <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                        <TextFieldRA headerClassName={classes.tableHeader} source="identificacion" label={translate('establishment.fields.indentificacion')}/>
                                        <TextFieldRA headerClassName={classes.tableHeader} source="razonSocial" label={translate('establishment.fields.descripcion')}/>
                                    </Datagrid>
                                </ListContextProvider >
                            </div>
                        </OutlinedDiv>
                    </CardContent>
                </Card>
            </Grid>
            <Grid item md={8} xs={8}>
                <Card>
                    <CardContent>
                        <OutlinedDiv label='Datos'>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Razón Social"
                                        name="razonSocial"
                                        value={formData.razonSocial}
                                        onChange={handleChange}
                                        variant="outlined"
                                    />
                                </Grid>
                                <Grid item xs={4}>
                                    <TextField
                                        fullWidth
                                        label="Código"
                                        name="codigo"
                                        value={formData.codigo}
                                        onChange={handleChange}
                                        variant="outlined"
                                    />
                                </Grid>
                                <Grid item xs={4}>
                                    <FormControl fullWidth variant="outlined" className={classes.formControl}>
                                        <InputLabel id="idTipoEmpresa">Tipo Empresa</InputLabel>
                                        <Select
                                            labelId="idTipoEmpresa"
                                            name="tipoEmpresa"
                                            value={formData.tipoEmpresa}
                                            onChange={handleChange}
                                        >
                                            {tiposEmpresa.map((tipo) => (
                                                <MenuItem key={tipo.value} value={tipo.value}>
                                                    {tipo.label}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={4}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                name="incluyeIva"
                                                checked={formData.incluyeIva}
                                                onChange={handleChange}
                                                variant="outlined"
                                                InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                            />
                                        }
                                        label="Incluye IVA"
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                name="tieneFarmacias"
                                                checked={formData.tieneFarmacias}
                                                onChange={handleChange}
                                            />
                                        }
                                        label="Tiene Farmacias"
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        label="Código JDE"
                                        name="codigoJde"
                                        value={formData.codigoJde}
                                        onChange={handleChange}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                name="contribEspecial"
                                                checked={formData.contribEspecial}
                                                onChange={handleChange}
                                            />
                                        }
                                        label="Contrib. Especial"
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        label="N° Resolución"
                                        name="noResolucion"
                                        value={formData.noResolucion}
                                        onChange={handleChange}
                                    />
                                </Grid>
                            </Grid>
                        </OutlinedDiv>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>
        <br></br>
        <Grid container spacing={2}>
            <Grid item md={4} xs={4}>
                <Card>
                    <CardContent>
                        <OutlinedDiv label='Listado de establecimientos'>
                            <Grid container spacing={2}>
                                <Grid item md={5} sm={6}>
                                    <FormControl variant="filled" hiddenLabel>
                                        <FilledInput
                                            onChange={(event) => {
                                                const { value } = event.target;
                                                setTextEstablishment(value);
                                            }}
                                            inputProps={{ style: { textTransform: 'uppercase' } }}
                                            value={textEstablishment}
                                            id="reference-many-id"
                                            endAdornment={
                                                <InputAdornment position="end">
                                                    <SearchIcon color="disabled"/>
                                                </InputAdornment>}
                                            placeholder={translate('ra.action.search')}
                                            margin="dense"
                                        />
                                    </FormControl>
                                </Grid>
                            </Grid>
                            <br/>
                            <div style={dataEstablishmentList.length > 0
                                ? {
                                    flex: '1 1 auto',
                                    overflowY: 'scroll',
                                    overflowX: 'hidden',
                                    height: '285px',
                                } : null}>
                                {
                                    loading ? <Loading/> : <ListContextProvider value={{
                                        data: keyBy(dataEstablishmentList, 'id'),
                                        ids: dataEstablishmentList.map(({ id }) => id),
                                        currentSort: { field: 'id', order: 'DESC' },
                                        basePath: '/',
                                        selectedIds: selectedEstablishmentId,
                                        // resource: 'cashdifferences',
                                    }}>
                                        <Datagrid
                                            hasBulkActions={true}
                                            /* onSelect={onToggleAllItemTable} */
                                            onToggleItem={onToggleItemEstablecimento}
                                        >
                                            <TextFieldRA source="establecimiento" label={translate('establishment.fields.establecimiento')}/>
                                            <TextFieldRA source="descripcion" label={translate('establishment.fields.descripcion')}/>
                                        </Datagrid>
                                    </ListContextProvider>}
                            </div>
                        </OutlinedDiv>
                    </CardContent>
                    <div className={classes.buttonContainer}>
                        <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            style={{ marginRight: 8 }}
                            // onClick={() => setDialogNuevaTarjeta(true)}
                            onClick={() => setDialogNuevoEstablecimiento(true)}
                            fullWidth
                            disabled={!selected.codigo}
                        >
                                                        Agregar
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            fullWidth
                            // disabled={selectedDocumentId.length > 0 || !isEditMode}
                            // onClick={handleEdit}
                            onClick={handleEditClick}
                            disabled={editMode || selectedEstablishmentId.length === 0}
                        >
                                                        Editar
                        </Button>
                        {editMode && (
                            <Button
                                variant="contained"
                                color="secondary"
                                size="small"
                                fullWidth
                                onClick={handleSaveClick}
                                disabled={saving}
                            >
                                Guardar
                            </Button>
                        )}
                    </div>
                </Card>
            </Grid>
            <Grid item md={8} xs={8}>
                <Card>
                    <CardContent>
                        <OutlinedDiv label='Datos'>
                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        label="Descripción"
                                        name="descripcion"
                                        value={establecimientoForm.descripcion}
                                        onChange={handleEstablecimientoChange}
                                        variant="outlined"
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                    />
                                </Grid>
                                <Grid item xs={3}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                name="activo"
                                                checked={establecimientoForm.activo}
                                                onChange={handleEstablecimientoChange}
                                                disabled
                                            />
                                        }
                                        label="Activo"
                                    />
                                </Grid>
                                <Grid item xs={3}>
                                    <Button
                                        id='btnCargaNacional'
                                        variant="contained"
                                        color="primary"
                                        fullWidth={true}
                                        style={{ textTransform: 'none' }}
                                        onClick={() => setDialogPuntos(true)}
                                        // disabled={!editMode}
                                    >
                                    Puntos
                                    </Button>
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        label="Farmacia"
                                        name="farmacia"
                                        value={establecimientoForm.farmacia}
                                        onChange={handleEstablecimientoChange}
                                        variant="outlined"
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                    />
                                </Grid>
                                <Grid item xs={2}>
                                    <Button
                                        size="large"
                                        variant="contained"
                                        color="primary"
                                        // disabled={disabled}
                                        // onClick={empleadosDialog}
                                        className={classes.margin}
                                        startIcon={<StoreIcon />}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        label="Activo Desde"
                                        name="activoDesde"
                                        type="date"
                                        value={establecimientoForm.activoDesde}
                                        onChange={handleEstablecimientoChange}
                                        InputLabelProps={{ shrink: true }}
                                        variant="outlined"
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        label="Inactivo Desde"
                                        name="inactivoDesde"
                                        type="date"
                                        value={establecimientoForm.inactivoDesde}
                                        onChange={handleEstablecimientoChange}
                                        InputLabelProps={{ shrink: true }}
                                        variant="outlined"
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        label="Actualizado el"
                                        name="actualizadoEl"
                                        type="datetime-local"
                                        value={establecimientoForm.actualizadoEl}
                                        onChange={handleEstablecimientoChange}
                                        InputLabelProps={{ shrink: true }}
                                        variant="outlined"
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        label="Por"
                                        name="usuarioActualiza"
                                        value={establecimientoForm.usuarioActualiza}
                                        onChange={handleEstablecimientoChange}
                                        variant="outlined"
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                    />
                                </Grid>
                                <Grid item xs={4}>
                                    <TextField
                                        fullWidth
                                        label="Nro. Puntos Aut."
                                        name="nroPuntosAut"
                                        value={establecimientoForm.nroPuntosAut}
                                        onChange={handleEstablecimientoChange}
                                        type="number"
                                        variant="outlined"
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                    />
                                </Grid>
                                <Grid item xs={4}>
                                    <TextField
                                        fullWidth
                                        label="Ptos. Aut. Activos"
                                        name="ptosAutActivos"
                                        value={establecimientoForm.ptosAutActivos}
                                        onChange={handleEstablecimientoChange}
                                        type="number"
                                        variant="outlined"
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                    />
                                </Grid>
                                <Grid item xs={4}>
                                    <TextField
                                        fullWidth
                                        label="Nro. Pto. Manual"
                                        name="nroPtoManual"
                                        value={establecimientoForm.nroPtoManual}
                                        onChange={handleEstablecimientoChange}
                                        type="number"
                                        variant="outlined"
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                    />
                                </Grid>
                                <Grid item xs={1}>
                                    <TextField
                                        label=""
                                        value={establecimientoForm.establecimiento || ''}
                                        variant="outlined"
                                        fullWidth
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                </Grid>
                                <Grid item xs={3}>
                                    <TextField
                                        label="Sri Desde"
                                        name="peSriInicio"
                                        value={establecimientoForm.peSriInicio || ''}
                                        onChange={handleEstablecimientoChange}
                                        variant="outlined"
                                        fullWidth
                                        inputProps={{ maxLength: 3 }}
                                        InputLabelProps={{ shrink: true }}
                                        disabled={!editMode}
                                        InputProps={{ readOnly: !editMode, className: !editMode ? classes.readOnlyInput : null }}
                                    />
                                </Grid>
                                <Grid item xs={1}>
                                    <TextField
                                        label=""
                                        value={establecimientoForm.establecimiento || ''}
                                        variant="outlined"
                                        fullWidth
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                </Grid>
                                <Grid item xs={3}>
                                    <TextField
                                        label="Sri Hasta"
                                        name="peSriHasta"
                                        value={establecimientoForm.peSriHasta || ''}
                                        onChange={handleEstablecimientoChange}
                                        variant="outlined"
                                        fullWidth
                                        inputProps={{ maxLength: 3 }}
                                        InputLabelProps={{ shrink: true }}
                                        disabled={!editMode}
                                    />
                                </Grid>
                                <Grid item xs={1}>
                                    <TextField
                                        label=""
                                        value={establecimientoForm.establecimiento || ''}
                                        variant="outlined"
                                        fullWidth
                                        disabled
                                        InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                </Grid>
                                <Grid item xs={3}>
                                    <TextField
                                        label="Sri Impreso"
                                        name="peSriAutoimpreso"
                                        value={establecimientoForm.peSriAutoimpreso || ''}
                                        onChange={handleEstablecimientoChange}
                                        variant="outlined"
                                        fullWidth
                                        InputLabelProps={{ shrink: true }}
                                        disabled={!editMode}
                                    />
                                </Grid>
                            </Grid>
                        </OutlinedDiv>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>
        <PuntosEstablecimientos
            openModal={dialogPuntos}
            closeModal={() => setDialogPuntos(false)}
            codigoEmpresa={formData.codigo}
            farmacia={establecimientoForm.farmacia}
            codigoEstablecimiento={establecimientoForm.establecimiento}
            peSriInicio={establecimientoForm.peSriInicio}
            peSriHasta={establecimientoForm.peSriHasta}
        />
        <NuevoEstablecimiento
            openModal={dialogNuevoEstablecimiento}
            closeModal={() => setDialogNuevoEstablecimiento(false)}
            codigoEmpresa={formData.codigo}
            // onEstablecimientoCreated={handleEstablecimientoCreated}
        />
    </>;
};
export default AdEstablishmentMain;
