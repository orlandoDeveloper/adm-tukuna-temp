import * as React from 'react';
import {
    Datagrid,
    ListContextProvider, Loading, TextField,
    useNotify, useTranslate,
} from 'react-admin';
import {
    Card,
    CardContent,
    Grid,
    Button,
    TextField as TextFieldUi,
    Checkbox,
    FormControlLabel,
    Dialog,
    DialogTitle,
    DialogContent,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/styles';
import AddIcon from '@material-ui/icons/Add';
import SaveIcon from '@material-ui/icons/Save';
import { useSelector } from 'react-redux';
import keyBy from 'lodash/keyBy';
import { useState, useEffect } from 'react';
import { VITAL_CARD_PRC_CANALES, VITAL_CARD_INS_UPD_CANALES } from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';

const CanalDialog = ({ openModal, closeModal }) => {
    const classes = useStyles();
    const translate = useTranslate();
    const notify = useNotify();
    // const user = useSelector((state) => state.auth.user);
    const user = JSON.parse(localStorage.getItem('user')) || {};
    const [canales, setCanales] = useState([]);
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState('view'); // 'view', 'new', 'edit'
    const [form, setForm] = useState({
        codigo: '',
        descripcion: '',
        activo: 'S',
        usuario: '',
        fechaRegistro: '',
        usuarioModificacion: '',
        fechaModificacion: '',
    });

    useEffect(() => {
        if (openModal) {
            loadCanales();
        }
    }, [openModal]);

    const loadCanales = () => {
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_CANALES}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then((json) => {
                setCanales(json.adCanales);
            })
            .catch((error) => {
                notify('Error al cargar canales', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const handleSelect = (item) => {
        setSelected(item);
        setForm({
            codigo: item.codigo,
            descripcion: item.descripcion,
            activo: item.activo,
            usuario: item.usuario,
            fechaRegistro: item.fechaRegistro,
            usuarioModificacion: item.usuarioModificacion,
            fechaModificacion: item.fechaModificacion,
        });
        setMode('edit');
    };

    const handleNew = () => {
        setSelected(null);
        setForm({
            codigo: '',
            descripcion: '',
            activo: 'S',
            usuario: '',
            fechaRegistro: '',
            usuarioModificacion: '',
            fechaModificacion: '',
        });
        setMode('new');
    };

    const handleSave = () => {
        const data = {
            ...(mode === 'edit' && { codigo: form.codigo }),
            descripcion: form.descripcion,
            activo: form.activo,
        };
        const bodyData = { adCanal: data };
        const url = `${VITAL_CARD_INS_UPD_CANALES}`;
        fetch(url, {
            headers: {
                authorization: `Bearer ${user.token}`,
                'Content-Type': 'application/json',
            },
            method: 'POST',
            body: JSON.stringify(bodyData),
        })
            .then((response) => {
                if (!response.ok) { throw Error(response.statusText); }
                return response.json();
            })
            .then(() => {
                notify(mode === 'new' ? 'Canal creado' : 'Canal actualizado', notifyLevel.SUCCESS);
                loadCanales();
                setMode('view');
            })
            .catch(() => {
                notify(mode === 'new' ? 'Error al crear canal' : 'Error al actualizar canal', notifyLevel.ERROR);
            });
    };

    const handleCancel = () => {
        setMode('view');
        setSelected(null);
        setForm({
            codigo: '',
            descripcion: '',
            activo: 'S',
            usuario: '',
            fechaRegistro: '',
            usuarioModificacion: '',
            fechaModificacion: '',
        });
        closeModal();
    };

    return (
        <Dialog open={openModal} onClose={closeModal} maxWidth="lg" fullWidth>
            <DialogTitle>{translate('digitalpayment.canal.title')}</DialogTitle>
            <DialogContent>
                <Grid container spacing={2}>
                    <Grid item md={4} xs={4}>
                        <Card className={classes.root}>
                            <CardContent>
                                {loading ? <Loading/> : (
                                    <ListContextProvider value={{
                                        data: keyBy(canales, 'codigo'),
                                        ids: canales.map(({ codigo }) => codigo),
                                        currentSort: { field: 'codigo', order: 'DESC' },
                                        basePath: '/canales',
                                        selectedIds: selected ? [selected.codigo] : [],
                                    }}>
                                        <Datagrid
                                            hasBulkActions={true}
                                            onToggleItem={(id) => {
                                                const item = canales.find((c) => c.codigo === id);
                                                handleSelect(item);
                                            }}
                                        >
                                            <TextField source="codigo" label={translate('digitalpayment.canal.fields.codigo')}/>
                                            <TextField source="descripcion" label={translate('digitalpayment.canal.fields.descripcion')}/>
                                            <TextField source="activo" label={translate('digitalpayment.canal.fields.activo')}/>
                                        </Datagrid>
                                    </ListContextProvider>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item md={8} xs={8}>
                        <Card className={classes.root}>
                            <CardContent>
                                <Grid container spacing={2}>
                                    <Grid item md={6}>
                                        <TextFieldUi
                                            label={translate('digitalpayment.canal.fields.codigo')}
                                            value={form.codigo}
                                            disabled
                                            size="small"
                                            fullWidth
                                        />
                                    </Grid>
                                    <Grid item md={6}>
                                        <TextFieldUi
                                            label={translate('digitalpayment.canal.fields.descripcion')}
                                            value={form.descripcion}
                                            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                                            disabled={mode === 'view'}
                                            size="small"
                                            fullWidth
                                        />
                                    </Grid>
                                    <Grid item md={6}>
                                        <FormControlLabel
                                            control={<Checkbox
                                                checked={form.activo === 'S'}
                                                onChange={(e) => setForm({ ...form, activo: e.target.checked ? 'S' : 'N' })}
                                                disabled={mode === 'view'}
                                            />}
                                            label={translate('digitalpayment.canal.fields.activo')}
                                        />
                                    </Grid>
                                    <Grid item md={6}>
                                        <TextFieldUi
                                            label={translate('digitalpayment.canal.fields.usuario')}
                                            value={form.usuario}
                                            disabled
                                            size="small"
                                            fullWidth
                                        />
                                    </Grid>
                                    <Grid item md={6}>
                                        <TextFieldUi
                                            label={translate('digitalpayment.canal.fields.fechaRegistro')}
                                            value={form.fechaRegistro}
                                            disabled
                                            size="small"
                                            fullWidth
                                        />
                                    </Grid>
                                    <Grid item md={6}>
                                        <TextFieldUi
                                            label={translate('digitalpayment.canal.fields.usuarioModificacion')}
                                            value={form.usuarioModificacion}
                                            disabled
                                            size="small"
                                            fullWidth
                                        />
                                    </Grid>
                                    <Grid item md={6}>
                                        <TextFieldUi
                                            label={translate('digitalpayment.canal.fields.fechaModificacion')}
                                            value={form.fechaModificacion}
                                            disabled
                                            size="small"
                                            fullWidth
                                        />
                                    </Grid>
                                </Grid>
                                <Grid container spacing={2} style={{ marginTop: 20 }}>
                                    <Grid item md={2}>
                                        <Button
                                            variant="outlined"
                                            startIcon={<AddIcon />}
                                            onClick={handleNew}
                                            style={{ marginRight: 8 }}
                                        >
                                            {translate('digitalpayment.canal.actions.nuevo')}
                                        </Button>

                                    </Grid>
                                    <Grid item md={2}>
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            onClick={handleSave}
                                            disabled={mode === 'view'}
                                            fullWidth
                                        >
                                            {translate('digitalpayment.canal.actions.guardar')}
                                        </Button>
                                    </Grid>
                                    <Grid item md={2}>
                                        <Button
                                            variant="contained"
                                            onClick={handleCancel}
                                            disabled={mode === 'view'}
                                            fullWidth
                                        >
                                            {translate('digitalpayment.canal.actions.cancelar')}
                                        </Button>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </DialogContent>
        </Dialog>
    );
};

const useStyles = makeStyles({
    root: {
        minWidth: 275,
    },
});

export default CanalDialog;
