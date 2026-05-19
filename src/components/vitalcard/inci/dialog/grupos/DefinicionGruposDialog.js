import * as React from 'react';

import {
    Button, Checkbox,
    CircularProgress,
    Dialog,
    DialogActions,
    FormControl, FormControlLabel,
    Grid,
    InputLabel,
    MenuItem,
    Select, TextField as TextFieldUI,
    TextField as TextFieldUi,
} from '@material-ui/core';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import {
    composeValidators, Datagrid, ListContextProvider, Loading, TextField, useNotify, useRefresh, useTranslate,
} from 'react-admin';
import { useEffect, useState } from 'react';
import keyBy from 'lodash/keyBy';
import {
    VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS,
    VITAL_CARD_PRC_IN_CI_CLIENTES_GRUPOS,
} from '../../../../../api-router/api-router';
import { notifyLevel } from '../../../../../configuration/commons';
import NuevoGrupo from './NuevoGrupo';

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
    title: {
        fontSize: 12,
    },
}));

const DialogGrupos = ({
    openModal, closeModal, codigoCliente,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [gruposList, setGruposList] = useState([]);

    const [modalNuevo, setModalNuevo] = useState(false);

    useEffect(() => {
        if (openModal) {
            getGrupos();
        }
    }, [openModal]);

    const getGrupos = () => {
        const param = { codigoCliente };
        const params = new URLSearchParams(param);
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_CLIENTES_GRUPOS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setGruposList(json.clientesGrupos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return <>

        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Definición de grupos</DialogTitle>
            <DialogContent dividers>
                {loading ? <Loading/> : <div>
                    <Grid container spacing={2}>
                        <Grid item md={12}>
                            <ListContextProvider value={{
                                data: keyBy(gruposList, 'id'),
                                ids: gruposList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/',
                                selectedIds: [],
                            }}>
                                <Datagrid>
                                    <TextField source="grupo" label={translate('inci.fields.codigo')}/>
                                    <TextField source="descripcion" label={translate('inci.fields.descripcion')}/>
                                </Datagrid>
                            </ListContextProvider >
                        </Grid>
                        <Grid item md={12} alignItems="center">
                            <Button
                                variant="contained"
                                color="primary"
                                size={'small'}
                                style={{ fontSize: '11px' }}
                                onClick={() => setModalNuevo(true)}>
                                {translate('inci.actions.add')}
                            </Button>
                        </Grid>

                    </Grid>
                </div>}
            </DialogContent>
        </Dialog>

        <NuevoGrupo openModal={modalNuevo}
            closeModal={() => setModalNuevo(false)}
            codigoCliente={codigoCliente}
            onRefresh={() => getGrupos()}/>
    </>;
};

export default DialogGrupos;
