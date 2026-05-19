import * as React from 'react';
import {
    Datagrid, ListContextProvider, Loading, Pagination, TextField, useNotify, useTranslate,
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
    VITAL_CARD_FA_PARAMETRIZACION_PRODUCTOS_ITEMS,
} from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';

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

const ModalProductosList = ({
    openModal, closeModal, empresa, onSelect,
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
    }, [page, perPage, codigo]);

    // Llamados al API
    const getItemsList = () => {
        setList([]);
        const filter = {};
        filter.empresa = empresa;
        filter.valorBuscar = codigo;

        const filterString = JSON.stringify(filter);
        const params = new URLSearchParams({
            filter: filterString,
            page: codigo !== null ? 0 : page - 1,
            size: perPage,
        });
        setLoadingList(true);
        fetch(`${VITAL_CARD_FA_PARAMETRIZACION_PRODUCTOS_ITEMS}?${params.toString()}`, {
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
                setList(json.productos);
                if (json.length > 0) {
                    setSelectedId([json.productos[0].id]);
                    const index = json.productos.findIndex((element) => element.id === json.productos[0].id);
                    setSelected(json.productos[index]);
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
        onSelect(selected);
        closeModal();
    };

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((element) => element === id) !== -1;
        if (!isSelected) {
            setSelectedId([id]);
            const index = list.findIndex((element) => element.id === id);
            setSelected(list[index]);
        }
    };

    return <>
        <Dialog open={openModal} maxWidth={'md'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>{'Listado de productos'}</DialogTitle>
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
                                            value={codigo}
                                            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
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
                                        {loadingList ? <Loading/> : <div>
                                            <ListContextProvider value={{
                                                data: keyBy(list, 'id'),
                                                ids: list.map(({ id }) => id),
                                                currentSort: { field: 'id', order: 'DESC' },
                                                basePath: '/',
                                                selectedIds: selectedId,
                                            }}>
                                                <Datagrid hasBulkActions onToggleItem={onToggleItemTable}>
                                                    <TextField source="codigo" label={translate('faparamfyb.fields.codigo')}/>
                                                    <TextField source="nombre" label={translate('faparamfyb.fields.producto')}/>
                                                </Datagrid>
                                                <Pagination
                                                    page={page}
                                                    perPage={perPage}
                                                    setPage={setPage}
                                                    setPerPage={setPerPage}
                                                    total={total}
                                                />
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
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('faparamfyb.actions.select')}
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
export default ModalProductosList;
