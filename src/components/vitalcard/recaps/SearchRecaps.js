import * as React from 'react';
import {
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    CircularProgress, MenuItem, Select, FormControl, InputLabel,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/styles';
import { useTranslate } from 'react-admin';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import moment from 'moment';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import simpleGet from '../../../services/simpleGet';
import paramsExtension from '../../../tools/paramsExtension';
import { VITAL_CARD_BARRIDO_RECAPS_FORMAS_PAGO } from '../../../api-router/api-router';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '10px',
    },
    textField: {
        marginLeft: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    formControl: {
        minWidth: 120,
        width: '100%',
    },
    circularProgress: {
        marginLeft: '5px',
    },
}));

const SearchRecaps = ({
    onSearch, onReport, loadingA, loadingB, page, setPage, perPage, setPerPage, total,
}) => {
    const translate = useTranslate();
    const dispatch = useDispatch();
    const classes = useStyles();

    const [dateInit, setDateInit] = useState(moment().format('YYYY-MM-DD'));
    const [dateEnd, setDateEnd] = useState(moment().format('YYYY-MM-DD'));
    const [formaPago, setFormaPago] = useState(null);
    const [formaPagoList, setFormaPagoList] = useState([]);
    const [auxFormaPagoList, setAuxFormaPagoList] = useState([]);

    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    const [isValidateDate, setIsValidateDate] = useState(false);
    const [state, setState] = useState({
        name: null,
        dateError: null,
    });

    useEffect(() => {
        onSearch(idSucursal, dateInit, dateEnd, formaPago, formaPagoList);
    }, [page, perPage]);

    useEffect(() => {
        getFormasPago();
    }, []);

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    const getFormasPago = () => {
        const param = { };
        simpleGet(paramsExtension(VITAL_CARD_BARRIDO_RECAPS_FORMAS_PAGO, param)).then((response) => {
            if (response.formasPago) {
                response.formasPago.forEach((element) => {
                    if (element.formaPago === null) {
                        element.formaPago = 'T';
                    }
                });
                setFormaPagoList(response.formasPago);
            }
        });
    };

    function renderTipoFactura() {
        return formaPagoList.map((dt, i) => (
            <MenuItem
                label={translate('recaps.fields.formaPago')}
                value={dt.formaPago}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    useEffect(() => (() => {
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }), []);

    return (
        <>
            <DialogBranchCompany onLoadFarmacys={() => dispatch(setShowModalEmpreSucur(false))} />
            <Card className={classes.root}>
                <CardContent>
                    <Grid container spacing={2}>
                        <Grid item md={4} xs={4}>
                            <TextField
                                label={translate('recaps.fields.dateInit')}
                                value={dateInit}
                                required
                                variant="filled"
                                fullWidth
                                size={'small'}
                                inputProps={{
                                    max: dateEnd,
                                }}
                                // onChange={(event) => setDateInit(event.target.value)}
                                onChange={(e) => {
                                    if (moment(e.target.value).isValid()) {
                                        setDateInit(e.target.value);
                                        setState({ dateError: null });
                                        setIsValidateDate(false);
                                    } else {
                                        setIsValidateDate(true);
                                        setState({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                    }
                                }}
                                type="date"
                                className={classes.textField}
                                InputLabelProps={{ shrink: true }}
                                {...{ ...(state.dateError ? state.dateError : {}) }}
                            />
                        </Grid>
                        <Grid item md={4} xs={4}>
                            <TextField
                                label={translate('recaps.fields.dateEnd')}
                                value={dateEnd}
                                required
                                variant="filled"
                                inputProps={{
                                    max: moment().format('YYYY-MM-DD'),
                                    min: dateInit,
                                }}
                                fullWidth
                                size={'small'}
                                disabled={isValidateDate}
                                onChange={(event) => setDateEnd(event.target.value)}
                                type="date"
                                className={classes.textField}
                                InputLabelProps={{ shrink: true }}/>
                        </Grid>
                        <Grid item md={4} xs={4}>
                            <FormControl className={classes.formControl} size={'small'} >
                                <InputLabel htmlFor="sc">{translate('recaps.fields.formaPago')}</InputLabel>
                                <Select
                                    labelId="demo-simple-select-label"
                                    id="sc"
                                    value={formaPago}
                                    variant="filled"
                                    fullWidth
                                    size={'small'}
                                    required
                                    InputLabelProps={{ shrink: true }}
                                    onChange={(event) => {
                                        setFormaPago(event.target.value);
                                        setAuxFormaPagoList([]);
                                    }}
                                >
                                    { renderTipoFactura()}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item md={3} xs={3}>
                            <Button
                                variant="contained"
                                color="primary"
                                size={'large'}
                                disabled={loadingA}
                                onClick={() => {
                                    onSearch(idSucursal, dateInit, dateEnd, formaPago, formaPagoList);
                                }}
                                fullWidth>
                                { loadingA ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('recaps.fields.search')}
                            </Button>
                        </Grid>
                        <Grid item md={3} xs={3}>
                            <Button
                                variant="contained"
                                color="primary"
                                size={'large'}
                                disabled={loadingB}
                                onClick={() => {
                                    onReport(idSucursal, dateInit, dateEnd, formaPago, formaPagoList);
                                }}
                                fullWidth>
                                { loadingB ? <CircularProgress className={classes.circularProgress} color="inherit" size={25} /> : translate('recaps.fields.archivo')}
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </>
    );
};

export default SearchRecaps;
