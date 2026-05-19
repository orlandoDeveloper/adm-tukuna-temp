import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Card,
    CardContent,
    Button,
    TextField,
    Grid,
    FormControlLabel,
    Checkbox,
    makeStyles,
} from '@material-ui/core';
import Autocomplete from '@material-ui/lab/Autocomplete';
import { useTranslate, useNotify } from 'react-admin';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import OutlinedDiv from '../../accountsreceivable/OutlinedDiv';
import { VITAL_CARD_PRC_INS_ESTABLECIMIENTOS_AD, VITAL_CARD_PRC_AD_ESTAB_FARMACIAS } from '../../../../api-router/api-router';

const useStyles = makeStyles((theme) => ({
    dialogContent: {
        padding: theme.spacing(2),
        minWidth: 500,
    },
    formControl: {
        width: '100%',
    },
    dialogActions: {
        padding: theme.spacing(2),
        justifyContent: 'flex-end',
    },
}));

const NuevoEstablecimiento = ({
    openModal,
    closeModal,
    codigoEmpresa,
    // onEstablecimientoCreated,
}) => {
    const classes = useStyles();
    const translate = useTranslate();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));
    const [saving, setSaving] = useState(false);
    const [farmacias, setFarmacias] = useState([]);
    const [loadingFarmacias, setLoadingFarmacias] = useState(false);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        establecimiento: '',
        descripcion: '',
        farmacia: '',
        activo: true,
        activoDesde: '',
        inactivoDesde: '',
        peSriInicio: '',
        peSriHasta: '',
        peSriAutoimpreso: '',
    });

    const [errors, setErrors] = useState({});

    const handleChange = (event) => {
        const {
            name, value, type, checked,
        } = event.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: type === 'checkbox' ? checked : value,
        }));

        // Limpiar error cuando el usuario empiece a escribir
        if (errors[name]) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                [name]: '',
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.establecimiento.trim()) {
            newErrors.establecimiento = 'El establecimiento es requerido';
        }

        if (!formData.descripcion) {
            newErrors.descripcion = 'La descripción es requerida';
        }

        /* if (!formData.farmacia.trim()) {
            newErrors.farmacia = 'La farmacia es requerida';
        } */

        if (formData.activo && !formData.activoDesde) {
            newErrors.activoDesde = 'La fecha activo desde es requerida cuando está activo';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validateForm()) {
            return;
        }
        const requestBody = {
            empresa: codigoEmpresa,
            establecimiento: {
                establecimiento: formData.establecimiento,
                descripcion: formData.descripcion,
                farmacia: formData.farmacia,
                activo: formData.activo ? 'S' : 'N', // formData.activo,
                activoDesde: formData.activoDesde,
                inactivoDesde: formData.inactivoDesde,
                peSriInicio: formData.peSriInicio,
                peSriHasta: formData.peSriHasta,
                peSriAutoimpreso: formData.peSriAutoimpreso,
            },
        };
        console.log('Ingresax', requestBody);
        fetch(`${VITAL_CARD_PRC_INS_ESTABLECIMIENTOS_AD}`, {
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
                setLoading(false);
            });
        /* setSaving(true);

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const requestBody = {
                empresa: codigoEmpresa,
                establecimiento: {
                    establecimiento: formData.establecimiento,
                    descripcion: formData.descripcion,
                    farmacia: formData.farmacia,
                    activo: formData.activo,
                    activoDesde: formData.activoDesde,
                    inactivoDesde: formData.inactivoDesde,
                    peSriInicio: '',
                    peSriHasta: '',
                    peSriAutoimpreso: '',
                },
            };

            const response = await fetch(`${VITAL_CARD_PRC_UP_ESTABLECIMIENTOS_AD}`, {
                headers: {
                    authorization: `Bearer ${user.token}`,
                    Accept: 'application/json, text/plain',
                    'Content-Type': 'application/json;charset=UTF-8',
                },
                method: 'POST',
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                throw new Error(response.statusText);
            }

            const json = await response.json();

            if (json.excepcion.nivel === levelErrors.INFO) {
                const key = json.excepcion.id;
                const message = translate(`${key}`);
                notify(message, notifyLevel[json.excepcion.nivel]);
                handleClose();

                if (onEstablecimientoCreated) {
                    onEstablecimientoCreated();
                }
            } else {
                const key = json.excepcion.mensaje;
                const message = translate(`${key}`);
                notify(message, notifyLevel[json.excepcion.nivel]);
            }
        } catch (error) {
            notify('Error inesperado en el servidor', notifyLevel.ERROR);
        } finally {
            setSaving(false);
        } */
    };

    const handleClose = () => {
        setFormData({
            establecimiento: '',
            descripcion: '',
            farmacia: '',
            activo: true,
            activoDesde: '',
            inactivoDesde: '',
        });
        setErrors({});
        closeModal();
    };

    // Cargar farmacias al abrir el modal
    useEffect(() => {
        if (openModal) {
            handleLoadFarmacias();
        }
    }, [openModal]);

    const handleLoadFarmacias = async (nombreFiltro = '') => {
        setLoadingFarmacias(true);
        const paramsEst = new URLSearchParams({
            nombre: nombreFiltro,
        });

        fetch(`${VITAL_CARD_PRC_AD_ESTAB_FARMACIAS}?${paramsEst.toString()}`, {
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
                setFarmacias(json.farmacias);
            })
            .catch((error) => {
                notify('Error cargando establecimiento', notifyLevel.ERROR);
            });
    };

    const handleFarmaciaChange = (event, newValue) => {
        setFormData((prevState) => ({
            ...prevState,
            descripcion: newValue ? newValue.nombre : '',
            farmacia: newValue ? newValue.id : '',
        }));

        // Limpiar error cuando el usuario seleccione una opción
        if (errors.descripcion) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                descripcion: '',
            }));
        }
    };
    const handleSearchChange = (event, newValue) => {
        setSearchTerm(newValue);
        if (newValue && newValue.length >= 2) {
            // Buscar farmacias cuando se escriben 2 o más caracteres
            handleLoadFarmacias(newValue);
        } else if (newValue === '') {
            // Cargar todas las farmacias cuando se limpia la búsqueda
            handleLoadFarmacias('');
        }
    };

    return (
        <Dialog
            open={openModal}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            aria-labelledby="nuevo-establecimiento-dialog"
        >
            <DialogTitle id="nuevo-establecimiento-dialog">
                Nuevo Establecimiento
            </DialogTitle>

            <DialogContent className={classes.dialogContent}>
                <Grid container spacing={2}>
                    <Grid item xs={12} md={12}>
                        <Card>
                            <CardContent>
                                <OutlinedDiv label='Puntos por establecimiento'>
                                    <Grid container spacing={2}>
                                        <Grid item xs={6}>
                                            <TextField
                                                fullWidth
                                                label="Establecimiento"
                                                name="establecimiento"
                                                value={formData.establecimiento}
                                                onChange={handleChange}
                                                variant="outlined"
                                                error={!!errors.establecimiento}
                                                helperText={errors.establecimiento}
                                                required
                                            />
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Autocomplete
                                                options={farmacias}
                                                getOptionLabel={(option) => option.nombre || ''}
                                                value={farmacias.find((f) => f.id === formData.farmacia) || null}
                                                onChange={handleFarmaciaChange}
                                                onInputChange={handleSearchChange}
                                                // loading={loadingFarmacias}
                                                // disabled={loadingFarmacias}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        label="Farmacia"
                                                        variant="outlined"
                                                        error={!!errors.descripcion}
                                                        helperText={errors.descripcion}
                                                        required
                                                        fullWidth
                                                    />
                                                )}
                                                noOptionsText="No se encontraron farmacias"
                                                loadingText="Cargando farmacias..."
                                                filterOptions={(x) => x} // Deshabilitar filtrado local
                                            />
                                        </Grid>
                                        <Grid item xs={12}>
                                            <TextField
                                                fullWidth
                                                label="Descripción"
                                                name="descripcion"
                                                value={formData.descripcion}
                                                onChange={handleChange}
                                                variant="outlined"
                                                error={!!errors.descripcion}
                                                helperText={errors.descripcion}
                                                required
                                            />
                                        </Grid>
                                        <Grid item xs={4}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        name="activo"
                                                        checked={formData.activo}
                                                        onChange={handleChange}
                                                        color="primary"
                                                    />
                                                }
                                                label="Activo"
                                            />
                                        </Grid>
                                        <Grid item xs={4}>
                                            <TextField
                                                fullWidth
                                                label="Activo Desde"
                                                name="activoDesde"
                                                type="date"
                                                value={formData.activoDesde}
                                                onChange={handleChange}
                                                InputLabelProps={{ shrink: true }}
                                                variant="outlined"
                                                error={!!errors.activoDesde}
                                                helperText={errors.activoDesde}
                                            />
                                        </Grid>
                                        <Grid item xs={4}>
                                            <TextField
                                                fullWidth
                                                label="Inactivo Desde"
                                                name="inactivoDesde"
                                                type="date"
                                                value={formData.inactivoDesde}
                                                onChange={handleChange}
                                                InputLabelProps={{ shrink: true }}
                                                variant="outlined"
                                            />
                                        </Grid>
                                        <Grid item xs={4}>
                                            <TextField
                                                label="Sri Desde"
                                                name="peSriInicio"
                                                value={formData.peSriInicio || ''}
                                                onChange={handleChange}
                                                variant="outlined"
                                                fullWidth
                                                inputProps={{ maxLength: 3 }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item xs={4}>
                                            <TextField
                                                label="Sri Hasta"
                                                name="peSriHasta"
                                                value={formData.peSriHasta || ''}
                                                onChange={handleChange}
                                                variant="outlined"
                                                fullWidth
                                                inputProps={{ maxLength: 3 }}
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                        <Grid item xs={4}>
                                            <TextField
                                                label="Sri Impreso"
                                                name="peSriAutoimpreso"
                                                value={formData.peSriAutoimpreso || ''}
                                                onChange={handleChange}
                                                variant="outlined"
                                                fullWidth
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                    </Grid>
                                </OutlinedDiv>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions className={classes.dialogActions}>
                <Button
                    onClick={handleClose}
                    color="default"
                    variant="outlined"
                    disabled={saving}
                >
                    Cancelar
                </Button>
                <Button
                    onClick={handleSave}
                    color="primary"
                    variant="contained"
                    disabled={saving}
                >
                    {saving ? 'Guardando...' : 'Guardar'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default NuevoEstablecimiento;
