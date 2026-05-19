import * as React from 'react';
import {
    useTranslate,
    useNotify,
    useRedirect, required,
} from 'react-admin';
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
import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/styles';
import {
    //  VITAL_CARD_DATE_RANGE,
    VITAL_CARD_PRC_MONEDAS,
    VITAL_CARD_PRC_BANCOS, VITAL_CARD_GUARDAR_CUENTA, VITAL_CARD_PRC_TIPOS_CUENTA,
} from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '10px',
    },
    margin: theme.spacing(1),
    minWidth: 120,
}));

export const AccountCreate = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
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
    const saveData = {
        codigo: '', cuenta: '', codigoContable: '', empresa: '', tipoCuenta: '', banco: '', moneda: '', mensaje: '', id: '',
    };

    useEffect(() => {
        getMoneyList();
        getBankList();
        getAccountTypeList();
    }, []);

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
            });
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

    const onCancel = () => {
        redirect('/accounts');
    };

    const onSave = () => {
        saveData.cuenta = account;
        saveData.codigoContable = accountingCode;
        saveData.tipoCuenta = accountType;
        saveData.banco = bank;
        saveData.moneda = money;
        saveData.mensaje = message;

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
        <Card className={classes.root}>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item xs={4} md={4} sm={4}>
                        <TextField variant={'filled'} fullWidth validate={required()} value={account} label={translate('accounts.fields.account')} onChange={(event) => setAccount(event.target.value)}/>
                    </Grid>
                    <Grid item xs={4} md={4} sm={4}>
                        <FormControl className={classes.formControl} fullWidth>
                            <InputLabel>{translate('accounts.fields.selectMoney')}</InputLabel>
                            <Select
                                value={money}
                                variant={'filled'}
                                validate={required()}
                                onChange={(event) => setMoney(event.target.value)}>
                                {renderMoneyList()}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={4} md={4} sm={4}>
                        <FormControl className={classes.formControl} fullWidth>
                            <InputLabel>{translate('accounts.fields.selectAccount')}</InputLabel>
                            <Select
                                value={bank}
                                variant={'filled'}
                                validate={required()}
                                onChange={(event) => setBank(event.target.value)}>
                                {renderBankList()}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={4} md={4} sm={4}>
                        <FormControl className={classes.formControl} fullWidth>
                            <InputLabel>{translate('accounts.fields.selectAccountType')}</InputLabel>
                            <Select
                                value={accountType}
                                variant={'filled'}
                                validate={required()}
                                onChange={(event) => setAccountType(event.target.value)}>
                                {renderAccountTypeList()}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={4} md={4} sm={4}>
                        <TextField fullWidth variant={'filled'} value={accountingCode} validate={required()} label={translate('accounts.fields.accountingCode')} onChange={(event) => setAccountingCode(event.target.value)}/>
                    </Grid>
                    <Grid item xs={4} md={4} sm={4}>
                        <TextField fullWidth variant={'filled'} value={message} validate={required()} label={translate('accounts.fields.message')} onChange={(event) => setMessage(event.target.value)}/>
                    </Grid>
                </Grid>
                <CardActions>
                    <Grid container spacing={2}>
                        <Grid item md={4} xs={4} sm={4}>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={() => onSave()}
                                fullWidth>
                                {translate('accounts.actions.create')}
                            </Button>
                        </Grid>
                        <Grid item md={4} xs={4} sm={4}>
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
    </>;
};

export default AccountCreate;
