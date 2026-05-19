import * as React from 'react';
import {
    Button,
    Card,
    CardActions,
    CardContent,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    TextField,
} from '@material-ui/core';

import { makeStyles } from '@material-ui/styles';
import { useEffect, useState } from 'react';
import { useTranslate } from 'react-admin';
import { useDispatch, useSelector } from 'react-redux';
import { VITAL_CARD_SUCURSALES } from '../../../api-router/api-router';
import { setIdentificacionR, setNumeroTarjetaR } from './ProcessShowSlice';

const SearchProcess = ({ onSearch, defaultFilter }) => {
    console.log('defaultFilter', defaultFilter);
    const translate = useTranslate();
    const dispatch = useDispatch();
    const [id, setId] = useState('');
    const [cardNumber, setCardNumber] = useState('');
    const [uniqueNumber, setUniqueNumber] = useState('');
    const [surname, setSurname] = useState('');
    const [secondSurname, setSecondSurname] = useState('');
    const [firstname, setFirstname] = useState('');

    const identificacion = useSelector((state) => state.returnParamShow.identificacionR);
    const numeroTarjeta = useSelector((state) => state.returnParamShow.numeroTarjetaR);
    const searchType = useSelector((state) => state.returnParamShow.type);

    useEffect(() => {
        if (searchType === 'IDENTIFICACION') {
            setId(identificacion);
        } else if (searchType === 'NUMERO_TARJETA') {
            setCardNumber(numeroTarjeta);
        }
    }, []);

    /* useEffect(() => {
        console.log('');
        return () => {
            dispatch(setIdentificacionR(''));
            dispatch(setNumeroTarjetaR(''));
        };
    }, [identificacion, numeroTarjeta]); */

    useEffect(() => {
        onSearch(id, cardNumber, uniqueNumber, surname, secondSurname, firstname);
    }, [id, cardNumber, uniqueNumber, surname, secondSurname, firstname]);

    return <>
        <Grid container spacing={2}>
            <Grid item md={2}>
                <TextField
                    label={translate('process.fields.cardNumber')}
                    value={cardNumber}
                    fullWidth
                    variant="filled"
                    defaultValue={defaultFilter.numeroTarjeta}
                    onChange={(event) => {
                        setCardNumber(event.target.value);
                    }}
                    type="text"
                />
            </Grid>
            <Grid item md={2}>
                <TextField
                    label={translate('process.fields.id')}
                    value={id}
                    fullWidth
                    defaultValue={defaultFilter.identificacion}
                    variant="filled"
                    onChange={(event) => {
                        setId(event.target.value);
                    }}
                    type="text"
                />
            </Grid>
            {/* <Grid item md={4}> */}
            {/*    <TextField */}
            {/*        label={translate('process.fields.uniqueNumber')} */}
            {/*        value={uniqueNumber} */}
            {/*        fullWidth */}
            {/*        onChange={(event) => setUniqueNumber(event.target.value)} */}
            {/*        type="text" */}
            {/*        InputLabelProps={{ shrink: true }} */}
            {/*    /> */}
            {/* </Grid> */}
            {/* <Grid item md={4}> */}
            {/*    <TextField */}
            {/*        label={translate('process.fields.surname')} */}
            {/*        value={surname} */}
            {/*        fullWidth */}
            {/*        onChange={(event) => setSurname(event.target.value)} */}
            {/*        type="text" */}
            {/*        InputLabelProps={{ shrink: true }} */}
            {/*    /> */}
            {/* </Grid> */}
            {/* <Grid item md={4}> */}
            {/*    <TextField */}
            {/*        label={translate('process.fields.secondSurname')} */}
            {/*        value={secondSurname} */}
            {/*        fullWidth */}
            {/*        onChange={(event) => setSecondSurname(event.target.value)} */}
            {/*        type="text" */}
            {/*        InputLabelProps={{ shrink: true }} */}
            {/*    /> */}
            {/* </Grid> */}
            {/* <Grid item md={4}> */}
            {/*    <TextField */}
            {/*        label={translate('process.fields.firstname')} */}
            {/*        value={firstname} */}
            {/*        fullWidth */}
            {/*        onChange={(event) => setFirstname(event.target.value)} */}
            {/*        type="text" */}
            {/*        InputLabelProps={{ shrink: true }} */}
            {/*    /> */}
            {/* </Grid> */}
        </Grid>

    </>;
};

export default SearchProcess;
