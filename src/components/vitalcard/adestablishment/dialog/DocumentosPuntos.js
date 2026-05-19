import * as React from 'react';
import { useEffect, useState } from 'react';
import {
    Datagrid,
    ListContextProvider, Loading, TextField as TextFieldRA,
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
    TextField,
    makeStyles, Select, FilledInput,
    MenuItem, InputAdornment,
    FormControl,
    InputLabel,
} from '@material-ui/core';
import SearchIcon from '@material-ui/icons/Search';
import OutlinedDiv from '../../accountsreceivable/OutlinedDiv';
import NuevoDocumentoPunto from './NuevoDocumentoPunto';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import {
    VITAL_CARD_PRC_DOCU_PUNTOS_ESTAB, VITAL_CARD_PRC_TIPOS_DOCUMENTOS_SRI, VITAL_CARD_PRC_UP_DOCUMENTOS_ESTAB_SRI,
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
        gap: theme.spacing(1),
        padding: '0 16px 16px',
    },
    readOnlyInput: {
        backgroundColor: theme.palette.grey[100],
    },
}));

const DocumentosPuntos = ({
    openModal, closeModal, codigoEmpresa, codigoEstablecimiento, codigoPunto,
}) => {
    const classes = useStyles();
    const notify = useNotify();
    const translate = useTranslate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [textDocument, setTextDocument] = useState('');
    const [loading, setLoading] = useState(false);
    const [dataDocumentsList, setDataDocumentsList] = useState([]);
    const [selectedDocId, setSelectedDocId] = useState(null);

    const [selectedDocumentId, setSelectedDocumentId] = useState([]);
    const [selectedDocument, setSelectedDocument] = useState({});
    const [tiposDocuentoSri, setTiposDocuentoSri] = useState([]);
    const [dialogNewDocument, setDialogNewDocument] = useState(false);

    const [isEditMode, setIsEditMode] = useState(false);

    const [form, setForm] = useState({
        punto: codigoPunto || '',
        documento: '',
        nombre: '',
        activo: '',
        vigenteDesde: '',
        registradoPor: '',
        registradoEl: '',
        modificadoEl: '',
        modificadoPor: '',
        peSriInicio: '',
        peSriHasta: '',
        peSriAutoimpreso: '',
    });

    useEffect(() => {
        if (openModal) {
            setForm({
                punto: codigoPunto || '',
                documento: '',
                nombre: '',
                activo: '',
                vigenteDesde: '',
                registradoPor: '',
                registradoEl: '',
                modificadoEl: '',
                modificadoPor: '',
                peSriInicio: '',
                peSriHasta: '',
                peSriAutoimpreso: '',
            });
            getDocumentosPuntosEstablecimientos();
            getTiposDocumentosSri();
        }
    }, [openModal]);

    const getDocumentosPuntosEstablecimientos = () => {
        const param = { empresa: codigoEmpresa, establecimiento: codigoEstablecimiento, punto: codigoPunto };
        const params = new URLSearchParams(param);
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_DOCU_PUNTOS_ESTAB}?${params.toString()}`, {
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
                setDataDocumentsList(json.documentos);
                console.log(json);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };
    const getTiposDocumentosSri = () => {
        const param = { empresa: codigoEmpresa };
        const params = new URLSearchParams(param);
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_TIPOS_DOCUMENTOS_SRI}?${params.toString()}`, {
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
                // setDataDocumentsList(json.documentos);
                setTiposDocuentoSri(json.tiposDocumentos);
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

    const handleChange = (e) => {
        const {
            name, value, type, checked,
        } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };
    const onToggleItemDocumento = (id) => {
        const isSelected = selectedDocumentId.findIndex((element) => element === id) !== -1;
        if (!isSelected) {
            setSelectedDocumentId([id]);
            const selectedDoc = dataDocumentsList.find((element) => element.id === id);
            setSelectedDocument(selectedDoc);
            setIsEditMode(true);
            if (selectedDoc) {
                setForm({
                    punto: codigoPunto || '',
                    activo: selectedDoc.activo === 'S',
                    documento: selectedDoc.documento,
                    vigenteDesde: selectedDoc.vigenteDesde || '',
                    registradoPor: selectedDoc.registradoPor || '',
                    registradoEl: selectedDoc.registradoEl || '',
                    modificadoEl: selectedDoc.modificadoEl || '',
                    modificadoPor: selectedDoc.modificadoPor || '',
                    peSriInicio: selectedDoc.peSriInicio || '',
                    peSriHasta: selectedDoc.peSriHasta || '',
                    peSriAutoimpreso: selectedDoc.peSriAutoimpreso || '',
                });
            }
        }
    };
    const handleEdit = () => {
        if (selectedDocumentId.length > 0) {
            setIsEditMode(true);
        }
    };
    const handleUpdate = async () => {
        const requestBody = {};
        // Concatenar establecimiento con peSriInicio y peSriHasta
        const peSriInicio = `${codigoEstablecimiento}-${form.peSriInicio}`;
        const peSriHasta = `${codigoEstablecimiento}-${form.peSriHasta}`;
        const documento = {
            ...form,
            // peSriInicio,
            // peSriHasta,
            activo: form.activo ? 'S' : 'N',
        };
        requestBody.empresa = codigoEmpresa;
        requestBody.punto = codigoPunto;
        requestBody.establecimiento = codigoEstablecimiento;
        requestBody.documento = documento;
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_UP_DOCUMENTOS_ESTAB_SRI}`, {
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
    };

    const handleNewDocumentSuccess = () => {
        getDocumentosPuntosEstablecimientos();
        setDialogNewDocument(false);
    };

    return <>
        <Dialog
            open={openModal}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>Tipos de documentos X Punto Sri</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item xs={12} md={5}>
                        <Card>
                            <CardContent>
                                <OutlinedDiv label='Documentos'>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12}>
                                            <FormControl variant="filled" hiddenLabel>
                                                <FilledInput
                                                    onChange={(event) => {
                                                        const { value } = event.target;
                                                        setTextDocument(value);
                                                    }}
                                                    inputProps={{ style: { textTransform: 'uppercase' } }}
                                                    value={textDocument}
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
                                    <div style={dataDocumentsList.length > 0
                                        ? {
                                            flex: '1 1 auto',
                                            overflowY: 'scroll',
                                            overflowX: 'hidden',
                                            height: '300px',
                                        } : null}>
                                        {
                                            loading ? <Loading/> : <ListContextProvider value={{
                                                data: keyBy(dataDocumentsList, 'id'),
                                                ids: dataDocumentsList.map(({ id }) => id),
                                                currentSort: { field: 'id', order: 'DESC' },
                                                basePath: '/',
                                            // selectedIds: selectedEstablishmentId,
                                            // resource: 'cashdifferences',
                                            }}>
                                                <Datagrid
                                                    hasBulkActions={true}
                                                    onToggleItem={onToggleItemDocumento}
                                                    selectedIds={selectedDocumentId}
                                                >
                                                    <TextFieldRA source="documento" label={translate('establishment.fields.documento')}/>
                                                    <TextFieldRA source="descripcion" label={translate('establishment.fields.descripcion')}/>
                                                </Datagrid>
                                            </ListContextProvider>}
                                    </div>
                                </OutlinedDiv>
                            </CardContent>
                            <div className={classes.buttonContainer}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="small"
                                    style={{ marginRight: 8 }}
                                    onClick={() => setDialogNewDocument(true)}
                                    fullWidth
                                >
                                    Agregar
                                </Button>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="small"
                                    fullWidth
                                    disabled={selectedDocumentId.length > 0 || !isEditMode}
                                    onClick={handleEdit}
                                >
                                    Editar
                                </Button>
                            </div>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={7}>
                        <Card>
                            <CardContent>
                                <OutlinedDiv label='Datos'>
                                    <Grid item xs={12}>
                                        <Grid container spacing={2}>
                                            <Grid item xs={6}>
                                                <TextField
                                                    label="Punto"
                                                    name="punto"
                                                    value={form.punto}
                                                    onChange={handleChange}
                                                    fullWidth
                                                    disabled
                                                    variant="outlined"
                                                    InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                                />
                                            </Grid>
                                            <Grid item xs={6}>
                                                <TextField
                                                    label="Doc."
                                                    name="documento"
                                                    value={form.documento}
                                                    onChange={handleChange}
                                                    fullWidth
                                                    variant="outlined"
                                                    InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                                />
                                            </Grid>
                                            <Grid item xs={12}>
                                                <FormControl variant="outlined" className={classes.formControl}>
                                                    <InputLabel id="emisor-label">Nombre</InputLabel>
                                                    <Select
                                                        labelId="emisor-label"
                                                        id="emisor-select"
                                                        value={form.documento}
                                                        // onChange={handleChange('emisor')}
                                                        // disabled={!isFormEnabled}
                                                        className={classes.selectEmpty}
                                                        inputProps={{ 'emisor-label': 'Without label' }}
                                                    >
                                                        <MenuItem value="">
                                                            <em>Seleccione</em>
                                                        </MenuItem>
                                                        {tiposDocuentoSri.map((tipo) => (
                                                            <MenuItem key={tipo.tipoDocumento} value={tipo.tipoDocumento}>
                                                                {tipo.descripcion}
                                                            </MenuItem>
                                                        ))}
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                            <Grid item xs={3}>
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            checked={form.activo}
                                                            color="primary"
                                                            name="activo"
                                                            onChange={handleChange}
                                                        />
                                                    }
                                                    label="Activo"
                                                />
                                            </Grid>
                                            <Grid item xs={4}>
                                                <TextField
                                                    label="Vigente Desde"
                                                    name="vigenteDesde"
                                                    type="date"
                                                    value={form.vigenteDesde}
                                                    onChange={handleChange}
                                                    fullWidth
                                                    InputLabelProps={{ shrink: true }}
                                                    variant="outlined"
                                                    InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                                />
                                            </Grid>
                                            <Grid item xs={5}>
                                                <TextField
                                                    label="Registrado Por"
                                                    name="registradoPor"
                                                    value={form.registradoPor}
                                                    onChange={handleChange}
                                                    variant="outlined"
                                                    fullWidth
                                                    InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                                />
                                            </Grid>
                                            <Grid item xs={4}>
                                                <TextField
                                                    label="Registrado El"
                                                    name="registradoEl"
                                                    type="date"
                                                    value={form.registradoEl}
                                                    onChange={handleChange}
                                                    fullWidth
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: true }}
                                                    InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                                />
                                            </Grid>
                                            <Grid item xs={4}>
                                                <TextField
                                                    label="Modificado El"
                                                    name="registradoPor"
                                                    value={form.modificadoEl}
                                                    onChange={handleChange}
                                                    variant="outlined"
                                                    fullWidth
                                                    InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                                />
                                            </Grid>
                                            <Grid item xs={4}>
                                                <TextField
                                                    label="Modificado Por"
                                                    name="registradoPor"
                                                    value={form.modificadoPor}
                                                    onChange={handleChange}
                                                    variant="outlined"
                                                    fullWidth
                                                    InputProps={{ readOnly: true, className: classes.readOnlyInput }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                </OutlinedDiv>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    style={{ marginRight: 8 }}
                    onClick={handleUpdate}
                    disabled={!isEditMode}
                >
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('inci.actions.save')}
                </Button>
                <Button onClick={handleClose}
                    variant="contained"
                    color="primary">
                    Cancelar
                </Button>

            </DialogActions>
        </Dialog>
        <NuevoDocumentoPunto
            openModal={dialogNewDocument}
            closeModal={() => setDialogNewDocument(false)}
            codigoEmpresa={codigoEmpresa}
            codigoEstablecimiento={codigoEstablecimiento}
            codigoPunto={codigoPunto}
            tiposDocumentos={tiposDocuentoSri}
            onSuccess={handleNewDocumentSuccess}
        />
    </>;
};
export default DocumentosPuntos;
