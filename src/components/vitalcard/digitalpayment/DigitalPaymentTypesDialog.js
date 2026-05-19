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
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Paper,
    IconButton,
} from '@material-ui/core';
import EditIcon from '@material-ui/icons/Edit';
import {
    Datagrid,
    ListContextProvider,
    Loading,
    TextField as RaTextField,
    useNotify,
    FunctionField,
    NumberField,
} from 'react-admin';
import { makeStyles } from '@material-ui/core/styles';
import keyBy from 'lodash/keyBy';
import simplePost from '../../../services/simplePost';
import { levelErrors, notifyLevel } from '../../../configuration/commons';
import {
    VITAL_CARD_GET_TIPOS_PAGOS,
    VITAL_CARD_INS_UDP_TIPO_PAGO,
    VITAL_CARD_PRC_CANALES,
    VITAL_CARD_GET_COMISIONES,
} from '../../../api-router/api-router';
import ComisionDialog from './comision/ComisionDialog';

const useStyles = makeStyles((theme) => ({
    listWrapper: {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '400px',
        display: 'flex',
        flexDirection: 'column',
    },
    listContainer: {
        flex: 1,
        overflowY: 'auto',
    },
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    formSection: {
        padding: theme.spacing(1),
    },
    comisionesSection: {
        marginTop: theme.spacing(3),
    },
    comisionesTitle: {
        marginBottom: theme.spacing(2),
        fontWeight: 'bold',
    },
    comisionesWrapper: {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '250px',
    },
}));

const INITIAL_FORM = {
    codigo: null,
    canal: '',
    descripcion: '',
    activo: 'S',
    cadenaFyb: 'N',
    cadenaSana: 'N',
    cadenaOki: 'N',
    cadenaFr: 'N',
    porcentajeComision: 0,
    auxiliar: 0,
    minimo: 0,
    maximo: 0,
    cuenta: '',
    signo: '+',
    interes: 0,
    vigenciaInteres: '',
    interesAnterior: 0,
    tiempoPago: 0,
    tipoCodigoGeneraPago: '',
};

