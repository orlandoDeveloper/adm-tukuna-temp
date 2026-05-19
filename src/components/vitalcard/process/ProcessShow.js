import * as React from 'react';
import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/styles';
import {
    Button,
    Card, CardContent, Grid, TextField,
} from '@material-ui/core';
import {
    fetchEnd,
    Title,
    useRedirect,
    useTranslate,
} from 'react-admin';
import { useDispatch, useSelector } from 'react-redux';
import ListIcon from '@material-ui/icons/List';
import {
    VITAL_CARD_PRC_DETALLE_TARJETA, VITAL_CARD_PRC_MODIFICACIONES,
} from '../../../api-router/api-router';
import ModificacionesProcess from './ModificacionesProcess';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import { setIdentificacionR, setNumeroTarjetaR } from './ProcessShowSlice';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '10px',
    },
    textField: {
        width: '100%',
    },
    resize: {
        fontSize: '0.5rem',
    },
}));

const ProcessShow = (props) => {
    const classes = useStyles();
    const translate = useTranslate();
    const dispatch = useDispatch();
    const ident = useSelector((state) => state.returnParamShow.identificacionR);
    const searchType = useSelector((state) => state.returnParamShow.type);

    const redirect = useRedirect();

    const numeroTarjeta = props.id;
    const user = JSON.parse(localStorage.getItem('user'));
    const [tarjetaDetalle, setTarjetaDetalle] = useState({
        nombreProducto: '',
        nombreC: '',
        tarjetaPrincipal: '',
        nombreCc: '',
        estadoTarjeta: '',
        nomEstadoTarjeta: '',
        ordenP: '',
        numeroRadicacion: '',
        corte: '',
        fechaEmision: '',
        fechaCaducidad: '',
        fechaCaducidadPlastico: '',
        fechaActualizacion: '',
        fechaAnulacion: '',
        fechaPerdida: '',
        fechaCancelacion: '',
        cupo: '',
        saldoCupo: '',
        nombreTarjeta: '',
        namebanco: '',
        debitoAutomatico: '',
        ntipocuenta: '',
        numeroCuenta: '',
        productoDiners: '',
        segmento: '',
        numeroImp: '',
        lugarEntrega: '',
        nombreE: '',
        recepcion: '',
        telefono: '',
        direccionEnvio: '',
    });
    const [data, setData] = useState([]);

    useEffect(() => {
        getData();
        getPrcModificaciones();
    }, []);

    function getData() {
        fetch(`${VITAL_CARD_PRC_DETALLE_TARJETA}?numeroTarjeta=${numeroTarjeta}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({
                body,
            }) => {
                const json = JSON.parse(body);
                if (json.detalleTarjeta) {
                    console.log(json.detalleTarjeta);
                    setTarjetaDetalle(json.detalleTarjeta);
                }
            }).finally(() => {
                dispatch(fetchEnd());
            });
    }

    function getPrcModificaciones() {
        fetch(`${VITAL_CARD_PRC_MODIFICACIONES}?numeroTarjeta=${numeroTarjeta}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({
                body,
            }) => {
                const json = JSON.parse(body);
                if (json.modificaciones) {
                    setData(json.modificaciones);
                }
                console.log(json.modificaciones);
            });
    }

    return <>
        <Card>
            <Title title={`Cliente: ${ident} - Tarjeta #${props.id}`} />
        </Card>
        <Card>
            <CardContent>
                <Button
                    style={{ float: 'right', paddingRight: '25px' }}
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<ListIcon />}
                    onClick={() => {
                        if (searchType === 'IDENTIFICACION') {
                            dispatch(setIdentificacionR(ident));
                            dispatch(setNumeroTarjetaR(''));
                        }
                        if (searchType === 'NUMERO_TARJETA') {
                            dispatch(setNumeroTarjetaR(props.id));
                            dispatch(setIdentificacionR(''));
                        }
                        redirect('/process');
                    }}
                > Listar
                </Button>
                <br/>
                <br/>
                <OutlinedDiv label={translate('process.title.cards')}>
                    <Grid container spacing={2}>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.nombreProducto} variant={'filled'} className={classes.textField} size="small" label={translate('process.fields.nombreProducto')}
                                InputProps={{
                                    readOnly: true,
                                    style: { fontSize: 13 },
                                }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.nombreC} variant={'filled'} className={classes.textField} size="small" label={translate('process.fields.nombreC')}
                                InputProps={{
                                    readOnly: true,
                                    style: { fontSize: 13 },
                                }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.tarjetaPrincipal} variant={'filled'} className={classes.textField} size="small" label={translate('process.fields.tarjetaPrincipal')}
                                InputProps={{
                                    readOnly: true,
                                    style: { fontSize: 13 },
                                }}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.nombreCc} variant={'filled'} className={classes.textField} size="small" label={translate('process.fields.nombreCc')}
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.estadoTarjeta} variant={'filled'} className={classes.textField} label={translate('process.fields.estadoTarjeta')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.nomEstadoTarjeta} variant={'filled'} className={classes.textField} label={translate('process.fields.nomEstadoTarjeta')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.ordenP} variant={'filled'} className={classes.textField} label={translate('process.fields.ordenP')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.numeroRadicacion} variant={'filled'} className={classes.textField} label={translate('process.fields.numeroRadicacion')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.corte} variant={'filled'} className={classes.textField} label={translate('process.fields.corte')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.fechaEmision} type='date' variant={'filled'}className={classes.textField} label={translate('process.fields.fechaEmision')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.fechaCaducidad} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaCaducidad')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.fechaCaducidadPlastico} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaCaducidadPlastico')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.fechaActualizacion} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaActualizacion')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.fechaAnulacion} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaAnulacion')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.fechaPerdida} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaPerdida')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.fechaCancelacion} type='date' variant={'filled'} className={classes.textField} label={translate('process.fields.fechaCancelacion')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.cupo} type="number" variant={'filled'} step={1.00} className={classes.textField} label={translate('process.fields.cupo')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.saldoCupo} type="number" variant={'filled'} step={1.00} className={classes.textField} label={translate('process.fields.saldoCupo')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.nombreTarjeta} variant={'filled'} className={classes.textField} label={translate('process.fields.nombreTarjeta')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.namebanco} variant={'filled'} className={classes.textField} label={translate('process.fields.namebanco')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.debitoAutomatico === 'S' ? 'SI' : 'NO'} variant={'filled'} className={classes.textField} label={translate('process.fields.debitoAutomatico')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.ntipocuenta} variant={'filled'} className={classes.textField} label={translate('process.fields.ntipocuenta')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.numeroCuenta} variant={'filled'} className={classes.textField} label={translate('process.fields.numeroCuenta')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.productoDiners} variant={'filled'} className={classes.textField} label={translate('process.fields.productoDiners')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.segmento} variant={'filled'} className={classes.textField} label={translate('process.fields.segmento')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={3}>
                            <TextField value={tarjetaDetalle.numeroImp} variant={'filled'} className={classes.textField} label={translate('process.fields.numeroImp')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                    </Grid>
                </OutlinedDiv>
                <br/>
                <br/>
                <OutlinedDiv label={translate('process.title.address')}>
                    <Grid container spacing={2}>
                        <Grid item xs={6}>
                            <TextField value={ `${tarjetaDetalle.lugarEntrega} ${tarjetaDetalle.nombreE}`} variant={'filled'} className={classes.textField} label={translate('process.fields.lugarEntrega')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={6}>
                            <TextField value={tarjetaDetalle.recepcion} variant={'filled'} className={classes.textField} label={translate('process.fields.recepcion')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={6}>
                            <TextField value={tarjetaDetalle.telefono} variant={'filled'} className={classes.textField} label={translate('process.fields.telefono')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item xs={6}>
                            <TextField value={tarjetaDetalle.direccionEnvio} variant={'filled'} className={classes.textField} label={translate('process.fields.direccionEnvio')} size="small"
                                InputProps={{ readOnly: true, style: { fontSize: 13 } }}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                    </Grid>
                </OutlinedDiv>
                <br/>
                <br/>
                <OutlinedDiv label={translate('process.title.transaction')}>
                    <Grid container spacing={2}>
                        <Grid item md={12} >
                            <ModificacionesProcess data={data}/>
                        </Grid>
                    </Grid>
                </OutlinedDiv>
            </CardContent>
        </Card>
    </>;
};

export default ProcessShow;
