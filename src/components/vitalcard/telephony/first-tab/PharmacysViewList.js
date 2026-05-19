import React, { useEffect, useState } from 'react';
import {
    Datagrid, ListContextProvider, Loading, Pagination, TextField, useQuery, useTranslate,
} from 'react-admin';
import keyBy from 'lodash/keyBy';
import FormControl from '@material-ui/core/FormControl';
import FilledInput from '@material-ui/core/FilledInput';
import InputAdornment from '@material-ui/core/InputAdornment';
import SearchIcon from '@material-ui/icons/Search';
import ButtonComponent from './ButtonComponent/ButtonComponent';
import useStyles from './styles';

export default function PharmaciesViewList(props) {
    const { businessId, ciudadId } = props;
    const classes = useStyles();
    const { canBeDowloadPharmacies } = props;
    const { canSelectPharmacies } = props;
    const { onSelectePharmacies } = props;
    const translate = useTranslate();
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(25);
    const [nombre, setNombre] = useState(null);
    const [selectedEmployeesId, setSelectedEmployeesId] = useState([]);
    const [pharmacies, setPharmacies] = useState([]);
    const empresaSANAOKI = '8,11';
    const {
        data, total, loading, error, loaded,
    } = useQuery({
        type: 'getList',
        resource: 'adFarmacias',
        payload: {
            pagination: { page, perPage },
            sort: { field: 'id', order: 'ASC' },
            filter: { empresa: businessId.toString().concat(',', empresaSANAOKI), nombre },
        },
    });

    useEffect(() => {
        setSelectedEmployeesId([]);
        setPharmacies([]);
    }, [businessId, ciudadId]);

    useEffect(() => {
        setSelectedEmployeesId([]);
        setPharmacies([]);
    }, [canSelectPharmacies]);

    useEffect(() => {
        setSelectedEmployeesId([]);
        setPharmacies([]);
    }, [nombre]);

    useEffect(() => {
        onSelectePharmacies(pharmacies);
    }, [selectedEmployeesId]);

    if (error) {
        return <p>ERROR: {error}</p>;
    }

    const onChangeState = (state) => {
        console.log(state);
    };

    const onToggleItem = (id) => {
        const isEmployeesSelected = selectedEmployeesId.findIndex((employee) => employee === id) !== -1;
        if (isEmployeesSelected) {
            const employee = selectedEmployeesId.filter((item) => item !== id);
            const currentPharmacy = pharmacies.filter((pharmacy) => pharmacy.id !== id);
            setSelectedEmployeesId(employee);
            setPharmacies(currentPharmacy);
        } else {
            const employee = data.filter((pharmacy) => pharmacy.id === id)[0];
            setSelectedEmployeesId((prvstate) => [...prvstate, id]);
            setPharmacies((prvstate) => [...prvstate, employee]);
        }
    };

    return (
        <section>
            <div className={classes.toolbar}>
                <FormControl variant="filled" hiddenLabel>
                    <FilledInput
                        onChange={(event) => {
                            setNombre(event.target.value);
                        }}
                        value={nombre}
                        id="reference-many-search"
                        endAdornment={
                            <InputAdornment position="end">
                                <SearchIcon color="disabled" />
                            </InputAdornment>}
                        placeholder={translate('ra.action.search')}
                        margin="dense"
                    />
                </FormControl>
            </div>
            {
                loading ? <Loading/>
                    : <ListContextProvider value={{
                        data: keyBy(data, 'id'), // KeyBy generate a dictionary as {<id>: {id: <id>, ...}}
                        ids: data.map((farmacia) => farmacia.id),
                        currentSort: {
                            field: 'id',
                            order: 'ASC',
                        },
                        basePath: '/',
                        total,
                        loading,
                        page,
                        perPage,
                        setPage,
                        setPerPage,
                        loaded,
                        resource: 'adFarmacias',
                        selectedIds: selectedEmployeesId,
                    }}>
                        <Datagrid hasBulkActions={canSelectPharmacies} onToggleItem={onToggleItem}>
                            <TextField source="nombre" label={translate('telephony.pharmaciesViesList.name')}/>
                            <TextField source="centroCosto"
                                label={translate('telephony.pharmaciesViesList.costCenter')}/>
                            <ButtonComponent
                                canBeClicked={canBeDowloadPharmacies}
                                source={'Download'}
                                canBeSent={false}
                                canSelect={canSelectPharmacies}
                                changeState={onChangeState}
                            />
                        </Datagrid>
                        <Pagination rowsPerPageOptions={[5, 10, 25]}/>
                    </ListContextProvider>
            }
        </section>);
}
