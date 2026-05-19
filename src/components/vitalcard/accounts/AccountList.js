import * as React from 'react';
import {
    TopToolbar,
    CreateButton,
    sanitizeListRestProps,
    TextInput,
    Filter,
    List,
    Datagrid,
    TextField, useTranslate,
    EditButton,
} from 'react-admin';
import { makeStyles } from '@material-ui/styles';
import { useEffect } from 'react';

const useStyles = makeStyles((theme) => ({
    dataGrid: {
        textAlign: 'center',
        alignItems: 'center',
    },
}));

const AccountFilter = (props) => (
    <Filter {...props}>
        <TextInput source="cuenta" alwaysOn />
    </Filter>
);

const ListActions = (props) => {
    const {
        className,
        exporter,
        filters,
        maxResults,
        ...rest
    } = props;
    return (
        <TopToolbar {...sanitizeListRestProps(rest)}>
            <CreateButton basePath={'/accounts'} />
        </TopToolbar>
    );
};

localStorage.removeItem('esquema');
localStorage.removeItem('sucursal');

const AccountList = (props) => {
    const classes = useStyles();
    const translate = useTranslate();

    useEffect(() => {
        console.log('AccountList');
        localStorage.removeItem('esquema');
        localStorage.removeItem('sucursal');
    }, []);

    return <>
        <List bulkActionButtons={false} actions={<ListActions />} filters={<AccountFilter />} {...props} basePath="/accounts" resource="accounts" perPage={10} sort={{ }} >
            <Datagrid classes={classes.dataGrid}>
                <TextField source="cuenta" label={translate('accounts.fields.account')}/>
                <EditButton />
            </Datagrid>
        </List>
    </>;
};

export default AccountList;
