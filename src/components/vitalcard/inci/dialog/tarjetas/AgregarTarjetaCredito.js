// src/components/vitalcard/inci/dialog/tarjetas/NuevaTarjetaDialog.js
import React, { useState } from 'react';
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
    makeStyles, InputLabel,
    Paper, MenuItem,
    Select, FormControl,
} from '@material-ui/core';

import {
    useTranslate,
} from 'react-admin';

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
    paper: {
        padding: theme.spacing(2),
    },
}));

const NuevaTarjetaDialog = ({
    openModal, closeModal, codigoCliente, onSave, emisoresTarjetas,
}) => {
    const translate = useTranslate();
    const classes = useStyles();
    const [tarjetaData, setTarjetaData] = useState({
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
        closeModal();
    };

    const handleSave = () => {
        onSave(tarjetaData);
        handleClose();
    };

    return (
        <Dialog
            open={openModal}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>Nueva Tarjeta de Crédito</DialogTitle>
            <DialogContent>
                <Paper className={classes.paper}>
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
                                inputProps={{ maxLength: 30 }}
                                required
                            />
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
                            />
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
                            />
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
                            />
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
                            />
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
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FormControl variant="outlined" className={classes.formControl}>
                                <InputLabel id="emisor-label">{translate('inci.fields.emisor')}</InputLabel>
                                <Select
                                    labelId="emisor-label"
                                    id="emisor-select"
                                    value={tarjetaData.emisor}
                                    onChange={handleChange('emisor')}
                                    className={classes.selectEmpty}
                                    inputProps={{ 'emisor-label': 'Without label' }}
                                >
                                    <MenuItem value="">
                                        <em>Seleccione</em>
                                    </MenuItem>
                                    {emisoresTarjetas.map((emisor) => (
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
                                control={
                                    <Checkbox
                                        checked={tarjetaData.activa === 'S'}
                                        onChange={handleCheckboxChange('activa')}
                                        color="primary"
                                    />
                                }
                                label="Activa"
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={tarjetaData.chequeaDigitoVerificador === 'S'}
                                        onChange={handleCheckboxChange('chequeaDigitoVerificador')}
                                        color="primary"
                                    />
                                }
                                label="Chequea Dígito Verificador"
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={tarjetaData.conexion === 'S'}
                                        onChange={handleCheckboxChange('conexion')}
                                        color="primary"
                                    />
                                }
                                label="Conexión"
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={tarjetaData.esVitalcard === 'S'}
                                        onChange={handleCheckboxChange('esVitalcard')}
                                        color="primary"
                                    />
                                }
                                label="Es VitalCard"
                            />
                        </Grid>
                    </Grid>
                </Paper>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="primary">
                    Cancelar
                </Button>
                <Button
                    onClick={handleSave}
                    color="primary"
                    variant="contained"
                    disabled={!tarjetaData.nombreTarjeta || !tarjetaData.descripcion}
                >
                    Guardar
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default NuevaTarjetaDialog;
