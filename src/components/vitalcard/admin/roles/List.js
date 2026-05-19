import React, { useEffect, useState } from 'react';
import {
    Datagrid,
    EditButton,
    Filter,
    List,
    SearchInput,
    TextField,
    BooleanField,
    DateField, useNotify,
} from 'react-admin';
import {
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    List as ListMUI,
    ListItem,
    ListItemIcon,
    ListItemText,
    Paper,
    Typography,
    Input, InputAdornment,
} from '@material-ui/core';
import { Search, Security } from '@material-ui/icons';
import IconCancel from '@material-ui/icons/Cancel';
import CircularProgress from '@material-ui/core/CircularProgress';
import { makeStyles } from '@material-ui/core/styles';
import { VITAL_CARD_ADMIN_PAGES } from '../../../../api-router/api-router';
import { notifyLevel } from '../../../../configuration/commons';

const PostFilter = (props) => (
    <Filter {...props}>
        <SearchInput source="description" alwaysOn />
    </Filter>
);

function not(a, b) {
    return a.filter((value) => b.indexOf(value) === -1);
}

function intersection(a, b) {
    return a.filter((value) => b.indexOf(value) !== -1);
}

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
        backgroundColor: theme.palette.background.paper,
    },
    margin: {
        margin: theme.spacing(1),
    },
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
}));

