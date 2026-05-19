import React, { useEffect, useState } from 'react';
import {
    FormControl, Grid, InputLabel, Select, TextField as TextFieldUi,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import Autocomplete from '@material-ui/lab/Autocomplete';

const useStyles = makeStyles((theme) => ({
    root: {
        minWidth: 275,
        marginTop: '5px',
    },
    formControl: {
        minWidth: 120,
        padding: 'px',
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    option: {
        fontSize: 15,
        '& > span': {
            marginRight: -10,
            fontSize: 18,
        },
    },
}));

/**
 * @param props.displayName Etiqueta de visualizacion
 * @param props.propertyName Nombre del elemento a crear
 * @param props.values Elementos => debe ser una lista MenuItem de Material UI
 * @param props.isDisable Si el camppo de seleecion esta habilitado
 * @param props.isRequired Si el campo de seleccion es requerido
 * @param props.callback Devuelve el nombre de la propiedad y elemento en que cambio como objeto {}
 * @returns {JSX.Element}
 * @constructor
 */
export default function SelectOptionComponentFarmacias(props) {
    // properties
    const { displayName } = props;
    const { propertyName } = props;
    const { values } = props;
    const { isDisable } = props;
    const { isRequired } = props;
    const { callback } = props;
    const [localState, setLocalState] = useState({ elementName: propertyName, values: [] });
    // initialise properties
    const classes = useStyles();
    // states
    const [isLoad, setIsLoad] = useState(false);
    const [pharmacy, setPharmacy] = useState(null);
    const [state, setState] = useState({
        id: 0,
        name: propertyName,
    });

    if (!values) {
        return <>sin valores</>;
    }

    useEffect(() => {
        if (props.values) {
            if (localState.values) {
                setLocalState((prevState) => ({ ...prevState, values }));
                setIsLoad(true);
            }
        }
        callback(state);
        return () => {
            setLocalState({ elementName: propertyName, values: [] });
        };
    }, [values, state]);

    // handle events
    const handleChange = (event, newValue) => {
        setState({
            name: propertyName,
            id: newValue?.id,
        });
        setPharmacy(newValue);
    };

    if (isLoad) {
        return (
            <Autocomplete
                accessKey={displayName}
                id={`${displayName}selector`}
                value={pharmacy}
                options={values}
                classes={{
                    option: classes.option,
                }}
                className={classes.selectEmpty}
                required={isRequired}
                onChange={handleChange}
                disabled={isDisable}
                getOptionLabel={(option) => `${option.nombre}`}
                renderInput={(params) => <TextFieldUi {...params} label={'Farmacia'} variant="outlined"/>}
            />
        );
    }
    return <div>asd</div>;
}
