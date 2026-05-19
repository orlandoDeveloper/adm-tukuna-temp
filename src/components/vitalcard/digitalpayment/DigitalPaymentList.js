import React, { useEffect, useState } from 'react';
import {
    Grid,
    Card,
    CardContent,
    Typography,
    CircularProgress,
    TextField,
    Button,
    FormControlLabel,
    Checkbox,
} from '@material-ui/core';
import AddIcon from '@material-ui/icons/Add';
import SaveIcon from '@material-ui/icons/Save';
import {
    Datagrid,
    ListContextProvider,
    Loading,
    TextField as RaTextField,
    useNotify,
} from 'react-admin';
import { makeStyles } from '@material-ui/core/styles';
import keyBy from 'lodash/keyBy';
import simplePost from '../../../services/simplePost';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import {
    VITAL_CARD_GET_PAGOS_DIGITALES,
    VITAL_CARD_INS_UPD_BILLETERA_DIGITAL,
} from '../../../api-router/api-router';
import DigitalPaymentTypesDialog from './DigitalPaymentTypesDialog';
import DialogClienteActivoFarmacias from './clientefarmacia/clienteActivoFarmaciasDialog';
import CanalDialog from './canales/CanalDialog';

const useStyles = makeStyles((theme) => ({
    listItemSelected: {
        backgroundColor: theme.palette.action.selected,
    },
    listWrapper: {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '542px',
    },
    listContainer: {
        height: '100%',
        overflowY: 'auto',
    },
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
}));

const INITIAL_FORM = {
    codigo: null,
    codigoJde: '',
    nombreBilleteraDigital: '',
    descripcion: '',
    activa: 'S',
    esGranContribuyente: 'N',
    fechaRegistro: '',
};

