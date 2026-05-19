import * as React from 'react';
import {
    useTranslate,
    useNotify,
    useRefresh,
    useRedirect,
    useEditController,
    fetchEnd,
    useShowController,
    useResourceContext,
    useRecordContext,
    Edit,
    TopToolbar,
    ListButton,
    SimpleForm, Toolbar, SaveButton,
} from 'react-admin';
import {
    Button,
    Card, CardActions, CardContent, FormControl, Grid, TextField, Checkbox, FormControlLabel,
} from '@material-ui/core';
import { useEffect, useState } from 'react';
import { makeStyles } from '@material-ui/styles';
import { useDispatch } from 'react-redux';
import CircularProgress from '@material-ui/core/CircularProgress';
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

const ValesEdit = (props) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const translate = useTranslate();
    const classes = useStyles();
    const [description, setDescription] = useState('');
    const [valuePerMonth, setValuePerMonth] = useState('');
    const [roleConcept, setRoleConcept] = useState('');

    const [isLoadingGenerate, setIsLoadingGenerate] = useState(false);

    const notify = useNotify();
    // const redirect = useRedirect();
    // const refresh = useRefresh();
    const dispatch = useDispatch();

    // const { record } = useEditController(props);

    const saveData = {
        codigo: 0, descripcion: '', fechaRegistro: '', usuario: '', valorXMes: '', conceptoRol: '', id: '',
    };

    useEffect(() => {
        console.log({ props });
        // setData();
        // dispatch(fetchEnd());
    }, []);

    /* function setData() {
        if (record) {
            setDescription(record.descripcion);
            setRoleConcept(record.conceptoRol);
            if (record.valorXMes === 'S') {
                setValuePerMonth(true);
            } else if (record.valorXMes === 'N') {
                setValuePerMonth(false);
            }
        } else {
            redirect('/vales');
            refresh();
        }
    } */

    /* const onCancel = () => {
        redirect('/vales');
    }; */

    const onSave = () => {
        saveData.codigo = record.codigo;
        saveData.descripcion = description;
        saveData.fechaRegistro = record.fechaRegistro;
        saveData.usuario = record.usuario;
        saveData.conceptoRol = roleConcept;
        if (valuePerMonth) {
            saveData.valorXMes = 'S';
        } else {
            saveData.valorXMes = 'N';
        }
        saveData.id = record.id;
        const tipoVale = { tipoVale: saveData };

        if (!description && !valuePerMonth && !roleConcept) {
            notify(translate(`vales.${json.excepcion.id}`), notifyLevel.INFO);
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
                notify(translate(`vales.${json.excepcion.id}`), notifyLevel.INFO);
                redirect('/vales');
            }).finally(() => {
                dispatch(fetchEnd());
            });
    };

    const EditActions = ({ basePath }) => (
        <TopToolbar>
            <ListButton basePath={basePath} />
        </TopToolbar>
    );

    const EditToolbar = (props) => (
        <Toolbar {...props} >
            <SaveButton disabled={isLoadingGenerate} startIcon={isLoadingGenerate ? <CircularProgress size={'20px'}/> : null}/>
        </Toolbar>
    );

    return (
        <Card className={classes.root}>
            <CardContent>
                <Edit {...props} actions={<EditActions />} title={translate('telephony.telephonyProvider.edit')}>
                    <SimpleForm redirect={false} save={onSave} toolbar={<EditToolbar />} >

                    </SimpleForm>
                </Edit>
                {/* <Grid container spacing={2}> */}
                {/*    <Grid item xs={4}> */}
                {/*        <FormControl className={classes.formControl}> */}
                {/*            <TextField variant={'filled'} value={description} required label={translate('vales.fields.description')} onChange={(event) => setDescription(event.target.value)}/> */}
                {/*        </FormControl> */}
                {/*    </Grid> */}
                {/*    <Grid item xs={4}> */}
                {/*        <FormControl className={classes.formControl}> */}
                {/*            <TextField variant={'filled'} value={roleConcept} required */}
                {/*                type="number" */}
                {/*                label={translate('vales.fields.roleConcept')} */}
                {/*                onChange={(event) => setRoleConcept(event.target.value)} */}
                {/*            /> */}
                {/*        </FormControl> */}
                {/*    </Grid> */}
                {/*    <Grid item xs={4}> */}
                {/*        <FormControlLabel className={classes.checkBox} */}
                {/*            control={ */}
                {/*                <Checkbox */}
                {/*                    checked={valuePerMonth} */}
                {/*                    onChange={(event) => setValuePerMonth(event.target.checked)} */}
                {/*                    required */}
                {/*                    inputProps={{ 'aria-label': 'primary checkbox' }} */}
                {/*                /> */}
                {/*            } */}
                {/*            label={translate('vales.fields.valuePerMonth')} */}
                {/*        /> */}
                {/*    </Grid> */}
                {/* </Grid> */}
                {/* <CardActions> */}
                {/*    <Grid container spacing={2}> */}
                {/*        <Grid item md={4}> */}
                {/*            <Button */}
                {/*                variant="contained" */}
                {/*                color="primary" */}
                {/*                onClick={() => onSave()} */}
                {/*                fullWidth> */}
                {/*                {translate('vales.actions.edit')} */}
                {/*            </Button> */}
                {/*        </Grid> */}
                {/*        <Grid item md={4}> */}
                {/*            <Button */}
                {/*                variant="contained" */}
                {/*                onClick={() => onCancel()} */}
                {/*                fullWidth> */}
                {/*                {translate('vales.actions.cancel')} */}
                {/*            </Button> */}
                {/*        </Grid> */}
                {/*    </Grid> */}

                {/* </CardActions> */}
            </CardContent>
        </Card>
    );
};

export default ValesEdit;
