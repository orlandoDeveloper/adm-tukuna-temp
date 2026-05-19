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
    SelectInput,
    Loading, ListContextProvider, Datagrid, TextField, Toolbar, SaveButton,
} from 'react-admin';
import {
    Card, CardContent, Checkbox, FilledInput, Grid, IconButton, InputAdornment, List as ListMUI, Paper,
    ListItem, ListItemIcon, ListItemText, FormControl,
} from '@material-ui/core';
import SearchIcon from '@material-ui/icons/Search';
import CloseIcon from '@material-ui/icons/Close';
import keyBy from 'lodash/keyBy';
import Alert from '@material-ui/lab/Alert';
import Typography from '@material-ui/core/Typography';
import Button from '@material-ui/core/Button';
import CircularProgress from '@material-ui/core/CircularProgress';
import SelectAllIcon from '@material-ui/icons/SelectAll';
import DataProvider from '../../../../providers/dataProvider';
import simpleGet from '../../../../services/simpleGet';
import paramsExtension from '../../../../tools/paramsExtension';
import { VITAL_CARD_ADMIN_ROLES } from '../../../../api-router/api-router';
import { states } from './states';
import LoadBudgetDialog from '../../budget/LoadBudgetDialog';
import SelectPharmacies from '../../budget/SelectPharmacies';
import SelectUsersLdap from './SelectUsersLdap';
import { notifyLevel } from '../../../../configuration/commons';

