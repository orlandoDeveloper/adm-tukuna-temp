import * as React from 'react';
import { useState } from 'react';
import { useNotify, useTranslate } from 'react-admin';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Grid,
    TextField as TextFieldMUI,
    FormControlLabel,
    Checkbox,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from '@material-ui/core';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import { VITAL_CARD_PRC_INS_PUNTOS_ESTABLECIMIENTOS_AD } from '../../../../api-router/api-router';

const NuevoPuntoEstablecimiento = ({
    openModal,
    closeModal,
    codigoEmpresa,
    codigoEstablecimiento,
    peSriInicio,
    peSriHasta,
    onSuccess,
    farmacia,
}) => {
    const notify = useNotify();
    const translate = useTranslate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [loading, setLoading] = useState(false);
    const [newPointData, setNewPointData] = useState({
        punto: '',
        descripcion: 'POS-090',
        activo: 'S',
        manual: 'N',
        matriz: 'N',
    });

    const handleClose = () => {
        setNewPointData({
            punto: '',
            descripcion: 'POS-090',
            activo: 'S',
            manual: 'N',
            matriz: 'N',
        });
        closeModal();
    };

    const handleCreateNewPoint = () => {
        const requestBody = {};
        const pointToCreate = {
            ...newPointData,
            empresa: codigoEmpresa,
            establecimiento: codigoEstablecimiento,
            farmacia,
        };
        requestBody.puntoEstablecimiento = pointToCreate;
        setLoading(true);

        fetch(`${VITAL_CARD_PRC_INS_PUNTOS_ESTABLECIMIENTOS_AD}`, {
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
                    // handleClose();
                    // if (onSuccess) onSuccess();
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

    const generateDescripcionOptions = () => {
        // Generar opciones POS-XXX con la misma lógica que generatePointsList
        if (!peSriInicio || !peSriHasta) {
            return ['POS-090']; // Solo POS-090 si no hay rango definido
        }
        const inicio = parseInt(peSriInicio, 10);
        const hasta = parseInt(peSriHasta, 10);
        // eslint-disable-next-line no-restricted-globals
        if (isNaN(inicio) || isNaN(hasta) || inicio > hasta) {
            return ['POS-090']; // Solo POS-090 si el rango es inválido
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
        const opcionesUnicas = [...new Set(opcionesDescripcion)];

        return opcionesUnicas;
    };

    return (
        <Dialog
            open={openModal}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            aria-labelledby="new-point-dialog-title"
        >
            <DialogTitle id="new-point-dialog-title">Nuevo Punto de Establecimiento</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                        <TextFieldMUI
                            label="Punto"
                            value={newPointData.punto}
                            onChange={(e) => setNewPointData({ ...newPointData, punto: e.target.value })}
                            fullWidth
                            variant="outlined"
                            required
                            disabled={loading}
                        />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <FormControl variant="outlined" fullWidth>
                            <InputLabel id="new-descripcion-label">Descripción</InputLabel>
                            <Select
                                labelId="new-descripcion-label"
                                name="descripcion"
                                value={newPointData.descripcion}
                                onChange={(e) => setNewPointData({ ...newPointData, descripcion: e.target.value })}
                                label="Descripción"
                                disabled={loading}
                            >
                                {generateDescripcionOptions().map((opcion) => (
                                    <MenuItem key={opcion} value={opcion}>{opcion}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={newPointData.activo === 'S'}
                                    onChange={(e) => setNewPointData({ ...newPointData, activo: e.target.checked ? 'S' : 'N' })}
                                    disabled={loading}
                                />
                            }
                            label="Activo"
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={newPointData.manual === 'S'}
                                    onChange={(e) => setNewPointData({ ...newPointData, manual: e.target.checked ? 'S' : 'N' })}
                                    disabled={loading}
                                />
                            }
                            label="Pto. Manual"
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={newPointData.matriz === 'S'}
                                    onChange={(e) => setNewPointData({ ...newPointData, matriz: e.target.checked ? 'S' : 'N' })}
                                    disabled={loading}
                                />
                            }
                            label="Matriz"
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    onClick={handleCreateNewPoint}
                    disabled={!newPointData.punto || loading}
                >
                    {loading ? 'Guardando...' : 'Guardar'}
                </Button>
                <Button
                    onClick={handleClose}
                    variant="contained"
                    color="primary"
                    size="small"
                    disabled={loading}
                >
                    Cancelar
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default NuevoPuntoEstablecimiento;
