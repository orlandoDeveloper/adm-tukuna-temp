import React, { useEffect, useRef } from 'react';
import {
    Datagrid,
    DateField,
    DateInput,
    Filter,
    List,
    ResourceContextProvider,
    TextField,
    TextInput,
    useListContext,
    useTranslate,
} from 'react-admin';
import { Button } from '@material-ui/core';
import StringOrNumberToCheckboxField from '../../shared/StringOrNumberToCheckboxField';

const PostFilter = (props) => {
    const { context } = props;
    const translate = useTranslate();
    const { displayedFilters } = props;
    const { hideFilter } = useListContext();
    // const { mainType } = filterValues;
    // const refs = useRef({ filterValues, displayedFilters, setFilters });

    /* useEffect(() => {
        if (context === 'form') {
            // console.log({ props });
            // console.log(displayedFilters.secuencia);
            if (Object.keys(displayedFilters).length > 0) {
                if (displayedFilters.secuencia === undefined) {
                    delete displayedFilters.vale;
                    delete displayedFilters.fecha;
                }
                if (displayedFilters.vale === undefined) {
                    delete displayedFilters.secuencia;
                    delete displayedFilters.fecha;
                }
                if (displayedFilters.fecha === undefined) {
                    delete displayedFilters.secuencia;
                    delete displayedFilters.fecha;
                }
            }
        }
        if (context === 'button') {
            if (Object.keys(displayedFilters).length > 0) {
                if (displayedFilters.secuencia === undefined) {
                    delete displayedFilters.vale;
                    delete displayedFilters.fecha;
                }
                if (displayedFilters.vale === undefined) {
                    delete displayedFilters.secuencia;
                    delete displayedFilters.fecha;
                }
                if (displayedFilters.fecha === undefined) {
                    delete displayedFilters.secuencia;
                    delete displayedFilters.fecha;
                }
            }
        }
    }, [displayedFilters]); */

    /* useEffect(() => {
        if (context === 'button') {
            console.log(Object.keys(displayedFilters).length);
            if (Object.keys(displayedFilters).length > 0) {
                if (displayedFilters.secuencia === undefined) {
                    delete displayedFilters.vale;
                    delete displayedFilters.fecha;
                }

                if (displayedFilters.vale === undefined && displayedFilters.secuencia) {
                    delete displayedFilters.secuencia;
                    delete displayedFilters.fecha;
                }
                if (displayedFilters.fecha === undefined) {
                    delete displayedFilters.secuencia;
                    delete displayedFilters.vale;
                }
            }
        }
    }, [displayedFilters]);

    useEffect(() => {
        if (context === 'button') {
            const filters = { ...refs.current.filterValues };

            refs.current.setFilters(filters, refs.current.displayedFilters);
        }
    }, []); */
    return <><Filter {...props}>
        <TextInput source="nombre" alwaysOn label={translate('employee.liqemployee.name')}/>
        <TextInput label="Secuencia" source="secuencia"/>
        <TextInput label="Vale" source="vale"/>
        <DateInput label="Fecha" source="fecha"/>
    </Filter>
    </>;
};

const LiquidatedEmployee = (props) => {
    const translate = useTranslate();
    const onChangeState = (state) => {
    // console.log(state);
    };

    return (<>
        <ResourceContextProvider value="empLiquidados" {...props}>
            <List {...props}
                syncWithLocation
                basePath="/"
                optimized
                filters={<PostFilter/>}
                bulkActionButtons={false}
                exporter={false} >
                <Datagrid >
                    <StringOrNumberToCheckboxField
                        source="liquidado"
                        changeState={onChangeState}
                        label={translate('employee.liqemployee.liquidate')}
                        canBeClicked={true}
                        canBeSent={true}
                    />
                    <TextField source="id" label={translate('employee.liqemployee.id')}/>
                    <TextField source="secuencia" label={translate('employee.liqemployee.seccuence')}/>
                    <DateField source="fecha" label={translate('employee.liqemployee.date')}/>
                    <TextField source="vale" label={translate('employee.liqemployee.vale')}/>
                    <DateField source="fechaReingreso" label={translate('employee.liqemployee.rdate')}/>
                    <TextField source="nombre" label={translate('employee.liqemployee.name')}/>
                </Datagrid>
            </List>
        </ResourceContextProvider>
    </>);
};

export default LiquidatedEmployee;
