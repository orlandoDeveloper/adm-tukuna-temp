import * as React from 'react';
import {
    useTranslate,
    useNotify,
    useRedirect,
    useEditController, fetchEnd, SimpleForm, Edit, TextInput,
} from 'react-admin';
import {
    Button,
    Card, CardActions, CardContent, FormControl, Grid, InputLabel, MenuItem, Select, TextField,
} from '@material-ui/core';
import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/styles';
import { useDispatch } from 'react-redux';
import {
    VITAL_CARD_PRC_MONEDAS,
    VITAL_CARD_PRC_BANCOS, VITAL_CARD_GUARDAR_CUENTA, VITAL_CARD_PRC_TIPOS_CUENTA,
} from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';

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
        margin: theme.spacing(1),
        width: '100%',
    },
}));

export const AccountEdit = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
    const dispatch = useDispatch();

    const classes = useStyles();
    const [account, setAccount] = useState('');
    const [money, setMoney] = useState('');
    const [bank, setBank] = useState('');
    const [accountType, setAccountType] = useState('');
    const [accountingCode, setAccountingCode] = useState('');
    const [message, setMessage] = useState('');
    const [moneyList, setMoneyList] = useState([]);
    const [bankList, setBankList] = useState([]);
    const [accountTypeList, setAccountTypeList] = useState([]);

    const notify = useNotify();
    const redirect = useRedirect();

    const { record } = useEditController(props);
    const saveData = {
        codigo: '', cuenta: '', codigoContable: '', empresa: '', tipoCuenta: '', banco: '', moneda: '', mensaje: '', id: '',
    };

    useEffect(() => {
        console.log({ record });
        setData();
        getMoneyList();
        getBankList();
        getAccountTypeList();
    }, [props]);

    async function getMoneyList() {
        fetch(`${VITAL_CARD_PRC_MONEDAS}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                setMoneyList(json.monedas);
            }).finally(() => {
                dispatch(fetchEnd());
            });
    }

    async function getBankList() {
        fetch(`${VITAL_CARD_PRC_BANCOS}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                setBankList(json.bancos);
            }).finally(() => {
                dispatch(fetchEnd());
            });
    }

    async function getAccountTypeList() {
        fetch(`${VITAL_CARD_PRC_TIPOS_CUENTA}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                setAccountTypeList(json.tiposCuenta);
            }).finally(() => {
                dispatch(fetchEnd());
            });
    }

    async function setData() {
        if (record) {
            setAccount(record.cuenta);
            setMoney(record.moneda);
            setBank(record.banco);
            setAccountType(record.tipoCuenta);
            setAccountingCode(record.codigoContable);
            setMessage(record.mensaje);
        } else {
            redirect('/accounts');
        }
    }

    function renderMoneyList() {
        return moneyList.map((dt, i) => (
            <MenuItem
                value={dt.id}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    function renderBankList() {
        return bankList.map((dt, i) => (
            <MenuItem
                value={dt.id}
                key={i}
                name={dt.nombre}
            >
                {dt.nombre}
            </MenuItem>
        ));
    }

    function renderAccountTypeList() {
        return accountTypeList.map((dt, i) => (
            <MenuItem
                value={dt.id}
                key={i}
                name={dt.descripcion}
            >
                {dt.descripcion}
            </MenuItem>
        ));
    }

    const onCancel = (e) => {
        redirect('/accounts');
    };

    const onEdit = (e) => {
        saveData.codigo = record.codigo;
        saveData.cuenta = account;
        saveData.codigoContable = accountingCode;
        saveData.tipoCuenta = accountType;
        saveData.empresa = record.empresa;
        saveData.banco = bank;
        saveData.moneda = money;
        saveData.mensaje = message;
        saveData.id = record.id;

        if (!account || !accountingCode || !accountType || !bank || !money) {
            notify(translate('vales.messages.fieldsNull'), notifyLevel.ERROR);
            return;
        }

        const cuenta = { cuenta: saveData };

        fetch(`${VITAL_CARD_GUARDAR_CUENTA}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(cuenta),
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                notify(translate(`accounts.${json.excepcion.id}`), notifyLevel.INFO);
                redirect('/accounts');
            });
    };

    return <>
        {accountTypeList.length > 0 && bankList.length > 0 && moneyList.length > 0
            ? <Card className={classes.root}>
                <CardContent>
                    <Grid container spacing={2}>
                        <Grid item xs={4}>
                            <FormControl className={classes.formControl}>
                                <TextField value={account} label={translate('accounts.fields.account')} onChange={(event) => setAccount(event.target.value)}/>
                            </FormControl>
                        </Grid>
                        <Grid item xs={4}>
                            <FormControl className={classes.formControl}>
                                <InputLabel>{translate('accounts.fields.selectMoney')}</InputLabel>
                                <Select
                                    value={money}
                                    required
                                    onChange={(event) => setMoney(event.target.value)}>
                                    {renderMoneyList()}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={4}>
                            <FormControl className={classes.formControl}>
                                <TextField value={bankList.find((element) => element.id === bank)?.nombre} disabled={true} label={translate('accounts.fields.bank')}/>
                            </FormControl>
                        </Grid>
                        <Grid item xs={4}>
                            <FormControl className={classes.formControl}>
                                <InputLabel>{translate('accounts.fields.selectAccountType')}</InputLabel>
                                <Select
                                    value={accountType}
                                    required
                                    onChange={(event) => setAccountType(event.target.value)}>
                                    {renderAccountTypeList()}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={4}>
                            <FormControl className={classes.formControl}>
                                <TextField value={accountingCode} label={translate('accounts.fields.accountingCode')} onChange={(event) => setAccountingCode(event.target.value)}/>
                            </FormControl>
                        </Grid>
                        <Grid item xs={4}>
                            <FormControl className={classes.formControl}>
                                <TextField value={message} label={translate('accounts.fields.message')} onChange={(event) => setMessage(event.target.value)}/>
                            </FormControl>
                        </Grid>
                    </Grid>
                    <CardActions>
                        <Grid container spacing={2}>
                            <Grid item md={4}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={() => onEdit()}
                                    fullWidth>
                                    {translate('accounts.actions.edit')}
                                </Button>
                            </Grid>
                            <Grid item md={4}>
                                <Button
                                    variant="contained"
                                    onClick={() => onCancel()}
                                    fullWidth>
                                    {translate('accounts.actions.cancel')}
                                </Button>
                            </Grid>
                        </Grid>
                    </CardActions>
                </CardContent>
            </Card>
            : <Card className={classes.root}>
                <CardContent>
                    <p>Cargando...</p>
                </CardContent>
            </Card>
        }

    </>;
};

export default AccountEdit;
