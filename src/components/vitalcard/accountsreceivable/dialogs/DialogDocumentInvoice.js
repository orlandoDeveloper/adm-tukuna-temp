import React, { useEffect, useState } from 'react';

import {
    Button, Checkbox,
    Dialog, DialogActions, DialogContent, FormControlLabel, Grid, TextField,
} from '@material-ui/core';

import { makeStyles, withStyles } from '@material-ui/core/styles';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import Typography from '@material-ui/core/Typography';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import EventSeatIcon from '@material-ui/icons/EventSeat';
import { useTranslate } from 'react-admin';
import WorkOffIcon from '@material-ui/icons/WorkOff';
import OutlinedDiv from '../OutlinedDiv';
import DueSeatList from '../DueSeatList';
import InvoicePaymentsList from '../InvoicePaymentsList';

const stylesDialog = (theme) => ({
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

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(0.5),
    },
}));

const DialogDocumentInvoice = (props) => {
    const classes = useStyles();
    const translate = useTranslate();
    const { stateDialog } = props;
    const { dataFactureDocument } = props;
    const { handleClose } = props;
    const { cutoasVencimiento } = props;
    const { asientos } = props;
    const { razonSocial } = props;
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isDialogConsultas, setIsDialogConsultas] = useState(false);
    const [isDialogAsientos, setIsDialogAsientos] = useState(false);

    useEffect(() => {
        if (stateDialog) {
            setDialogOpen(true);
        }
    }, [dataFactureDocument]);

    const DialogTitle = withStyles(stylesDialog)((props) => {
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

    const handleCloseVencimientos = () => {
        setIsDialogConsultas(false);
    };

    const handleCloseAsientos = () => {
        setIsDialogAsientos(false);
    };

    return (
        <>
            <Dialog dividers open={stateDialog} fullWidth={true} onClose={handleClose} onBackdropClick="false"
                maxWidth="md">
                <DialogTitle onClose={handleClose} style={{ cursor: 'move' }} >Consultas de Facturas /Nd /Ncr</DialogTitle>
                <DialogContent dividers>
                    <OutlinedDiv label='Datos'>
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <TextField label="Empresa" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={razonSocial} />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField label="Sucursal" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.sucNombre} />
                            </Grid>

                            <Grid item xs={3}>
                                <TextField label="Documento" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.documento} />
                            </Grid>
                            <Grid item xs={3}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="large"
                                    style={{ textTransform: 'none' }}
                                    className={classes.margin}
                                    startIcon={<WorkOffIcon/>}
                                    onClick={ () => { setIsDialogConsultas(true); }}
                                >
                                    {translate('accountsreceivable.labels.maturities')}
                                </Button>
                            </Grid>
                            <Grid item xs={6}>
                                <TextField label="Numero SRI" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.numeroSri} />
                            </Grid>

                            {/* RG3 */}
                            <Grid item xs={4}>
                                <TextField label="Fecha" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    type ="date"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.desde} />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField label="Tipo de Factura" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.tfaDescripcion} />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField label="Registrado el" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    type ="date"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.fechaDeRegistro} />
                            </Grid>

                            {/* RG4 */}
                            <Grid item xs={5}>
                                <TextField label="Cliente" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.clienten} />
                            </Grid>
                            <Grid item xs={3}>
                                <TextField label="Manual" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.manual === 'N' ? 'Recap Automatico' : null}
                                />
                            </Grid>
                            <Grid item xs={2}>
                                <TextField label="Asiento" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.asiento} />
                            </Grid>
                            <Grid item xs={1}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="large"
                                    style={{ textTransform: 'none' }}
                                    className={classes.margin}
                                    startIcon={<EventSeatIcon/>}
                                    onClick={ () => { setIsDialogAsientos(true); }}
                                >
                                    {translate('accountsreceivable.labels.seat')}
                                </Button>
                            </Grid>

                            {/* RG5 */}
                            <Grid item xs={4}>
                                <TextField label="Desde" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    type ="date"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.desde} />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField label="Hasta" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    type ="date"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.hasta} />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField label="Doc Unixc" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.documentoUnix} />
                            </Grid>

                            {/* RG6 */}
                            <Grid item xs={6}>
                                <TextField label="Tipo Documento" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.tdoDescripcion} />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField label="Tipo Pago" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.tpoDescripcion} />
                            </Grid>

                            {/* RG6 */}
                            <Grid item xs={4}>
                                <TextField label="Valor" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.venta} />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField label="Iva" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.iva} />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField label="%Iva" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.porcentajeIva} />
                            </Grid>

                            {/* RG7 */}
                            <Grid item xs={4}>
                                <TextField label="Descuento" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.descuento} />
                            </Grid>
                            <Grid item xs={4}>
                                <FormControlLabel
                                    control={<Checkbox checked={dataFactureDocument.facturaOficina === 'S'} />}
                                    label="Factura Oficina"
                                />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField label="Referencia" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.referencia} />
                            </Grid>

                            {/* RG8 */}
                            <Grid item xs={4}>
                                <FormControlLabel
                                    control={<Checkbox checked={dataFactureDocument.envioRecap === 'S'} />}
                                    label="Envio Disco"
                                />
                            </Grid>
                            <Grid item xs={4}>
                                <FormControlLabel
                                    control={<Checkbox checked={dataFactureDocument.generaRecap === 'S'} />}
                                    label="Genera Recap"
                                />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField label="Disco Recap" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.discoRecap} />
                            </Grid>

                            {/* RG8 */}
                            <Grid item xs={4}>
                                <FormControlLabel
                                    control={<Checkbox checked={dataFactureDocument.contabiliza === 'S'} />}
                                    label="Contabiliza"
                                />
                            </Grid>
                            <Grid item xs={4}>
                                <FormControlLabel
                                    control={<Checkbox checked={dataFactureDocument.esTarjeta === 'S'} />}
                                    label="Es Tarjeta"
                                />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField label="Devolucion" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.devolucion} />
                            </Grid>

                            {/* RG8 */}
                            <Grid item xs={4}>
                                <FormControlLabel
                                    control={<Checkbox checked={dataFactureDocument.contabiliza === 'S'} />}
                                    label="Anulado"
                                />
                            </Grid>
                            <Grid item xs={8}>
                                <TextField label="Por" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.aprobadoFirmaE} />
                            </Grid>

                            {/* RG9 */}
                            <Grid item xs={4}>
                                <TextField label="Refer. Notas" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.referenciaNotas} />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField label="Usuario" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.usuario} />
                            </Grid>
                            <Grid item xs={4}>
                                <TextField label="Doc. Bodega" fullWidth={true} size="small"
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                    value ={dataFactureDocument.documentoBodega} />
                            </Grid>
                        </Grid>
                    </OutlinedDiv>
                </DialogContent>
                <DialogActions>

                </DialogActions>
            </Dialog>
            <Dialog open={isDialogConsultas} fullWidth={true} onClose={handleCloseVencimientos}
                maxWidth="md">
                <DialogTitle onClose={handleCloseVencimientos}>Consultas Vencimientos</DialogTitle>
                <DialogContent dividers>
                    <InvoicePaymentsList {...props} data={cutoasVencimiento}/>
                </DialogContent>
            </Dialog>

            <Dialog open={isDialogAsientos} fullWidth={true} onClose={handleCloseAsientos}
                maxWidth="md">
                <DialogTitle onClose={handleCloseAsientos}>Consultas Asientos</DialogTitle>
                <DialogContent dividers>
                    <DueSeatList {...props} data={asientos}/>
                </DialogContent>
            </Dialog>
        </>);
};
export default DialogDocumentInvoice;
