import * as React from 'react';
import { useNotify, useTranslate } from 'react-admin';
import { useDispatch } from 'react-redux';
import { makeStyles } from '@material-ui/styles';
import {
    Button,
    Card,
    CardContent,
    CircularProgress, Dialog, DialogActions,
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
import { withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import MuiDialogContent from '@material-ui/core/DialogContent';
import ModalParametrizacionList from './ParametrizacionListModal';
import ModalConfirmDeleteItems from './ConfirmDeleteItems';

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

const ModalEliminarItems = ({
    openModal, closeModal, capaList, onRefresh, empresaInit,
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
    const [empresa, setEmpresa] = useState(null);
    const [desEmpresa, setDesEmpresa] = useState(null);
    const [capa, setCapa] = useState(-1);
    const [desde, setDesde] = useState(moment().format('YYYY-MM-DD'));
    const [hasta, setHasta] = useState(moment().format('YYYY-MM-DD'));

    const [modalParametrizacion, setModalParametrizacion] = useState(false);

    // Modal lista
    const [modalConfirm, setModalConfirm] = useState(false);

    // Controles para loading
    const [loading, setLoading] = useState(false);

    function onCompleteField(obj) {
        setCapa(capaList.find((x) => x.capa === obj.capa)?.id);
        setDesde(obj.fechaInicio);
        setHasta(obj.fechaFin);
        setEmpresa(obj.empresa);
        setDesEmpresa(obj.campo4);
    }

    useEffect(() => {
        if (openModal) {
            setEmpresa(null);
            setDesEmpresa(null);
            setCapa(-1);
            setDesde(moment().format('YYYY-MM-DD'));
            setHasta(moment().format('YYYY-MM-DD'));
        }
    }, [openModal]);

    // Funciones para combobox
    function renderCapaList() {
        return capaList.map((dt, i) => (
            <MenuItem
                label={translate('faparamfyb.fields.capa')}
                value={dt.id}
                key={i}
                name={dt.capa}
            >
                {dt.capa}
            </MenuItem>
        ));
    }

    const onSave = () => {
        setModalConfirm(true);
    };

    return <>
        <Dialog open={openModal} maxWidth={'md'} fullWidth onClose={closeModal}>
            <DialogTitle onClose={closeModal}>{'BORRAR'}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <Grid item md={12} xs={12}>
                        <Card className={classes.root}>
                            <CardContent>
                                <Grid container spacing={2}>
                                    <Grid item md={6}>
                                        <Grid container spacing={2}>
                                            <Grid item md={4}>
                                                <TextFieldUi
                                                    label={translate('faparamfyb.fields.empresa')}
                                                    size={'small'}
                                                    value={empresa}
                                                    onChange={(e) => setEmpresa(e.target.value)}
                                                    fullWidth
                                                    inputProps={{ style: TextFieldStyle }}
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>
                                            <Grid item md={8}>
                                                <TextFieldUi
                                                    label={translate('faparamfyb.fields.descripcion')}
                                                    size={'small'}
                                                    value={desEmpresa}
                                                    disabled
                                                    fullWidth
                                                    inputProps={{ style: TextFieldStyle }}
                                                    InputLabelProps={{ shrink: true }}/>
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                    <Grid item md={6}>
                                        <FormControl className={classes.formControl}>
                                            <InputLabel htmlFor="sc">{translate('faparamfyb.fields.capa')}</InputLabel>
                                            <Select
                                                className={classes.select}
                                                labelId="sc"
                                                value={capa}
                                                onChange={(e) => setCapa(e.target.value)}
                                                id="sc">
                                                <MenuItem value={-1}>
                                                    <em>Seleccione</em>
                                                </MenuItem>
                                                { renderCapaList()}
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                    <Grid item md={5}>
                                        <TextFieldUi
                                            label={translate('faparamfyb.fields.desde')}
                                            type={'date'}
                                            size={'small'}
                                            value={desde}
                                            onChange={(e) => setDesde(e.target.value)}
                                            fullWidth
                                            inputProps={{ style: TextFieldStyle }}
                                            InputLabelProps={{ shrink: true }}/>
                                    </Grid>
                                    <Grid item md={2}>
                                        <Button
                                            variant="contained"
                                            color="default"
                                            onClick={() => setModalParametrizacion(true)}
                                            fullWidth>
                                            {translate('+')}
                                        </Button>
                                    </Grid>
                                    <Grid item md={5}>
                                        <TextFieldUi
                                            label={translate('faparamfyb.fields.hasta')}
                                            type={'date'}
                                            size={'small'}
                                            value={hasta}
                                            onChange={(e) => setHasta(e.target.value)}
                                            fullWidth
                                            inputProps={{ style: TextFieldStyle }}
                                            InputLabelProps={{ shrink: true }}/>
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
                    { loading ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('faparamfyb.actions.delete')}
                </Button>
                <Button
                    variant="contained"
                    color="default"
                    size={'small'}
                    style={{ fontSize: '11px' }}
                    onClick={() => { closeModal(); }}
                    fullWidth>
                    {translate('faparamfyb.actions.regresar')}
                </Button>
            </DialogActions>
        </Dialog>

        <ModalParametrizacionList
            openModal={modalParametrizacion}
            closeModal={() => setModalParametrizacion((false))}
            empresa={empresaInit}
            onSelect={(obj) => onCompleteField(obj)}
        />

        <ModalConfirmDeleteItems
            openModal={modalConfirm}
            closeModal={() => setModalConfirm((false))}
            empresa={empresa}
            capa={capa}
            desde={desde}
            hasta={hasta}
        />
    </>;
};
export default ModalEliminarItems;