const CreateUser = (props) => {
    const translate = useTranslate();
    const notify = useNotify();
    const redirect = useRedirect();
    const [isLoad, setIsLoad] = useState(false);
    const [providerData, setProviderData] = useState([]);
    const [rolSeleccionado, setRolSeleccionado] = useState([]);

    const [pharmaciesDialogState, setPharmaciesDialogState] = useState(states.hideDialog);
    const [loadBudgetDialogState, setLoadBudgetDialogState] = useState(states.hideDialog);

    const [usernameLdap, setUsernameLdap] = useState('');
    const [ldapUsernameData, setLdapUsernameData] = useState({ });

    const [userData, setuserData] = useState('');
    const [ldapFirstName, setLdapFirstName] = useState('');
    const [ldapLastName, setLdapLastName] = useState('');

    const [selectedRolesId, setSelectedRolesId] = useState([]);
    const [selectedRoles, setSelectedRoles] = useState([]);
    const [isButton, setIsButton] = useState(true);

    const [search, setSearch] = useState('');
    const [data, setData] = useState([]);
    const Actions = ({ basePath }) => (
        <TopToolbar>
            <ListButton basePath={basePath} />
        </TopToolbar>
    );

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
                .then((result) => {
                    if (result.status) {
                        setProviderData([]);
                    } else if (result.roles?.length > 0) {
                        setProviderData(result.roles.filter((el) => el.enable !== false));
                        setData(result.roles.filter((el) => el.enable !== false));
                    } else {
                        setProviderData([]);
                    }
                });
        }
    }, []);

    const MySelectInput = (props) => (
        <Grid item sm={6}>
            <SelectInput {...props} />
        </Grid>
    );
    useEffect(() => {
        if (selectedRolesId.length === 0) setIsButton(true);
    }, [selectedRolesId]);

    const callbackSelection = (callback) => {
        const { record } = callback;
        const { id } = callback;
        switch (id) {
        case 'select':
            setLdapUsernameData(record);
            setUsernameLdap(`${record.username}`);
            setLdapFirstName(record.name.split(' ').slice(0, 2).join(' '));
            setLdapLastName(record.name.split(' ').slice(-2).join(' '));
            // setPharmacyId(record.id);
            setPharmaciesDialogState(states.hideDialog);
            setSelectedRolesId([]);
            break;
        case 'close':
            setPharmaciesDialogState(states.hideDialog);
            break;
        case 'promocapas':
            // setCapa(record.id);
            break;
        case 'promocanales':
            // setCanal(record.id);
            break;
        default:
            console.error('Escenario no contemplado');
            break;
        }
    };

    const divListStyles = {
        border: '1px solid #949494',
        borderRadius: '5px',
        margin: '5px',
        padding: '5px',
        height: '275px',
    };

    const onToggleItemTable = (id, event) => {
        setIsButton(false);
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

    const SmsCreateToolbar = (props) => (
        <Toolbar {...props}>
            <SaveButton label="Guardar" disabled={isButton} />
        </Toolbar>
    );

    const save = (props) => {
        props.username = usernameLdap;
        props.roles = selectedRoles;
        const params = {};
        params.data = props;
        DataProvider.create('users', params)
            .then((result) => {
                if (result.status === 200) {
                    notify('Usuario registrado exitosamente', 'info');
                    redirect('/users');
                } else {
                    notify('Error al intentar registrar usuario', 'error');
                }
            })
            .catch((error) => {
                notify(`El usuario ${translate(`admin.${error.body.errorCode}`)}`, error);
            });
        /* .catch((error) => {
                console.log(error.message, error.status);
                notify('Error inesperado en el servidor', error);
            }); */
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

    return (<>
        <Card>
            <CardContent>
                {
                    pharmaciesDialogState === states.showDialog ? <SelectUsersLdap
                        dialogState={pharmaciesDialogState}
                        selection={{
                            empresa: 1,
                            sucursal: 4,
                        }}
                        callbackSelection={callbackSelection}
                    /> : null
                }
                <Create {...props} actions={<Actions />} title={translate('telephony.telephonyProvider.create')} >
                    <SimpleForm save={save} toolbar={<SmsCreateToolbar />}
                        initialValues={{
                            identification: ldapUsernameData.identification,
                            name: ldapFirstName, // ldapUsernameData.name.split(' ').slice(0, -1).join(' '),
                            lastname: ldapLastName, // ldapUsernameData.name.split(' ', 2),
                        }}>
                        <Grid container fullWidth spacing={3}>
                            <Grid item sm={3}>
                                <FilledInput
                                    fullWidth
                                    value={usernameLdap}
                                    id="reference-many-search"
                                    endAdornment={!userData
                                        ? <InputAdornment position="end">
                                            <SearchIcon color="disabled"/>
                                        </InputAdornment >
                                        : <IconButton position="end">
                                            <CloseIcon onClick={(e) => {
                                                e.preventDefault();
                                                // setPharmacyId(0);
                                                // setPharmacy('');
                                                e.stopPropagation();
                                            }
                                            }/>
                                        </IconButton >}
                                    placeholder={translate('users.selectUsers')}
                                    margin="dense"
                                    onClick={
                                        () => {
                                            setPharmaciesDialogState(states.showDialog);
                                        }
                                    }
                                />

                            </Grid>
                            <Grid item sm={9}/>
                            <Grid item sm={4}><TextInput label="Identificación" source="identification" validate={[required()]} fullWidth={true} disabled={true}/></Grid>
                            <Grid item sm={4}> <TextInput label="Nombre" source="name" validate={[required()]} fullWidth={true} disabled={true}/></Grid>
                            <Grid item sm={4}><TextInput label="Apellido" source="lastname" validate={[required()]} fullWidth={true} disabled={true}/></Grid>
                            {/* <Grid item sm={6}> */}
                            {/*    <MySelectInput */}
                            {/*        label="Rol" */}
                            {/*        optionText="name" */}
                            {/*        fullWidth */}
                            {/*        validate={required()} */}
                            {/*        source="id" */}
                            {/*        choices={providerData} */}
                            {/*    /> */}
                            {/* </Grid> */}
                            <Grid item sm={12}>
                                <Alert severity="info"> <Typography>Seleccione roles a asignar:  </Typography></Alert>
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
                                            currentSort: { field: 'createdDate', order: 'DESC' },
                                            basePath: '/',
                                            selectedIds: selectedRolesId,

                                        }}>
                                            <Datagrid hasBulkActions={true} onSelect={(e) => undefined}
                                                onToggleItem={onToggleItemTable}>
                                                <TextField source="name" label={'Nombre Rol'} />
                                                <TextField source="description" label={translate('recapsre.fields.descripcion')} />
                                                {/* <BooleanCheckLiq source="activo" label={translate('recapsre.fields.activo')} headerClassName={classes.tableHeader}/> */}
                                            </Datagrid>
                                        </ListContextProvider>
                                    </div>
                                </div>
                                {/* <div style={divListStyles}> */}
                                {/*    <ListMUI dense={true} disablePadding={true}> */}
                                {/*        {providerData.map((item) => { */}
                                {/*            const labelId = `checkbox-list-label-${item.id}`; */}
                                {/*            return ( */}
                                {/*                <ListItem key={item.id} role={undefined} dense={true} button */}
                                {/*                    onClick={undefined}> */}
                                {/*                    <ListItemIcon> */}
                                {/*                        <Checkbox */}
                                {/*                            edge="start" */}
                                {/*                            checked={rolSeleccionado.indexOf(item) !== -1} */}
                                {/*                            tabIndex={-1} */}
                                {/*                            disableRipple */}
                                {/*                            inputProps={{ 'aria-labelledby': labelId }} */}
                                {/*                        /> */}
                                {/*                    </ListItemIcon> */}
                                {/*                    <ListItemText id={labelId} primary={item.name} /> */}
                                {/*                </ListItem> */}
                                {/*            ); */}
                                {/*        })} */}
                                {/*    </ListMUI> */}
                                {/* </div> */}
                            </Grid>
                        </Grid>

                    </SimpleForm>
                </Create>
            </CardContent>
        </Card>
    </>);
};
export default CreateUser;
