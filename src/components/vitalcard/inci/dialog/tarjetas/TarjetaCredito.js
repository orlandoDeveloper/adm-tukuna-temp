import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Grid,
    TextField,
    FormControlLabel,
    Checkbox,
    makeStyles, CircularProgress,
    Paper, InputLabel,
    MenuItem,
    Select, FormControl,
} from '@material-ui/core';

import {
    Datagrid, SimpleForm,
    ListContextProvider,
    TextField as TextFieldRA,
    Loading, useNotify, useTranslate, SelectInput,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import NuevaTarjetaDialog from './AgregarTarjetaCredito';
import {
    VITAL_CARD_PRC_IN_CI_TARJETAS_CREDITO,
    VITAL_CARD_PRC_IN_CI_TARJETA_CREDITO_UPDATE,
    VITAL_CARD_PRC_IN_CI_TARJETAS_CREDITO_EMISOR,
} from '../../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../../configuration/commons';

const useStyles = makeStyles((theme) => ({
    formControl: {
        width: '100%',
        margin: theme.spacing(1),
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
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
    },
    paper: {
        padding: theme.spacing(2),
        height: '100%',
    },
}));

const TarjetaCredito = ({ openModal, closeModal, codigoCliente }) => {
    const classes = useStyles();
    const notify = useNotify();
    const translate = useTranslate();
    const [loading, setLoading] = useState(false);
    const [tarjetasList, setTarjetasList] = useState([]);
    const [selected, setSelected] = useState({});
    const [selectedId, setSelectedId] = useState([]);
    const [emisoresTarjCredList, setEmisoresTarjCredList] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [isFormEnabled, setIsFormEnabled] = useState(false);
    const [dialogNuevaTarjeta, setDialogNuevaTarjeta] = useState(false);
    const user = JSON.parse(localStorage.getItem('user'));

    const [descripcion, setDescripcion] = useState(null);
    const [nombreTarjeta, setNombreTarjeta] = useState(null);
    const [cliente, setCliente] = useState(null);
    const [minimo, setMinimo] = useState(0);
    const [longitud, setLongitud] = useState(0);
    const [caracterBandaMag, setCaracterBandaMag] = useState(null);
    const [modulo, setModulo] = useState(null);
    const [activa, setActiva] = useState(null);

    const [tarjetaData, setTarjetaData] = useState({
        codigo: '',
        cliente: 0,
        descripcion: '',
        activa: 'S',
        minimo: 0,
        longitud: '',
        caracterBandaMag: '',
        modulo: '',
        emisor: '',
        nombreTarjeta: '',
        chequeaDigitoVerificador: 'S',
        conexion: 'S',
        esVitalcard: 'N',
    });

    useEffect(() => {
        if (openModal) {
            getTarjetasCreditos();
            getEmisorTarjetaCredito();
        }
    }, [openModal]);

    const getTarjetasCreditos = () => {
        const param = { codigoCliente: 0 };
        const params = new URLSearchParams(param);
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_TARJETAS_CREDITO}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                console.log('<--Response Lsit TC =', json);
                setTarjetasList(json.tarjetaCredito || []);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const handleChange = (field) => (event) => {
        setTarjetaData({
            ...tarjetaData,
            [field]: event.target.value,
        });
    };

    const handleCheckboxChange = (field) => (event) => {
        setTarjetaData({
            ...tarjetaData,
            [field]: event.target.checked ? 'S' : 'N',
        });
    };

    const handleClose = () => {
        closeModal();
    };

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((element) => element === id) !== -1;
        if (isSelected) {
            // Deseleccionar el registro
            setSelectedId([]);
            setSelected({});
            setIsFormEnabled(false);
            setIsEditing(false);
            clearForm();
        } else {
            setSelectedId([id]);
            const index = tarjetasList.findIndex((element) => element.id === id);
            setSelected(tarjetasList[index]);
            // completeFields(tarjetasList[index]);
            const selectedTarjeta = tarjetasList[index];
            // Cargar los datos en el formulario
            setTarjetaData({
                codigo: selectedTarjeta.codigo || '',
                cliente: selectedTarjeta.cliente || codigoCliente,
                descripcion: selectedTarjeta.descripcion || '',
                activa: selectedTarjeta.activa || 'S',
                minimo: selectedTarjeta.minimo || 0,
                longitud: selectedTarjeta.longitud || '',
                caracterBandaMag: selectedTarjeta.caracterBandaMag || '',
                modulo: selectedTarjeta.modulo || '',
                emisor: selectedTarjeta.emisor || '',
                nombreTarjeta: selectedTarjeta.nombreTarjeta || '',
                chequeaDigitoVerificador: selectedTarjeta.chequeaDigitoVerificador || 'S',
                conexion: selectedTarjeta.conexion || 'S',
                esVitalcard: selectedTarjeta.esVitalcard || 'N',
            });
            setIsFormEnabled(true);
        }
    };

    const getEmisorTarjetaCredito = () => {
        const param = { codigoCliente };
        const params = new URLSearchParams(param);
        fetch(`${VITAL_CARD_PRC_IN_CI_TARJETAS_CREDITO_EMISOR}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setEmisoresTarjCredList(json.emisoresTarjCred);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                // setServiceState(SendStatus.noUploading);
            });
    };

    const onSave = () => {
        const requestBody = {};
        requestBody.tarjetaCredito = tarjetaData;
        fetch(`${VITAL_CARD_PRC_IN_CI_TARJETA_CREDITO_UPDATE}`, {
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
                    closeModal();
                } else {
                    const key = json.excepcion.mensaje;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                // onRefresh();
                setLoading(false);
            });
    };

    const clearForm = () => {
        setTarjetaData({
            codigo: '',
            cliente: codigoCliente,
            descripcion: '',
            activa: 'S',
            minimo: 0,
            longitud: '',
            caracterBandaMag: '',
            modulo: '',
            emisor: '',
            nombreTarjeta: '',
            chequeaDigitoVerificador: 'S',
            conexion: 'S',
            esVitalcard: 'N',
        });
    };

    const handleSaveNuevaTarjeta = (nuevaTarjeta) => {
        console.log('Guardando nueva tarjeta:', nuevaTarjeta);
        const requestBody = {};
        requestBody.tarjetaCredito = nuevaTarjeta;
        fetch(`${VITAL_CARD_PRC_IN_CI_TARJETA_CREDITO_UPDATE}`, {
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
                console.log('<-- Response', json);
                if (json.excepcion.nivel === levelErrors.INFO) {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                    closeModal();
                } else {
                    const key = json.excepcion.mensaje;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                }
            })
            .catch((error) => {
                notify('Datos procesados con exito', notifyLevel.INFO);
            })
            .finally(() => {
                // onRefresh();
                setLoading(false);
            });
        // Después de guardar, actualizar la lista
        getTarjetasCreditos();
    };

    function renderEmisorTarjetaCreditoList() {
        return emisoresTarjCredList.map((dt, i) => (
            <MenuItem
                label={translate('inci.fields.emisor')}
                value={dt.codigo}
                // InputLabelProps={{ shrink: true }}
                key={i}
                name={dt.nombre}
            >
                {dt.nombre}
            </MenuItem>
        ));
    }

    return (
        <>
            <Dialog
                open={openModal}
                onClose={handleClose}
                maxWidth="lg"
                fullWidth
            >
                <DialogTitle>Gestión de Tarjetas de Crédito</DialogTitle>
                <DialogContent>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={5}>
                            <Paper className={classes.paper}>
                                <div className={classes.listContainer}>
                                    {loading ? (
                                        <div className={classes.loadingContainer}>
                                            <CircularProgress />
                                        </div>
                                    ) : (
                                        <ListContextProvider value={{
                                            data: keyBy(tarjetasList, 'id'),
                                            ids: tarjetasList.map(({ id }) => id),
                                            currentSort: { field: 'id', order: 'DESC' },
                                            basePath: '/tarjetas',
                                            selectedIds: selectedId,
                                        }}>
                                            <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                                <TextFieldRA source="nombreTarjeta" label="Nombre Tarjeta" />
                                                <TextFieldRA source="descripcion" label="Descripción" />
                                            </Datagrid>
                                        </ListContextProvider>
                                    )}
                                </div>
                                <div className={classes.buttonContainer}>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size="small"
                                        onClick={() => setDialogNuevaTarjeta(true)}
                                        fullWidth
                                    >
                                    Agregar
                                    </Button>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        size="small"
                                        // onClick={handleEdit}
                                        // disabled={selectedId.length === 0}
                                        disabled={!selectedId.length || isEditing}
                                        fullWidth
                                    >
                                    Editar
                                    </Button>
                                </div>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} md={7}>
                            <Paper className={classes.paper}>
                                <div className={classes.formContainer}>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                label="Cliente"
                                                value={tarjetaData.cliente}
                                                onChange={handleChange('cliente')}
                                                fullWidth
                                                margin="normal"
                                                variant="outlined"
                                                size="small"
                                                type="number"
                                                required
                                            />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                label="Descripción"
                                                value={tarjetaData.descripcion}
                                                onChange={handleChange('descripcion')}
                                                fullWidth
                                                margin="normal"
                                                variant="outlined"
                                                size="small"
                                                InputLabelProps={{ shrink: true }}
                                                disabled={!isFormEnabled} />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                label="Nombre de Tarjeta"
                                                value={tarjetaData.nombreTarjeta}
                                                onChange={handleChange('nombreTarjeta')}
                                                fullWidth
                                                margin="normal"
                                                variant="outlined"
                                                size="small"
                                                inputProps={{ maxLength: 100 }}
                                                required
                                                disabled={!isFormEnabled} />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                label="Valor Mínimo"
                                                value={tarjetaData.minimo}
                                                onChange={handleChange('minimo')}
                                                fullWidth
                                                margin="normal"
                                                variant="outlined"
                                                size="small"
                                                type="number"
                                                inputProps={{ step: '0.01' }}
                                                required
                                                disabled={!isFormEnabled} />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                label="Longitud"
                                                value={tarjetaData.longitud}
                                                onChange={handleChange('longitud')}
                                                fullWidth
                                                margin="normal"
                                                variant="outlined"
                                                size="small"
                                                type="number"
                                                inputProps={{ max: 99999 }}
                                                required
                                                disabled={!isFormEnabled} />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                label="Caracter Banda Magnética"
                                                value={tarjetaData.caracterBandaMag}
                                                onChange={handleChange('caracterBandaMag')}
                                                fullWidth
                                                margin="normal"
                                                variant="outlined"
                                                size="small"
                                                inputProps={{ maxLength: 2 }}
                                                disabled={!isFormEnabled} />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                label="Módulo"
                                                value={tarjetaData.modulo}
                                                onChange={handleChange('modulo')}
                                                fullWidth
                                                margin="normal"
                                                variant="outlined"
                                                size="small"
                                                type="number"
                                                inputProps={{ max: 999 }}
                                                disabled={!isFormEnabled} />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <FormControl variant="outlined" className={classes.formControl}>
                                                <InputLabel id="emisor-label">{translate('inci.fields.emisor')}</InputLabel>
                                                <Select
                                                    labelId="emisor-label"
                                                    id="emisor-select"
                                                    value={tarjetaData.emisor}
                                                    onChange={handleChange('emisor')}
                                                    disabled={!isFormEnabled}
                                                    className={classes.selectEmpty}
                                                    inputProps={{ 'emisor-label': 'Without label' }}
                                                >
                                                    <MenuItem value="">
                                                        <em>Seleccione</em>
                                                    </MenuItem>
                                                    {emisoresTarjCredList.map((emisor) => (
                                                        <MenuItem key={emisor.codigo} value={emisor.codigo}>
                                                            {emisor.nombre}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                            {/* <TextField
                                                label="Emisor"
                                                value={tarjetaData.emisor}
                                                onChange={handleChange('emisor')}
                                                fullWidth
                                                margin="normal"
                                                variant="outlined"
                                                size="small"
                                                type="number"
                                                required
                                                disabled={!isFormEnabled} /> */}
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <FormControlLabel
                                                control={<Checkbox
                                                    checked={tarjetaData.activa === 'S'}
                                                    onChange={handleCheckboxChange('activa')}
                                                    color="primary"
                                                    disabled={!isFormEnabled} />}
                                                label="Activa" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <FormControlLabel
                                                control={<Checkbox
                                                    checked={tarjetaData.chequeaDigitoVerificador === 'S'}
                                                    onChange={handleCheckboxChange('chequeaDigitoVerificador')}
                                                    color="primary"
                                                    disabled={!isFormEnabled} />}
                                                label="Chequea Dígito Verificador" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <FormControlLabel
                                                control={<Checkbox
                                                    checked={tarjetaData.conexion === 'S'}
                                                    onChange={handleCheckboxChange('conexion')}
                                                    color="primary"
                                                    disabled={!isFormEnabled} />}
                                                label="Conexión" />
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <FormControlLabel
                                                control={<Checkbox
                                                    checked={tarjetaData.esVitalcard === 'S'}
                                                    onChange={handleCheckboxChange('esVitalcard')}
                                                    color="primary"
                                                    disabled={!isFormEnabled} />}
                                                label="Es VitalCard" />
                                        </Grid>
                                    </Grid>
                                </div>
                            </Paper>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} color="primary">
                    Cancelar
                    </Button>
                    <Button
                        onClick={() => onSave()}
                        color="primary"
                        variant="contained"
                        disabled={!isFormEnabled || (!tarjetaData.nombreTarjeta || !tarjetaData.descripcion)}
                    >
                    Guardar
                    </Button>
                </DialogActions>
            </Dialog>
            <NuevaTarjetaDialog
                openModal={dialogNuevaTarjeta}
                closeModal={() => setDialogNuevaTarjeta(false)}
                codigoCliente={selected.cliente}
                onSave={handleSaveNuevaTarjeta}
                emisoresTarjetas ={emisoresTarjCredList} />
        </>
    );
};

export default TarjetaCredito;
