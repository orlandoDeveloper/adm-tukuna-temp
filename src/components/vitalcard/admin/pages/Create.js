import React, { useEffect, useState } from 'react';

import {
    Create,
    SimpleForm,
    useTranslate,
    TextInput,
    required,
    useNotify,
    useRedirect,
    TopToolbar,
    ListButton,
    minLength,
    Toolbar, SaveButton, fetchEnd, SelectInput,
} from 'react-admin';
import {
    Card, CardContent, FormControl, InputLabel, Select, TextField,
} from '@material-ui/core';
import CircularProgress from '@material-ui/core/CircularProgress';
import { Autocomplete } from '@material-ui/lab';
import Grid from '@material-ui/core/Grid';
import DataProvider from '../../../../providers/dataProvider';
import simpleGet from '../../../../services/simpleGet';
import paramsExtension from '../../../../tools/paramsExtension';
import { VITAL_CARD_ADMIN_MENUOPTION_NIVEL, VITAL_CARD_ADMIN_ROLES } from '../../../../api-router/api-router';

const CreateUser = (props) => {
    const translate = useTranslate();
    const notify = useNotify();
    const redirect = useRedirect();

    const [isLoadingGenerate, setIsLoadingGenerate] = useState(false);
    const [isValidate, setIsValidate] = useState(true);
    const [selectNivel, setSelectNivel] = useState(null);
    const [providerData, setProviderData] = useState([]);

    useEffect(() => {

    }, []);
    const Actions = ({ basePath }) => (
        <TopToolbar>
            <ListButton basePath={basePath} />
        </TopToolbar>
    );

    const CreateToolbar = (props) => (
        <Toolbar {...props} >
            <SaveButton disabled={isLoadingGenerate || isValidate} startIcon={isLoadingGenerate ? <CircularProgress size={'20px'}/> : null}/>
        </Toolbar>
    );

    const save = (props) => {
        setIsLoadingGenerate(true);
        const params = {};
        params.data = props;
        params.data.level = selectNivel.level;
        // eslint-disable-next-line no-return-assign
        params.data.parent = props.parent; // providerData.find((el) => el.id = props.parent);
        DataProvider.create('pages', params)
            .then((result) => {
                if (result.status === 200) {
                    notify('Página registrada exitosamente', 'success');
                    redirect('/pages');
                } else {
                    notify('Error al intentar registrar página', 'error');
                }
            })
            .catch((error) => {
                console.log('CREATE', error.body);
                notify(`La página ${translate(`admin.${error.body.errorCode}`)}`, error);
            })
            .finally(() => {
                setIsLoadingGenerate(false);
            });
    };

    const top100Films = [
        { title: 'Nivel-1', level: 1 },
        { title: 'Nivel-2', level: 2 },
        { title: 'Nivel-3', level: 3 },
    ];

    const handleChange = (event, newValue) => {
        console.log({ newValue });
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
                <Create {...props} actions={<Actions />} title={translate('telephony.telephonyProvider.create')}>
                    <SimpleForm redirect={false} save={save} toolbar={<CreateToolbar/>}
                        validate={(values) => {
                            const errors = {};
                            ['description'].forEach((field) => {
                                if (!values[field]) {
                                    errors[field] = 'Required field';
                                }
                            });

                            return errors;
                        }}

                    >
                        <Grid container fullWidth spacing={3}>
                            <Grid item sm={4}>
                                <Autocomplete
                                    id="ni_level"
                                    fullWidth={true}
                                    value={selectNivel}
                                    options={top100Films}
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
                                        validate={selectNivel.level !== 1 ? required() : []}
                                        source="parent"
                                        choices={providerData}
                                    />}
                                </Grid>
                                <Grid item sm={4}/>
                                {selectNivel.level === 3 && <Grid item sm={6}>
                                    <TextInput
                                        label="URL"
                                        source="url"
                                        validate={selectNivel.level === 3 ? required() : []}
                                        fullWidth={true}/>
                                </Grid>}
                                <Grid item sm={selectNivel.level === 3 ? 6 : 12}>
                                    <TextInput
                                        label="Descripción"
                                        source="description"
                                        validate={required()}
                                        fullWidth={true}/>
                                </Grid>
                                {selectNivel.level !== 2 && <Grid item sm={6}>
                                    <TextInput label="Icono"
                                        source="iconcls"
                                        validate={selectNivel.level !== 2 ? required() : []}
                                        fullWidth={true}/>
                                </Grid>}
                                <Grid item sm={6}>
                                    <TextInput label="Etiqueta"
                                        source="i18nKey"
                                        validate={required()}
                                        fullWidth={true}/>
                                </Grid>
                                {selectNivel.level === 2 && <Grid item sm={6}>
                                    <TextInput label="Componente"
                                        source="component"
                                        validate={selectNivel.level === 2 ? required() : []}
                                        fullWidth={true}/>
                                </Grid>}
                            </Grid> }
                    </SimpleForm>
                </Create>
            </CardContent>
        </Card>
    );
};
export default CreateUser;
