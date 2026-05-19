import React, { useEffect, useState } from 'react';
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
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import { useNotify } from 'react-admin';
import simplePost from '../../../../services/simplePost';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import { VITAL_CARD_INS_UDP_COMISIONES } from '../../../../api-router/api-router';

const useStyles = makeStyles((theme) => ({
    gridContainer: {
        paddingTop: theme.spacing(2),
    },
}));

const INITIAL_FORM = {
    codigo: null,
    codigoTipoPago: null,
    comision: 0,
    activo: 'S',
    fechaVigencia: '',
};

const ComisionDialog = ({
    open,
    onClose,
    comision,
    codigoTipoPago,
    onSave,
}) => {
    const classes = useStyles();
    const notify = useNotify();

    const [form, setForm] = useState(INITIAL_FORM);
    const [saving, setSaving] = useState(false);
    const [isNew, setIsNew] = useState(true);

    useEffect(() => {
        if (open) {
            if (comision) {
                setIsNew(false);
                setForm({
                    codigo: comision.codigo,
                    codigoTipoPago: comision.codigoTipoPago,
                    comision: comision.comision ?? 0,
                    activo: comision.activo ?? 'S',
                    fechaVigencia: comision.fechaVigencia ?? '',
                });
            } else {
                setIsNew(true);
                setForm({
                    ...INITIAL_FORM,
                    codigoTipoPago,
                });
            }
        }
    }, [open, comision, codigoTipoPago]);

    const handleFormChange = (field) => (e) => {
        let value;
        if (e.target.type === 'checkbox') {
            value = e.target.checked ? 'S' : 'N';
        } else if (e.target.type === 'number') {
            value = e.target.value === '' ? '' : Number(e.target.value);
        } else {
            value = e.target.value;
        }
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        // eslint-disable-next-line no-debugger
        debugger;
        if (!form.comision && form.comision !== 0) {
            notify('Comisión es requerida', notifyLevel[levelErrors.WARN]);
            return;
        }

        const body = {
            codigo: form.codigo,
            codigoTipoPago: form.codigoTipoPago,
            comision: form.comision || 0,
            fechaVigencia: form.fechaVigencia || '',
            activo: form.activo || 'S',
        };

        if (!isNew) {
            body.fechaVigencia = form.fechaVigencia;
        }

        if (isNew) {
            body.codigo = null;
        }

        const requestBody = { comision: body };
        setSaving(true);

        simplePost(VITAL_CARD_INS_UDP_COMISIONES, requestBody)
            .then((result) => {
                if (result?.excepcion?.nivel === levelErrors.INFO) {
                    notify(
                        isNew ? 'Comisión creada correctamente' : 'Comisión actualizada correctamente',
                        notifyLevel[levelErrors.INFO],
                    );
                    if (onSave) {
                        onSave();
                    }
                    handleClose();
                } else {
                    const msg = result?.excepcion?.id || result?.message || 'Error al guardar comisión';
                    notify(msg, notifyLevel[levelErrors.ERROR]);
                }
            })
            .catch(() => {
                notify('Error al guardar comisión', notifyLevel[levelErrors.ERROR]);
            })
            .finally(() => setSaving(false));
    };

    const handleClose = () => {
        if (!saving) {
            onClose();
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                {isNew ? 'Nueva Comisión' : 'Editar Comisión'}
            </DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2} className={classes.gridContainer}>
                    {isNew ? (
                        <>
                            <Grid item xs={12}>
                                <TextField
                                    label="Comisión (%)"
                                    fullWidth
                                    size="small"
                                    variant="outlined"
                                    type="number"
                                    inputProps={{ step: '0.01', min: '0' }}
                                    value={form.comision}
                                    onChange={handleFormChange('comision')}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    label="Fecha Vigencia"
                                    fullWidth
                                    size="small"
                                    variant="outlined"
                                    type="date"
                                    InputLabelProps={{ shrink: true }}
                                    value={form.fechaVigencia}
                                    onChange={handleFormChange('fechaVigencia')}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <FormControlLabel
                                    control={(
                                        <Checkbox
                                            checked={form.activo === 'S'}
                                            onChange={handleFormChange('activo')}
                                            color="primary"
                                        />
                                    )}
                                    label="Activo"
                                />
                            </Grid>
                        </>
                    ) : (
                        <>
                            <Grid item xs={12}>
                                <TextField
                                    label="Comisión (%)"
                                    fullWidth
                                    size="small"
                                    variant="outlined"
                                    type="number"
                                    inputProps={{ step: '0.01', min: '0' }}
                                    value={form.comision}
                                    onChange={handleFormChange('comision')}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    label="Fecha Registro"
                                    fullWidth
                                    size="small"
                                    variant="outlined"
                                    type="date"
                                    InputLabelProps={{ shrink: true }}
                                    value={form.fechaVigencia}
                                    onChange={handleFormChange('fechaVigencia')}
                                />
                            </Grid>
                        </>
                    )}
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="default">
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

export default ComisionDialog;
