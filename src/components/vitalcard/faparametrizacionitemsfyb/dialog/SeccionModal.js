import * as React from 'react';
import {
    Datagrid, ListContextProvider, Loading, TextField, useNotify, useTranslate,
} from 'react-admin';
import { useDispatch } from 'react-redux';
import { makeStyles } from '@material-ui/styles';
import {
    Button,
    Card,
    CardContent,
    CircularProgress, Dialog, DialogActions,
    Grid,
    TextField as TextFieldUi,
    Typography,
} from '@material-ui/core';
import { useState, useEffect } from 'react';
import keyBy from 'lodash/keyBy';
import { withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import {
    VITAL_CARD_FA_PARAMETRIZACION_ITEMS_INSERT_FROM_SECCION,
    VITAL_CARD_FA_PARAMETRIZACION_ITEMS_X_SECCION,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import ModalSeccionList from './SeccionListModal';

const styles = (theme) => ({
    root: {
        margin: 0,
        padding: theme.spacing(2),
    },
    closeButton: {
        position: 'absolute',
        right: theme.spacing(1),
        top: theme.spacing(1),
        color: theme.palette.grey[500],
    },
});

const DialogTitle = withStyles(styles)((props) => {
    const {
        children, classes, onClose, ...other
    } = props;
    return (
        <MuiDialogTitle disableTypography className={classes.root} {...other}>
            <Typography variant="h6">{children}</Typography>
            {onClose ? (
                <IconButton aria-label="close" className={classes.closeButton} onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            ) : null}
        </MuiDialogTitle>
    );
});

const DialogContent = withStyles((theme) => ({
    root: {
        padding: theme.spacing(2),
    },
}))(MuiDialogContent);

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
}));

