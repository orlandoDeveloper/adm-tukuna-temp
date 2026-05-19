import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    Datagrid,
    ListContextProvider, Loading, TextField as TextFieldRA, FunctionField,
    useNotify, useTranslate,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Card,
    CardContent,
    FormControlLabel,
    Checkbox,
    Button,
    Grid,
    CircularProgress,
    TextField as TextFieldMUI,
    makeStyles, Select, FilledInput,
    MenuItem, InputAdornment,
    FormControl,
    InputLabel,
} from '@material-ui/core';
import SearchIcon from '@material-ui/icons/Search';
import OutlinedDiv from '../../accountsreceivable/OutlinedDiv';
import NuevoPuntoEstablecimiento from './NuevoPuntoEstablecimiento';
import DocumentosPuntos from './DocumentosPuntos';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import {
    VITAL_CARD_PRC_PUNTOS_ESTABLECIMIENTOS_AD, VITAL_CARD_PRC_UP_PUNTOS_ESTABLECIMIENTOS_AD, VITAL_CARD_PRC_INS_LISTA_PUNTOS_ESTABLECIMIENTOS_AD,
} from '../../../../api-router/api-router';

const useStyles = makeStyles((theme) => ({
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
    buttonContainer: {
        marginTop: theme.spacing(2),
        display: 'flex',
        gap: theme.spacing(0.5),
        padding: '0 16px 16px',
        flexWrap: 'wrap',
    },
    readOnlyInput: {
        backgroundColor: theme.palette.grey[100],
    },
}));

