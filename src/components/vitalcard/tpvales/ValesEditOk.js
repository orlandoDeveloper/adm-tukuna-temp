import React, { useEffect, useState } from 'react';
import {
    Card, CardContent, Checkbox, FormControlLabel, Grid,
} from '@material-ui/core';
import {
    SimpleForm,
    Edit,
    TextInput,
    TopToolbar,
    ListButton,
    Toolbar,
    SaveButton,
    NumberInput,
    useEditController, useNotify, fetchEnd, useRedirect, useTranslate,
} from 'react-admin';
import CircularProgress from '@material-ui/core/CircularProgress';
import { useField } from 'react-final-form';
import { VITAL_CARD_PRC_GUARDAR_TIPOS_VALES } from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';

const ValesEditOk = (props) => {
    const notify = useNotify();
    const redirect = useRedirect();
    const translate = useTranslate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [valuePerMonth, setValuePerMonth] = useState(undefined);
    const [isLoadingGenerate, setIsLoadingGenerate] = useState(false);

    const { record } = useEditController(props);

    useEffect(() => {
        // eslint-disable-next-line no-console
        console.log({ props });
        // setData();
        // dispatch(fetchEnd());
    }, [props]);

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

    const onSave = (props) => {
        const params = {};
        params.tipoVale = props;
        params.tipoVale.valorXMes = !valuePerMonth ? 'N' : 'S';
        console.log(params);
        /* saveData.codigo = record.codigo;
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

        if (!description && !valuePerMonth && !roleConcept) {
            notify(translate(`vales.${json.excepcion.id}`), notifyLevel.INFO);
            return;
        } */
        setIsLoadingGenerate(true);
        fetch(`${VITAL_CARD_PRC_GUARDAR_TIPOS_VALES}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(params),
        })
            .then((response) => response.text().then((text) => ({
                body: text,
            })))
            .then(({ body }) => {
                const json = JSON.parse(body);
                notify(translate(`vales.${json.excepcion.id}`), notifyLevel.INFO);
                redirect('/vales');
            }).finally(() => {
                setIsLoadingGenerate(false);
                fetchEnd();
            });
    };

    const BooleanRender = ({ source, record }) => {
        const { input, meta } = useField(source);
        return <FormControlLabel
            control={
                <Checkbox
                    value={valuePerMonth}
                    checked={input.value !== 'N' || valuePerMonth}
                    required
                    onChange={(e) => {
                        console.log(e.target.checked);
                        setValuePerMonth(e.target.checked);
                    }}
                    inputProps={{ 'aria-label': 'primary checkbox' }}
                />
            }
            label="Valor X Mes"
        />;
    };
    return (
        <Card>
            <CardContent>
                <Edit {...props} actions={<EditActions />} title={'Cuentas Contables'}>
                    <SimpleForm redirect={false} save={onSave} toolbar={<EditToolbar />} >
                        <Grid container fullWidth spacing={3}>
                            <Grid item sm={4}>
                                <TextInput
                                    label="Descripcion"
                                    source="descripcion"
                                    // validate={selectNivel.level === 3 ? [required()] : []}
                                    fullWidth={true}/>
                            </Grid>
                            <Grid item sm={4}>
                                <NumberInput
                                    label="Concepto Rol"
                                    source="conceptoRol"
                                    // validate={selectNivel.level === 3 ? [required()] : []}
                                    fullWidth={true}/>
                            </Grid>
                            <Grid item sm={4}>
                                <BooleanRender source="valorXMes"/>

                            </Grid>
                        </Grid>
                    </SimpleForm>
                </Edit>
            </CardContent>
        </Card>
    );
};

export default ValesEditOk;