const ListRoles = (props) => {
    const classes = useStyles();
    const notify = useNotify();
    const user = JSON.parse(localStorage.getItem('user'));
    const [isOpenDialog, setIsOpenDialog] = useState(false);
    const [checked, setChecked] = useState([]);
    const [permissionsAvailable, setPermissionsAvailable] = useState([]);
    const [permissionsSelected, setPermissionsSelected] = useState([]);
    const [permissionsAvailableTemp, setPermissionsAvailableTemp] = useState([]);
    const [permissionsSelectedTemp, setPermissionsSelectedTemp] = useState([]);
    const [isloadingAvailable, setIsloadingAvailable] = useState(false);
    const [isloadingSelected, setIsloadingSelected] = useState(false);
    const [currentRole, setCurrentRole] = useState(undefined);
    const [searchText, setSearchText] = useState('');

    const leftChecked = intersection(checked, permissionsAvailable);
    const rightChecked = intersection(checked, permissionsSelected);

    const fetchRolePages = (roleId) => {
        setIsloadingSelected(true);
        setIsloadingAvailable(true);
        fetch(`${VITAL_CARD_ADMIN_PAGES}/byRole/${roleId}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setIsloadingSelected(false);
                const permissionsEnabled = json.menuOptions.filter((permission) => permission.enable === true);
                setPermissionsSelected(permissionsEnabled);
                setPermissionsSelectedTemp(permissionsEnabled);
                fetchAllPages(permissionsEnabled);
            })
            .catch((error) => {
                notify('Error al listar paginas seleccionadas', notifyLevel.ERROR);
            });
    };

    const fetchAllPages = (listSelected) => {
        fetch(`${VITAL_CARD_ADMIN_PAGES}/getAll`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                setIsloadingAvailable(false);
                let listAvailable = json.menuOptions.filter((permission) => permission.enable === true);

                if (listSelected !== []) {
                    listAvailable = listAvailable.filter((available) => !listSelected.find((selected) => selected.id === available.id));
                }

                setPermissionsAvailable(listAvailable);
                setPermissionsAvailableTemp(listAvailable);
            })
            .catch((error) => {
                notify('Error al listar paginas disponibles', notifyLevel.ERROR);
            });
    };

    const updatedPages = (roleId, type, pages) => {
        const typeAction = {
            type,
        };
        const body = {
            options: pages,
        };

        fetch(`${VITAL_CARD_ADMIN_PAGES}/${type}/${roleId}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(body),
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                return response.json();
            })
            .then((json) => {
                console.log(type, json);
                if (type === 'add') notify('La página fue asigna exitosamente', 'inf0', {}, false);
                if (type === 'delete') notify('La página fue excluida del rol', notifyLevel.WARN);
            })
            .catch((error) => {
                notify('Error al actualizar permisos', notifyLevel.ERROR);
            });
    };

    const handleToggle = (value) => () => {
        const currentIndex = checked.indexOf(value);
        const newChecked = [...checked];

        if (currentIndex === -1) {
            newChecked.push(value);
        } else {
            newChecked.splice(currentIndex, 1);
        }

        setChecked(newChecked);
    };

    const handleAllRight = () => {
        setPermissionsSelected(permissionsSelected.concat(permissionsAvailable));
        setPermissionsAvailable([]);
        updatedPages(currentRole.id, 'add', permissionsAvailable);
    };

    const handleAllLeft = () => {
        setPermissionsAvailable(permissionsAvailable.concat(permissionsSelected));
        setPermissionsSelected([]);
        updatedPages(currentRole.id, 'delete', permissionsSelected);
    };

    const handleCheckedRight = () => {
        setPermissionsSelected(permissionsSelected.concat(leftChecked));
        setPermissionsAvailable(not(permissionsAvailable, leftChecked));
        setChecked(not(checked, leftChecked));
        updatedPages(currentRole.id, 'add', leftChecked);
    };

    const handleCheckedLeft = () => {
        setPermissionsAvailable(permissionsAvailable.concat(rightChecked));
        setPermissionsSelected(not(permissionsSelected, rightChecked));
        setChecked(not(checked, rightChecked));
        updatedPages(currentRole.id, 'delete', rightChecked);
    };

    const customList = (items, title, type) => (
        <>
            <Typography variant={'body2'} align={'center'} style={{ marginTop: '5px', textTransform: 'uppercase', fontWeight: 'bold' }}>
                {title}
            </Typography>

            {/* <Input
                style={{ width: '350px' }}
                value={searchText}
                onChange={(e) => {
                    setSearchText(e.target.value);
                }}
                startAdornment={
                    <InputAdornment position="start">
                        <Search />
                    </InputAdornment>
                }
            /> */}

            { isloadingSelected || isloadingAvailable ? <Typography align={'center'}>
                <CircularProgress size={'30px'}/>
            </Typography> : null}

            <Paper
                sx={{ width: 350, height: 400, overflow: 'auto' }}
                style={{ width: 350, height: 400, overflow: 'auto' }}>
                <ListMUI dense component="div" role="list">
                    {items.map((value) => {
                        const labelId = `transfer-list-item-${value}-label`;

                        return (
                            <ListItem
                                key={value}
                                role="listitem"
                                button
                                onClick={handleToggle(value)}
                            >
                                <ListItemIcon>
                                    <Checkbox
                                        checked={checked.indexOf(value) !== -1}
                                        tabIndex={-1}
                                        disableRipple
                                        inputProps={{
                                            'aria-labelledby': labelId,
                                        }}
                                    />
                                </ListItemIcon>
                                <ListItemText id={labelId} primary={`${value.description} - ${value.url}`} />
                            </ListItem>
                        );
                    })}
                    <ListItem />
                </ListMUI>
            </Paper>
        </>
    );

    const PermissionsButton = (record) => <Button
        color="primary"
        startIcon={<Security/>}
        onClick={() => {
            setIsOpenDialog(true);
            setCurrentRole(record.record);
            fetchRolePages(record.record.id);
        }}
    >
          Permisos
    </Button>;

    return <>
        <List {...props} filters={<PostFilter />}
            title={'Roles'}
            optimized
            bulkActionButtons={false}
            sort={{
                field: 'createdDate',
                order: 'ASC',
            }}
            exporter={false}
            hasCreate={true}
            hasList={false}
            hasEdit={false}
            hasShow={false}
            resource='roles'
            basePath="/roles">
            <Datagrid>
                <TextField source="name" label="Nombre" headerClassName={classes.tableHeader} sortable={false}/>
                <TextField source="description" label="Descripción" headerClassName={classes.tableHeader} sortable={false}/>
                <BooleanField source="enable" label="Estado" headerClassName={classes.tableHeader} sortable={false}/>
                <TextField source="creationUser" label="Creado por" headerClassName={classes.tableHeader} sortable={false}/>
                <DateField source="creationDate" label="Fecha creación" showTime={true} headerClassName={classes.tableHeader} sortBy="createdDate"/>
                <PermissionsButton record={props.record} headerClassName={classes.tableHeader}/>
                <EditButton />
            </Datagrid>
        </List>

        <Dialog open={isOpenDialog} maxWidth="lg">
            <DialogTitle>Asignación de Permisos - { currentRole ? currentRole.name : ''}</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2} justifyContent="center" alignItems="center">
                    <Grid item>{customList(permissionsAvailable, 'Paginas disponibles', 'AVAILABLE')}</Grid>
                    <Grid item>
                        <Grid container direction="column" alignItems="center">
                            <Button
                                sx={{ my: 0.5 }}
                                variant="outlined"
                                size="small"
                                onClick={handleAllRight}
                                disabled={permissionsAvailable.length === 0}
                                aria-label="move all right"
                            >
                                ≫
                            </Button>
                            <Button
                                sx={{ my: 0.5 }}
                                variant="outlined"
                                size="small"
                                onClick={handleCheckedRight}
                                disabled={leftChecked.length === 0}
                                aria-label="move selected right"
                            >
                                &gt;
                            </Button>
                            <Button
                                sx={{ my: 0.5 }}
                                variant="outlined"
                                size="small"
                                onClick={handleCheckedLeft}
                                disabled={rightChecked.length === 0}
                                aria-label="move selected left"
                            >
                                &lt;
                            </Button>
                            <Button
                                sx={{ my: 0.5 }}
                                variant="outlined"
                                size="small"
                                onClick={handleAllLeft}
                                disabled={permissionsSelected.length === 0}
                                aria-label="move all left"
                            >
                                ≪
                            </Button>
                        </Grid>
                    </Grid>
                    <Grid item>{customList(permissionsSelected, 'Paginas seleccionadas', 'SELECTED')}</Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button
                    style={{ textTransform: 'none' }}
                    onClick={() => {
                        setIsOpenDialog(false);
                        setPermissionsAvailable([]);
                        setPermissionsSelected([]);
                    }}
                    startIcon={<IconCancel />}
                >
                    Cerrar
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};

export default ListRoles;
