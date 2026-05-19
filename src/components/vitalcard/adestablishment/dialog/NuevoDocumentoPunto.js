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
    makeStyles,
} from '@material-ui/core';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import { VITAL_CARD_PRC_INS_DOCUMENTOS_ESTAB_SRI } from '../../../../api-router/api-router';

const useStyles = makeStyles((theme) => ({
    formControl: {
        width: '100%',
    },
    readOnlyInput: {
        backgroundColor: theme.palette.grey[100],
    },
}));

const NuevoDocumentoPunto = ({
    openModal,
    closeModal,
    codigoEmpresa,
    codigoEstablecimiento,
    codigoPunto,
    tiposDocumentos,
    onSuccess,
}) => {
    const classes = useStyles();
    const notify = useNotify();
    const translate = useTranslate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [loading, setLoading] = useState(false);

    const [newDocumentData, setNewDocumentData] = useState({
        documento: '',
        activo: 'S',
        vigenteDesde: new Date().toISOString().split('T')[0],
    });

    const handleClose = () => {
        setNewDocumentData({
            documento: '',
            activo: 'S',
            vigenteDesde: new Date().toISOString().split('T')[0],
        });
        closeModal();
    };

    const handleCreateNewDocument = () => {
        const requestBody = {};
        const documento = {
            documento: newDocumentData.documento,
            activo: newDocumentData.activo,
            vigenteDesde: newDocumentData.vigenteDesde,
            registradoEl: new Date().toISOString().split('T')[0],
            modificadoEl: new Date().toISOString().split('T')[0],
            registradoPor: user.username,
            modificadoPor: user.username,
        };

        // Usar la misma estructura que DocumentosPuntos.js
        requestBody.empresa = codigoEmpresa;
        requestBody.establecimiento = codigoEstablecimiento;
        requestBody.punto = codigoPunto;
        requestBody.documento = documento;

        setLoading(true);

        fetch(`${VITAL_CARD_PRC_INS_DOCUMENTOS_ESTAB_SRI}`, {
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
                    handleClose();
                    if (onSuccess) onSuccess();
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

    const getDocumentDescription = (documentCode) => {
        const documento = tiposDocumentos.find((tipo) => tipo.tipoDocumento === documentCode);
        return documento ? documento.descripcion : '';
    };

    return (
        <Dialog
            open={openModal}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            aria-labelledby="new-document-dialog-title"
        >
            <DialogTitle id="new-document-dialog-title">Nuevo Tipo de Documento X Punto SRI</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <div style={{
                            padding: '12px',
                            backgroundColor: '#f5f5f5',
                            borderRadius: '4px',
                            fontSize: '14px',
                            color: '#666',
                            marginBottom: '16px',
                            textAlign: 'center',
                        }}>
                            📍 Empresa: {codigoEmpresa} | Establecimiento: {codigoEstablecimiento} | Punto: {codigoPunto}
                        </div>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <FormControl variant="outlined" fullWidth className={classes.formControl}>
                            <InputLabel id="documento-label">Tipo de Documento</InputLabel>
                            <Select
                                labelId="documento-label"
                                name="documento"
                                value={newDocumentData.documento}
                                onChange={(e) => setNewDocumentData({ ...newDocumentData, documento: e.target.value })}
                                label="Tipo de Documento"
                                disabled={loading}
                                required
                            >
                                <MenuItem value="">
                                    <em>Seleccione un tipo de documento</em>
                                </MenuItem>
                                {tiposDocumentos.map((tipo) => (
                                    <MenuItem key={tipo.tipoDocumento} value={tipo.tipoDocumento}>
                                        {tipo.tipoDocumento} - {tipo.descripcion}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextFieldMUI
                            label="Descripción"
                            value={getDocumentDescription(newDocumentData.documento)}
                            fullWidth
                            variant="outlined"
                            InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                        />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <TextFieldMUI
                            label="Vigente Desde"
                            type="date"
                            value={newDocumentData.vigenteDesde}
                            onChange={(e) => setNewDocumentData({ ...newDocumentData, vigenteDesde: e.target.value })}
                            fullWidth
                            variant="outlined"
                            InputLabelProps={{ shrink: true }}
                            disabled={loading}
                            required
                        />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={newDocumentData.activo === 'S'}
                                    onChange={(e) => setNewDocumentData({
                                        ...newDocumentData,
                                        activo: e.target.checked ? 'S' : 'N',
                                    })}
                                    disabled={loading}
                                    color="primary"
                                />
                            }
                            label="Activo"
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    onClick={handleCreateNewDocument}
                    disabled={!newDocumentData.documento || !newDocumentData.vigenteDesde || loading}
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

export default NuevoDocumentoPunto;
