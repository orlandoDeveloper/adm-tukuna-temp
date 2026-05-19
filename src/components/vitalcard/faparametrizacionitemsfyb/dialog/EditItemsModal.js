import * as React from 'react';
import {
    useNotify, useTranslate, DateInput, SimpleForm,
} from 'react-admin';
import { useDispatch } from 'react-redux';
import { makeStyles } from '@material-ui/styles';
import {
    Button,
    Box, DatePicker, Controller, TextField,
    Card,
    CardContent,
    CircularProgress, Dialog, DialogActions, DialogContent,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    TextField as TextFieldUi,
    Typography,
} from '@material-ui/core';
import { useState, useEffect } from 'react';
import moment from 'moment';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import { withStyles } from '@material-ui/core/styles';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import {
    VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CATEGORIA_UPDATE_ESTADO,
} from '../../../../api-router/api-router';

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

const ModalEditarItems = ({
    openModal, closeModal, itemList, onRefresh, empresaInit,
}) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const notify = useNotify();
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();
    const [stateI, setStateI] = useState({
        name: null,
        dateError: null,
    });
    const [isValidateDate, setIsValidateDate] = useState(false);
    const [dateInit, setDateInit] = useState('');
    const [dateEnd, setDateEnd] = useState('');
    const [loading, setLoading] = useState(false);
    const [dateError, setDateError] = useState({});

    useEffect(() => {
        if (itemList) {
            setDateInit(itemList.fechaInicio ? moment(itemList.fechaInicio).format('YYYY-MM-DD') : '');
            setDateEnd(itemList.fechaFin ? moment(itemList.fechaFin).format('YYYY-MM-DD') : '');
        }
    }, [itemList]);

    const handleDateChange = (event, setDate, field) => {
        const { value } = event.target;
        if (moment(value, 'YYYY-MM-DD', true).isValid()) {
            setDate(value);
            setDateError((prev) => ({ ...prev, [field]: null }));
        } else {
            setDateError((prev) => ({ ...prev, [field]: { helperText: 'Fecha Inválida', error: true } }));
        }
    };

    const onSave = () => {
        const requestBody = {};
        requestBody.empresa = empresaInit;
        requestBody.categoria = itemList.categoria;
        requestBody.fechaInicio = dateInit;
        requestBody.fechaFin = dateEnd;
        requestBody.estado = itemList.estado;
        requestBody.item = itemList.codigo;
        setLoading(true);
        fetch(`${VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CATEGORIA_UPDATE_ESTADO}`, {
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
                } else {
                    const key = json.excepcion.id;
                    const message = translate(`${key}`);
                    notify(message, notifyLevel[json.excepcion.level]);
                }
                onRefresh();
                closeModal();
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return <>
        <Dialog open={openModal} maxWidth="xs" fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>{translate('faparamfyb.actions.edit')}</DialogTitle>
            <DialogContent dividers>
                <Card>
                    <CardContent>
                        <SimpleForm toolbar={false}>
                            <DateInput
                                source="desde"
                                onChange={(event) => handleDateChange(event, setDateInit, 'desde')}
                                value={dateInit}
                                defaultValue={dateInit}
                                parse={(value) => (value ? moment(value).format('YYYY-MM-DD') : '')}
                                format={(value) => (value ? moment(value).format('YYYY-MM-DD') : '')}
                                {...dateError.desde}
                                // {...(dateError.desde || {})}
                                // inputProps={{ max: moment().format('YYYY-MM-DD') }}
                                className={classes.fullWidthInput}
                                fullWidth
                            />
                            <DateInput
                                source="hasta"
                                onChange={(event) => handleDateChange(event, setDateEnd, 'hasta')}
                                value={dateEnd}
                                defaultValue={dateEnd}
                                parse={(value) => (value ? moment(value).format('YYYY-MM-DD') : '')}
                                format={(value) => (value ? moment(value).format('YYYY-MM-DD') : '')}
                                {...dateError.hasta}
                                // {...(dateError.hasta || {})}
                                // inputProps={{ max: moment().format('YYYY-MM-DD') }}
                                className={classes.fullWidthInput}
                                fullWidth
                            />
                        </SimpleForm>
                    </CardContent>
                </Card>
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    className={classes.button}
                    onClick={onSave}
                    disabled={loading}
                >
                    {loading ? <CircularProgress className={classes.circularProgress} size={25} /> : translate('faparamfyb.actions.modificar')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default ModalEditarItems;
