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
    VITAL_CARD_FA_PARAMETRIZACION_ITEMS, VITAL_CARD_FA_PARAMETRIZACION_ITEMS_INSERT_FROM_PROD,
    VITAL_CARD_FA_PARAMETRIZACION_PRODUCTOS_ITEMS,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';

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

const ModalItemList = ({
    openModal, closeModal, empresa, sucursal, capa, desde, hasta, onRefresh,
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

    // Bloque de parametros
    const [criteria, setCriteria] = useState(null);

    // Bloque de parametros
    const [codigo, setCodigo] = useState(null);

    // Paginador
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [total, setTotal] = useState(0);

    // Bloque de resultados
    const [list, setList] = useState([]);
    const [selected, setSelected] = useState([]);
    const [selectedId, setSelectedId] = useState([]);

    // Controles para loading
    const [loading, setLoading] = useState(false);
    const [loadingList, setLoadingList] = useState(false);

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((element) => element === id) !== -1;
        if (!isSelected) {
            setSelectedId([id]);
            const index = list.findIndex((element) => element.id === id);
            setSelected(list[index]);
        }
    };

    useEffect(() => {
        if (openModal) {
            setSelectedId([]);
            setSelected([]);
            setCodigo(null);
            setPage(1);
            setPerPage(10);
            setTotal(0);
            setList([]);
            getItemsList();
        }
    }, [openModal]);

    useEffect(() => {
        getItemsList();
    }, [page, perPage, criteria]);

    // Llamados al API
    const getItemsList = () => {
        setList([]);
        const filter = {};
        filter.empresa = empresa;
        filter.sucursal = sucursal;
        filter.valorBuscar = criteria;

        const filterString = JSON.stringify(filter);
        const params = new URLSearchParams({
            filter: filterString,
            page: codigo !== null ? 0 : page - 1,
            size: perPage,
        });
        setLoadingList(true);
        fetch(`${VITAL_CARD_FA_PARAMETRIZACION_ITEMS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                setTotal(response.headers.get('size'));
                return response.json();
            })
            .then((json) => {
                setTotal(json.length);
                setList(json.items);
                if (json.length > 0) {
                    setSelectedId([json.items[0].id]);
                    const index = json.items.findIndex((element) => element.id === json.items[0].id);
                    setSelected(json.items[index]);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingList(false);
            });
    };

    const onSave = () => {
        if (selected.length <= 0) {
            notify('Seleccione un producto de la lista', notifyLevel.INFO);
            return;
        }
        const requestBody = {};
        requestBody.empresa = empresa;
        requestBody.sucursal = sucursal;
        requestBody.capa = capa;
        requestBody.desde = desde;
        requestBody.hasta = hasta;
        requestBody.items = [selected];
        setLoading(true);
        fetch(`${VITAL_CARD_FA_PARAMETRIZACION_ITEMS_INSERT_FROM_PROD}`, {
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

    return <>
        <Dialog open={openModal} maxWidth={'md'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>{'Listado de Items'}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12} xs={12}>
                        <Card className={classes.root}>
                            <CardContent>
                                <Grid container spacing={2}>
                                    <Grid item md={12}>
                                        <TextFieldUi
                                            label={translate('faparamfyb.fields.search')}
                                            size={'small'}
                                            value={criteria}
                                            onChange={(e) => setCriteria(e.target.value)}
                                            fullWidth
                                            inputProps={{ style: TextFieldStyle }}
                                            InptLabelProps={{ shrink: true }}/>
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
                                        <div style={divListStyles}>
                                            {loadingList ? <Loading/> : <div>
                                                <div style={ list.length > 0
                                                    ? {
                                                        flex: '1 1 auto',
                                                        overflowX: 'hidden',
                                                        height: '400px',
                                                    } : null}>
                                                    <ListContextProvider value={{
                                                        data: keyBy(list, 'id'),
                                                        ids: list.map(({ id }) => id),
                                                        currentSort: { field: 'id', order: 'DESC' },
                                                        basePath: '/',
                                                        selectedIds: selectedId,
                                                    }}>
                                                        <Datagrid hasBulkActions onToggleItem={onToggleItemTable}>
                                                            <TextField source="codigo" label={translate('faparamfyb.fields.codigo')}/>
                                                            <TextField source="presentacion" label={translate('faparamfyb.fields.presentacion')}/>
                                                            <TextField source="desProducto" label={translate('faparamfyb.fields.producto')}/>
                                                            <TextField source="casa" label={translate('faparamfyb.fields.casa')}/>
                                                            <TextField source="seccion" label={translate('faparamfyb.fields.seccion')}/>
                                                        </Datagrid>
                                                    </ListContextProvider >
                                                </div>
                                            </div>}
                                        </div>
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
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('faparamfyb.actions.cargarItemSeleccionados')}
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
    </>;
};
export default ModalItemList;
