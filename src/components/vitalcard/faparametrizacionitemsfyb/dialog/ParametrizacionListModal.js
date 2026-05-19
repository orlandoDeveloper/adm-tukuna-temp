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
    VITAL_CARD_FA_PARAMETRIZACION_PARAMETRIZACIONES,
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

const ModalParametrizacionList = ({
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
    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '400px',
    };

    // Bloque de parametros
    const [codigo, setCodigo] = useState(null);
    // Bloque de resultados
    const [list, setList] = useState([]);
    const [selected, setSelected] = useState([]);
    const [selectedId, setSelectedId] = useState([]);

    // Controles para loading
    const [loading, setLoading] = useState(false);
    const [loadingList, setLoadingList] = useState(false);

    useEffect(() => {
        if (openModal) {
            getParametrizacionList();
            setSelected([]);
            setSelectedId([]);
        }
    }, [openModal]);

    const onSave = () => {
        if (selected && selected.id) {
            onSelect(selected);
            closeModal();
        } else {
            notify('Seleccione una parametrización.', notifyLevel.INFO);
        }
    };

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((element) => element === id) !== -1;
        if (!isSelected) {
            setSelectedId([id]);
            const index = list.findIndex((element) => element.id === id);
            setSelected(list[index]);
        }
    };

    // Llamados al API
    const getParametrizacionList = () => {
        const param = { empresa };
        const params = new URLSearchParams(param);
        setLoadingList(true);
        fetch(`${VITAL_CARD_FA_PARAMETRIZACION_PARAMETRIZACIONES}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                let id = 0;
                json.parametrizaciones.forEach((element) => {
                    element.id = id;
                    // eslint-disable-next-line no-plusplus
                    id++;
                });
                setList(json.parametrizaciones);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoadingList(false);
            });
    };

    return <>
        <Dialog open={openModal} maxWidth={'md'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>{'Lista de parametrizaciones '}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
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
                                                    <TextField source="empresa" label={translate('faparamfyb.fields.cc')}/>
                                                    <TextField source="campo4" label={translate('faparamfyb.fields.empresa')}/>
                                                    <TextField source="fechaInicio" label={translate('faparamfyb.fields.finicio')}/>
                                                    <TextField source="fechaFin" label={translate('faparamfyb.fields.ffin')}/>
                                                    <TextField source="categoria" label={translate('faparamfyb.fields.categoria')}/>
                                                    <TextField source="capa" label={translate('faparamfyb.fields.capa')}/>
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
export default ModalParametrizacionList;