const PuntosEstablecimientos = ({
    openModal, closeModal, codigoEmpresa, farmacia, codigoEstablecimiento, peSriInicio, peSriHasta,
}) => {
    const classes = useStyles();
    const notify = useNotify();
    const translate = useTranslate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [textPoint, setTextPoint] = useState('');
    const [dataPointsList, setDataPointsList] = useState([]);
    const [filteredPointsList, setFilteredPointsList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);

    const [selectedPointId, setSelectedPointId] = useState([]);
    const [selectedPoint, setSelectedPoint] = useState({});

    const [dialogDocuments, setDialogDocuments] = useState(false);
    const [dialogNewPoint, setDialogNewPoint] = useState(false);

    const [isDataFromService, setIsDataFromService] = useState(false);

    useEffect(() => {
        if (openModal) {
            setSelectedPointId([]);
            setSelectedPoint({});
            setTextPoint('');
            setIsEditMode(false);
            setIsDataFromService(false); // Reset del estado
            loadPointsData();
        }
    }, [openModal, peSriInicio, peSriHasta]);

    const loadPointsData = () => {
        // Primero intentar cargar desde el servicio
        console.log('Iniciando carga de datos - Primero intentando servicio...', codigoEmpresa, farmacia, codigoEstablecimiento, peSriInicio, peSriHasta);
        getPuntosEstablecimientos();
    };
    // Filtrar puntos cuando cambie el texto de búsqueda
    useEffect(() => {
        if (!textPoint.trim()) {
            setFilteredPointsList(dataPointsList);
        } else {
            const filtered = dataPointsList.filter((point) => point.punto.toString().toLowerCase().includes(textPoint.toLowerCase())
                || point.descripcion.toLowerCase().includes(textPoint.toLowerCase()));
            setFilteredPointsList(filtered);
        }
    }, [textPoint, dataPointsList]);

    const generatePointsListInternal = () => {
        setLoading(true);

        try {
            // Generar automáticamente la lista de puntos basada en el rango Sri
            if (!peSriInicio || !peSriHasta) {
                setDataPointsList([]);
                setFilteredPointsList([]);
                setLoading(false);
                return;
            }

            const inicio = parseInt(peSriInicio, 10);
            const hasta = parseInt(peSriHasta, 10);

            // eslint-disable-next-line no-restricted-globals
            if (isNaN(inicio) || isNaN(hasta) || inicio > hasta) {
                notify('Rango de SRI inválido', notifyLevel.ERROR);
                setDataPointsList([]);
                setFilteredPointsList([]);
                setLoading(false);
                return;
            }

            const generatedPoints = [];
            let descriptionCounter = 1; // Comenzar con 001 para los registros siguientes al primero

            // Generar un punto por cada número en el rango Sri
            // eslint-disable-next-line no-plusplus
            for (let i = inicio; i <= hasta; i++) {
                // Tomar solo los 3 últimos dígitos del punto
                const puntoTresDigitos = i.toString().slice(-3).padStart(3, '0');

                // Solo el primer registro (peSriInicio) tendrá POS-090
                // Los demás registros continúan con la secuencia desde POS-001
                let descripcion;
                if (i === inicio) {
                    // Primer registro: siempre POS-090
                    descripcion = 'POS-090';
                } else {
                    // Registros siguientes: POS-001, POS-002, POS-003, etc.
                    descripcion = `POS-${descriptionCounter.toString().padStart(3, '0')}`;
                    // eslint-disable-next-line no-plusplus
                    descriptionCounter++;
                }

                const point = {
                    id: i,
                    punto: puntoTresDigitos,
                    descripcion,
                    activo: 'S',
                    manual: 'N',
                    matriz: 'N',
                    activoDesde: new Date().toISOString().split('T')[0],
                    inactivoDesde: '',
                    fechaActualiza: new Date().toISOString().split('T')[0],
                    usuarioActualiza: user.username,
                    farmacia,
                };
                generatedPoints.push(point);
            }

            setDataPointsList(generatedPoints);
            setFilteredPointsList(generatedPoints);
        } catch (error) {
            notify('Error generando puntos', notifyLevel.ERROR);
        } finally {
            setLoading(false);
        }
    };

    const getPuntosEstablecimientos = () => {
        const param = { empresa: codigoEmpresa, establecimiento: codigoEstablecimiento, farmacia };
        const params = new URLSearchParams(param);
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_PUNTOS_ESTABLECIMIENTOS_AD}?${params.toString()}`, {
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
                // setDataPointsList(json.puntosEstablecimientos);
                const serviceData = json.puntosEstablecimientos || [];

                if (serviceData.length > 0) {
                    // Si el servicio trae datos, usarlos
                    setDataPointsList(serviceData);
                    setFilteredPointsList(serviceData);
                    setIsDataFromService(true);
                    console.log('Datos cargados del servicio:', serviceData);
                } else {
                    // Si el servicio no trae datos, generar automáticamente
                    // eslint-disable-next-line no-console
                    console.log('Servicio sin datos, generando puntos automáticamente');
                    setIsDataFromService(false);
                    generatePointsListInternal();
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const handleClose = () => {
        closeModal();
    };

    const onToggleItemPunto = (id) => {
        const isSelected = selectedPointId.findIndex((element) => element === id) !== -1;

        if (!isSelected) {
            // Agregar el item a la selección múltiple
            setSelectedPointId([...selectedPointId, id]);

            // Si es el primer elemento seleccionado, establecer como punto principal
            if (selectedPointId.length === 0) {
                const index = dataPointsList.findIndex((element) => element.id === id);
                const point = dataPointsList[index];
                const pointWithDefaults = {
                    ...point,
                    newPunto: point.punto || '',
                    descripcion: point.descripcion || 'POS-090',
                };
                setSelectedPoint(pointWithDefaults);
            }
            setIsEditMode(false);
        } else {
            // Remover el item de la selección múltiple
            const newSelectedIds = selectedPointId.filter((elementId) => elementId !== id);
            setSelectedPointId(newSelectedIds);

            // Si se deselecciona el punto principal, seleccionar otro como principal
            if (selectedPoint.id === id) {
                if (newSelectedIds.length > 0) {
                    const index = dataPointsList.findIndex((element) => element.id === newSelectedIds[0]);
                    const point = dataPointsList[index];
                    const pointWithDefaults = {
                        ...point,
                        newPunto: point.punto || '',
                        descripcion: point.descripcion || 'POS-090',
                    };
                    setSelectedPoint(pointWithDefaults);
                } else {
                    setSelectedPoint({});
                }
            }
            setIsEditMode(false);
        }
    };

    const handleUpdate = () => {
        setLoading(true);
        if (isDataFromService) {
            // DATOS DEL SERVICIO: Actualizar un solo punto
            handleUpdateSinglePoint();
        } else {
            // DATOS GENERADOS: Enviar array de puntos seleccionados
            handleUpdateMultiplePoints();
        }
    };

    const handleUpdateSinglePoint = () => {
        const requestBody = {};
        const pointToUpdate = {
            ...selectedPoint,
            empresa: codigoEmpresa,
            establecimiento: codigoEstablecimiento,
            usuarioActualiza: user.username,
        };
        requestBody.puntoIn = pointToUpdate;
        requestBody.empresa = codigoEmpresa;
        // setLoading(true);
        fetch(`${VITAL_CARD_PRC_UP_PUNTOS_ESTABLECIMIENTOS_AD}`, {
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
                    setIsEditMode(false);
                    loadPointsData();
                    // generatePointsList(); // Regenerar lista después de actualizar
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
                setLoading(false);
            });
    };

    const handleUpdateMultiplePoints = () => {
        // Obtener los puntos seleccionados de la lista de datos
        const selectedPoints = dataPointsList.filter((point) => selectedPointId.includes(point.id));
        // Preparar array de puntos para enviar
        const pointsToUpdate = selectedPoints.map((point) => ({
            ...point,
            empresa: codigoEmpresa,
            establecimiento: codigoEstablecimiento,
            usuarioActualiza: user.username,
        }));
        const requestBody = {
            puntoEstablecimientos: pointsToUpdate,
        };

        console.log('Actualizando múltiples puntos:', pointsToUpdate);

        fetch(`${VITAL_CARD_PRC_INS_LISTA_PUNTOS_ESTABLECIMIENTOS_AD}`, {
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
                    notify(`${message} - ${selectedPoints.length} puntos actualizados`, notifyLevel[json.excepcion.nivel]);
                    setIsEditMode(false);
                    setSelectedPointId([]);
                    setSelectedPoint({});
                    loadPointsData(); // Recargar datos después de actualizar
                } else {
                    const key = json.excepcion.mensaje;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.nivel]);
                }
            })
            .catch((error) => {
                console.error('Error actualizando múltiples puntos:', error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const handleNewPointSuccess = () => {
        generatePointsList();
    };

    const handleToggleEstado = (pointId, isChecked) => {
        // Actualizar el estado en la lista de datos
        const updatedPointsList = dataPointsList.map((point) => {
            if (point.id === pointId) {
                return {
                    ...point,
                    activo: isChecked ? 'S' : 'N',
                };
            }
            return point;
        });

        setDataPointsList(updatedPointsList);

        // También actualizar la lista filtrada
        const updatedFilteredList = filteredPointsList.map((point) => {
            if (point.id === pointId) {
                return {
                    ...point,
                    activo: isChecked ? 'S' : 'N',
                };
            }
            return point;
        });

        setFilteredPointsList(updatedFilteredList);

        // Si el punto está seleccionado como punto principal, actualizar también selectedPoint
        if (selectedPoint.id === pointId) {
            setSelectedPoint({
                ...selectedPoint,
                activo: isChecked ? 'S' : 'N',
            });
        }

        // Notificar al usuario del cambio
        notify(
            `Punto ${pointId} ${isChecked ? 'activado' : 'desactivado'}. Recuerda guardar los cambios.`,
            notifyLevel.INFO,
        );
    };

    return <>
        <Dialog
            open={openModal}
            onClose={handleClose}
            maxWidth="lg"
            fullWidth
            aria-labelledby="customized-dialog-title"
        >
            <DialogTitle>Registrar Establecimientos X Empresa Sri</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item xs={12} md={5}>
                        <Card>
                            <CardContent>
                                <OutlinedDiv label='Puntos por establecimiento'>
                                    <Grid container spacing={2}>
                                        <Grid item md={5} sm={6}>
                                            <FormControl variant="filled" hiddenLabel>
                                                <FilledInput
                                                    onChange={(event) => {
                                                        const { value } = event.target;
                                                        setTextPoint(value);
                                                    }}
                                                    inputProps={{ style: { textTransform: 'uppercase' } }}
                                                    value={textPoint}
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
                                    <div style={filteredPointsList.length > 0
                                        ? {
                                            flex: '1 1 auto',
                                            overflowY: 'scroll',
                                            overflowX: 'hidden',
                                            height: '300px',
                                        } : null}>
                                        {
                                            loading ? <Loading/> : <ListContextProvider value={{
                                                data: keyBy(filteredPointsList, 'id'),
                                                ids: filteredPointsList.map(({ id }) => id),
                                                currentSort: { field: 'id', order: 'DESC' },
                                                basePath: '/',
                                            // selectedIds: selectedEstablishmentId,
                                            // resource: 'cashdifferences',
                                            }}>
                                                <Datagrid
                                                    hasBulkActions={true}
                                                    onToggleItem={onToggleItemPunto}
                                                    selectedIds={selectedPointId}
                                                    hasSelection={true}
                                                >
                                                    <TextFieldRA source="punto" label={translate('establishment.fields.puntos')}/>
                                                    <TextFieldRA source="descripcion" label={translate('establishment.fields.descripcion')}/>
                                                    {!isDataFromService && (<FunctionField
                                                        label="Activo"
                                                        render={(record) => (
                                                            <FormControlLabel
                                                                control={
                                                                    <Checkbox
                                                                        checked={record.activo === 'S'}
                                                                        onChange={(e) => handleToggleEstado(record.id, e.target.checked)}
                                                                        color="primary"
                                                                        size="small"
                                                                    />
                                                                }
                                                                label={record.activo === 'S' ? 'Activo' : 'Inactivo'}
                                                                style={{
                                                                    margin: 0,
                                                                    fontSize: '12px',
                                                                    color: record.activo === 'S' ? '#2e7d32' : '#666',
                                                                }}
                                                            />
                                                        )}
                                                    />)}
                                                </Datagrid>
                                            </ListContextProvider>
                                        }
                                    </div>
                                </OutlinedDiv>
                            </CardContent>
                            <div className={classes.buttonContainer}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="small"
                                    style={{ marginRight: 4 }}
                                    onClick={() => setDialogNewPoint(true)}
                                    fullWidth
                                >
                                        Agregar
                                </Button>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="small"
                                    style={{ marginRight: 4 }}
                                    fullWidth
                                    disabled={selectedPointId.length === 0 || isEditMode}
                                    onClick={() => setIsEditMode(true)}
                                >
                                        Editar
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="primary"
                                    size="small"
                                    fullWidth
                                    disabled={filteredPointsList.length === 0}
                                    onClick={() => {
                                        if (selectedPointId.length === filteredPointsList.length) {
                                            // Si todos están seleccionados, deseleccionar todos
                                            setSelectedPointId([]);
                                            setSelectedPoint({});
                                        } else {
                                            // Si no todos están seleccionados, seleccionar todos
                                            const allIds = filteredPointsList.map((point) => point.id);
                                            setSelectedPointId(allIds);
                                            if (allIds.length > 0) {
                                                const firstPoint = filteredPointsList[0];
                                                setSelectedPoint({
                                                    ...firstPoint,
                                                    descripcion: firstPoint.descripcion || 'POS-090',
                                                });
                                            }
                                        }
                                        setIsEditMode(false);
                                    }}
                                >
                                    {selectedPointId.length === filteredPointsList.length && filteredPointsList.length > 0 ? 'Deseleccionar Todo' : 'Seleccionar Todo'}
                                </Button>
                            </div>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={7}>
                        <Card>
                            <CardContent>
                                <OutlinedDiv label='Datos'>
                                    {selectedPointId.length > 1 && (
                                        <div style={{
                                            padding: '12px',
                                            backgroundColor: '#fff3e0',
                                            borderRadius: '4px',
                                            fontSize: '14px',
                                            color: '#f57c00',
                                            marginBottom: '16px',
                                            textAlign: 'center',
                                        }}>
                                            📋 {selectedPointId.length} Mostrando datos del punto principal: {selectedPoint.punto}
                                        </div>
                                    )}
                                    <Grid container spacing={2} style={{ marginTop: 16 }}>
                                        <Grid item xs={4}>
                                            <TextFieldMUI
                                                label="Punto"
                                                value={selectedPoint.punto || ''}
                                                fullWidth
                                                variant="outlined"
                                                InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                                onChange={(e) => {
                                                    if (isEditMode) {
                                                        setSelectedPoint({ ...selectedPoint, newPunto: e.target.value });
                                                    }
                                                }}
                                            />
                                        </Grid>
                                        <Grid item xs={8}>
                                            {isEditMode ? (
                                                (() => {
                                                    // Generar opciones POS-XXX con la misma lógica que generatePointsList
                                                    if (!peSriInicio || !peSriHasta) {
                                                        return (
                                                            <FormControl variant="outlined" fullWidth>
                                                                <InputLabel id="descripcion-label">Descripción</InputLabel>
                                                                <Select
                                                                    labelId="descripcion-label"
                                                                    name="descripcion"
                                                                    value={selectedPoint.descripcion || 'POS-090'}
                                                                    // eslint-disable-next-line max-len
                                                                    onChange={(e) => setSelectedPoint({ ...selectedPoint, descripcion: e.target.value })}
                                                                    label="Descripción"
                                                                >
                                                                    <MenuItem value="POS-090">POS-090</MenuItem>
                                                                </Select>
                                                            </FormControl>
                                                        );
                                                    }

                                                    const inicio = parseInt(peSriInicio, 10);
                                                    const hasta = parseInt(peSriHasta, 10);
                                                    // eslint-disable-next-line no-restricted-globals
                                                    if (isNaN(inicio) || isNaN(hasta) || inicio > hasta) {
                                                        return (
                                                            <FormControl variant="outlined" fullWidth>
                                                                <InputLabel id="descripcion-label">Descripción</InputLabel>
                                                                <Select
                                                                    labelId="descripcion-label"
                                                                    name="descripcion"
                                                                    value={selectedPoint.descripcion || 'POS-090'}
                                                                    // eslint-disable-next-line max-len
                                                                    onChange={(e) => setSelectedPoint({ ...selectedPoint, descripcion: e.target.value })}
                                                                    label="Descripción"
                                                                >
                                                                    <MenuItem value="POS-090">POS-090</MenuItem>
                                                                </Select>
                                                            </FormControl>
                                                        );
                                                    }

                                                    const opcionesDescripcion = [];
                                                    let descriptionCounter = 1;
                                                    // eslint-disable-next-line no-plusplus
                                                    for (let i = inicio; i <= hasta; i++) {
                                                        let descripcion;
                                                        if (i === inicio) {
                                                            // Primer registro: siempre POS-090
                                                            descripcion = 'POS-090';
                                                        } else {
                                                            // Registros siguientes: POS-001, POS-002, POS-003, etc.
                                                            descripcion = `POS-${descriptionCounter.toString().padStart(3, '0')}`;
                                                            // eslint-disable-next-line no-plusplus
                                                            descriptionCounter++;
                                                        }
                                                        opcionesDescripcion.push(descripcion);
                                                    }

                                                    // Remover duplicados manteniendo el orden
                                                    const opcionesUnicas = [...new Set(opcionesDescripcion)];

                                                    return (
                                                        <FormControl variant="outlined" fullWidth>
                                                            <InputLabel id="descripcion-label">Descripción</InputLabel>
                                                            <Select
                                                                labelId="descripcion-label"
                                                                name="descripcion"
                                                                value={selectedPoint.descripcion || 'POS-090'}
                                                                onChange={(e) => setSelectedPoint({ ...selectedPoint, descripcion: e.target.value })}
                                                                label="Descripción"
                                                            >
                                                                {opcionesUnicas.map((opcion) => (
                                                                    <MenuItem key={opcion} value={opcion}>{opcion}</MenuItem>
                                                                ))}
                                                            </Select>
                                                        </FormControl>
                                                    );
                                                })()
                                            ) : (
                                                <TextFieldMUI
                                                    label="Descripción"
                                                    value={selectedPoint.descripcion || ''}
                                                    fullWidth
                                                    variant="outlined"
                                                    InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                                />
                                            )}
                                        </Grid>
                                        <Grid item xs={4}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={selectedPoint.activo === 'S'}
                                                        disabled={!isEditMode}
                                                        onChange={(e) => setSelectedPoint({ ...selectedPoint, activo: e.target.checked ? 'S' : 'N' })}
                                                    />
                                                }
                                                label="Activo"
                                            />
                                        </Grid>
                                        <Grid item xs={4}>
                                            <TextFieldMUI
                                                label="Activo Desde"
                                                value={selectedPoint.activoDesde || ''}
                                                fullWidth
                                                variant="outlined"
                                                InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                            />
                                        </Grid>
                                        <Grid item xs={4}>
                                            <TextFieldMUI
                                                label="Inactivo Desde"
                                                value={selectedPoint.inactivoDesde || ''}
                                                fullWidth
                                                variant="outlined"
                                                InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                            />
                                        </Grid>
                                        <Grid item xs={2}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={selectedPoint.manual === 'S'}
                                                        disabled={!isEditMode}
                                                        onChange={(e) => setSelectedPoint({ ...selectedPoint, manual: e.target.checked ? 'S' : 'N' })}
                                                    />
                                                }
                                                label="Pto. Manual"
                                            />
                                        </Grid>
                                        <Grid item xs={2}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={selectedPoint.matriz === 'S'}
                                                        disabled={!isEditMode}
                                                        onChange={(e) => setSelectedPoint({ ...selectedPoint, matriz: e.target.checked ? 'S' : 'N' })}
                                                    />
                                                }
                                                label="Matriz"
                                            />
                                        </Grid>
                                        <Grid item xs={3}>
                                            <TextFieldMUI
                                                label="Actualizado el"
                                                value={selectedPoint.fechaActualiza || ''}
                                                fullWidth
                                                variant="outlined"
                                                InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                            />
                                        </Grid>
                                        <Grid item xs={3}>
                                            <TextFieldMUI
                                                label="Por"
                                                value={selectedPoint.usuarioActualiza || ''}
                                                fullWidth
                                                variant="outlined"
                                                InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                            />
                                        </Grid>
                                    </Grid>
                                </OutlinedDiv>
                            </CardContent>
                            <div className={classes.buttonContainer}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="small"
                                    style={{ marginRight: 8 }}
                                    onClick={() => setDialogDocuments(true)}
                                    disabled={selectedPointId.length === 0 || isEditMode}
                                    fullWidth
                                >
                                        Documentos
                                </Button>
                            </div>
                        </Card>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    style={{ marginRight: 8 }}
                    // disabled={!isEditMode || selectedPointId.length === 0}
                    // startIcon={loading ? <CircularProgress size={'20px'}/> : <SaveIcon />}
                    onClick={handleUpdate}
                >
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('inci.actions.save')}
                </Button>
                <Button
                    onClick={handleClose}
                    variant="contained"
                    color="primary">
                    Cancelar
                </Button>
                {/* <Button
                    onClick={() => onSave()}
                    color="primary"
                    variant="contained"
                    // disabled={!isFormEnabled || (!tarjetaData.nombreTarjeta || !tarjetaData.descripcion)}
                >
                    Guardar
                </Button> */}
            </DialogActions>
        </Dialog>
        <NuevoPuntoEstablecimiento
            openModal={dialogNewPoint}
            closeModal={() => setDialogNewPoint(false)}
            codigoEmpresa={codigoEmpresa}
            codigoEstablecimiento={codigoEstablecimiento}
            peSriInicio={peSriInicio}
            peSriHasta={peSriHasta}
            onSuccess={handleNewPointSuccess}
            farmacia={farmacia}
        />
        <DocumentosPuntos
            openModal={dialogDocuments}
            closeModal={() => setDialogDocuments(false)}
            codigoEmpresa={codigoEmpresa}
            codigoEstablecimiento={codigoEstablecimiento}
            codigoPunto={selectedPoint.punto}
        />
    </>;
};
export default PuntosEstablecimientos;