const DigitalPaymentTypesDialog = ({
    open,
    onClose,
    billeteraCodigo,
    billeteraNombre,
}) => {
    const classes = useStyles();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user')) || {};

    const [items, setItems] = useState([]);
    const [canales, setCanales] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingCanales, setLoadingCanales] = useState(false);
    const [saving, setSaving] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [form, setForm] = useState(INITIAL_FORM);
    const [isNew, setIsNew] = useState(true);
    const [comisiones, setComisiones] = useState([]);
    const [loadingComisiones, setLoadingComisiones] = useState(false);
    const [comisionDialogOpen, setComisionDialogOpen] = useState(false);
    const [comisionSeleccionada, setComisionSeleccionada] = useState(null);

    const fetchTipos = () => {
        if (!open || !billeteraCodigo || !user?.token) return;
        setLoading(true);
        const url = `${VITAL_CARD_GET_TIPOS_PAGOS}?codigo=${billeteraCodigo}`;
        fetch(url, {
            method: 'GET',
            headers: { authorization: `Bearer ${user.token}` },
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                const raw = Array.isArray(json) ? json : (json.adTiposPagos ?? []);
                setItems(raw);
            })
            .catch(() => {
                notify('Error cargando Tipos de Pago', notifyLevel[levelErrors.ERROR]);
                setItems([]);
            })
            .finally(() => setLoading(false));
    };

    const fetchCanales = () => {
        if (!open || !user?.token) return;
        setLoadingCanales(true);
        fetch(VITAL_CARD_PRC_CANALES, {
            method: 'GET',
            headers: { authorization: `Bearer ${user.token}` },
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setCanales(json.adCanales ?? []);
            })
            .catch(() => {
                notify('Error cargando canales', notifyLevel[levelErrors.ERROR]);
                setCanales([]);
            })
            .finally(() => setLoadingCanales(false));
    };

    const fetchComisiones = (codigoTipoPago) => {
        if (!codigoTipoPago || !user?.token) {
            setComisiones([]);
            return;
        }
        setLoadingComisiones(true);
        const url = `${VITAL_CARD_GET_COMISIONES}?codigoTipoPago=${codigoTipoPago}`;
        fetch(url, {
            method: 'GET',
            headers: { authorization: `Bearer ${user.token}` },
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                const raw = Array.isArray(json) ? json : (json.comisiones ?? []);
                setComisiones(raw);
            })
            .catch(() => {
                notify('Error cargando comisiones', notifyLevel[levelErrors.ERROR]);
                setComisiones([]);
            })
            .finally(() => setLoadingComisiones(false));
    };

    useEffect(() => {
        if (open) {
            fetchTipos();
            fetchCanales();
        } else {
            setItems([]);
            setSelectedIds([]);
            setForm(INITIAL_FORM);
            setIsNew(true);
            setCanales([]);
            setComisiones([]);
        }
    }, [open, billeteraCodigo]);

    const selectByCodigo = (codigoSeleccionado) => {
        const index = items.findIndex((it) => it.codigo === codigoSeleccionado);
        if (index < 0) return;
        const item = items[index];
        setIsNew(false);
        setForm({
            codigo: item.codigo,
            canal: item.canal ? String(item.canal) : '',
            descripcion: item.descripcion ?? '',
            activo: item.activo ?? 'S',
            cadenaFyb: item.cadenaFyb ?? '´N',
            cadenaSana: item.cadenaSana ?? 'N',
            cadenaOki: item.cadenaOki ?? 'N',
            cadenaFr: item.cadenaFr ?? 'N',
            porcentajeComision: item.porcentajeComision ?? 0,
            auxiliar: item.auxiliar ?? 0,
            minimo: item.minimo ?? 0,
            maximo: item.maximo ?? 0,
            cuenta: item.cuenta ?? '',
            signo: item.signo ?? '+',
            interes: item.interes ?? 0,
            vigenciaInteres: item.vigenciaInteres ?? '',
            interesAnterior: item.interesAnterior ?? 0,
            tiempoPago: item.tiempoPago ?? 0,
            tipoCodigoGeneraPago: item.tipoCodigoGeneraPago ?? '',
        });
        fetchComisiones(codigoSeleccionado);
    };

    const handleNew = () => {
        setSelectedIds([]);
        setIsNew(true);
        setForm(INITIAL_FORM);
        setComisiones([]);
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
        } else if (e.target.type === 'number') {
            value = e.target.value === '' ? '' : Number(e.target.value);
        } else {
            value = e.target.value;
        }
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        const {
            descripcion,
            activo,
            cadenaFyb,
            cadenaSana,
            cadenaOki,
            cadenaFr,
            porcentajeComision,
            auxiliar,
            minimo,
            maximo,
            cuenta,
            signo,
            interes,
            vigenciaInteres,
            interesAnterior,
            tiempoPago,
            tipoCodigoGeneraPago,
        } = form;

        if (!descripcion?.trim()) {
            notify('Descripción de tipo de pago es requerida', notifyLevel[levelErrors.WARN]);
            return;
        }
        if (!billeteraCodigo) {
            notify('Debe seleccionar una Billetera Digital', notifyLevel[levelErrors.WARN]);
            return;
        }

        const body = {
            codigo: form.codigo,
            codigoBilleteraDigital: billeteraCodigo,
            canal: form.canal || '',
            descripcion: descripcion.trim(),
            activo: activo || 'S',
            cadenaFyb: cadenaFyb || 'N',
            cadenaSana: cadenaSana || 'N',
            cadenaOki: cadenaOki || 'N',
            cadenaFr: cadenaFr || 'N',
            porcentajeComision: porcentajeComision || 0,
            auxiliar: auxiliar || 0,
            minimo: minimo || 0,
            maximo: maximo || 0,
            cuenta: cuenta.trim(),
            signo: signo || '+',
            interes: interes || 0,
            vigenciaInteres: vigenciaInteres || '',
            interesAnterior: interesAnterior || 0,
            tiempoPago: tiempoPago || 0,
            tipoCodigoGeneraPago: tipoCodigoGeneraPago || '',
        };

        if (!body.cuenta) {
            notify('Cuenta contable es requerida', notifyLevel[levelErrors.WARN]);
            return;
        }
        if (!body.tipoCodigoGeneraPago) {
            notify('Tipo de código generado es requerido', notifyLevel[levelErrors.WARN]);
            return;
        }

        if (!isNew) {
            body.codigo = form.codigo;
        } else {
            body.codigo = null;
        }
        const requestBody = { adTipoPago: body };
        setSaving(true);
        const endpoint = isNew ? VITAL_CARD_INS_UDP_TIPO_PAGO : VITAL_CARD_INS_UDP_TIPO_PAGO;
        simplePost(endpoint, requestBody)
            .then((result) => {
                if (result?.excepcion?.nivel === levelErrors.INFO) {
                    notify('Tipo de pago guardado correctamente', notifyLevel[levelErrors.INFO]);
                    fetchTipos();
                    handleNew();
                } else {
                    const msg = result?.excepcion?.id || result?.message || 'Error al guardar tipo de pago';
                    notify(msg, notifyLevel[levelErrors.ERROR]);
                }
            })
            .catch(() => {
                notify('Error al guardar tipo de pago', notifyLevel[levelErrors.ERROR]);
            })
            .finally(() => setSaving(false));
    };

    const handleClose = () => {
        if (!saving) {
            onClose();
        }
    };

    const handleOpenComisionDialog = (comision = null) => {
        setComisionSeleccionada(comision);
        setComisionDialogOpen(true);
    };

    const handleCloseComisionDialog = () => {
        setComisionDialogOpen(false);
        setComisionSeleccionada(null);
    };

    const handleComisionSaved = () => {
        handleCloseComisionDialog();
        if (form.codigo) {
            fetchComisiones(form.codigo);
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
            <DialogTitle>
                Tipos de Pago - {billeteraNombre || billeteraCodigo}
            </DialogTitle>
            <DialogContent dividers>
                {loading ? (
                    <Loading />
                ) : (
                    <>
                        {/* Lista y Formulario lado a lado */}
                        <Grid container spacing={2}>
                            {/* Lista de Tipos de Pago */}
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" style={{ marginBottom: '8px', fontWeight: 'bold' }}>
                                    Tipos de Pago
                                </Typography>
                                <Paper className={classes.listWrapper}>
                                    <div className={classes.listContainer}>
                                        <ListContextProvider
                                            value={{
                                                data: keyBy(items, 'codigo'),
                                                ids: items.map(({ codigo }) => codigo),
                                                currentSort: { field: 'codigo', order: 'ASC' },
                                                basePath: '/',
                                                selectedIds,
                                                resource: 'digitalpayment-types',
                                            }}
                                        >
                                            <Datagrid
                                                hasBulkActions={true}
                                                onToggleItem={onToggleItemTable}
                                            >
                                                <RaTextField source="descripcion" label="Descripción" headerClassName={classes.tableHeader} />
                                                <RaTextField source="activo" label="Activo" headerClassName={classes.tableHeader} />
                                                <RaTextField source="porcentajeComision" label="% Comisión" headerClassName={classes.tableHeader} />
                                                <RaTextField source="minimo" label="Mínimo" headerClassName={classes.tableHeader} />
                                                <RaTextField source="maximo" label="Máximo" headerClassName={classes.tableHeader} />
                                            </Datagrid>
                                        </ListContextProvider>
                                    </div>
                                </Paper>
                            </Grid>

                            {/* Formulario y Checkboxes */}
                            <Grid item xs={12} md={6} className={classes.formSection}>
                                <Typography variant="subtitle2" style={{ marginBottom: '12px', fontWeight: 'bold' }}>
                                    Detalles del Tipo de Pago
                                </Typography>

                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={3}>
                                        <FormControlLabel
                                            control={(
                                                <Checkbox
                                                    checked={form.cadenaFyb === 'S'}
                                                    onChange={handleFormChange('cadenaFyb')}
                                                    color="primary"
                                                />
                                            )}
                                            label="Fybeca"
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={3}>
                                        <FormControlLabel
                                            control={(
                                                <Checkbox
                                                    checked={form.cadenaSana === 'S'}
                                                    onChange={handleFormChange('cadenaSana')}
                                                    color="primary"
                                                />
                                            )}
                                            label="SanaSana"
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={3}>
                                        <FormControlLabel
                                            control={(
                                                <Checkbox
                                                    checked={form.cadenaOki === 'S'}
                                                    onChange={handleFormChange('cadenaOki')}
                                                    color="primary"
                                                />
                                            )}
                                            label="OkiDoki"
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={3}>
                                        <FormControlLabel
                                            control={(
                                                <Checkbox
                                                    checked={form.cadenaFr === 'S'}
                                                    onChange={handleFormChange('cadenaFr')}
                                                    color="primary"
                                                />
                                            )}
                                            label="Franquicia"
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
                                    <Grid item xs={6}>
                                        <TextField
                                            label="Cuenta contable"
                                            fullWidth
                                            size="small"
                                            variant="outlined"
                                            value={form.cuenta}
                                            onChange={handleFormChange('cuenta')}
                                        />
                                    </Grid>
                                    <Grid item xs={6}>
                                        <FormControl variant="outlined" fullWidth size="small">
                                            <InputLabel id="canal-select-label">Canal</InputLabel>
                                            <Select
                                                labelId="canal-select-label"
                                                value={form.canal}
                                                onChange={(e) => setForm((prev) => ({ ...prev, canal: e.target.value }))}
                                                label="Canal"
                                                disabled={loadingCanales}
                                            >
                                                <MenuItem value="">-</MenuItem>
                                                {loadingCanales ? (
                                                    <MenuItem value="" disabled>
                                                        Cargando...
                                                    </MenuItem>
                                                ) : (
                                                    canales.map((canal) => (
                                                        <MenuItem key={canal.codigo} value={canal.codigo}>
                                                            {canal.descripcion || canal.codigo}
                                                        </MenuItem>
                                                    ))
                                                )}
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="% Comisión"
                                            fullWidth
                                            size="small"
                                            variant="outlined"
                                            type="number"
                                            value={form.porcentajeComision}
                                            onChange={handleFormChange('porcentajeComision')}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="Mínimo"
                                            fullWidth
                                            size="small"
                                            variant="outlined"
                                            type="number"
                                            value={form.minimo}
                                            onChange={handleFormChange('minimo')}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="Máximo"
                                            fullWidth
                                            size="small"
                                            variant="outlined"
                                            type="number"
                                            value={form.maximo}
                                            onChange={handleFormChange('maximo')}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="Auxiliar"
                                            fullWidth
                                            size="small"
                                            variant="outlined"
                                            type="number"
                                            value={form.auxiliar}
                                            onChange={handleFormChange('auxiliar')}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="Interés"
                                            fullWidth
                                            size="small"
                                            variant="outlined"
                                            type="number"
                                            value={form.interes}
                                            onChange={handleFormChange('interes')}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="Vigencia Interés"
                                            fullWidth
                                            size="small"
                                            variant="outlined"
                                            type="date"
                                            InputLabelProps={{ shrink: true }}
                                            value={form.vigenciaInteres}
                                            onChange={handleFormChange('vigenciaInteres')}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="Interés Anterior"
                                            fullWidth
                                            size="small"
                                            variant="outlined"
                                            type="number"
                                            value={form.interesAnterior}
                                            onChange={handleFormChange('interesAnterior')}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="Tiempo pago (horas)"
                                            fullWidth
                                            size="small"
                                            variant="outlined"
                                            type="number"
                                            value={form.tiempoPago}
                                            onChange={handleFormChange('tiempoPago')}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            label="Tipo código genera pago (ONL/QR)"
                                            fullWidth
                                            size="small"
                                            variant="outlined"
                                            value={form.tipoCodigoGeneraPago}
                                            onChange={handleFormChange('tipoCodigoGeneraPago')}
                                            inputProps={{ maxLength: 3 }}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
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
                                </Grid>
                            </Grid>
                        </Grid>

                        {/* Lista de Comisiones - Sección Inferior */}
                        <div className={classes.comisionesSection}>
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '8px',
                                }}
                            >
                                <Typography variant="subtitle2" className={classes.comisionesTitle}>
                                    Comisiones del Tipo de Pago
                                </Typography>
                                <Button
                                    size="small"
                                    color="primary"
                                    variant="contained"
                                    onClick={() => handleOpenComisionDialog()}
                                    disabled={!form.codigo}
                                >
                                    + Nueva Comisión
                                </Button>
                            </div>
                            {loadingComisiones ? (
                                <Loading />
                            ) : (
                                <Paper className={classes.comisionesWrapper}>
                                    {comisiones.length > 0 ? (
                                        <div className={classes.listContainer}>
                                            <ListContextProvider
                                                value={{
                                                    data: keyBy(comisiones, 'codigo'),
                                                    ids: comisiones.map(({ codigo }) => codigo),
                                                    currentSort: { field: 'codigo', order: 'ASC' },
                                                    basePath: '/',
                                                    selectedIds: [],
                                                    resource: 'comisiones',
                                                }}
                                            >
                                                <Datagrid>
                                                    <RaTextField source="codigo" label="Código" headerClassName={classes.tableHeader} />
                                                    <RaTextField source="fechaRegistro" label="Fecha Registro" headerClassName={classes.tableHeader} />
                                                    <NumberField source="comision" label="Comisión" headerClassName={classes.tableHeader} options={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
                                                    <NumberField source="comisionFarmacia" label="Comisión Farmacia" headerClassName={classes.tableHeader} options={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} />
                                                    <RaTextField source="usuario" label="Usuario" headerClassName={classes.tableHeader} />
                                                    <RaTextField source="activo" label="Activo" headerClassName={classes.tableHeader} />
                                                    <FunctionField
                                                        label="Editar"
                                                        headerClassName={classes.tableHeader}
                                                        render={(record) => (
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleOpenComisionDialog(record)}
                                                                title="Editar comisión"
                                                                style={{ color: '#3f51b5' }}
                                                            >
                                                                <EditIcon fontSize="small" />
                                                            </IconButton>
                                                        )}
                                                    />
                                                </Datagrid>
                                            </ListContextProvider>
                                        </div>
                                    ) : (
                                        <Typography variant="body2" style={{ padding: '16px', textAlign: 'center', color: '#999' }}>
                                            {form.codigo ? 'No hay comisiones para este tipo de pago' : 'Selecciona un tipo de pago para ver sus comisiones'}
                                        </Typography>
                                    )}
                                </Paper>
                            )}
                        </div>
                    </>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={handleNew} color="default">
                    Nuevo
                </Button>
                <Button onClick={handleClose} color="default">
                    Cerrar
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

            {/* Dialog para administrar comisiones */}
            <ComisionDialog
                open={comisionDialogOpen}
                onClose={handleCloseComisionDialog}
                comision={comisionSeleccionada}
                codigoTipoPago={form.codigo}
                onSave={handleComisionSaved}
            />
        </Dialog>
    );
};

export default DigitalPaymentTypesDialog;