const DigitalPaymentList = () => {
    const classes = useStyles();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [form, setForm] = useState(INITIAL_FORM);
    const [isNew, setIsNew] = useState(true);
    const [openTiposPago, setOpenTiposPago] = useState(false);
    const [openFarmaciaDialog, setOpenFarmaciaDialog] = useState(false);
    const [openCanalDialog, setOpenCanalDialog] = useState(false);
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user')) || {};

    const fetchData = () => {
        if (!user?.token) return;
        setLoading(true);
        const tipo = 'MANUAL';
        fetch(`${VITAL_CARD_GET_PAGOS_DIGITALES}?tipoProceso=${tipo}`, {
            method: 'GET',
            headers: { authorization: `Bearer ${user.token}` },
        })
            .then((res) => {
                if (!res.ok) throw new Error(res.statusText);
                return res.json();
            })
            .then((json) => {
                const raw = json.adBilleterasDigitalesList ?? (Array.isArray(json) ? json : []);
                setItems(Array.isArray(raw) ? raw : []);
            })
            .catch(() => {
                notify('Error cargando Billeteras Digitales', notifyLevel[levelErrors.ERROR]);
                setItems([]);
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchData();
    }, [user?.token]);

    const selectByCodigo = (codigoSeleccionado) => {
        const index = items.findIndex((it) => it.codigo === codigoSeleccionado);
        if (index < 0) return;
        const item = items[index];
        setIsNew(false);
        setForm({
            codigo: item.codigo,
            codigoJde: item.codigoJde ?? '',
            nombreBilleteraDigital: item.nombreBilleteraDigital ?? '',
            descripcion: item.descripcion ?? '',
            activa: item.activa ?? 'S',
            esGranContribuyente: item.esGranContribuyente ?? 'N',
            fechaRegistro: item.fechaRegistro ?? '',
        });
    };

    const handleNew = () => {
        setSelectedIds([]);
        setIsNew(true);
        setForm({ ...INITIAL_FORM });
    };

    const onToggleItemTable = (id) => {
        const isSelected = selectedIds.findIndex((element) => element === id) !== -1;
        if (isSelected) {
            handleNew();
            return;
        }
        setSelectedIds([id]);
        selectByCodigo(id);
    };

    const handleFormChange = (field) => (e) => {
        let value;
        if (e.target.type === 'checkbox') {
            value = e.target.checked ? 'S' : 'N';
        } else {
            value = e.target.value;
        }
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        /* eslint-disable camelcase */
        const {
            codigoJde,
            nombreBilleteraDigital,
            descripcion,
            activa,
            esGranContribuyente,
            fechaRegistro,
        } = form;
        /* eslint-enable camelcase */
        if (!nombreBilleteraDigital?.trim()) {
            notify('Nombre de billetera es requerido', notifyLevel[levelErrors.WARN]);
            return;
        }
        if (!descripcion?.trim()) {
            notify('Descripción es requerida', notifyLevel[levelErrors.WARN]);
            return;
        }
        const body = {
            codigoJde: Number(codigoJde) || 0,
            nombreBilleteraDigital: nombreBilleteraDigital.trim(),
            descripcion: descripcion.trim(),
            activa: activa || 'S',
            esGranContribuyente: esGranContribuyente || 'N',
            fechaRegistro: fechaRegistro || '',
        };
        if (!isNew) {
            body.codigo = form.codigo;
        } else {
            body.codigo = null;
        }
        // the API expects the payload wrapped in adBilleteraDigital
        const requestBody = { adBilleteraDigital: body };
        setSaving(true);
        const endpoint = isNew ? VITAL_CARD_INS_UPD_BILLETERA_DIGITAL : VITAL_CARD_INS_UPD_BILLETERA_DIGITAL;
        simplePost(endpoint, requestBody)
            .then((result) => {
                if (result?.excepcion?.nivel === levelErrors.INFO) {
                    notify('Guardado correctamente', notifyLevel[levelErrors.INFO]);
                    fetchData();
                    handleNew();
                } else {
                    const msg = result?.excepcion?.id || result?.message || 'Error al guardar';
                    notify(msg, notifyLevel[levelErrors.ERROR]);
                }
            })
            .catch(() => {
                notify('Error al guardar', notifyLevel[levelErrors.ERROR]);
            })
            .finally(() => setSaving(false));
    };

    const handleOpenTiposPago = () => {
        if (!form.codigo) {
            notify('Debe seleccionar una Billetera Digital', notifyLevel[levelErrors.WARN]);
            return;
        }
        setOpenTiposPago(true);
    };

    const handleOpenFarmaciaDialog = () => {
        if (!form.codigo) {
            notify('Debe seleccionar una Billetera Digital', notifyLevel[levelErrors.WARN]);
            return;
        }
        setOpenFarmaciaDialog(true);
    };

    return (
        <ListContextProvider value={{}}>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <Typography variant="h5">Administración de Billeteras Digitales</Typography>
                </Grid>

                <Grid item xs={12} md={5}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle1">Billeteras Digitales</Typography>
                            {loading ? (
                                <Loading />
                            ) : (
                                <div className={classes.listWrapper}>
                                    <div className={classes.listContainer}>
                                        <ListContextProvider value={{
                                            data: keyBy(items, 'codigo'),
                                            ids: items.map(({ codigo }) => codigo),
                                            currentSort: { field: 'codigo', order: 'ASC' },
                                            basePath: '/',
                                            selectedIds,
                                            resource: 'digitalpayment',
                                        }}>
                                            <Datagrid
                                                hasBulkActions={true}
                                                onToggleItem={onToggleItemTable}
                                            >
                                                <RaTextField source="codigo" label="Código" headerClassName={classes.tableHeader} />
                                                <RaTextField source="nombreBilleteraDigital" label="Descripción" headerClassName={classes.tableHeader} />
                                                <RaTextField source="activa" label="Activa" headerClassName={classes.tableHeader} />
                                            </Datagrid>
                                        </ListContextProvider>

                                        {items.length === 0 && !loading && (
                                            <Typography variant="body2" style={{ marginTop: 8 }}>
                                                No hay registros
                                            </Typography>
                                        )}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={7}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle1">
                                {isNew ? 'Agregar Billetera Digital' : 'Editar Billetera Digital'}
                            </Typography>
                            <Grid container spacing={2} style={{ marginTop: 8 }}>
                                {!isNew && (
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="Código"
                                            fullWidth
                                            size="small"
                                            variant="outlined"
                                            value={form.codigo ?? ''}
                                            InputProps={{ readOnly: true }}
                                        />
                                    </Grid>
                                )}
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        label="Código JDE"
                                        fullWidth
                                        size="small"
                                        variant="outlined"
                                        type="number"
                                        value={form.codigoJde ?? ''}
                                        onChange={handleFormChange('codigoJde')}
                                        inputProps={{ min: 0 }}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        label="Nombre Billetera Digital"
                                        fullWidth
                                        size="small"
                                        variant="outlined"
                                        value={form.nombreBilleteraDigital}
                                        onChange={handleFormChange('nombreBilleteraDigital')}
                                        inputProps={{ maxLength: 100 }}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        label="Descripción"
                                        fullWidth
                                        size="small"
                                        variant="outlined"
                                        value={form.descripcion}
                                        onChange={handleFormChange('descripcion')}
                                        inputProps={{ maxLength: 100 }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={form.activa === 'S'}
                                                onChange={handleFormChange('activa')}
                                                color="primary"
                                            />
                                        }
                                        label="Activa"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={form.esGranContribuyente === 'S'}
                                                onChange={handleFormChange('esGranContribuyente')}
                                                color="primary"
                                            />
                                        }
                                        label="Es Gran Contribuyente"
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <Button
                                        variant="outlined"
                                        startIcon={<AddIcon />}
                                        onClick={handleNew}
                                        style={{ marginRight: 8 }}
                                    >
                                        Nuevo
                                    </Button>
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
                                        onClick={handleSave}
                                        disabled={saving}
                                    >
                                        Guardar
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="primary"
                                        onClick={handleOpenTiposPago}
                                        style={{ marginLeft: 8 }}
                                        disabled={!form.codigo}
                                    >
                                        Tipos de Pago
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="primary"
                                        onClick={handleOpenFarmaciaDialog}
                                        style={{ marginLeft: 8 }}
                                        disabled={!form.codigo}
                                    >
                                        Def. farmacia
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="primary"
                                        onClick={() => setOpenCanalDialog(true)}
                                        style={{ marginLeft: 8 }}
                                    >
                                        Canales
                                    </Button>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
            <DigitalPaymentTypesDialog
                open={openTiposPago}
                onClose={() => setOpenTiposPago(false)}
                billeteraCodigo={form.codigo}
                billeteraNombre={form.nombre_billetera_digital || form.descripcion}
            />
            <DialogClienteActivoFarmacias
                openModal={openFarmaciaDialog}
                closeModal={() => setOpenFarmaciaDialog(false)}
                codigoCliente={form.codigo}
                sucursal={50}
            />
            <CanalDialog
                openModal={openCanalDialog}
                closeModal={() => setOpenCanalDialog(false)}
            />
        </ListContextProvider>
    );
};

export default DigitalPaymentList;
