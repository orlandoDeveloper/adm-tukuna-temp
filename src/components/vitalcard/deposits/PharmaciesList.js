import React, { useEffect, useState } from 'react';
import {
    Datagrid, ListContextProvider, Loading, TextField, useQuery, useTranslate,
} from 'react-admin';
import FormControl from '@material-ui/core/FormControl';
import { FilledInput } from '@material-ui/core';
import InputAdornment from '@material-ui/core/InputAdornment';
import SearchIcon from '@material-ui/icons/Search';
import keyBy from 'lodash/keyBy';
import PropTypes from 'prop-types';
import { Pagination as PaginationUI } from '@material-ui/lab';
import { useSelector } from 'react-redux';
import useStyles from '../telephony/first-tab/styles';

const PharmaciesList = (props) => {
    const empresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const sucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const { callbackComponent } = props;
    const classes = useStyles();
    const translate = useTranslate();
    const [page, setPage] = useState(1);

    const perPage = 15;
    const [nombre, setNombre] = useState('');
    const [selectedPharmacies, setSelectedPharmacies] = useState([]);
    const [selectedPharmaciesId, setSelectedPharmaciesId] = useState([]);

    const {
        data,
        total,
        loading,
        error,
        loaded,
    } = useQuery({
        type: 'getList',
        resource: 'inrdpfarmacias',
        payload: {
            pagination: {
                page,
                perPage,
            },
            sort: {
                field: 'id',
                order: 'ASC',
            },
            filter: {
                empresa,
                sucursal,
                farmacia: nombre,
            },
        },
    });

    if (error) {
        return <p>ERROR: {error}</p>;
    }
    useEffect(() => {
        callbackComponent(selectedPharmacies);
    }, [selectedPharmacies]);
    const onToggleAllItemTable = (selectAll) => {
        setSelectedPharmacies(selectAll);
    };
    const onToggleItemTable = (id) => {
        const isSelectedPharmacy = selectedPharmaciesId.findIndex((planes) => planes === id) !== -1;
        if (isSelectedPharmacy) {
            const pharmacyId = selectedPharmaciesId.filter((planes) => planes !== id);
            setSelectedPharmaciesId(pharmacyId);
            const pharmacy = data.filter((plan) => pharmacyId.includes(plan.id));
            setSelectedPharmacies([...pharmacy]);
        } else {
            setSelectedPharmaciesId([...selectedPharmaciesId, id]);
            const index = data.findIndex((planes) => planes.id === id);
            setSelectedPharmacies([...selectedPharmacies, data[index]]);
        }
    };

    const handleChange = (e, p) => {
        setPage(p);
    };

    const pages = () => {
        const totalPages = total / perPage;
        const extraPage = total % perPage > 0 ? 1 : 0;
        return Math.round(totalPages) + extraPage;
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
                                <SearchIcon color="disabled"/>
                            </InputAdornment>}
                        placeholder={translate('ra.action.search')}
                        margin="dense"
                    />
                </FormControl>
            </div>
            <div>
                {
                    loading ? <Loading/>
                        : <ListContextProvider value={{
                            data: keyBy(data, 'id'), // KeyBy generate a dictionary as {<id>: {id: <id>, ...}}
                            ids: data?.length ? data?.map((farmacia) => farmacia.id) : [],
                            currentSort: {
                                field: 'id',
                                order: 'ASC',
                            },
                            basePath: '/',
                            selectedIds: selectedPharmaciesId,
                            loading,
                            perPage,
                            loaded,
                            resource: 'inrdpfarmacias',
                        }}>
                            <Datagrid hasBulkActions={true}
                                onSelect={onToggleAllItemTable}
                                onToggleItem={onToggleItemTable}
                            >
                                <TextField source="nombre" label={translate('in_rdp.nombreFarmacia')}/>
                            </Datagrid>
                        </ListContextProvider>
                }
                <div className={classes.root}>
                    <PaginationUI
                        count={pages()}
                        size="small"
                        page={page}
                        variant="outlined"
                        shape="round"
                        onChange={handleChange}
                    />
                </div>
            </div>
        </section>);
};

PharmaciesList.propTypes = {
    empresaId: PropTypes.number.isRequired,
    sucursalId: PropTypes.number.isRequired,
    callbackComponent: PropTypes.func.isRequired,
};
export default PharmaciesList;
