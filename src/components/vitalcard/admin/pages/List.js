/* eslint react/jsx-key: off */
import React from 'react';
import {
    Datagrid,
    EditButton,
    Filter,
    List,
    SearchInput,
    TextField,
    BooleanField,
    DateField, SelectInput,
} from 'react-admin';
import { makeStyles } from '@material-ui/core/styles';
import { Chip } from '@material-ui/core';

const PostFilter = (props) => (
    <Filter {...props}>
        <SearchInput source="description" alwaysOn />
        <SelectInput
            label='Nivel' source='level'
            choices={[
                { id: '1', name: 'Nivel-1' },
                { id: '2', name: 'Nivel-2' },
                { id: '3', name: 'Nivel-3' },
            ]} fullWidth
            InputProps={{ disableUnderline: true }}
            onChange={undefined}
        />
    </Filter>
);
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

const ListPages = (props) => {
    const classes = useStyles();
    const TextFieldStatus = (props) => {
        const { record } = props;
        if (record === undefined) {
            return <Chip size="small" label={''}/>;
        }
        // eslint-disable-next-line default-case
        switch (record.level) {
        case 1: return <Chip size="small" variant="outlined" color={'primary'} className={classes.chip} label={'Nivel 1'} />;
        case 2: return <Chip size="small" label={'Nivel 2'} />;
        case 3: return <Chip size="small" label={'Nivel 3'} color="secondary" className={classes.chip}/>;
        default: return <Chip size="small" label={''}/>;
        }
    };
    return <>
        <List {...props} filters={<PostFilter/>}
            title={'Páginas'}
            optimized
            sort={{
                field: 'createdDate',
                order: 'ASC',
            }}
            bulkActionButtons={false}
            exporter={false}
            hasCreate={true}
            hasList={false}
            hasEdit={false}
            hasShow={false}
            resource='pages'
            basePath="/pages">
            <Datagrid>
                <TextFieldStatus source="level" estate="Nivel" label={'Nivel'} headerClassName={classes.tableHeader} sortable={false}/>
                <TextField label="URL" source="url" headerClassName={classes.tableHeader} sortable={false}/>
                <TextField label="Descripción" source="description" headerClassName={classes.tableHeader} sortable={false}/>
                <BooleanField label="Estado" source="enable" headerClassName={classes.tableHeader} sortable={false}/>
                <TextField label="Creado por" source="creationUser" headerClassName={classes.tableHeader} sortable={false}/>
                <DateField label="Fecha creación" source="creationDate" headerClassName={classes.tableHeader} showTime={true} sortBy="createdDate"/>
                <EditButton/>
            </Datagrid>
        </List>
    </>;
};
export default ListPages;
