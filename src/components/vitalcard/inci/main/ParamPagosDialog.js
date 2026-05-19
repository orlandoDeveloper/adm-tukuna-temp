import * as React from 'react';

import {
    Button, ButtonGroup, Checkbox,
    CircularProgress,
    Dialog,
    DialogActions,
    FormControl, FormControlLabel,
    Grid,
    InputLabel,
    MenuItem,
    Select, TextField as TextFieldUI,
    TextField as TextFieldUi, Tooltip,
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
import { VITAL_CARD_PRC_IN_CI_PARAM_PAGOS } from '../../../../api-router/api-router';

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

const DialogParamModal = ({
    openModal, closeModal, updateSelected,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);

    const [parametroList, setParametroList] = useState([]);
    const [selected, setSelected] = useState({});
    const [selectedId, setSelectedId] = useState([]);

    useEffect(() => {
        if (openModal) {
            getParam();
        }
    }, [openModal]);

    const onToggleItemTable = (id) => {
        const isSelected = selectedId.findIndex((element) => element === id) !== -1;
        if (!isSelected) {
            setSelectedId([id]);
            const index = parametroList.findIndex((element) => element.id === id);
            setSelected(parametroList[index]);
            updateSelected(selected?.codigo);
        }
    };

    const getParam = () => {
        setLoading(true);
        fetch(`${VITAL_CARD_PRC_IN_CI_PARAM_PAGOS}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setParametroList(json.paramPlazos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const BooleanCheck = ({ record = {}, source }) => <Checkbox checked={record.activo === 'S'} color="primary"/>;

    return <>

        <Dialog open={openModal} maxWidth={'sm'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>Parametrización Plazos de Pago</DialogTitle>
            <DialogContent dividers>
                {loading ? <Loading/> : <div>
                    <Grid container spacing={2}>
                        <Grid item md={12}>
                            <ListContextProvider value={{
                                data: keyBy(parametroList, 'id'),
                                ids: parametroList.map(({ id }) => id),
                                currentSort: { field: 'id', order: 'DESC' },
                                basePath: '/',
                                selectedIds: selectedId,
                            }}>
                                <Datagrid hasBulkActions={true} onToggleItem={onToggleItemTable}>
                                    <TextField source="codigo" label={translate('inci.fields.codigo')}/>
                                    <TextField source="plazoPago" label={translate('inci.fields.plazoPago')}/>
                                    <TextField source="porcenIncre" label={translate('inci.fields.porcentajeIncremento')} options={{ minimumFractionDigits: 2 }}/>
                                </Datagrid>
                            </ListContextProvider >
                        </Grid>
                    </Grid>
                </div>}
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size={'large'}
                    onClick={() => {
                        updateSelected(selected?.codigo);
                        closeModal();
                    }}
                    fullWidth>
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('inci.actions.select')}
                </Button>
                <Button
                    variant="contained"
                    color="default"
                    disabled={loading}
                    onClick={() => { closeModal(); }}
                    fullWidth>
                    {translate('quotas.fields.cancel')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogParamModal;
