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
    DateField,
} from 'react-admin';
import { Chip, CircularProgress } from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import moment from 'moment';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';

const PostFilter = (props) => (
    <Filter {...props}>
        <SearchInput source="username" alwaysOn />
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
    main: {
        display: 'flex',
        flexWrap: 'wrap',
        marginTop: -8,
        marginBottom: -8,
    },
    chip: { margin: 4 },
}));

const exportExcelUsers = (resource) => {
    const EXCEL_EXTENSION = '.xlsx';
    const fileType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
    const dataExportar = [];
    const cabezeras = [
        'Identificación',
        'Usuario',
        'Apellido_Nombre',
        'Activo',
        'Rol',
        'Creado_por',
        'Fecha_creación',
    ];
    // TODO: Se cambia data seleccionada x data completa para ser exportada
    const selectedData = resource.map((item) => ({
        Identificación: item.identification,
        Usuario: item.username,
        Apellido_Nombre: `${item.lastname} ${item.name}`,
        Activo: item.enable ? 'Activo' : 'Inactivo',
        Rol: item.roles[0].name,
        Creado_por: item.creationUser,
        Fecha_creación: moment(item.creationDate).format('DD/MM/YYYY hh:mm:ss'),
    }));

    dataExportar.push(...selectedData);

    const ws = XLSX.utils.json_to_sheet(dataExportar, { header: cabezeras });

    const wb = { Sheets: { data: ws }, SheetNames: ['data'] };
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: fileType });
    FileSaver.saveAs(data, `usuarios_roles_${moment().format('MM-DD-YYYY_hh:mm:ss').toString()}${EXCEL_EXTENSION}`); // `auditoria_usuarios_${new Date().getTime()}.xlsx`);
};

const ListUsers = (props) => {
    const classes = useStyles();

    const TextFieldStatus = (props) => {
        const { record } = props;
        console.log(record.roles.filter((el) => el.enable !== false));
        return <span className={classes.main}>
            {record.roles
            // eslint-disable-next-line array-callback-return
        && record.roles.map((segment) => (segment.enable !== false
        // eslint-disable-next-line implicit-arrow-linebreak
            ? <Chip
                size="small"
                key={segment.id}
                className={classes.chip}
                label={segment.name}
            /> : ''))}
        </span>;
    };

    return <>
        <List {...props} filters={<PostFilter/>}
            title={'Usuarios'}
            optimized
            sort={{ field: 'createdDate', order: 'ASC' }}
            exporter={exportExcelUsers}
            bulkActionButtons={false}
            hasCreate={true}
            hasList={false}
            hasEdit={false}
            hasShow={false}
            resource='users'
            basePath="/users">
            <Datagrid>
                <TextField label="Identificación" source="identification" headerClassName={classes.tableHeader} sortable={false}/>
                <TextField label="Usuario" source="username" headerClassName={classes.tableHeader} sortable={false}/>
                <TextField label="Apellido" source="lastname" headerClassName={classes.tableHeader} sortable={false}/>
                <TextField label="Nombre" source="name" headerClassName={classes.tableHeader} sortable={false}/>
                <TextFieldStatus source="roles" estate="roles" headerClassName={classes.tableHeader} sortable={false}/>
                <BooleanField label="Estado" source="enable" headerClassName={classes.tableHeader} sortable={false}/>
                <TextField label="Creado por" source="creationUser" headerClassName={classes.tableHeader} sortable={false}/>
                <DateField label="Fecha creación" source="creationDate" headerClassName={classes.tableHeader} showTime={true} sortBy="createdDate"/>
                <EditButton/>
            </Datagrid>
        </List>
    </>;
};

export default ListUsers;
