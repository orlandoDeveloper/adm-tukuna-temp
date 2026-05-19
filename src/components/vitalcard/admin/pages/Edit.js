import React, { useEffect, useState } from 'react';

import {
    Edit, SimpleForm, useTranslate, TextInput, required, useNotify, useRedirect, TopToolbar,
    ListButton, Toolbar, SaveButton, BooleanInput, fetchCancel, fetchEnd, useShowController, SelectInput,
} from 'react-admin';
import {
    Card, CardContent, TextField,
} from '@material-ui/core';
import CircularProgress from '@material-ui/core/CircularProgress';
import Grid from '@material-ui/core/Grid';
import { Autocomplete } from '@material-ui/lab';
import DataProvider from '../../../../providers/dataProvider';
import simpleGet from '../../../../services/simpleGet';
import paramsExtension from '../../../../tools/paramsExtension';
import { VITAL_CARD_ADMIN_MENUOPTION_NIVEL } from '../../../../api-router/api-router';

const EditPage = (props) => {
    const { record } = useShowController(props);
    const translate = useTranslate();
    const notify = useNotify();
    const redirect = useRedirect();
    const [isLoadingGenerate, setIsLoadingGenerate] = useState(false);
    const [isValidate, setIsValidate] = useState(true);
    const [selectNivel, setSelectNivel] = useState(null);
    const [providerData, setProviderData] = useState([]);

    useEffect(() => {
        if (record !== undefined) {
            // eslint-disable-next-line no-return-assign
            const auxL = topLevel.find((item) => item.level === record.level);
            setSelectNivel(auxL);
            // setProviderData([record.parent]);
            callNivelPadre(record.level);
        }
    }, [props]);

    const callNivelPadre = (id) => {
        const param = {
            filter: { level: id - 1 },
            page: 0,
            size: 25,
            sort: [],
        };
        simpleGet(paramsExtension(VITAL_CARD_ADMIN_MENUOPTION_NIVEL, param))
            .then((result) => {
                if (result.status) {
                    setProviderData([]);
                } else if (result.menuOptions?.length > 0) {
                    setProviderData(result.menuOptions);
                } else {
                    setProviderData([]);
                }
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

    const save = (prop) => {
        const params = {};
        params.data = prop;
        setIsLoadingGenerate(true);
        if (prop.level !== 1) params.data.parent = prop.parent.id;
        DataProvider.updateCustom('pages', params)
            .then((result) => {
                if (result.status === 200) {
                    notify('Página actualizada exitosamente', 'success');
                    redirect('/pages');
                } else {
                    notify('Error al intentar actualizar página', 'error');
                }
            })
            .finally(() => {
                setIsLoadingGenerate(false);
                fetchEnd();
            });
    };

    const topLevel = [
        { title: 'Nivel-1', level: 1 },
        { title: 'Nivel-2', level: 2 },
        { title: 'Nivel-3', level: 3 },
    ];

    const handleChange = (event, newValue) => {
        setSelectNivel(newValue);
        if (newValue === null) { setIsValidate(true); return; }
        setIsValidate(false);
        if (newValue && newValue.level && newValue.level !== 1) {
            setIsValidate(false);
            const param = {
                filter: { level: newValue.level - 1 },
                page: 0,
                size: 25,
                sort: [],
            };
            simpleGet(paramsExtension(VITAL_CARD_ADMIN_MENUOPTION_NIVEL, param))
                .then((result) => {
                    if (result.status) {
                        setProviderData([]);
                    } else if (result.menuOptions?.length > 0) {
                        setProviderData(result.menuOptions);
                    } else {
                        setProviderData([]);
                    }
                });
        }
    };

    const MySelectInput = (props) => (
        <SelectInput {...props} />
    );

    return (
        <Card>
            <CardContent>
                <Edit {...props} actions={<EditActions />} title={translate('telephony.telephonyProvider.edit')}>
                    <SimpleForm redirect={false} save={save} toolbar={<EditToolbar />} >
                        <Grid container fullWidth spacing={3}>
                            <Grid item sm={4}>
                                <Autocomplete
                                    id="ni_level"
                                    fullWidth={true}
                                    value={selectNivel}
                                    options={topLevel}
                                    disabled={true}
                                    getOptionLabel={(option) => `${option.title}`}
                                    style={{ width: 300 }}
                                    onChange={ handleChange }
                                    renderInput={(params) => <TextField {...params} label="Nivel Menu" variant="outlined" />}
                                />
                            </Grid>
                        </Grid>
                        <Grid item sm={8}/>
                        { selectNivel !== null
                        && <Grid container fullWidth spacing={3}>
                            <Grid item sm={4}>
                                {selectNivel.level !== 1
                                && <MySelectInput
                                    label="Menu Nivel Padre"
                                    variant={'filled'}
                                    optionValue="id"
                                    optionText="description"
                                    fullWidth
                                    InputLabelProps={{ shrink: true }}
                                    // validate={selectNivel.level !== 1 ? required() : null}
                                    source="parent.id"
                                    choices={providerData}
                                />}
                            </Grid>
                            <Grid item sm={4}/>
                            {selectNivel.level === 3 && <Grid item sm={6}>
                                <TextInput
                                    label="URL"
                                    source="url"
                                    // validate={selectNivel.level === 3 ? [required()] : []}
                                    fullWidth={true}/>
                            </Grid>}
                            <Grid item sm={selectNivel.level === 3 ? 6 : 12}>
                                <TextInput
                                    label="Descripción"
                                    source="description"
                                    // validate={required()}
                                    fullWidth={true}/>
                            </Grid>
                            {selectNivel.level !== 2 && <Grid item sm={6}>
                                <TextInput label="Icono"
                                    source="iconcls"
                                    // validate={selectNivel.level !== 2 ? [required()] : []}
                                    fullWidth={true}/>
                            </Grid>}
                            <Grid item sm={6}>
                                <TextInput label="Etiqueta"
                                    source="i18nKey"
                                    // validate={[required()]}
                                    fullWidth={true}/>
                            </Grid>
                            {selectNivel.level === 2 && <Grid item sm={6}>
                                <TextInput label="Componente"
                                    source="component"
                                    // validate={selectNivel.level !== 2 ? [required()] : []}
                                    fullWidth={true}/>
                            </Grid>}
                            <Grid item sm={6}>
                                <BooleanInput label="Activo" source="enable" />
                            </Grid>
                        </Grid>}

                    </SimpleForm>
                </Edit>
            </CardContent>
        </Card>
    );
};
export default EditPage;
