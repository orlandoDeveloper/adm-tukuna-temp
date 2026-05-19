import React, { useEffect, useState } from 'react';
import {
    FormDataConsumer,
    Notification, useTranslate, useLogin, useNotify, SimpleForm, SelectInput, required, fetchEnd,
} from 'react-admin';

import PropTypes from 'prop-types';
import { Field, Form } from 'react-final-form';
import { useDispatch } from 'react-redux';
import Avatar from '@material-ui/core/Avatar';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardActions from '@material-ui/core/CardActions';
import CircularProgress from '@material-ui/core/CircularProgress';
import TextField from '@material-ui/core/TextField';
import { createMuiTheme, makeStyles } from '@material-ui/core/styles';
import { ThemeProvider } from '@material-ui/styles';
import LockIcon from '@material-ui/icons/Lock';

import { useHistory } from 'react-router-dom';
import { lightTheme } from './themes';

import LogoFooter from '../images/logoFooter.png';
import { setSelectDataBase } from '../configuration/DataBaseSelectedSlice';
import { VITAL_CARD_ADMIN_PAGES } from '../api-router/api-router';
import { setAllowedPages } from './MenuSlice';
import { API_URL, getPayLoadFromJWT, notifyLevel } from '../configuration/commons';

const useStyles = makeStyles((theme) => ({
    main: {
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'flex-start',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
    },
    card: {
        minWidth: 300,
        marginTop: '6em',
    },
    avatar: {
        margin: '1em',
        display: 'flex',
        justifyContent: 'center',
    },
    icon: {
        backgroundColor: theme.palette.secondary.main,
    },
    hint: {
        marginTop: '1em',
        display: 'flex',
        justifyContent: 'center',
        color: theme.palette.grey[500],
    },
    form: {
        padding: '0 1em 1em 1em',
    },
    input: {
        marginTop: '1em',
    },
    actions: {
        padding: '0 1em 1em 1em',
    },
}));

const renderInput = ({
    meta: { touched, error } = {},
    input: { ...inputProps },
    ...props
}) => (
    <TextField
        error={!!(touched && error)}
        helperText={touched && error}
        {...inputProps}
        {...props}
        fullWidth
    />
);
const names = [
    'Oliver Hansen',
    'Van Henry',
    'April Tucker',
    'Ralph Hubbard',
    'Omar Alexander',
    'Carlos Abbott',
    'Miriam Wagner',
    'Bradley Wilkerson',
    'Virginia Andrews',
    'Kelly Snyder',
];
const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
    PaperProps: {
        style: {
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
            width: 250,
        },
    },
};

const Login = ({ location }) => {
    const [loading, setLoading] = useState(false);
    const [dataBase, setDataBase] = useState([]);
    const [visible, setVisible] = useState(false);
    const [claimsdb, setClaimsdb] = useState('');
    const [personName, setPersonName] = useState([]);
    const translate = useTranslate();
    const classes = useStyles();
    const history = useHistory();
    const notify = useNotify();
    const dispatch = useDispatch();
    const login = useLogin();

    useEffect(() => {
        fetch(`${API_URL}/provider/list`, {
            method: 'get',
        }).then((response) => response.json())
            .then((res) => { setDataBase(res.providers); setVisible(true); });
    }, []);

    const handleSubmit = (auth) => {
        localStorage.removeItem('ldapResponseText');
        if (claimsdb) {
            const database = dataBase.filter((db) => db.id === claimsdb);
            auth.claims = {};
            auth.claims.prv = claimsdb;
            const data = JSON.stringify(auth);
            setLoading(true);
            login(auth, location.state ? location.state.nextPathname : '/')
                .then(() => {
                    setLoading(true);
                })
                .catch((error) => {
                    console.log({ error });
                    setLoading(false);
                    notify(error.message === '' ? 'Tiempo de Espera en LDAP' : translate(`login.${error.message}`), 'warning');
                    /* notify(
                        // eslint-disable-next-line no-nested-ternary
                        typeof error === 'string'
                            ? error
                            : typeof error === 'undefined' || !error.message
                                ? 'ra.auth.sign_in_error'
                                : error.message,
                        'warning',
                    ); */
                });
        } else {
            notify('Seleccione un ambiente....!', 'error');
        }
    };

    const validate = (values) => {
        const errors = {};
        if (!values.username) {
            errors.username = translate('ra.validation.required');
        }
        if (!values.password) {
            errors.password = translate('ra.validation.required');
        }
        return errors;
    };

    function getStyles(name, personName, theme) {
        return {
            fontWeight:
                personName.indexOf(name) === -1
                    ? theme.typography.fontWeightRegular
                    : theme.typography.fontWeightMedium,
        };
    }

    return (
        <Form
            onSubmit={handleSubmit}
            validate={validate}
            render={({ handleSubmit }) => (

                <form onSubmit={handleSubmit} noValidate>

                    <div className={classes.main}>
                        <Card className={classes.card}>
                            <div className={classes.avatar}>
                                <Avatar className={classes.icon}>
                                    <LockIcon />
                                </Avatar>
                            </div>
                            <div className={classes.hint}>

                            </div>
                            <div className={classes.form}>
                                <div className={classes.input}>
                                    <Field
                                        autoFocus
                                        name="username"
                                        component={renderInput}
                                        autoComplete='enabled'
                                        label={translate('ra.auth.username')}
                                        disabled={loading}
                                    />
                                </div>
                                <div className={classes.input}>
                                    <Field
                                        name="password"
                                        autoComplete='enabled'
                                        component={renderInput}
                                        label={translate('ra.auth.password')}
                                        type="password"
                                        disabled={loading}
                                    />
                                </div>
                                <div>
                                    <SimpleForm toolbar={null} >
                                        <FormDataConsumer form="a-form" source="a-field">
                                            {({ formData, ...rest }) => {
                                                setClaimsdb(formData.id);
                                                return (
                                                    <SelectInput label="Ambiente" name="id" source="name" choices={dataBase} validate={required()} fullWidth={true}
                                                        inputProps={{
                                                            onChange: (event, element) => {
                                                                localStorage.setItem('database', element.props.children);
                                                            },
                                                        }} />
                                                );
                                            }}
                                        </FormDataConsumer>
                                    </SimpleForm>
                                </div>
                            </div>
                            <CardActions className={classes.actions}>
                                <Button
                                    variant="contained"
                                    type="submit"
                                    color="primary"
                                    disabled={loading}
                                    className={classes.button}
                                    fullWidth
                                >
                                    {loading && (
                                        <CircularProgress
                                            size={25}
                                            thickness={2}
                                        />
                                    )}
                                    {translate('ra.auth.sign_in')}
                                </Button>

                            </CardActions>
                            <img src={LogoFooter} alt="Logo" />
                        </Card>
                        <Notification />
                    </div>
                </form>
            )}
        />
    );
};

Login.propTypes = {
    authProvider: PropTypes.func,
    previousRoute: PropTypes.string,
};

// We need to put the ThemeProvider decoration in another component
// Because otherwise the useStyles() hook used in Login won't get
// the right theme
const LoginWithTheme = (props) => (
    <ThemeProvider theme={createMuiTheme(lightTheme)}>
        <Login {...props} />
    </ThemeProvider>
);

export default LoginWithTheme;
