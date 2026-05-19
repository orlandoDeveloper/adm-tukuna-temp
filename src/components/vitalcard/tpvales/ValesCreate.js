import * as React from 'react';
import {
    useTranslate,
    useNotify,
    useRedirect,
} from 'react-admin';
import {
    Button,
    Card, CardActions, CardContent, FormControl, Grid, TextField, Checkbox, FormControlLabel,
} from '@material-ui/core';
import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/styles';
import { VITAL_CARD_PRC_GUARDAR_TIPOS_VALES } from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
    },
    textField: {
        marginLeft: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    formControl: {
        margin: theme.spacing(1),
        width: '100%',
    },
    checkBox: {
        margin: theme.spacing(1),
        width: '100%',
        marginTop: '20px',
    },
}));

export const ValesCreate = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
    const classes = useStyles();
    const [description, setDescription] = useState('');
    const [valuePerMonth, setValuePerMonth] = useState('');
    const [roleConcept, setRoleConcept] = useState('');

    const notify = useNotify();
    const redirect = useRedirect();

    const saveData = {
        descripcion: '', valorXMes: '', conceptoRol: '',
    };

    useEffect(() => {

    }, []);

    const onCancel = () => {
        redirect('/vales');
    };
    const onSave = () => {
        saveData.descripcion = description;
        saveData.conceptoRol = roleConcept;
        if (valuePerMonth) {
            saveData.valorXMes = 'S';
        } else {
            saveData.valorXMes = 'N';
        }
        const tipoVale = { tipoVale: saveData };

        if (!description && !valuePerMonth && !roleConcept) {
            notify(translate('vales.messages.fieldsNull'), notifyLevel.INFO);
            return;
        }

        fetch(`${VITAL_CARD_PRC_GUARDAR_TIPOS_VALES}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(tipoVale),
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                console.log(json);
                notify(translate(`vales.${json.excepcion.id}`), notifyLevel.INFO);
                redirect('/vales');
            });
    };

    return <>
        <Card className={classes.root}>
            <CardContent>
                <Grid container spacing={2}>
                    <Grid item xs={4}>
                        <FormControl className={classes.formControl}>
                            <TextField variant={'filled'} value={description} required label={translate('vales.fields.description')} onChange={(event) => setDescription(event.target.value)}/>
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl className={classes.formControl}>
                            <TextField variant={'filled'} value={roleConcept} required label={translate('vales.fields.roleConcept')} onChange={(event) => setRoleConcept(event.target.value)}/>
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControlLabel className={classes.checkBox}
                            control={
                                <Checkbox
                                    checked={valuePerMonth}
                                    onChange={(event) => setValuePerMonth(event.target.checked)}
                                    required
                                    inputProps={{ 'aria-label': 'primary checkbox' }}
                                />
                            }
                            label={translate('vales.fields.valuePerMonth')}
                        />
                    </Grid>
                </Grid>
                <CardActions>
                    <Grid container spacing={2}>
                        <Grid item md={4}>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={() => onSave()}
                                fullWidth>
                                {translate('vales.actions.create')}
                            </Button>
                        </Grid>
                        <Grid item md={4}>
                            <Button
                                variant="contained"
                                onClick={() => onCancel()}
                                fullWidth>
                                {translate('vales.actions.cancel')}
                            </Button>
                        </Grid>
                    </Grid>
                </CardActions>
            </CardContent>
        </Card>
    </>;
};

export default ValesCreate;
