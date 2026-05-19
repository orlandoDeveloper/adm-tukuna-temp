import React, { useEffect, useState } from 'react';
import {
    SaveButton, Toolbar, useNotify, useRedirect, useTranslate,
} from 'react-admin';
import {
    Dialog, DialogActions, DialogContent, Grid, Typography, IconButton, withStyles, Tooltip, Fab,
} from '@material-ui/core';
import Button from '@material-ui/core/Button';
import IconCancel from '@material-ui/icons/Cancel';
import SelectAllIcon from '@material-ui/icons/SelectAll';
import CloseIcon from '@material-ui/icons/Close';
import { useDispatch, useSelector } from 'react-redux';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
// import OutlinedDiv from '../../shared/outines/OutlinedDiv';
import MoreVertIcon from '@material-ui/icons/MoreVert';
import CentroCostosComponent from '../../shared/centroCostos/CentroCostosComponent';
import { setdataDateDebits } from './DebitAutomaticSlice';
import { VITAL_CARD_DATE_RANGE } from '../../../api-router/api-router';
// import paramsExtension from '../../../tools/paramsExtension';
// import simpleGet from '../../../services/simpleGet';
import { notifyLevel } from '../../../configuration/commons';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
// import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';

const DialogCostCenter = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const { isSubmitting } = props;
    const [idCentroCosto, setIdCentroCosto] = useState();
    const [open, setOpen] = useState(true);
    const translate = useTranslate();
    const redirect = useRedirect();
    const dispatch = useDispatch();
    const notify = useNotify();

    const centroCostosId = useSelector((state) => state.centroCostos.centroCostosId);

    useEffect(() => {
        console.log('');
        return () => {
            dispatch(setdataDateDebits({ fechaCorte: '', fechaPago: '', fechaProximoCorte: '' }));
        };
    }, [dispatch]);

    const handleCloseClick = (e) => {
        setOpen(false);
        e.stopPropagation();
        redirect('/');
    };

    const handleSaveCosto = (event) => {
        if (!centroCostosId) {
            notify('Debe seleccionar un Centro Costo....!!!', notifyLevel.WARN);
        } else {
            fetch(`${VITAL_CARD_DATE_RANGE}?centroCostos=${centroCostosId}`, {
                headers: { authorization: `Bearer ${user.token}` },
                method: 'GET',
            })
                .then((response) => {
                    if (!response.ok) throw Error(response.statusText);
                    return response.json();
                })
                .then((json) => {
                    dispatch(setdataDateDebits(json));
                    setOpen(false);
                })
                .catch((error) => {
                    notify('Error inesperado en el servidor', notifyLevel.ERROR);
                })
                .finally(() => {
                });
        }
    };

    const onKeyUp = (e) => {
        if (e.keyCode === 27) {
            setOpen(false);
            e.stopPropagation();
            redirect('/');
        }
    };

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

    const DialogTitle = withStyles(styles)((props: DialogTitleProps) => {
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

    const handleClose = () => {
        setOpen(false);
    };

    function renderFloatButtonDialogCompany() {
        const fabStyles = {
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            zIndex: 5,
        };

        return <Tooltip title="Seleccionar empresa y sucursal">
            <Fab color="primary" style={fabStyles} onClick={() => {
                setOpen(true);
            }}>
                <MoreVertIcon />
            </Fab>
        </Tooltip>;
    }

    return <>
        {renderFloatButtonDialogCompany()}
        <Dialog open={open} onClose={() => setOpen(true)} fullWidth={true} maxWidth="sm" onBackdropClick="false" onKeyUp={onKeyUp} >
            <DialogTitle id="customized-dialog-title" onClose={handleClose}>
                Centros de Costos
            </DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={3}>
                    <Grid item xs={12}>
                        <CentroCostosComponent/>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    type="button"
                    onClick={handleSaveCosto}
                    color='primary'
                    variant="contained"
                    startIcon={<SelectAllIcon/>}
                    style={{ textTransform: 'none' }}
                >{translate('pos.select')}</Button>
                <Button
                    label={translate('debitautomatic.ccdialog.cancel')}
                    style={{ textTransform: 'none' }}
                    onClick={handleCloseClick}
                    variant="contained"
                    startIcon={<IconCancel />}
                >
                    {translate('pos.exit')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default DialogCostCenter;