const ModalCasas = ({
    openModal, closeModal, empresa, capa, desde, hasta, onRefresh,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();

    // Custom Styles
    const TextFieldStyle = {
        height: 20,
        padding: '0',
        fontSize: 14,
    };
    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '400px',
    };

    // Bloque de producto seleccionado
    const [codigo, setCodigo] = useState(null);
    const [descripcion, setDescripcion] = useState(null);
    const [obj, setObj] = useState({});

    // Bloque de resultados
    const [productoList, setProductoList] = useState([]);
    const [selected, setSelected] = useState([]);
    const [selectedId, setSelectedId] = useState([]);

    // Modal lista
    const [modalLista, setModalLista] = useState(false);

    // Controles para loading
    const [loading, setLoading] = useState(false);
    const [loadingList, setLoadingList] = useState(false);
    const [loadingDesplegar, setLoadingDesplegar] = useState(false);

    useEffect(() => {
        if (openModal) {
            setCodigo(null);
            setDescripcion(null);
            setObj({});
            setProductoList([]);
            setSelected([]);
            setSelectedId([]);
        }
    }, [openModal]);

    const onSave = () => {
        if (selected.length <= 0) {
            notify('Seleccione un producto de la lista', notifyLevel.INFO);
            return;
        }
        const requestBody = {};
        requestBody.empresa = empresa;
        requestBody.capa = capa;
        requestBody.codigoSeccion = codigo;
        requestBody.desde = desde;
        requestBody.hasta = hasta;
        requestBody.items = selected;
        setLoading(true);
        fetch(`${VITAL_CARD_FA_PARAMETRIZACION_ITEMS_INSERT_FROM_SECCION}`, {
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
                    notify(message, notifyLevel[json.excepcion.level]);
                    onRefresh();
                    closeModal();
                    setLoading(false);
                } else {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                    setLoading(false);
                }
            })
            .catch((error) => {
                console.log(error);
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const onDesplegar = () => {
        setProductoList([]);
        setSelected([]);
        setSelectedId([]);
        const param = {
            empresa, codigoSeccion: codigo, capa, desde, hasta,
        };

        const params = new URLSearchParams(param);
        setLoadingDesplegar(true);
        fetch(`${VITAL_CARD_FA_PARAMETRIZACION_ITEMS_X_SECCION}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                if (json.itemsXProducto) {
                    setProductoList(json.itemsXProducto);
                } else {
                    notify('No se encontró información', notifyLevel.INFO);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingDesplegar(false);
            });
    };

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((element) => element === id) !== -1;
        if (isSelected) {
            const recordId = selectedId.filter((element) => element !== id);
            setSelectedId(recordId);
            const record = productoList.filter((element) => recordId.includes(element.id));
            setSelected([...record]);
        } else {
            setSelectedId([...selectedId, id]);
            const index = productoList.findIndex((element) => element.id === id);
            setSelected([...selected, productoList[index]]);
        }
    };

    const onSelectTable = (obj) => {
        setSelectedId(obj);
        setSelected([]);
        const auxArray = [];
        obj.forEach((element) => {
            const index = productoList.findIndex((x) => x.id === element);
            auxArray.push(productoList[index]);
        });
        setSelected(auxArray);
    };

    function onCompleteField(obj) {
        setObj(obj);
        setCodigo(obj.codigo);
        setDescripcion(obj.nombre);
    }

    return <>
        <Dialog open={openModal} maxWidth={'lg'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>{'SECCIONES'}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12} xs={12}>
                        <Card className={classes.root}>
                            <CardContent>
                                <Grid container spacing={2}>
                                    <Grid item md={3}>
                                        <TextFieldUi
                                            label={translate('faparamfyb.fields.codigo')}
                                            value={codigo}
                                            size={'small'}
                                            fullWidth
                                            inputProps={{ style: TextFieldStyle }}
                                            InputLabelProps={{ shrink: true }}/>
                                    </Grid>
                                    <Grid item md={1}>
                                        <Button
                                            variant="contained"
                                            color="default"
                                            onClick={() => setModalLista(true)}
                                            fullWidth>
                                            {translate('+')}
                                        </Button>
                                    </Grid>
                                    <Grid item md={6}>
                                        <TextFieldUi
                                            label={translate('faparamfyb.fields.descripcion')}
                                            value={descripcion}
                                            size={'small'}
                                            fullWidth
                                            inputProps={{ style: TextFieldStyle }}
                                            InputLabelProps={{ shrink: true }}/>
                                    </Grid>
                                    <Grid item md={2}>
                                        <Button
                                            variant="contained"
                                            color="default"
                                            disabled={loadingDesplegar}
                                            onClick={() => onDesplegar()}
                                            fullWidth>
                                            { loadingDesplegar ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('faparamfyb.actions.desplegarItem')}
                                        </Button>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item md={12} xs={12}>
                        <Card className={classes.root}>
                            <CardContent>
                                <Grid container spacing={2}>
                                    <Grid item md={12}>
                                        {loadingList ? <Loading/> : <div>
                                            <ListContextProvider value={{
                                                data: keyBy(productoList, 'id'),
                                                ids: productoList.map(({ id }) => id),
                                                currentSort: { field: 'id', order: 'DESC' },
                                                basePath: '/',
                                                selectedIds: selectedId,
                                            }}>
                                                <Datagrid hasBulkActions onToggleItem={onToggleItemTable} onSelect={onSelectTable} >
                                                    <TextField source="codigo" label={translate('faparamfyb.fields.codigo')}/>
                                                    <TextField source="presentacion" label={translate('faparamfyb.fields.presentacion')}/>
                                                    <TextField source="desProducto" label={translate('faparamfyb.fields.producto')}/>
                                                    <TextField source="casa" label={translate('faparamfyb.fields.casa')}/>
                                                    <TextField source="seccion" label={translate('faparamfyb.fields.seccion')}/>
                                                </Datagrid>
                                            </ListContextProvider >
                                        </div>}
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size={'small'}
                    style={{ fontSize: '11px' }}
                    disabled={loading}
                    onClick={() => onSave()}
                    fullWidth>
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('faparamfyb.actions.cargarItemsSeleccionados')}
                </Button>
                <Button
                    variant="contained"
                    color="default"
                    size={'small'}
                    style={{ fontSize: '11px' }}
                    onClick={() => { closeModal(); }}
                    fullWidth>
                    {translate('faparamfyb.actions.cancel')}
                </Button>
            </DialogActions>
        </Dialog>

        <ModalSeccionList
            openModal={modalLista}
            closeModal={() => setModalLista((false))}
            empresa={empresa}
            onSelect={(obj) => onCompleteField(obj)}/>    </>;
};
export default ModalCasas;
