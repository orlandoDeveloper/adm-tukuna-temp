import React, { useEffect, useState } from 'react';

import {
    Edit,
    SimpleForm,
    useTranslate,
    TextInput,
    required,
    useNotify,
    useRedirect,
    TopToolbar,
    ListButton,
    Toolbar,
    SaveButton,
    BooleanInput,
    SelectInput,
    ListContextProvider,
    Datagrid,
    TextField,
    useShowController,
} from 'react-admin';
import {
    Card, CardContent, FilledInput, FormControl, Grid, InputAdornment,
} from '@material-ui/core';
import SearchIcon from '@material-ui/icons/Search';
import keyBy from 'lodash/keyBy';
import { makeStyles } from '@material-ui/core/styles';
import DataProvider from '../../../../providers/dataProvider';
import simpleGet from '../../../../services/simpleGet';
import paramsExtension from '../../../../tools/paramsExtension';
import { VITAL_CARD_ADMIN_ROLES } from '../../../../api-router/api-router';

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
        width: '100%',
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(1),
    },
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    titletab: {
        fontWeight: 'bold',
    },
    main: {
        display: 'flex',
        flexWrap: 'wrap',
        marginTop: -8,
        marginBottom: -8,
    },
    chip: { margin: 4 },
}));

const EditUser = (props) => {
    const controllerProps = useShowController(props);
    const { record } = useShowController(props);
    const translate = useTranslate();
    const notify = useNotify();
    const classes = useStyles();
    const redirect = useRedirect();
    const [isLoad, setIsLoad] = useState(false);
    const [providerData, setProviderData] = useState([]);

    const [data, setData] = useState([]);

    const [selectedRolesId, setSelectedRolesId] = useState([]);
    const [selectedRoles, setSelectedRoles] = useState([]);
    const [isValidate, setIsValidate] = useState(true);

    const [search, setSearch] = useState('');

    const EditActions = ({ basePath }) => (
        <TopToolbar>
            <ListButton basePath={basePath} />
        </TopToolbar>
    );

    useEffect(() => {
        if (record !== undefined) {
            // const data = !!record.roles.filter((item) => item.name.toLowerCase() === 'admin');
            const item = record.roles.findIndex((item) => item.name.toLowerCase() === 'admin');
            const existItem = item !== -1;
            // const data = record.roles.filter((item) => (item.name.toLowerCase() === 'admin'));
            console.log(existItem);
            setIsValidate(existItem);
        }
    }, [props]);

    const EditToolbar = (props) => (
        <Toolbar {...props} >
            <SaveButton />
        </Toolbar>
    );

    const save = (props) => {
        const params = {};
        params.data = props;
        params.data.roles = selectedRoles;
        if (selectedRoles.length === 0) {
            notify('No ha seleccionado ningun rol', 'info');
            return;
        }
        DataProvider.updateCustom('users', params).then(
            (result) => {
                if (result.status === 200) {
                    notify('Usuario actualizado exitosamente', 'info');
                    redirect('/users');
                } else {
                    notify('Error al intentar actualizar el usuario', 'warning');
                }
            },
        );
    };

    useEffect(() => {
        if (providerData.length === 0) return;
        const rolesID = controllerProps.record.roles.map((item) => item.id);
        setSelectedRolesId(rolesID);
        const roles = providerData.filter((item) => rolesID.includes(item.id));
        setSelectedRoles(roles);
    }, [providerData]);

    useEffect(() => {
        console.log('selectedRoles', controllerProps);
    }, []);

    useEffect(() => {
        if (!isLoad) {
            setIsLoad(true);
            const param = {
                filter: {},
                page: 0,
                size: 25,
                sort: ['createdDate', 'DESC'],
            };
            simpleGet(paramsExtension(VITAL_CARD_ADMIN_ROLES, param))
                .then(
                    (result) => {
                        // eslint-disable-next-line array-callback-return,no-unused-expressions
                        const auxR = result.roles.map((rol) => { if (rol.enabled) rol; });
                        const auxRF = result.roles.filter((el) => el.enable !== false);
                        window.console.log({ auxRF });
                        if (result.status) {
                            setProviderData([]);
                        } else if (result.roles?.length > 0) {
                            setProviderData(result.roles.filter((el) => el.enable !== false));
                            setData(result.roles.filter((el) => el.enable !== false));
                        } else {
                            setProviderData([]);
                        }
                    },
                );
        }
    }, []);

    const MySelectInput = (props) => (
        <Grid item sm={6}>
            <SelectInput {...props} fullWidth={true} />
        </Grid>
    );

    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        padding: '5px',
        height: '275px',
    };

    const onToggleItemTable = (id, event) => {
        const isRolesSelected = selectedRolesId.findIndex((planes) => planes === id) !== -1;
        if (isRolesSelected) {
            const rolesId = selectedRolesId.filter((roles) => roles !== id);
            setSelectedRolesId(rolesId);
            const roles = providerData.filter((rol) => rolesId.includes(rol.id));
            setSelectedRoles([...roles]);
        } else {
            setSelectedRolesId([...selectedRolesId, id]);
            const index = providerData.findIndex((planes) => planes.id === id);
            setSelectedRoles([...selectedRoles, providerData[index]]);
        }
    };

    const handlerSearch = (event) => {
        const { value } = event.target;
        setSearch(value);

        if (value === '') {
            setProviderData(data);
            return;
        }
        const filteredData = providerData.filter((item) => (item.name.includes(value)
            || item.name.toUpperCase().includes(value.toUpperCase())));
        setProviderData(filteredData.filter((role) => role.enable !== false));
    };

    return (
        <Card>
            <CardContent>
                <Edit {...props} actions={<EditActions />} title={translate('telephony.telephonyProvider.edit')}>
                    <SimpleForm redirect={false} save={save} toolbar={<EditToolbar />}>
                        <Grid container fullWidth spacing={3}>
                            <Grid item sm={6}>
                                <TextInput label="Identificación" source="identification" validate={[required()]} fullWidth={true} disabled={true}/>
                            </Grid>
                            <Grid item sm={6}>
                                <TextInput label="Usuario" source="username" validate={[required()]} fullWidth={true} disabled={true}/>
                            </Grid>
                            <Grid item sm={6}>
                                <TextInput label="Nombre" source="name" validate={[required()]} fullWidth={true} disabled={true}/>
                            </Grid>
                            <Grid item sm={6}>
                                <TextInput label="Apellido" source="lastname" validate={[required()]} fullWidth={true} disabled={true}/>
                            </Grid>
                            <Grid item sm={4}>
                                <BooleanInput label="Activo" source="enable" disabled={isValidate} />

                            </Grid>
                            <Grid item xs={12}>
                                <div style={divListStyles}>
                                    <FormControl variant="filled" hiddenLabel>
                                        <FilledInput
                                            onChange={handlerSearch}
                                            style={{ textTransform: 'none' }}
                                            value={search}
                                            id="reference-many-search"
                                            endAdornment={
                                                <InputAdornment position="end">
                                                    <SearchIcon color="disabled" />
                                                </InputAdornment>}
                                            placeholder={translate('ra.action.search')}
                                            margin="dense"
                                        />
                                    </FormControl>
                                    <div style={ providerData.length > 0
                                        ? {
                                            flex: '1 1 auto',
                                            overflowY: 'scroll',
                                            overflowX: 'hidden',
                                            height: '230px',
                                        } : null}>
                                        <ListContextProvider value={{
                                            data: keyBy(providerData, 'id'),
                                            ids: providerData.map(({ id }) => id),
                                            currentSort: { field: 'id', order: 'DESC' },
                                            basePath: '/',
                                            selectedIds: selectedRolesId,

                                        }}>
                                            <Datagrid hasBulkActions={true} onSelect={(e) => undefined}
                                                onToggleItem={onToggleItemTable}>
                                                <TextField source="name" label={'Nombre Rol'} headerClassName={classes.tableHeader}/>
                                                <TextField source="description" label={translate('recapsre.fields.descripcion')} headerClassName={classes.tableHeader}/>
                                                {/* <BooleanCheckLiq source="activo" label={translate('recapsre.fields.activo')} headerClassName={classes.tableHeader}/> */}
                                            </Datagrid>
                                        </ListContextProvider>
                                    </div>
                                </div>
                            </Grid>
                            {/* <Grid item sm={6}> */}
                            {/*    <MySelectInput */}
                            {/*        label="Rol" */}
                            {/*        optionText="name" */}
                            {/*        fullWidth */}
                            {/*        validate={required()} */}
                            {/*        source="roles[0].id" */}
                            {/*        choices={providerData} */}
                            {/*    /> */}
                            {/* </Grid> */}
                        </Grid>
                    </SimpleForm>
                </Edit>
            </CardContent>
        </Card>
    );
};
export default EditUser;
